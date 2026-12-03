// BrainCandy on-device translation worker (MIT).
//
// Runs an OPUS-MT model with Transformers.js away from the page, so reading never stutters
// while a paragraph is translated. The page sends one "load" message (after the reader agreed
// to the download), then "translate" messages; this worker answers one at a time. The
// browser keeps the downloaded model, so later visits load it from the device.

let translator = null;

self.onmessage = async (event) => {
  const message = event.data;
  if (message.type === "load") {
    try {
      const { pipeline, env } = await import(message.url);
      env.allowLocalModels = false;
      const files = new Map();
      translator = await pipeline("translation", message.repo, {
        revision: message.revision,
        dtype: "q8",
        progress_callback: (e) => {
          if (e.status !== "progress" || !e.total) return;
          files.set(e.file, { loaded: e.loaded, total: e.total });
          let loaded = 0;
          let total = 0;
          for (const f of files.values()) {
            loaded += f.loaded;
            total += f.total;
          }
          self.postMessage({ type: "progress", loaded, total });
        },
      });
      self.postMessage({ type: "ready" });
    } catch (error) {
      self.postMessage({ type: "failed", reason: String(error && error.message ? error.message : error) });
    }
    return;
  }
  if (message.type === "translate") {
    if (!translator) {
      self.postMessage({ type: "result", id: message.id, text: null });
      return;
    }
    try {
      const parts = [];
      for (const piece of message.pieces) {
        const [out] = await translator(piece, { max_new_tokens: 512 });
        parts.push(out.translation_text);
      }
      self.postMessage({ type: "result", id: message.id, text: parts.join(" ") });
    } catch {
      self.postMessage({ type: "result", id: message.id, text: null });
    }
  }
};
