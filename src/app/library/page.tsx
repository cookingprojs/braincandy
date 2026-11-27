import { SiteHeader } from "@/components/layout/SiteHeader";
import { LibraryView } from "@/components/library/LibraryView";
import { currentTheme } from "@/lib/themes/current";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const theme = await currentTheme();
  return (
    <main>
      <SiteHeader />
      <LibraryView look={theme.look} />
    </main>
  );
}
