// BrainCandy natural voice worker (MIT).
//
// Reads text aloud with a Piper voice (VITS, MIT; voices trained on LibriVox audiobook
// narration) through ONNX Runtime Web, away from the page so reading never stutters. The
// page sends "load" after the reader agreed to the download, then "speak" messages; each
// answer is one sentence of audio. The voice and its pronunciation dictionaries are kept in
// the browser's "braincandy-voice" cache, so later visits load from the device, offline too.

const CACHE = "braincandy-voice";

let ort = null;
let g2p = null;
let session = null;
let config = null;
let lexicon = null;
let dialect = "us";

/** Fetches a file once and keeps it; reports bytes as they arrive. */
async function cachedBytes(url, onBytes, deviceOnly) {
  const store = await caches.open(CACHE);
  const cached = await store.match(url);
  if (cached) {
    const buffer = await cached.arrayBuffer();
    onBytes(buffer.byteLength);
    return buffer;
  }
  // Loading for a page in the background never downloads: if the browser cleared the voice,
  // the reader is asked again before anything is fetched.
  if (deviceOnly) throw new Error("not-on-device");
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`${response.status} ${url}`);
  const reader = response.body.getReader();
  const parts = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    received += value.length;
    onBytes(received);
  }
  const bytes = new Uint8Array(received);
  let at = 0;
  for (const p of parts) {
    bytes.set(p, at);
    at += p.length;
  }
  await store.put(url, new Response(bytes, { headers: { "content-type": "application/octet-stream" } }));
  return bytes.buffer;
}

self.onmessage = async (event) => {
  const message = event.data;
  if (message.type === "load") {
    try {
      const received = new Map();
      const report = (key) => (n) => {
        received.set(key, n);
        let loaded = 0;
        for (const v of received.values()) loaded += v;
        self.postMessage({ type: "progress", loaded, total: message.totalBytes });
      };
      ort ??= await import(message.ortUrl);
      ort.env.wasm.wasmPaths = message.wasmPaths;
      // Where the page is cross-origin isolated, the voice may use two cores.
      ort.env.wasm.numThreads = self.crossOriginIsolated ? message.threads || 2 : 1;
      g2p ??= await import(message.g2pUrl);
      const decode = (b) => JSON.parse(new TextDecoder().decode(b));
      const [model, voiceConfig, ...dicts] = await Promise.all([
        cachedBytes(message.modelUrl, report("model"), message.deviceOnly),
        cachedBytes(message.configUrl, report("config"), message.deviceOnly).then(decode),
        ...message.dictionaryUrls.map((url) => cachedBytes(url, report(url), message.deviceOnly).then(decode)),
      ]);
      // Threads rest between steps instead of spinning, so the phone's cores idle when the voice does.
      session = await ort.InferenceSession.create(model, {
        executionProviders: ["wasm"],
        extra: { session: { intra_op: { allow_spinning: "0" }, inter_op: { allow_spinning: "0" } } },
      });
      config = voiceConfig;
      lexicon = dicts;
      dialect = message.dialect;
      self.postMessage({ type: "ready" });
    } catch (error) {
      self.postMessage({ type: "failed", reason: String(error && error.message ? error.message : error) });
    }
    return;
  }
  if (message.type === "speak") {
    if (!session) return self.postMessage({ type: "audio", id: message.id, audio: null });
    try {
      const began = performance.now();
      const map = config.phoneme_id_map;
      const ipa = g2p.toEspeak(g2p.phonemize(message.text, lexicon), dialect);
      const parts = [];
      for (const piece of g2p.chunks(ipa)) {
        // Piper reads ids with a pause marker between phonemes, from a start to an end mark.
        const ids = [...map["^"], ...map["_"]];
        for (const ch of piece) if (map[ch]) ids.push(...map[ch], ...map["_"]);
        ids.push(...map["$"]);
        const { noise_scale, length_scale, noise_w } = config.inference;
        const out = await session.run({
          input: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), [1, ids.length]),
          input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]),
          scales: new ort.Tensor(
            "float32",
            Float32Array.from([noise_scale, length_scale / message.speed, noise_w]),
            [3],
          ),
        });
        parts.push(out[session.outputNames[0]].data);
      }
      const total = parts.reduce((n, p) => n + p.length, 0);
      const audio = new Float32Array(total);
      let at = 0;
      for (const p of parts) {
        audio.set(p, at);
        at += p.length;
      }
      // How long making it took, for the diagnostics link.
      const ms = Math.round(performance.now() - began);
      self.postMessage({ type: "audio", id: message.id, audio, sampleRate: config.audio.sample_rate, ms }, [
        audio.buffer,
      ]);
    } catch (error) {
      self.postMessage({ type: "audio", id: message.id, audio: null, reason: String(error) });
    }
  }
};
