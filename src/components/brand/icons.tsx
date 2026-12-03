import {
  AudioLines as AudioLinesPlain,
  Bookmark as BookmarkPlain,
  BookmarkCheck as BookmarkCheckPlain,
  BookOpen as BookOpenPlain,
  BookPlus as BookPlusPlain,
  ChevronLeft as ChevronLeftPlain,
  ChevronRight as ChevronRightPlain,
  CloudDownload as CloudDownloadPlain,
  Crown as CrownPlain,
  Flag as FlagPlain,
  GalleryVertical as GalleryVerticalPlain,
  Gauge as GaugePlain,
  Ghost as GhostPlain,
  Headphones as HeadphonesPlain,
  Heart as HeartPlain,
  Highlighter as HighlighterPlain,
  Languages as LanguagesPlain,
  LayoutGrid as LayoutGridPlain,
  Library as LibraryPlain,
  MessageCircle as MessageCirclePlain,
  Mic as MicPlain,
  MicOff as MicOffPlain,
  Minus as MinusPlain,
  Music as MusicPlain,
  Pause as PausePlain,
  Play as PlayPlain,
  Plus as PlusPlain,
  Repeat as RepeatPlain,
  Search as SearchPlain,
  Share2 as Share2Plain,
  Sun as SunPlain,
  TableOfContents as TableOfContentsPlain,
  Trash2 as Trash2Plain,
  Type as TypePlain,
  Upload as UploadPlain,
  Volume2 as Volume2Plain,
  VolumeX as VolumeXPlain,
  X as XPlain,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import type { ReactNode } from "react";

/**
 * The app's icons. Each one is the plain lucide icon, plus a Kiroween version: the same
 * shape with one small coloured Halloween detail (glowing eyes, a bat, a pumpkin, a slime
 * drip, Frankenstein stitches). Both are rendered and the page's look decides which shows
 * (see `.bc-icon-*` in globals.css), so switching themes needs no re-render. Shapes stay
 * the same, so every icon keeps its meaning.
 *
 * Accent coordinates are on lucide's 24 by 24 grid.
 */

const SLIME = "bc-slime";
const PUMPKIN = "bc-pumpkin";
const VIOLET = "bc-violet";

function Eyes({ x1, x2, y, r = 1.1 }: { x1: number; x2: number; y: number; r?: number }) {
  return (
    <>
      <circle className={SLIME} cx={x1} cy={y} r={r} />
      <circle className={SLIME} cx={x2} cy={y} r={r} />
    </>
  );
}

function Bat({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      className={VIOLET}
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0-.7L.45-1.9L.8-.9C1.9-1.9 3.5-2.3 5-1.5C4.1-1 3.9 0 4.1 1C3.3.4 2.4.6 2 1.4C1.6.6.8.6.4 1.6L0 1.1L-.4 1.6C-.8.6-1.6.6-2 1.4C-2.4.6-3.3.4-4.1 1C-3.9 0-4.1-1-5-1.5C-3.5-2.3-1.9-1.9-.8-.9L-.45-1.9Z"
    />
  );
}

function Pumpkin({ x, y, r = 2 }: { x: number; y: number; r?: number }) {
  return (
    <>
      <ellipse className={PUMPKIN} cx={x} cy={y} rx={r * 1.15} ry={r} />
      <path className={`${SLIME} bc-line`} d={`M${x} ${y - r}v-${r * 0.55}`} />
    </>
  );
}

function Drip({ x, y, length }: { x: number; y: number; length: number }) {
  return (
    <>
      <path className={`${SLIME} bc-line`} d={`M${x} ${y}v${length}`} />
      <circle className={SLIME} cx={x} cy={y + length + 0.4} r={1.05} />
    </>
  );
}

/** Short cross stitches, as on a mended seam. */
function Stitches({ d }: { d: string }) {
  return <path className={`${SLIME} bc-line`} d={d} />;
}

function spooky(Plain: LucideIcon, accent: ReactNode, name: string) {
  function Icon({ className, ...props }: LucideProps) {
    const base = className ? `${className} ` : "";
    return (
      <>
        <Plain {...props} className={`${base}bc-icon-plain`} />
        <Plain {...props} className={`${base}bc-icon-spooky`}>
          <g className="bc-accent">{accent}</g>
        </Plain>
      </>
    );
  }
  Icon.displayName = name;
  return Icon;
}

export const Search = spooky(
  SearchPlain,
  <>
    <ellipse className={SLIME} cx={8.6} cy={10.6} rx={0.9} ry={1.7} />
    <ellipse className={SLIME} cx={13.4} cy={10.6} rx={0.9} ry={1.7} />
  </>,
  "Search",
);
export const Library = spooky(LibraryPlain, <Bat x={19} y={2.8} s={0.78} />, "Library");
export const Heart = spooky(
  HeartPlain,
  <Stitches d="M12.6 7.2 10.9 10.2 13.1 12.6 11.6 16.2M10.2 8.6l2.6 1M10.9 12.2l2.8.2M10.6 15.3l2.4.6" />,
  "Heart",
);
export const MessageCircle = spooky(
  MessageCirclePlain,
  <>
    <Eyes x1={9.4} x2={14.6} y={10.8} />
    <circle className="bc-mouth" cx={12} cy={14.6} r={1} />
  </>,
  "MessageCircle",
);
export const Share2 = spooky(
  Share2Plain,
  <>
    <circle className={PUMPKIN} cx={18} cy={5} r={1.9} />
    <circle className={PUMPKIN} cx={6} cy={12} r={1.9} />
    <circle className={PUMPKIN} cx={18} cy={19} r={1.9} />
  </>,
  "Share2",
);
export const Bookmark = spooky(
  BookmarkPlain,
  <>
    <Drip x={9.5} y={3} length={4.2} />
    <Drip x={14.5} y={3} length={2.2} />
  </>,
  "Bookmark",
);
export const BookmarkCheck = spooky(BookmarkCheckPlain, <Drip x={16.4} y={3} length={2.6} />, "BookmarkCheck");
export const ChevronLeft = spooky(ChevronLeftPlain, <Pumpkin x={19.4} y={12.6} r={1.7} />, "ChevronLeft");
export const ChevronRight = spooky(ChevronRightPlain, <Pumpkin x={4.6} y={12.6} r={1.7} />, "ChevronRight");
export const GalleryVertical = spooky(
  GalleryVerticalPlain,
  <path className={`${VIOLET} bc-line`} d="M3.5 6.5l4 3.5M3.5 9.2l2 1.8M3.5 6.5l2.5 0" />,
  "GalleryVertical",
);
export const LayoutGrid = spooky(LayoutGridPlain, <Pumpkin x={17.5} y={7.1} r={1.8} />, "LayoutGrid");
export const BookOpen = spooky(BookOpenPlain, <Pumpkin x={7.2} y={11} r={1.6} />, "BookOpen");
export const Ghost = spooky(GhostPlain, <Eyes x1={9} x2={15} y={10.5} r={1.25} />, "Ghost");
export const Trash2 = spooky(Trash2Plain, <Drip x={17} y={6} length={3} />, "Trash2");
export const Upload = spooky(UploadPlain, <Bat x={19} y={3.4} s={0.78} />, "Upload");
export const BookPlus = spooky(BookPlusPlain, <Drip x={16.5} y={2} length={3} />, "BookPlus");
export const CloudDownload = spooky(
  CloudDownloadPlain,
  <path className={PUMPKIN} d="M20.6 2.2a3 3 0 1 0 2.2 4.6 2.4 2.4 0 1 1-2.2-4.6Z" />,
  "CloudDownload",
);
export const Flag = spooky(FlagPlain, <Bat x={12.2} y={8.6} s={0.7} />, "Flag");
export const X = spooky(XPlain, <Drip x={17.4} y={17.4} length={2.2} />, "X");
export const Crown = spooky(CrownPlain, <circle className={SLIME} cx={12} cy={12.2} r={1.5} />, "Crown");
export const Headphones = spooky(HeadphonesPlain, <Bat x={12} y={9} s={0.7} />, "Headphones");
export const Minus = spooky(MinusPlain, <Drip x={12} y={12} length={3.2} />, "Minus");
export const Plus = spooky(PlusPlain, <Drip x={18.5} y={12} length={3} />, "Plus");
export const Play = spooky(PlayPlain, <Drip x={6} y={19.2} length={1.6} />, "Play");
export const Pause = spooky(
  PausePlain,
  <>
    <Drip x={7.5} y={3} length={3.4} />
    <Drip x={16.5} y={3} length={1.8} />
  </>,
  "Pause",
);
export const Highlighter = spooky(
  HighlighterPlain,
  <ellipse className={SLIME} cx={5.6} cy={18.4} rx={1.5} ry={1.2} />,
  "Highlighter",
);
export const Languages = spooky(LanguagesPlain, <Bat x={19} y={4.2} s={0.8} />, "Languages");
export const TableOfContents = spooky(TableOfContentsPlain, <Pumpkin x={21} y={12.4} r={1.4} />, "TableOfContents");
export const Type = spooky(TypePlain, <Drip x={16.5} y={4} length={3.2} />, "Type");
export const Volume2 = spooky(Volume2Plain, <Drip x={11} y={19.6} length={1.4} />, "Volume2");
export const VolumeX = spooky(VolumeXPlain, <Drip x={11} y={19.6} length={1.4} />, "VolumeX");
export const AudioLines = spooky(
  AudioLinesPlain,
  <>
    <path className={`${PUMPKIN} bc-line bc-thick`} d="M10 3v18" />
    <ellipse className={PUMPKIN} cx={10} cy={1.3} rx={0.8} ry={1.2} />
  </>,
  "AudioLines",
);
export const Gauge = spooky(
  GaugePlain,
  <>
    <path className={`${PUMPKIN} bc-line bc-thick`} d="m12 14 4-4" />
    <circle className={PUMPKIN} cx={12} cy={14} r={1.4} />
  </>,
  "Gauge",
);
export const Music = spooky(
  MusicPlain,
  <>
    <circle className={PUMPKIN} cx={6} cy={18} r={1.9} />
    <circle className={PUMPKIN} cx={18} cy={16} r={1.9} />
  </>,
  "Music",
);
export const Sun = spooky(
  SunPlain,
  <path className={PUMPKIN} d="M10.2 10.2l.9 1.4h-1.8ZM13.8 10.2l.9 1.4h-1.8ZM9.6 13.1q2.4 1.9 4.8 0q-2.4.9-4.8 0Z" />,
  "Sun",
);
export const Repeat = spooky(RepeatPlain, <Bat x={12} y={12} s={0.95} />, "Repeat");
export const Mic = spooky(MicPlain, <Drip x={14.2} y={14.6} length={1.2} />, "Mic");
export const MicOff = spooky(MicOffPlain, <Drip x={14.2} y={14.6} length={1.2} />, "MicOff");
