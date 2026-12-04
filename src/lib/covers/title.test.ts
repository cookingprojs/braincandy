import { describe, expect, it } from "vitest";
import { spokenTitleLine } from "./title";

describe("spokenTitleLine", () => {
  it("reads the author without life dates or roles", () => {
    expect(spokenTitleLine("Adventures of Sherlock Holmes", "Arthur Conan Doyle 1859-1930 author")).toBe(
      "Adventures of Sherlock Holmes. By Arthur Conan Doyle.",
    );
    expect(spokenTitleLine("English fairy tales", "Joseph Jacobs ed.")).toBe("English fairy tales. By Joseph Jacobs.");
    expect(spokenTitleLine("Dracula", "Bram Stoker")).toBe("Dracula. By Bram Stoker.");
    expect(spokenTitleLine("A book of ghosts", "S. Baring-Gould")).toBe("A book of ghosts. By S. Baring-Gould.");
    expect(spokenTitleLine("Emma", "Austen, Jane, 1775-1817")).toBe("Emma. By Austen, Jane.");
  });
});
