import { mediaIndex } from "@/lib/ai/index";

/** Puts the media index on the page before any script runs, so covers start loading at once. */
export async function MediaIndexScript() {
  const index = await mediaIndex();
  const json = JSON.stringify(index).replace(/</g, "\\u003c");
  return <script dangerouslySetInnerHTML={{ __html: `window.__bcMedia=${json};` }} />;
}
