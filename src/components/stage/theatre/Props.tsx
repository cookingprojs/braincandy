import type { ItemId } from "@/lib/perform/items";
import type { AccentId, PerformanceAction } from "@/lib/scene/mapping";
import styles from "./theatre.module.css";

/**
 * Set pieces and the signature accent. Props give an action its place (a bench to sit on,
 * a desk to write at, a boat to sail in); the accent is the one small coloured detail of
 * each performance. Coordinates are stage units: the floor is at y = 40.
 */

/** The piece of set an action needs, placed under or beside the cast. */
export function SetPiece({
  action,
  start,
  end,
  bounds = [4, 96],
}: {
  action: PerformanceAction;
  start: number;
  end: number;
  /** The stage's left and right limits for side props. The director's cast is centred on 0 and has none. */
  bounds?: [number, number];
}) {
  switch (action) {
    case "read":
      return (
        <g>
          <path className={styles.set} d={`M${start - 5} 35h${end - start + 10}M${start - 3} 35v5M${end + 3} 35v5`} />
          <path className={`${styles.accent}`} d={`M${start + 4.6} 26.8l2.2 0.9l2.2 -0.9v2.6l-2.2 0.9l-2.2 -0.9z`} />
        </g>
      );
    case "sit":
    case "warm":
      return (
        <path className={styles.set} d={`M${start - 5} 35h${end - start + 10}M${start - 3} 35v5M${end + 3} 35v5`} />
      );
    case "write":
      return (
        <g>
          <path className={styles.set} d={`M${start - 4} 35h7M${start - 3} 35v5`} />
          <path className={styles.set} d={`M${start + 4} 30.5h11M${start + 6} 30.5v9.5M${start + 13} 30.5v9.5`} />
          <path className={styles.paper} d={`M${start + 7} 30.3l5 -0.6`} />
          <path className={`${styles.ink} ${styles.writing}`} d={`M${start + 7.4} 29.6q1 -0.6 2 0t2 -0.2`} />
        </g>
      );
    case "sleep":
      return (
        <g>
          <path className={styles.set} d={`M${start - 3} 40.5h30`} />
          <path className={styles.set} d={`M${start + 20} 40.2q3.5 -3 7 0z`} />
          <text className={styles.zzz} x={start + 24} y="31">
            z
          </text>
          <text className={`${styles.zzz} ${styles.zzzLate}`} x={start + 26} y="28">
            z
          </text>
        </g>
      );
    case "sail":
      return (
        <g className={styles.waves}>
          <path className={styles.set} d={`M${start - 10} 40q3 -2 6 0t6 0t6 0t6 0t6 0t6 0t6 0t6 0`} />
        </g>
      );
    case "climb":
      return <path className={styles.set} d={`M${start - 14} 40L${end + 22} 22`} />;
    case "kneel":
    case "mourn":
      return <path className={styles.set} d={`M${start - 6} 40h${end - start + 12}`} />;
    // Quiet scenes get a little place to happen in, beside the cast, never in front of it.
    case "stand":
    case "wait": {
      const x = Math.min(bounds[1], end + 9);
      return (
        <g>
          <path className={styles.set} d={`M${x} 40V20M${x - 2.5} 20h5`} />
          <circle className={`${styles.accent} ${styles.glow}`} cx={x} cy="21.6" r="1.3" />
        </g>
      );
    }
    case "gaze":
    case "stargaze": {
      const x = Math.max(bounds[0], start - 10);
      return <path className={styles.set} d={`M${x} 40V26m0 5l-4-4m4 1l4-5m-4 11l-3-2M${x - 6} 40h12`} />;
    }
    case "talk":
    case "gather":
      return (
        <path
          className={styles.set}
          d={`M${start - 8} 33h${end - start + 16}M${start - 8} 36.5h${end - start + 16}${Array.from(
            { length: Math.max(2, Math.round((end - start + 16) / 6)) + 1 },
            (_, i) => `M${start - 8 + i * 6} 31v9`,
          ).join("")}`}
        />
      );
    case "umbrella":
      return <path className={styles.set} d={`M${start - 6} 40.5h5M${end + 2} 40.8h7`} opacity="0.6" />;
    // A door just ahead of the one who knocks, with a knocker.
    case "knock":
      return (
        <g>
          <path className={styles.set} d={`M${end + 4.5} 40V19h8v21`} />
          <path className={styles.set} d={`M${end + 6} 21.5h5v16h-5z`} opacity="0.6" />
          <circle className={`${styles.accent}`} cx={end + 6.6} cy="30" r="0.8" />
        </g>
      );
    // A bench, and a table ahead with a plate on it.
    case "eat":
      return (
        <g>
          <path className={styles.set} d={`M${start - 5} 35h${end - start + 10}M${start - 3} 35v5M${end + 3} 35v5`} />
          <path className={styles.set} d={`M${end + 2} 30.5h10M${end + 3.5} 30.5v9.5M${end + 10.5} 30.5v9.5`} />
          <path className={styles.paper} d={`M${end + 4.5} 30.2q2.5 1.4 5 0`} />
        </g>
      );
    // A bush to hide behind, in front of the crouching figure.
    case "hide":
      return (
        <path
          fill="#2f5a3a"
          opacity="0.92"
          d={`M${start - 4} 40.5c-1-4 1-6 3-6 0-3 3-4 5-3 1-2 4-2 5 0 3-1 5 2 4 5 2 1 2 3 1 4z`}
        />
      );
    default:
      return null;
  }
}

/** The boat sways with its crew, so it is drawn inside the group that rocks. */
export function Boat({ start, end }: { start: number; end: number }) {
  return <path className={styles.set} d={`M${start - 7} 35h${end - start + 14}l-3 4h${-(end - start + 8)}z`} />;
}

/** A small fire in front of seated figures, for warming hands. */
export function Fire({ x }: { x: number }) {
  return (
    <g>
      <path className={styles.set} d={`M${x - 3} 40l6 -1.5M${x - 3} 38.5l6 1.5`} />
      <path className={`${styles.accent} ${styles.flicker}`} d={`M${x} 31c2 3 3 5 0 7.5c-3 -2.5 -2 -4.5 0 -7.5z`} />
    </g>
  );
}

export function Accent({ accent, x, action }: { accent: AccentId; x: number; action: PerformanceAction }) {
  switch (accent) {
    case "heart":
      return (
        <path
          className={`${styles.accent} ${styles.heart}`}
          d={`M${x} 12c-2 -3 -6 -1 -4 2l4 4 4 -4c2 -3 -2 -5 -4 -2z`}
        />
      );
    case "umbrella":
      // Held above the first figure's raised hand.
      return action === "umbrella" ? (
        <g className={styles.accent}>
          <path d={`M${x - 6} 10.5a7 5 0 0 1 14 0z`} />
          <path className={styles.handle} d={`M${x + 1} 10.5v6`} />
        </g>
      ) : null;
    case "lantern":
    case "candle":
      return (
        <g className={`${styles.accent} ${styles.glow} ${styles.flicker}`}>
          <circle cx={x + 10} cy="27" r="1.4" />
          <circle cx={x + 10} cy="27" r="4" opacity="0.2" />
        </g>
      );
    case "flame":
      return null; // The fire set piece carries the flame.
    case "bird":
      return <path className={`${styles.accentLine} ${styles.bird}`} d={`M${x + 14} 6q3 -3 6 0q3 -3 6 0`} />;
    case "leaf":
      return (
        <path className={`${styles.accent} ${styles.leafFall}`} d={`M${x + 12} 4c4 0 6 3 6 6c-4 0 -6 -3 -6 -6z`} />
      );
    case "moon":
      return <circle className={`${styles.accent} ${styles.glow}`} cx={x + 18} cy="6" r="2.6" />;
  }
}

/** How each thing moves, so it looks alive: a bob, a sway, a glint, a flop. */
const ITEM_MOTION: Partial<Record<ItemId, string>> = {
  apple: "itemBob",
  bread: "itemBreathe",
  cake: "itemBreathe",
  basket: "itemBob",
  flowers: "itemSway",
  coins: "itemGlint",
  key: "itemGlint",
  ring: "itemGlint",
  sword: "itemGlint",
  knife: "itemGlint",
  fish: "itemFlop",
  bottle: "itemGlint",
  pumpkin: "itemGlow",
  candy: "itemBob",
  hat: "itemTip",
  map: "itemBreathe",
  skull: "itemTip",
  letter: "itemFlutter",
  hammer: "itemTip",
  axe: "itemTip",
};

const ITEM_SCALE = 1.4;

/** One thing, its base at y, drawn with its own colours and its own little motion. */
function Item({ item, x, y, outdoors }: { item: ItemId; x: number; y: number; outdoors: boolean }) {
  const motion = ITEM_MOTION[item];
  // Drawn a little larger than life on the stage, so they read at a glance.
  return (
    <g transform={`translate(${x} ${y}) scale(${ITEM_SCALE}) translate(${-x} ${-y})`}>
      <g className={motion ? styles[motion] : undefined}>
        <ItemDrawing item={item} x={x} y={y} outdoors={outdoors} />
      </g>
    </g>
  );
}

function ItemDrawing({ item, x, y, outdoors }: { item: ItemId; x: number; y: number; outdoors: boolean }) {
  const line = styles.itemLine;
  switch (item) {
    case "apple":
      return (
        <g>
          <circle cx={x} cy={y - 1.8} r="1.8" fill="#e0453a" />
          <path className={line} d={`M${x} ${y - 3.5}l.5-1`} />
          <path d={`M${x + 0.4} ${y - 4.2}q1.2-.4 1.4.4q-1 .3-1.4-.4z`} fill="#5fae4a" />
        </g>
      );
    case "bread":
      return <path d={`M${x - 2.6} ${y}q0-3 2.6-3t2.6 3z`} fill="#d29452" stroke="#8a5a2b" strokeWidth="0.4" />;
    case "cake":
      return (
        <g>
          <path d={`M${x - 2.4} ${y}v-2.6h4.8v2.6z`} fill="#f2c7d6" />
          <path d={`M${x - 2.4} ${y - 2.6}h4.8`} stroke="#fff4f8" strokeWidth="0.8" />
          <circle cx={x} cy={y - 3.3} r="0.6" fill="#e0453a" />
        </g>
      );
    case "cup":
      return (
        <g>
          <path d={`M${x - 1.7} ${y - 2.9}h3.4l-.4 2.9h-2.6z`} fill="#f7f1e3" />
          <path d={`M${x - 1.5} ${y - 2.6}h3`} stroke="#7a4a24" strokeWidth="0.6" />
          <path d={`M${x - 1.6} ${y - 1.4}h3.1`} stroke="#c23a3a" strokeWidth="0.5" />
          <path d={`M${x + 1.6} ${y - 2.3}q1.3.2.9 1.4`} fill="none" stroke="#f7f1e3" strokeWidth="0.5" />
          <path className={styles.steam} d={`M${x - 0.4} ${y - 3.6}q.6-.8 0-1.6M${x + 0.6} ${y - 3.6}q.6-.8 0-1.6`} />
        </g>
      );
    case "bottle":
      return (
        <path d={`M${x - 1} ${y}v-3.2l.5-.8v-1.4h1v1.4l.5.8v3.2z`} fill="#3f8a5a" stroke="#1f4a2e" strokeWidth="0.3" />
      );
    case "basket":
      return (
        <g>
          <path d={`M${x - 2.6} ${y - 2}h5.2l-.7 2h-3.8z`} fill="#b07a3e" />
          <path className={line} d={`M${x - 2} ${y - 2}q2-3 4 0`} />
          <circle cx={x - 0.8} cy={y - 2.4} r="0.7" fill="#e0453a" />
        </g>
      );
    case "flowers":
      if (outdoors)
        return (
          <g>
            {[-2.4, 0, 2.4].map((dx, i) => (
              <g key={dx}>
                <path d={`M${x + dx} ${y}v-${4 + (i % 2) * 1.2}`} stroke="#4f8f3a" strokeWidth="0.45" />
                <path d={`M${x + dx} ${y - 1.4}q1 -.6 1.3 .2`} fill="#5fae4a" />
                <circle cx={x + dx} cy={y - 4.4 - (i % 2) * 1.2} r="0.95" fill={["#ff7fa8", "#ffd36b", "#c08bff"][i]} />
                <circle cx={x + dx} cy={y - 4.4 - (i % 2) * 1.2} r="0.35" fill="#fff4dc" />
              </g>
            ))}
            <path d={`M${x - 3.6} ${y}q3.6-1.4 7.2 0`} fill="#3f7a32" />
          </g>
        );
      return (
        <g>
          <path className={line} d={`M${x} ${y}v-3M${x - 1} ${y}l-.6-2.4M${x + 1} ${y}l.6-2.4`} />
          <circle cx={x} cy={y - 3.6} r="0.9" fill="#ff7fa8" />
          <circle cx={x - 1.7} cy={y - 2.8} r="0.8" fill="#ffd36b" />
          <circle cx={x + 1.7} cy={y - 2.8} r="0.8" fill="#c08bff" />
        </g>
      );
    case "letter":
      return (
        <g>
          <path d={`M${x - 2.2} ${y}v-2.6h4.4v2.6z`} fill="#f7f1e3" />
          <path d={`M${x - 2.2} ${y - 2.6}l2.2 1.5 2.2-1.5`} fill="none" stroke="#b9a98a" strokeWidth="0.35" />
          <circle cx={x} cy={y - 0.9} r="0.45" fill="#c23a3a" />
        </g>
      );
    case "key":
      return (
        <g>
          <circle cx={x - 1.4} cy={y - 0.8} r="0.8" fill="none" stroke="#e8b84a" strokeWidth="0.55" />
          <path
            d={`M${x - 0.6} ${y - 0.8}h2.6M${x + 1.4} ${y - 0.8}v.8M${x + 0.7} ${y - 0.8}v.6`}
            stroke="#e8b84a"
            strokeWidth="0.55"
          />
        </g>
      );
    case "candle":
      return (
        <g>
          <path d={`M${x - 0.6} ${y}v-2.8h1.2v2.8z`} fill="#f7f1e3" />
          <path className={styles.flicker} d={`M${x} ${y - 4.4}q.8 .8 0 1.4q-.8-.6 0-1.4z`} fill="#ffb84d" />
        </g>
      );
    case "lantern":
      return (
        <g>
          <path d={`M${x - 1.3} ${y}v-3.2h2.6v3.2z`} fill="#3a2a1a" />
          <path d={`M${x - 0.9} ${y - 0.4}v-2.4h1.8v2.4z`} fill="#ffd36b" opacity="0.85" />
          <path d={`M${x - 0.6} ${y - 3.2}q.6-1.1 1.2 0`} fill="none" stroke="#b88a3a" strokeWidth="0.45" />
          <circle className={styles.flicker} cx={x} cy={y - 1.6} r="0.6" fill="#fff4dc" />
          <circle className={styles.itemGlow} cx={x} cy={y - 1.6} r="2.6" fill="#ffd36b" opacity="0.18" />
        </g>
      );
    case "sword":
      return (
        <g>
          <path d={`M${x - 3} ${y - 0.6}h4.6`} stroke="#c8d2e0" strokeWidth="0.6" />
          <path d={`M${x + 1.6} ${y - 1.6}v2M${x + 1.6} ${y - 0.6}h1.4`} stroke="#b88a3a" strokeWidth="0.6" />
        </g>
      );
    case "knife":
      return (
        <g>
          <path d={`M${x - 2} ${y - 0.4}h2.6`} stroke="#c8d2e0" strokeWidth="0.5" />
          <path d={`M${x + 0.6} ${y - 0.4}h1.6`} stroke="#6a4a2a" strokeWidth="0.7" />
        </g>
      );
    case "hammer":
      return (
        <g>
          <path d={`M${x - 2} ${y - 0.4}l3.2-2.2`} stroke="#8a5a2b" strokeWidth="0.6" />
          <path d={`M${x + 0.4} ${y - 3.4}l1.6 2.2.8-.6-1.6-2.2z`} fill="#8b95a5" />
        </g>
      );
    case "axe":
      return (
        <g>
          <path d={`M${x - 2.2} ${y - 0.3}l3.6-2.8`} stroke="#8a5a2b" strokeWidth="0.6" />
          <path d={`M${x + 0.8} ${y - 3.6}q2 0 1.8 2.2l-1.2-.4z`} fill="#8b95a5" />
        </g>
      );
    case "pot":
      return (
        <g>
          <path d={`M${x - 2.2} ${y - 2.6}h4.4l-.4 2.6h-3.6z`} fill="#3a3f4a" />
          <path className={styles.steam} d={`M${x - 0.8} ${y - 3.4}q.6-.8 0-1.6M${x + 0.8} ${y - 3.4}q.6-.8 0-1.6`} />
        </g>
      );
    case "fish":
      return <path d={`M${x - 2.4} ${y - 1}q2.4-2 4.2 0q-1.8 2-4.2 0zm4.2 0l1-1v2z`} fill="#8fb6d8" />;
    case "hat":
      return (
        <g>
          <path d={`M${x - 2.6} ${y}h5.2`} stroke="#2a2a33" strokeWidth="0.8" />
          <path d={`M${x - 1.4} ${y}v-2.6h2.8v2.6z`} fill="#2a2a33" />
          <path d={`M${x - 1.4} ${y - 0.9}h2.8`} stroke="#c23a3a" strokeWidth="0.5" />
        </g>
      );
    case "pumpkin":
      return (
        <g>
          <ellipse cx={x} cy={y - 1.6} rx="2.2" ry="1.6" fill="#e86f12" />
          <path d={`M${x} ${y - 3.2}v-.9`} stroke="#4a7a2a" strokeWidth="0.6" />
        </g>
      );
    case "candy":
      return (
        <g>
          <path d={`M${x - 2.4} ${y - 1.4}l1-.8v1.6zM${x + 2.4} ${y - 1.4}l-1-.8v1.6z`} fill="#7b3fe4" />
          <ellipse cx={x} cy={y - 1.4} rx="1.5" ry="1.1" fill="#ff8a1f" />
        </g>
      );
    case "coins":
      return (
        <g fill="#e8b84a" stroke="#a7801f" strokeWidth="0.25">
          <ellipse cx={x - 0.9} cy={y - 0.4} rx="1.3" ry="0.5" />
          <ellipse cx={x + 0.6} cy={y - 0.9} rx="1.3" ry="0.5" />
          <ellipse cx={x - 0.2} cy={y - 1.5} rx="1.3" ry="0.5" />
        </g>
      );
    case "ring":
      return (
        <g>
          <circle cx={x} cy={y - 1.2} r="1" fill="none" stroke="#e8b84a" strokeWidth="0.5" />
          <circle cx={x} cy={y - 2.3} r="0.45" fill="#9cdcff" />
        </g>
      );
    case "map":
      return (
        <g>
          <path d={`M${x - 2.6} ${y}v-2.4l1.7.4 1.8-.4 1.7.4v2.4l-1.7-.4-1.8.4z`} fill="#e9d9a8" />
          <path
            d={`M${x - 1.4} ${y - 1.2}l1 .4 1-.6`}
            stroke="#c23a3a"
            strokeWidth="0.35"
            fill="none"
            strokeDasharray="0.4 0.3"
          />
        </g>
      );
    case "skull":
      return (
        <g>
          <path d={`M${x - 1.5} ${y - 0.5}a1.6 1.6 0 1 1 3 0v.5h-3z`} fill="#ece6d6" />
          <circle cx={x - 0.6} cy={y - 1.3} r="0.35" fill="#2a2a33" />
          <circle cx={x + 0.6} cy={y - 1.3} r="0.35" fill="#2a2a33" />
        </g>
      );
  }
}

/** Actions with something already on their left (a tree, a slope), so the table goes on the right. */
export const TABLE_ON_RIGHT = new Set<PerformanceAction>(["gaze", "stargaze", "climb", "kneel", "mourn"]);

/**
 * The things the passage names, on a small table beside the cast (or on the ground for a
 * journey), never in front of the figures. Drawn in the theatre's units, floor at 40.
 */
export function ItemTable({
  items,
  start,
  end,
  action,
  bounds = [6, 94],
  outdoors = false,
}: {
  items: ItemId[];
  start: number;
  end: number;
  action: PerformanceAction;
  /** Outside there is no table: things sit on the ground, and flowers grow from it. */
  outdoors?: boolean;
  /** The stage's left and right limits for the table. The director's cast is centred on 0 and has none. */
  bounds?: [number, number];
}) {
  if (items.length === 0) return null;
  const right = TABLE_ON_RIGHT.has(action);
  const x = right ? Math.min(bounds[1], end + 11) : Math.max(bounds[0], start - 12);
  const travelling = action === "walk" || action === "run" || action === "sail" || action === "fly";
  const onGround = travelling || outdoors;
  const top = onGround ? 40 : 33.5;
  const spots = items.length === 1 ? [x] : [x - 3.6, x + 3.6];
  return (
    <g className={styles.items}>
      {onGround ? null : (
        <path className={styles.set} d={`M${x - 7.5} ${top}h15M${x - 6.5} ${top}v6.5M${x + 6.5} ${top}v6.5`} />
      )}
      {items.map((item, i) => (
        <Item key={item} item={item} x={spots[i]!} y={top - 0.4} outdoors={onGround} />
      ))}
    </g>
  );
}
