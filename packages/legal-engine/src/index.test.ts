import { describe, expect, it } from "vitest";
import {
  analyzeContractText,
  composeGroundedAnswer,
  detectMissingClauses,
  evaluateCaseAnswer,
  interpolateTemplate,
  validateCitation,
  type LegalArticleRecord,
} from "./index";

const pasal1320: LegalArticleRecord = {
  id: "art-1320",
  regulationId: "reg-kuhper",
  regulationTitle: "Kitab Undang-Undang Hukum Perdata",
  regulationNumber: "KUHPerdata",
  year: 1847,
  kind: "kitab",
  articleNo: "Pasal 1320",
  heading: "Syarat sahnya perjanjian",
  text: "Supaya terjadi persetujuan yang sah, perlu dipenuhi empat syarat: kesepakatan, kecakapan, suatu pokok persoalan, dan suatu sebab yang tidak terlarang.",
  officialUrl: "https://www.hukumonline.com/",
  isDemo: true,
  slug: "kuhperdata",
};

describe("citation validation", () => {
  it("rejects invented citations without article and ids", () => {
    expect(validateCitation({ title: "UU Palsu", article: "Pasal 999" })).toBeNull();
  });

  it("accepts complete citations", () => {
    const citation = validateCitation({
      citation_id: "c1",
      document_id: "d1",
      article: "Pasal 1320",
      confidence: 0.8,
      title: "KUHPerdata",
      isDemo: true,
    });
    expect(citation?.verified).toBe(true);
    expect(citation?.label).toBe("Needs Verification");
  });
});

describe("grounded research", () => {
  it("does not invent sources when nothing matches", () => {
    const answer = composeGroundedAnswer({
      query: "xyzzy antariksa fiktif 9999",
      articles: [pasal1320],
      decisions: [],
    });
    expect(answer.sources).toHaveLength(0);
    expect(answer.warning).toContain("belum ditemukan");
  });

  it("cites only retrieved articles", () => {
    const answer = composeGroundedAnswer({
      query: "Apa syarat sah perjanjian menurut KUHPerdata?",
      articles: [pasal1320],
      decisions: [],
    });
    expect(answer.sources[0]?.article).toBe("Pasal 1320");
    expect(answer.dasarHukum.join(" ")).toContain("1320");
  });
});

describe("case evaluation", () => {
  it("scores higher when issues and basis are present", () => {
    const weak = evaluateCaseAnswer({
      answer: "Menurut saya penjual salah.",
      selectedIssues: [],
      expectedIssues: ["Wanprestasi", "Cacat kehendak"],
      expectedBasis: ["Pasal 1320", "Pasal 1243"],
      facts: "A menjual motor ke B",
      discussion: "Pembahasan",
    });
    const strong = evaluateCaseAnswer({
      answer:
        "Isu utamanya adalah wanprestasi karena B tidak membayar. Dasarnya Pasal 1243 KUHPerdata. Selain itu syarat sah Pasal 1320 perlu diuji. Karena objek sudah diserahkan, B wajib membayar sehingga A dapat menuntut ganti rugi.",
      selectedIssues: ["Wanprestasi"],
      expectedIssues: ["Wanprestasi", "Cacat kehendak"],
      expectedBasis: ["Pasal 1320", "Pasal 1243"],
      facts: "A menjual motor ke B",
      discussion: "Pembahasan",
    });
    expect(strong.score).toBeGreaterThan(weak.score);
    expect(strong.missedIssues).toContain("Cacat kehendak");
  });
});

describe("drafting helpers", () => {
  it("interpolates fields and detects missing clauses", () => {
    expect(interpolateTemplate("Pihak {{nama}}", { nama: "Rahma" })).toBe("Pihak Rahma");
    expect(detectMissingClauses(["objek", "harga"], ["objek"])).toEqual(["harga"]);
  });

  it("flags missing dispute clause in contracts", () => {
    const result = analyzeContractText("Pihak Pertama wajib menyerahkan barang. Harga Rp10.000.000.");
    expect(result.missingClauses).toContain("Dispute resolution");
    expect(result.disclaimer).toContain("bukan nasihat hukum");
  });
});
