import { describe, expect, it } from "vitest";
import type { CatalogBook } from "@/lib/catalog/store";
import { forChildren } from "./shelves";

const book = (subjects: string[]) => ({ subjects }) as unknown as CatalogBook;

describe("forChildren", () => {
  it("takes books written for children", () => {
    expect(forChildren(book(["Ghosts -- Juvenile fiction"]))).toBe(true);
    expect(forChildren(book(["Fairy tales -- Germany"]))).toBe(true);
    expect(forChildren(book(["Children & Young Adult Reading"]))).toBe(true);
  });

  it("leaves out books that are only about children, or not for them", () => {
    expect(forChildren(book(["Children -- Fiction", "Ghost stories", "Horror"]))).toBe(false);
    expect(forChildren(book(["Juvenile fiction", "Murder -- Fiction"]))).toBe(false);
  });
});
