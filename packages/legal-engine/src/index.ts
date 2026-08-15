import { hybridSearch, rewriteQuery } from "@lawlab/search";

export interface LegalArticleRecord {
  id: string;
  regulationId: string;
  regulationTitle: string;
  regulationNumber: string;
  year: number;
  kind: string;
  articleNo: string;
  heading: string | null;
  text: string;
  officialUrl: string | null;
  isDemo: boolean;
  slug: string;
}

export interface DecisionRecord {
  id: string;
  slug: string;
  number: string;
  court: string;
  year: number;
  title: string;
  summary: string;
  officialUrl: string | null;
  isDemo: boolean;
}

export interface ValidatedCitation {
  citation_id: string;
  document_id: string;
  source_url: string | null;
  page: string | null;
  section: string | null;
  article: string | null;
  paragraph: string | null;
  confidence: number;
  verified: boolean;
  label: string;
  title: string;
  kind: "regulation" | "decision";
  isDemo: boolean;
}

export interface ResearchAnswer {
  ringkasan: string;
  dasarHukum: string[];
  analisis: string;
  putusanTerkait: string[];
  counterArgument: string;
  sources: ValidatedCitation[];
  warning: string | null;
  provider: string;
  model: string;
}

export function validateCitation(input: Partial<ValidatedCitation>): ValidatedCitation | null {
  if (!input.citation_id || !input.document_id || !input.article) return null;
  if (input.confidence !== undefined && input.confidence < 0.45) return null;
  return {
    citation_id: input.citation_id,
    document_id: input.document_id,
    source_url: input.source_url ?? null,
    page: input.page ?? null,
    section: input.section ?? null,
    article: input.article,
    paragraph: input.paragraph ?? null,
    confidence: input.confidence ?? 0.7,
    verified: true,
    label: input.isDemo ? "Needs Verification" : "Verified Source",
    title: input.title ?? "Sumber hukum",
    kind: input.kind ?? "regulation",
    isDemo: Boolean(input.isDemo),
  };
}

export function retrieveLegalContext(
  query: string,
  articles: LegalArticleRecord[],
  decisions: DecisionRecord[],
  limit = 6,
) {
  const rewritten = rewriteQuery(query);
  const articleHits = hybridSearch(
    rewritten,
    articles,
    (a) => `${a.regulationTitle} ${a.articleNo} ${a.heading ?? ""} ${a.text}`,
    limit,
  ).filter((hit) => hit.score >= 1.6);
  const decisionHits = hybridSearch(
    rewritten,
    decisions,
    (d) => `${d.number} ${d.court} ${d.title} ${d.summary}`,
    3,
  ).filter((hit) => hit.score >= 1.4);
  return { rewritten, articleHits, decisionHits };
}

export function composeGroundedAnswer(input: {
  query: string;
  articles: LegalArticleRecord[];
  decisions: DecisionRecord[];
  provider?: string;
  model?: string;
}): ResearchAnswer {
  const { articleHits, decisionHits } = retrieveLegalContext(input.query, input.articles, input.decisions);
  const sources = articleHits
    .map((hit) =>
      validateCitation({
        citation_id: hit.item.id,
        document_id: hit.item.regulationId,
        source_url: hit.item.officialUrl,
        article: hit.item.articleNo,
        section: hit.item.heading,
        confidence: Math.min(0.95, 0.55 + hit.score / 8),
        title: hit.item.regulationTitle,
        kind: "regulation",
        isDemo: hit.item.isDemo,
      }),
    )
    .filter((item): item is ValidatedCitation => item !== null);

  const putusan = decisionHits.map(
    (hit) =>
      `${hit.item.court} ${hit.item.number} (${hit.item.year}) — ${hit.item.title}${hit.item.isDemo ? " [DEMO]" : ""}`,
  );

  if (sources.length === 0) {
    return {
      ringkasan: "Sumber terverifikasi belum ditemukan untuk pertanyaan ini.",
      dasarHukum: [],
      analisis:
        "LAWLAB tidak akan mengarang pasal atau putusan. Perluas kata kunci, atau unggah/aktifkan sumber hukum resmi pada katalog.",
      putusanTerkait: putusan,
      counterArgument:
        "Tanpa sumber primer, setiap kesimpulan bersifat spekulatif dan tidak boleh dipakai sebagai dasar keputusan hukum.",
      sources: [],
      warning: "Sumber terverifikasi belum ditemukan.",
      provider: input.provider ?? "local-legal-engine",
      model: input.model ?? "local",
    };
  }

  const dasarHukum = sources.map((s) => `${s.title} ${s.article}${s.isDemo ? " (kutipan DEMO)" : ""}`);
  const excerpts = articleHits
    .slice(0, 3)
    .map((hit) => `${hit.item.articleNo}: ${hit.item.text.slice(0, 280)}`);

  return {
    ringkasan: `Berdasarkan sumber yang tersedia, isu Anda berkaitan dengan ${sources
      .map((s) => s.article)
      .join(", ")}. AI hanya merangkum sumber yang ditemukan — bukan otoritas hukum.`,
    dasarHukum,
    analisis: `Temuan mesin riset:\n${excerpts.join("\n\n")}\n\nGunakan sumber primer dan supervisi manusia sebelum mengambil kesimpulan.`,
    putusanTerkait: putusan.length
      ? putusan
      : ["Tidak ada putusan terkait yang terindeks untuk kueri ini."],
    counterArgument:
      "Pihak lain dapat menafsirkan pasal secara berbeda, menunjuk fakta yang tidak tercakup kueri, atau merujuk sumber yang lebih khusus/baru. Selalu uji counter-argument.",
    sources,
    warning: sources.some((s) => s.isDemo)
      ? "Sebagian sumber berlabel DEMO. Verifikasi ke naskah resmi sebelum dikutip secara akademik atau profesional."
      : null,
    provider: input.provider ?? "local-legal-engine",
    model: input.model ?? "local",
  };
}

export interface CaseRubricScores {
  issueSpotting: number;
  legalBasis: number;
  legalReasoning: number;
  argumentation: number;
  conclusion: number;
}

export interface CaseEvaluationResult extends CaseRubricScores {
  score: number;
  category: string;
  strongPoints: string[];
  missedIssues: string[];
  basisNotes: string;
  counterArgument: string;
  discussion: string;
}

function includesAny(text: string, needles: string[]): boolean {
  const hay = text.toLowerCase();
  return needles.some((n) => hay.includes(n.toLowerCase()));
}

export function evaluateCaseAnswer(input: {
  answer: string;
  selectedIssues: string[];
  expectedIssues: string[];
  expectedBasis: string[];
  facts: string;
  discussion: string;
}): CaseEvaluationResult {
  const answer = input.answer.trim();
  const foundIssues = input.expectedIssues.filter(
    (issue) =>
      input.selectedIssues.some((s) => s.toLowerCase() === issue.toLowerCase()) ||
      answer.toLowerCase().includes(issue.toLowerCase()),
  );
  const missedIssues = input.expectedIssues.filter((issue) => !foundIssues.includes(issue));
  const foundBasis = input.expectedBasis.filter((basis) => includesAny(answer, [basis]));

  const issueSpotting = Math.round((foundIssues.length / Math.max(input.expectedIssues.length, 1)) * 100);
  const legalBasis = Math.round((foundBasis.length / Math.max(input.expectedBasis.length, 1)) * 100);
  const legalReasoning = Math.min(100, 40 + Math.floor(answer.length / 18) + foundIssues.length * 8);
  const argumentation = Math.min(100, 35 + (answer.includes("karena") || answer.includes("sehingga") ? 20 : 0) + foundBasis.length * 12);
  const conclusion = answer.length > 80 ? 80 : 50;
  const score = Math.round(
    issueSpotting * 0.25 + legalBasis * 0.25 + legalReasoning * 0.2 + argumentation * 0.2 + conclusion * 0.1,
  );

  const category =
    score >= 85 ? "Sangat Baik" : score >= 70 ? "Baik" : score >= 55 ? "Cukup" : "Perlu Perbaikan";

  return {
    issueSpotting,
    legalBasis,
    legalReasoning,
    argumentation,
    conclusion,
    score,
    category,
    strongPoints: [
      foundIssues.length ? `Isu teridentifikasi: ${foundIssues.join(", ")}` : "Struktur jawaban sudah ada.",
      foundBasis.length ? `Dasar hukum disebut: ${foundBasis.join(", ")}` : "Ada upaya menalar fakta.",
    ],
    missedIssues,
    basisNotes: foundBasis.length
      ? `Dasar yang dikenali: ${foundBasis.join("; ")}`
      : "Dasar hukum primer belum disebut secara eksplisit.",
    counterArgument:
      "Uji apakah pihak lain dapat menolak kualifikasi isu, menunjuk itikad baik, atau merujuk pasal yang lebih khusus.",
    discussion: input.discussion,
  };
}

export function interpolateTemplate(body: string, data: Record<string, string>): string {
  return body.replace(/\{\{(\w+)\}\}/g, (_, key: string) => data[key] ?? `{{${key}}}`);
}

export function detectMissingClauses(
  requiredKeys: string[],
  presentKeys: string[],
): string[] {
  return requiredKeys.filter((key) => !presentKeys.includes(key));
}

export function analyzeContractText(text: string) {
  const lower = text.toLowerCase();
  const has = (needles: string[]) => needles.some((n) => lower.includes(n));
  const risks: { label: string; level: "low" | "medium" | "high"; note: string }[] = [];
  if (!has(["penyelesaian sengketa", "arbitrase", "pengadilan"])) {
    risks.push({
      label: "Dispute resolution",
      level: "high",
      note: "Klausul penyelesaian sengketa tidak terdeteksi.",
    });
  }
  if (!has(["kerahasiaan", "confidential"])) {
    risks.push({
      label: "Confidentiality",
      level: "medium",
      note: "Klausul kerahasiaan tidak terdeteksi.",
    });
  }
  if (!has(["pemutusan", "pengakhiran", "termination"])) {
    risks.push({
      label: "Termination",
      level: "medium",
      note: "Klausul pengakhiran tidak terdeteksi.",
    });
  }

  return {
    executiveSummary:
      "Analisis otomatis ini bersifat edukatif dan bukan nasihat hukum definitif. Periksa naskah lengkap secara manual.",
    parties: has(["pihak pertama", "pihak kedua"]) ? "Pihak terdeteksi dari teks." : "Pihak tidak eksplisit.",
    keyObligations: has(["wajib", "berkewajiban", "menyerahkan"])
      ? "Ada indikasi kewajiban para pihak."
      : "Kewajiban belum terdeteksi dengan jelas.",
    paymentTerms: has(["harga", "pembayaran", "rp"]) ? "Ada indikasi ketentuan pembayaran." : "Ketentuan pembayaran tidak jelas.",
    risks,
    missingClauses: risks.map((r) => r.label),
    recommendations: [
      "Lengkapi identitas para pihak dan objek perjanjian.",
      "Pastikan ada klausul wanprestasi, force majeure, dan penyelesaian sengketa.",
      "Mintalah review manusia sebelum dokumen dipakai.",
    ],
    disclaimer:
      "Hasil ini bukan nasihat hukum definitif. LAWLAB adalah asisten belajar dan praktik, bukan otoritas hukum.",
  };
}
