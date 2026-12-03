import { Fragment } from "react";
import { sentencesOf } from "@/lib/content/parse/sentences";
import type { Chapter } from "@/lib/content/types";
import type { Passage } from "@/lib/perform/passages";
import { InlineText } from "../InlineText";
import { blockId, sentenceId } from "../readerView";
import { TranslatedText } from "@/components/translate/TranslationContext";
import styles from "./PerformView.module.css";

/**
 * The words of one passage, exactly as in the book. Each sentence keeps the same id it has
 * in scroll and page mode, so bookmarks and the reading position work the same way.
 */
export function PassageText({ passage, chapter }: { passage: Passage; chapter: Chapter }) {
  if (passage.kind === "heading") {
    const block = chapter.blocks[passage.parts[0]!.block];
    return (
      <h2 className={styles.heading} id={block ? blockId({ chapter: chapter.index, block: block.index }) : undefined}>
        <InlineText text={block?.text ?? ""} />
      </h2>
    );
  }
  return (
    <>
      {passage.parts.map((part) => {
        const block = chapter.blocks[part.block];
        if (!block) return null;
        const place = { chapter: chapter.index, block: block.index };
        const shown = sentencesOf(block.text).slice(part.first, part.last + 1);
        return (
          <Fragment key={part.block}>
            <p className={styles.paragraph} id={blockId(place)} data-chapter={chapter.index} data-block={block.index}>
              {shown.map((sentence, i) => {
                // An emphasis mark separated from its pair by the cut is formatting, so it is dropped.
                const balanced = (sentence.match(/_/g) ?? []).length % 2 === 0 ? sentence : sentence.replace(/_/g, "");
                return (
                  <span key={i} id={sentenceId({ ...place, sentence: part.first + i })}>
                    <InlineText text={balanced} />
                  </span>
                );
              })}
            </p>
            <TranslatedText text={shown.join("")} />
          </Fragment>
        );
      })}
    </>
  );
}
