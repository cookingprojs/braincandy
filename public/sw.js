/*
 * BrainCandy service worker: makes the app installable and lets downloaded books open
 * without a connection.
 *
 * - Downloaded books: their chapters (and the reading page) are stored in the "books"
 *   cache by the page when the reader downloads a book; they are served from there first.
 * - App files (/_next/static, fonts, icons, sounds) are cached the first time they load.
 * - Pages load from the network, and fall back to a cached copy when offline.
 * Only same-origin GET requests are handled; everything else goes straight to the network.
 */
// Bump when a cached file changes in place (sounds are cached first), so phones get the new one.
const VERSION = "v4";
const BOOKS = "braincandy-books";
const STATIC = `braincandy-static-${VERSION}`;
const PAGES = `braincandy-pages-${VERSION}`;

// The Library is kept from the start, so downloaded books can be found without a connection.
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        await (await caches.open(PAGES)).add("/library");
      } catch {
        // Cached on the next visit instead.
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([BOOKS, STATIC, PAGES]);
      for (const key of await caches.keys()) if (!keep.has(key)) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});

// Painted covers never change once made (their address has ?art=1), so they are kept too.
const isPainting = (url) => /^\/api\/books\/[^/]+\/cover$/.test(url.pathname) && url.searchParams.get("art") === "1";
const isStatic = (url) =>
  url.pathname.startsWith("/_next/static/") ||
  url.pathname.startsWith("/icons/") ||
  url.pathname.startsWith("/audio/") ||
  isPainting(url);
const isChapter = (url) => /^\/api\/books\/[^/]+\/chapters\/\d+$/.test(url.pathname);

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isChapter(url)) {
    event.respondWith(
      (async () =>
        (await caches.match(request, { cacheName: BOOKS, ignoreSearch: true, ignoreVary: true })) ?? fetch(request))(),
    );
    return;
  }

  if (isStatic(url)) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request, { ignoreVary: true });
        if (cached) return cached;
        const response = await fetch(request);
        // Range responses (partial audio) cannot be cached; full ones are.
        if (response.ok && response.status === 200) (await caches.open(STATIC)).put(request, response.clone());
        return response;
      })(),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok) (await caches.open(PAGES)).put(request, response.clone());
          return response;
        } catch {
          const cached =
            (await caches.match(request, { cacheName: BOOKS })) ??
            (await caches.match(request, { cacheName: PAGES })) ??
            (await caches.match("/library", { cacheName: PAGES }));
          return cached ?? new Response("You are offline. Downloaded books are in your Library.", { status: 503 });
        }
      })(),
    );
  }
});
