import { after } from "next/server";
import { FeedView } from "@/components/discover/FeedView";
import { ForYou } from "@/components/home/ForYou";
import { HomeHero } from "@/components/home/HomeHero";
import { HOME_LAYOUT_SCRIPT } from "@/components/home/HomeLayoutToggle";
import { AddOwnBookButton } from "@/components/library/AddOwnBookButton";
import { MoreToDiscover } from "@/components/home/MoreToDiscover";
import { ShelfRow } from "@/components/home/ShelfRow";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { paintSoon } from "@/lib/ai/media";
import { topUpPool } from "@/lib/catalog/service";
import { feedPage } from "@/lib/recommend/feed";
import { toFeedBook } from "@/lib/recommend/feed-book";
import { homeLayout } from "@/lib/recommend/shelves";
import { currentTheme } from "@/lib/themes/current";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

const FIRST_PAGE = 8;
const POOL_TARGET = 30;
/** The endless grid starts after the books already shown in the hero and the first row. */
const GRID_START = 29;

/**
 * Discover. Phones get a vertical swipe feed, one book per screen. Desktop gets a home with a
 * featured hero and sideways shelf rows, then an endless grid. Both draw from the same theme
 * feed, which is cached, so rendering both costs one database read.
 */
export default async function DiscoverPage() {
  const theme = await currentTheme();
  const [page, home] = await Promise.all([feedPage(theme.id, 0, FIRST_PAGE), homeLayout(theme.id)]);
  if (page.poolSize < POOL_TARGET) {
    after(() => topUpPool(theme.id, theme.recommendationTags, POOL_TARGET).catch(() => undefined));
  }
  // Books on this page without a cover painting get one in the background, within the budgets.
  const shown = [...page.books, ...home.featured, ...home.shelves.flatMap((shelf) => shelf.books)];
  after(() => paintSoon(shown).catch(() => undefined));

  return (
    <main>
      <SiteHeader home />
      <script dangerouslySetInnerHTML={{ __html: HOME_LAYOUT_SCRIPT }} />
      <h1 className="visually-hidden">Discover books</h1>
      <div className={styles.phone}>
        <FeedView
          key={theme.id}
          look={theme.look}
          initial={{
            books: page.books.map(toFeedBook),
            nextOffset: page.nextOffset,
            filling: page.nextOffset === null && page.poolSize < POOL_TARGET,
          }}
        />
      </div>
      <div className={styles.desktop} key={`desktop-${theme.id}`}>
        <HomeHero books={home.featured.map(toFeedBook)} look={theme.look} />
        <div className={styles.addOwn}>
          <AddOwnBookButton variant="button" />
        </div>
        <ForYou look={theme.look} />
        {home.shelves.map((shelf, index) => (
          <ShelfRow
            key={shelf.id}
            index={index}
            title={shelf.title}
            books={shelf.books.map(toFeedBook)}
            look={theme.look}
            kids={shelf.id === "kids"}
          />
        ))}
        <MoreToDiscover look={theme.look} startOffset={GRID_START} />
      </div>
    </main>
  );
}
