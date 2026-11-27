import { SiteHeader } from "@/components/layout/SiteHeader";
import { SearchView } from "@/components/search/SearchView";
import { currentTheme } from "@/lib/themes/current";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ q }, theme] = await Promise.all([searchParams, currentTheme()]);
  return (
    <main>
      <SiteHeader />
      <h1 className="visually-hidden">Search</h1>
      <SearchView initialQuery={(q ?? "").slice(0, 100)} look={theme.look} />
    </main>
  );
}
