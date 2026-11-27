import { sentencesOf } from "@/lib/content/parse/sentences";
import type { BlockPosition } from "@/lib/reading/position";
import { InlineText } from "./InlineText";
import { sentenceId } from "./readerView";

/**
 * A paragraph split into sentences, so the reading position can highlight one at a time.
 * The words are unchanged; joining the sentences gives back the original text. An emphasis
 * mark that a sentence break separates from its pair is formatting, so it is dropped there.
 */
export function SentenceText({ text, place, active }: { text: string; place: BlockPosition; active: number | null }) {
  return (
    <>
      {sentencesOf(text).map((sentence, i) => {
        const balanced = (sentence.match(/_/g) ?? []).length % 2 === 0 ? sentence : sentence.replace(/_/g, "");
        return (
          <span
            key={i}
            id={sentenceId({ ...place, sentence: i })}
            data-sentence={i}
            className={active === i ? "reading-highlight" : undefined}
          >
            <InlineText text={balanced} />
          </span>
        );
      })}
    </>
  );
}
