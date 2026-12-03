/**
 * Things the figures use, from what the passage names: food and drink, tools, and small
 * belongings. Up to two appear beside the cast, so a passage about bread and tea puts a loaf
 * and a cup on the table. Deterministic, like the rest of the scene engine: the same words
 * always give the same things, and each one keeps the words that chose it.
 */
export type ItemId =
  | "apple"
  | "bread"
  | "cake"
  | "cup"
  | "bottle"
  | "basket"
  | "flowers"
  | "letter"
  | "key"
  | "candle"
  | "lantern"
  | "sword"
  | "knife"
  | "hammer"
  | "axe"
  | "pot"
  | "fish"
  | "hat"
  | "pumpkin"
  | "candy"
  | "coins"
  | "ring"
  | "map"
  | "skull";

const ITEMS: Array<[ItemId, string]> = [
  ["apple", "apple apples fruit fruits pear pears orange oranges plum plums cherries grapes berries"],
  ["bread", "bread loaf loaves bun buns biscuit biscuits"],
  ["cake", "cake cakes pie pies pudding tart tarts"],
  ["cup", "cup cups tea coffee mug teacup chocolate milk"],
  ["bottle", "bottle bottles wine ale beer brandy whisky potion flask"],
  ["basket", "basket baskets"],
  ["flowers", "flower flowers rose roses bouquet blossom blossoms lily lilies violets daisies"],
  ["letter", "letter letters envelope note notes"],
  ["key", "key keys"],
  ["candle", "candle candles"],
  ["lantern", "lantern lanterns lamp lamps torch"],
  ["sword", "sword swords blade sabre rapier"],
  ["knife", "knife knives dagger"],
  ["hammer", "hammer hammers anvil tools nails"],
  ["axe", "axe axes hatchet"],
  ["pot", "pot pots kettle soup stew porridge broth cauldron"],
  ["fish", "fish fishes trout salmon herring"],
  ["hat", "hat hats bonnet cap"],
  ["pumpkin", "pumpkin pumpkins"],
  ["candy", "candy candies sweets sweet lollipop toffee sugarplum"],
  ["coins", "coin coins gold guineas money purse shilling shillings"],
  ["ring", "ring rings"],
  ["map", "map maps chart"],
  ["skull", "skull skulls bones"],
];

const LOOKUP = new Map<string, ItemId>(ITEMS.flatMap(([id, terms]) => terms.split(" ").map((t) => [t, id] as const)));
const MAX_ITEMS = 2;

export interface ItemHit {
  item: ItemId;
  terms: string[];
}

/** The things a passage names, most mentioned first (then first mentioned), at most two. */
export function pickItems(text: string): ItemHit[] {
  const found = new Map<ItemId, { count: number; first: number; terms: Set<string> }>();
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  words.forEach((word, position) => {
    const item = LOOKUP.get(word);
    if (!item) return;
    // "sweet" is mostly a feeling ("a sweet smile"); count it only next to another candy word.
    if (word === "sweet" && !found.has("candy")) return;
    const hit = found.get(item) ?? { count: 0, first: position, terms: new Set<string>() };
    hit.count++;
    hit.terms.add(word);
    found.set(item, hit);
  });
  return [...found.entries()]
    .sort((a, b) => b[1].count - a[1].count || a[1].first - b[1].first)
    .slice(0, MAX_ITEMS)
    .map(([item, hit]) => ({ item, terms: [...hit.terms] }));
}
