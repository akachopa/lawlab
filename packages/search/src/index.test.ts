import { describe, expect, it } from "vitest";
import { hybridSearch, rewriteQuery } from "./index";

describe("hybrid search", () => {
  it("ranks the matching article higher", () => {
    const hits = hybridSearch(
      "syarat sah perjanjian",
      [
        { id: "a", text: "Syarat sahnya perjanjian meliputi kesepakatan dan kecakapan" },
        { id: "b", text: "Ketentuan pidana pencurian" },
      ],
      (item) => item.text,
    );
    expect(hits[0]?.item.id).toBe("a");
  });

  it("expands wanprestasi synonyms", () => {
    expect(rewriteQuery("dasar hukum wanprestasi")).toContain("1243");
  });
});
