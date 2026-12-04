/**
 * Stage planner for Perform mode. Decides where the passage text and the figures go for a
 * given screen, so the layout follows the stage instead of a fixed column, and nothing ever
 * overlaps. Pure: the same inputs always give the same plan, which keeps it testable.
 */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StagePlan {
  text: Box;
  /** Null when there are no figures or no room for them; the text always comes first. */
  figures: Box | null;
}

export interface PlanInput {
  width: number;
  height: number;
  /** Space kept clear at the top (toolbar) and bottom (controls). */
  reserveTop: number;
  reserveBottom: number;
  /** Space kept clear at each side (the open curtains). */
  reserveSide?: number;
  hasFigures: boolean;
  /** Which side the figures stand on in wide layouts. Alternating gives the stage some life. */
  side: "left" | "right";
  /** Number of words in the passage. Long passages get a wider text area. */
  words: number;
  /**
   * Shots that use height (a fall, a flight, a climb). On phones their stage goes above the
   * text instead of below it, so a fall can start high on the screen.
   */
  tall?: boolean;
  /**
   * Keep the text in the middle on wide screens too, the cast on the floor below it (kids'
   * books, whose bright pictures make a side column of text look small).
   */
  centered?: boolean;
}

const BASE_MARGIN = 24;

/** Width of each open curtain at the stage sides; matches `.open .panel` in Curtains.module.css. */
export function curtainFrameWidth(stageWidth: number): number {
  return Math.min(72, Math.max(10, stageWidth * 0.05));
}
const GAP = 24;
/** Text never gets narrower than this, or shorter than this, so it stays comfortable to read. */
export const MIN_TEXT_WIDTH = 240;
export const MIN_TEXT_HEIGHT = 160;
/** The widest comfortable line for reading, in pixels. */
const MAX_TEXT_WIDTH = 680;
const MIN_FIGURES = { width: 140, height: 60 };
/** Height to width of the figure theatre's floor strip on phones. */
const CAST_ASPECT = 0.44;
/** Share of a phone's usable height given to a tall shot above the text. */
const TALL_SHARE = 0.4;

function centeredText(input: PlanInput, top: number, bottom: number, margin: number): Box {
  const width = Math.min(MAX_TEXT_WIDTH, input.width - margin * 2);
  return { x: (input.width - width) / 2, y: top, width, height: Math.max(0, bottom - top) };
}

export function planStage(input: PlanInput): StagePlan {
  const MARGIN = Math.max(BASE_MARGIN, (input.reserveSide ?? 0) + 12);
  const top = input.reserveTop + BASE_MARGIN / 2;
  const bottom = input.height - input.reserveBottom - BASE_MARGIN / 2;
  const usable = bottom - top;
  const wide = input.width >= 900 && input.width > input.height;

  if (!input.hasFigures) return { text: centeredText(input, top, bottom, MARGIN), figures: null };

  if (wide && !input.centered) {
    // Text on one side; the whole other side, top to bottom, is the cast's stage.
    const textWidth = Math.min(MAX_TEXT_WIDTH, Math.round(input.width * (input.words > 45 ? 0.52 : 0.44)));
    const room = input.width - MARGIN * 2 - GAP - textWidth;
    if (room >= MIN_FIGURES.width) {
      const figuresX = input.side === "left" ? MARGIN : input.width - MARGIN - room;
      const textX = input.side === "left" ? MARGIN + room + GAP : MARGIN;
      return {
        text: { x: textX, y: top, width: textWidth, height: usable },
        figures: { x: figuresX, y: top, width: room, height: usable },
      };
    }
  }

  // Phones, tall shots: the cast's stage above, the text below.
  if (input.tall) {
    const stageHeight = Math.round(usable * TALL_SHARE);
    const textTop = top + stageHeight + GAP;
    if (stageHeight >= MIN_FIGURES.height && bottom - textTop >= MIN_TEXT_HEIGHT) {
      return {
        text: centeredText(input, textTop, bottom, MARGIN),
        figures: { x: MARGIN, y: top, width: input.width - MARGIN * 2, height: stageHeight },
      };
    }
  }

  // Phones: text above, the cast on the floor below it.
  const figuresHeight = Math.min(Math.round(input.height * 0.24), Math.round((input.width - MARGIN * 2) * CAST_ASPECT));
  const textBottom = bottom - figuresHeight - GAP;
  if (figuresHeight < MIN_FIGURES.height || textBottom - top < MIN_TEXT_HEIGHT) {
    return { text: centeredText(input, top, bottom, MARGIN), figures: null };
  }
  const figuresWidth = Math.min(input.width - MARGIN * 2, Math.round(figuresHeight / CAST_ASPECT));
  return {
    text: centeredText(input, top, textBottom, MARGIN),
    figures: {
      x: (input.width - figuresWidth) / 2,
      y: bottom - figuresHeight,
      width: figuresWidth,
      height: figuresHeight,
    },
  };
}

export function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/**
 * About how many words fit in a text box at a text size, with room to spare, so a passage
 * never needs scrolling. Based on average English word length; the stage also shrinks text
 * slightly if a rare long sentence still overflows.
 */
export function passageCapacity(box: Box, fontPx: number, lineHeight: number): number {
  const padding = 48;
  const charsPerLine = Math.max(1, (box.width - padding) / (fontPx * 0.5));
  const lines = Math.max(1, (box.height - padding) / (fontPx * lineHeight));
  return Math.max(12, Math.min(90, Math.floor(((charsPerLine * lines) / 6) * 0.8)));
}
