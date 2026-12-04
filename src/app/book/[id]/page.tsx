import { StartReadingLink } from "@/components/reader/StartReadingLink";
import { coverThemeFor } from "@/lib/covers/palette";
import { isPopular } from "@/lib/catalog/popularity";
import { forChildren } from "@/lib/recommend/shelves";
import { notFound } from "next/navigation";
import { BookActions } from "@/components/community/BookActions";
import { HauntedHeading } from "@/components/brand/HauntedHeading";
import { BookCover } from "@/components/covers/BookCover";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { OfflineControl } from "@/components/reader/OfflineControl";
import { getCatalogBook } from "@/lib/catalog/store";
import { currentTheme } from "@/lib/themes/current";
import { mediaIndex } from "@/lib/ai/index";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [book, theme] = await Promise.all([getCatalogBook(decodeURIComponent(id)), currentTheme()]);
  if (!book || book.status !== "ready") notFound();
  const title = book.title.split(/[;:]/)[0]!.trim();
  // AI-made covers are named as such on the book's page.
  const painted = (await mediaIndex()).covers.includes(book.id);

  return (
    <main className={styles.page}>
      <SiteHeader />
      <div className={styles.layout}>
        <div className={styles.cover}>
          <BookCover
            bookId={book.id}
            title={book.title}
            author={book.author}
            theme={coverThemeFor(theme.look)}
            popular={isPopular(book.source, book.popularity)}
            kids={forChildren(book)}
          />
        </div>
        <article className={styles.info}>
          <h1 className={styles.title}>
            <HauntedHeading text={title} haunt="pumpkin" />
          </h1>
          <p className={styles.author}>{book.author}</p>
          {book.description ? <p className={styles.description}>{book.description}</p> : null}
          <BookActions book={{ id: book.id, title: book.title, author: book.author }} active />
          <StartReadingLink className={styles.read} bookId={book.id}>
            Start reading
          </StartReadingLink>
          <div className={styles.offline}>
            <OfflineControl
              book={{ id: book.id, title: book.title, author: book.author, chapterCount: book.chapterCount }}
            />
          </div>
          <h2 className={styles.heading}>
            <HauntedHeading text="Details" haunt="bat" />
          </h2>
          <dl className={styles.facts}>
            <div>
              <dt>Length</dt>
              <dd>
                {book.chapterCount} {book.chapterCount === 1 ? "part" : "chapters"}, about{" "}
                {Math.max(1, Math.round(book.wordCount / 230 / 60))} hours
              </dd>
            </div>
            <div>
              <dt>Price</dt>
              <dd>Free</dd>
            </div>
            <div>
              <dt>Rights</dt>
              <dd>{book.license}</dd>
            </div>
            {painted ? (
              <div>
                <dt>Cover</dt>
                <dd>Painted with AI from the book&rsquo;s subjects</dd>
              </div>
            ) : null}
            <div>
              <dt>Source</dt>
              <dd>
                <a href={book.sourceUrl} rel="noopener noreferrer" target="_blank">
                  View the original
                </a>
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </main>
  );
}
