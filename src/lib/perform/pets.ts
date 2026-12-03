/** Animals the stage can show beside the cast, when the passage has them. */
export type PetId = "dog" | "cat" | "bird" | "rabbit";

const PETS: Array<[PetId, string]> = [
  ["dog", "dog dogs puppy puppies hound hounds spaniel terrier mastiff collie"],
  ["cat", "cat cats kitten kittens tabby"],
  ["bird", "bird birds parrot sparrow sparrows robin canary finch thrush"],
  ["rabbit", "rabbit rabbits bunny hare hares"],
];

const LOOKUP = new Map<string, PetId>(PETS.flatMap(([id, terms]) => terms.split(" ").map((t) => [t, id] as const)));

export interface PetHit {
  pet: PetId;
  terms: string[];
}

/**
 * The animal a passage has, if any: the most mentioned (then the first mentioned), one at
 * most, so the stage stays small. Whole words only, so "category" is not a cat.
 */
export function pickPet(text: string): PetHit | null {
  const found = new Map<PetId, { count: number; first: number; terms: Set<string> }>();
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  words.forEach((word, position) => {
    const pet = LOOKUP.get(word);
    if (!pet) return;
    const hit = found.get(pet) ?? { count: 0, first: position, terms: new Set<string>() };
    hit.count++;
    hit.terms.add(word);
    found.set(pet, hit);
  });
  const best = [...found.entries()].sort((a, b) => b[1].count - a[1].count || a[1].first - b[1].first)[0];
  return best ? { pet: best[0], terms: [...best[1].terms] } : null;
}
