# AI & RAG

## Gateway

`createAiGateway()` merutekan:

- `fast` — klasifikasi / ringkasan ringan
- `reasoning` — riset, evaluasi, drafting kompleks
- fallback `local-legal-engine` jika provider gagal atau kunci tidak ada

Setiap pemakaian dicatat di `AiUsage` (provider, model, token, durasi, biaya, user, tenant, fitur).

## Pipeline riset

1. Query rewrite (sinonim hukum ID)
2. Hybrid search pasal + putusan
3. Citation validation
4. Jawaban terstruktur: Ringkasan, Dasar Hukum, Analisis, Putusan, Counter Argument, Sumber

Jika tidak ada hit: **Sumber terverifikasi belum ditemukan.** Tidak ada pasal fiktif.

## Guardrail

- AI bukan otoritas hukum
- Sumber DEMO harus dilabeli
- Contract analyzer dan clinic menampilkan disclaimer
