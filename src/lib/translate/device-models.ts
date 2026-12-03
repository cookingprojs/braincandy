/**
 * Translation models that run on the reader's device, for browsers without a built-in
 * translator (phones). They are OPUS-MT models from the University of Helsinki (Apache-2.0
 * on Hugging Face), in the ONNX format Transformers.js runs in the browser. Each is
 * downloaded once, only after the reader agrees, and kept by the browser for offline use.
 * Every model is pinned to an exact revision so what runs never changes underneath us.
 */
export interface DeviceModel {
  repo: string;
  revision: string;
  /** Download size, rounded, for the reader's consent prompt. */
  megabytes: number;
}

/** The Transformers.js release the worker loads, pinned. */
export const TRANSFORMERS_URL = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";

const model = (code: string, revision: string, megabytes: number): [string, DeviceModel] => [
  code,
  { repo: `Xenova/opus-mt-en-${code}`, revision, megabytes },
];

export const DEVICE_MODELS: ReadonlyMap<string, DeviceModel> = new Map([
  model("es", "4b002a4c7edd54a7ced58877258b87f7efd3f892", 119),
  model("fr", "28726206f80896b90035bd99cccd5cc1e151f916", 113),
  model("de", "1ca130c44c4c5441ef16d48aae521a424ab644f7", 112),
  model("it", "075406e3c8c2c30634d4a1bd8f00c21d9e162011", 136),
  model("ru", "e050376e960175e8ddc5cff85025dc8436cddd68", 118),
  model("zh", "046f55aec303cdee3e0318604406d4df20f1e8ea", 119),
  model("ar", "034a684356c19021a187cda4d7f823298b913921", 118),
  model("hi", "7aad72006a1588a9c3485ed6203aed99eebbc872", 117),
  model("nl", "c3a0541231a7329b4492809fc2bd7ab7d2ceb0bc", 122),
  model("sv", "33d522d806c041cdebecd549c558d22a2b9b4ea4", 110),
  model("uk", "e6ca587292984b343fd829b6430ed55858496525", 117),
  model("vi", "30bcd461c0d7338ad106b36314d3eedc2d4e998c", 107),
  model("id", "b3b41f654c2fb3286d007dee1da7b0f47fd27d82", 108),
]);

/** Marian models read at most 512 tokens; paragraphs are sent in pieces of whole sentences. */
const MAX_PIECE_CHARS = 400;

/** Splits a paragraph into pieces of whole sentences, each short enough for the model. */
export function translationPieces(text: string): string[] {
  const sentences = text.split(/(?<=[.!?;]["”’']?)\s+/).filter(Boolean);
  const pieces: string[] = [];
  for (const sentence of sentences) {
    const last = pieces.at(-1);
    if (last !== undefined && last.length + 1 + sentence.length <= MAX_PIECE_CHARS)
      pieces[pieces.length - 1] = `${last} ${sentence}`;
    else pieces.push(sentence);
  }
  return pieces;
}
