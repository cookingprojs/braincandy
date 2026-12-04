import { MediaIndexScript } from "@/components/covers/MediaIndexScript";
import { HolidayEdges } from "@/components/holidays/HolidayEdges";
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, Literata } from "next/font/google";
import { INTRO_SCRIPT, IntroSplash } from "@/components/brand/IntroSplash";
import { KiroweenDecor } from "@/components/layout/KiroweenDecor";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { currentTheme } from "@/lib/themes/current";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const literata = Literata({ subsets: ["latin"], variable: "--font-literata", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "BrainCandy",
  description: "Discover stories through trailers, then read them on a page that comes alive.",
  appleWebApp: { capable: true, title: "BrainCandy", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/ghost-icon.svg", apple: "/icons/ghost-apple-touch.png" },
};

export const viewport: Viewport = {
  themeColor: "#11131a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = await currentTheme();
  return (
    <html lang="en" data-look={theme.look} className={`${fraunces.variable} ${literata.variable} ${inter.variable}`}>
      <body>
        {/* The opening animation plays once per visit; this marks later page loads as seen before they paint. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <MediaIndexScript />
        <IntroSplash />
        {theme.look === "kiroween" ? <KiroweenDecor /> : null}
        {theme.look !== "kiroween" && theme.look !== "everyday" ? <HolidayEdges look={theme.look} /> : null}
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
