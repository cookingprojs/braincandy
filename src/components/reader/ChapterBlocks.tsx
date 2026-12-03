import { HeadingDecor } from "@/components/brand/HeadingDecor";
import type { Chapter } from "@/lib/content/types";
import { InlineText } from "./InlineText";
import { SentenceText } from "./SentenceText";
import { TranslatedText } from "@/components/translate/TranslationContext";
import { blockId, highlightIn, type SentencePosition } from "./readerView";
import styles from "./ChapterBlocks.module.css";

/**
 * The text of one chapter, shared by scroll and page mode. Every block carries its chapter
 * and block number, and every sentence its own id, so any mode can find the reader's place.
 */
export function ChapterBlocks({ chapter, highlight }: { chapter: Chapter; highlight: SentencePosition | null }) {
  return (
    <>
      {chapter.blocks.map((block) => {
        const place = { chapter: chapter.index, block: block.index };
        const id = blockId(place);
        const data = { "data-chapter": chapter.index, "data-block": block.index };
        if (block.kind === "heading")
          return (
            <h2 key={id} id={id} className={styles.heading} {...data}>
              <InlineText text={block.text} />
              <HeadingDecor text={block.text} />
            </h2>
          );
        if (block.kind === "break") return <hr key={id} id={id} className={styles.sceneBreak} {...data} />;
        return (
          <div key={id} className={styles.unit}>
            <p id={id} className={styles.paragraph} {...data}>
              <SentenceText
                text={block.text}
                place={place}
                active={highlightIn(highlight, chapter.index, block.index)}
              />
            </p>
            <TranslatedText text={block.text} />
          </div>
        );
      })}
    </>
  );
}
