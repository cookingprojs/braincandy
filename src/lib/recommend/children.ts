import type { CatalogBook } from "@/lib/catalog/store";

/**
 * Books written for children, by their library subjects. "Children -- Fiction" means a book
 * about children (The Turn of the Screw), so only subjects that mean "for children" count.
 */
const FOR_CHILDREN =
  /juvenile (fiction|literature|poetry)|children's (literature|stories|poetry|books)|children & young adult|nursery rhymes|picture books|fairy tales/i;
/** Never on a children's shelf, whatever else the subjects say. */
const NOT_FOR_CHILDREN = /erotic|sexual|murder|serial killers|torture/i;
export function forChildren(book: CatalogBook): boolean {
  const subjects = book.subjects.join(" ; ");
  return FOR_CHILDREN.test(subjects) && !NOT_FOR_CHILDREN.test(subjects);
}
