import type { MetadataRoute } from "next";

/** Makes BrainCandy installable as an app on phones and computers. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BrainCandy",
    short_name: "BrainCandy",
    description: "Discover stories through trailers, then read them on a page that comes alive.",
    start_url: "/",
    display: "standalone",
    background_color: "#11131a",
    theme_color: "#11131a",
    icons: [
      { src: "/icons/ghost-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/ghost-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/ghost-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/ghost-icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
