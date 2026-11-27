import { after } from "next/server";
import { FeedView } from "@/components/discover/FeedView";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { topUpPool } from "@/lib/catalog/service";
import { feedPage } from "@/lib/recommend/feed";
import { currentTheme } from "@/lib/themes/current";

export const dynamic = "force-dynamic";

const FIRST_PAGE = 8;
const POOL_TARGET = 30;

export default async function DiscoverPage() {
  const theme = await currentTheme();
  const page = await feedPage(theme.id, 0, FIRST_PAGE);
  if (page.poolSize < POOL_TARGET) {
    after(() => topUpPool(theme.id, theme.recommendationTags, POOL_TARGET).catch(() => undefined));
  }

  return (
    <main>
      <SiteHeader />
      <h1 className="visually-hidden">Discover books</h1>
      <FeedView
        key={theme.id}
        look={theme.look}
        initial={{
          books: page.books.map(({ id, title, author, description, source, chapterCount }) => ({
            id,
            title,
            author,
            description,
            source,
            chapterCount,
          })),
          nextOffset: page.nextOffset,
          filling: page.nextOffset === null && page.poolSize < POOL_TARGET,
        }}
      />
    </main>
  );
}
