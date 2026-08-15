const STOPWORDS = new Set([
  "yang",
  "dan",
  "atau",
  "di",
  "ke",
  "dari",
  "untuk",
  "pada",
  "dengan",
  "adalah",
  "itu",
  "ini",
  "apa",
  "bagaimana",
  "apakah",
  "the",
  "a",
  "of",
  "in",
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9à-ÿ\s]/gi, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOPWORDS.has(token));
}

export function keywordScore(query: string, document: string): number {
  const q = tokenize(query);
  const d = tokenize(document);
  if (q.length === 0 || d.length === 0) return 0;
  const df = new Map<string, number>();
  for (const token of d) df.set(token, (df.get(token) ?? 0) + 1);
  let score = 0;
  for (const token of q) {
    const tf = df.get(token) ?? 0;
    if (tf > 0) score += 1 + Math.log(1 + tf);
  }
  return score / Math.sqrt(q.length);
}

export interface SearchHit<T> {
  item: T;
  score: number;
}

export function hybridSearch<T>(
  query: string,
  items: T[],
  getText: (item: T) => string,
  limit = 8,
): SearchHit<T>[] {
  return items
    .map((item) => ({ item, score: keywordScore(query, getText(item)) }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function rewriteQuery(query: string): string {
  const synonyms: Record<string, string[]> = {
    wanprestasi: ["ingkar janji", "cidera janji", "pasal 1243"],
    perjanjian: ["kontrak", "persetujuan", "pasal 1320"],
    "jual beli": ["perjanjian jual beli", "objek perjanjian"],
    pidana: ["delik", "tindak pidana"],
    konsumen: ["perlindungan konsumen", "uu 8 1999"],
  };
  const extra: string[] = [];
  const lower = query.toLowerCase();
  for (const [key, values] of Object.entries(synonyms)) {
    if (lower.includes(key)) extra.push(...values);
  }
  return [query, ...extra].join(" ");
}
