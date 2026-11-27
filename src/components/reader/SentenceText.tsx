import { splitSentences } from "@/lib/content/parse/sentences";
import { InlineText } from "./InlineText";

/**
 * A paragraph split into sentences, so the reading position can highlight one at a time.
 * The words are unchanged; joining the sentences gives back the original text. An emphasis
 * mark that a sentence break separates from its pair is formatting, so it is dropped there.
 */
export function SentenceText({ text, blockId, active }: { text: string; blockId: string; active: number | null }) {
  return (
    <>
      {splitSentences(text).map((sentence, i) => {
        const balanced = (sentence.match(/_/g) ?? []).length % 2 === 0 ? sentence : sentence.replace(/_/g, "");
        return (
          <span
            key={i}
            id={`${blockId}-s${i}`}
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
