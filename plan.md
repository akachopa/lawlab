# LAWLAB — Product Specification

**AI-Powered Legal Education, Research & Legal Clinic Platform**

Dokumen ini adalah **source of truth** produk. Setiap keputusan implementasi merujuk ke sini.

## 1. Filosofi

LAWLAB bukan "ChatGPT hukum". LAWLAB adalah **Legal Learning & Practice Ecosystem**.

Alur nilai yang harus terasa oleh pengguna:

**Belajar → Meneliti → Menganalisis → Berargumentasi → Menyusun → Mempraktikkan → Membangun kompetensi**

Prinsip AI:

> AI membantu menemukan, menganalisis, menjelaskan, dan mensimulasikan hukum, tetapi sumber hukum dan supervisi manusia tetap menjadi dasar utama.

AI adalah **Legal Assistant**, bukan **Legal Authority**.

AI dilarang mengarang pasal, nomor putusan, regulasi, atau citation. Jika sumber tidak ada: tampilkan *Sumber terverifikasi belum ditemukan*.

## 2. Pengguna

- Mahasiswa hukum
- Dosen hukum
- Fakultas / program studi
- Klinik hukum
- Peneliti
- Praktisi / advokat
- Masyarakat (klien klinik)

## 3. Role & RBAC

- `superadmin`
- `institution_admin`
- `lecturer`
- `student`
- `clinic_staff`
- `supervisor`
- `practitioner`

Multi-tenant: `Institution → Faculty → Program → Lecturer/Student`. Isolasi tenant wajib di backend.

## 4. Navigasi mahasiswa

Mobile bottom nav: Beranda · Riset · Latihan · Klinik · Profil  
Desktop: sidebar + optional context panel.

## 5. Modul (fase)

### Phase 0 — Foundation

Monorepo, design system, database, auth, RBAC, tenant, app shell, seed.

### Phase 1 — MVP

- Student dashboard
- AI Legal Research (`/research`)
- Regulation Explorer (`/research/regulations`)
- Case Simulator (`/practice/case`)
- Legal Drafting Lab (`/practice/drafting`)
- Admin legal source

### Phase 2

- Court Decision Explorer
- Research Workspace
- Interactive Learning
- Lecturer Dashboard
- Assignment
- Skill Passport

### Phase 3

- Moot Court
- Digital Legal Clinic
- Institution analytics
- Subscription / white label

## 6. AI Architecture

Application → **AI Gateway** → Provider A / B / Local / Deterministic Legal Engine.

Routing:

- Fast: klasifikasi, tagging, query rewrite
- Reasoning: riset, evaluasi kasus, drafting kompleks
- Embedding: semantic search

RAG: ingest → parse → chunk → embed → hybrid search → rerank → LLM → **citation validation** → jawaban.

Setiap citation wajib punya `citation_id`, `document_id`, `source_url`, `section`/`article`, `confidence`. Citation tidak valid tidak boleh ditampilkan sebagai verified.

## 7. Sumber hukum

Prioritaskan sumber resmi. Data development diberi label **DEMO**. Jangan membuat UU/pasal/putusan palsu seolah nyata.

Status source: Draft · Processing · Active · Needs Review · Deprecated.

## 8. Desain

Ivory/off-white, navy, warm gold, soft gray, whitespace, border tipis, rounded card, shadow sangat ringan. Mobile-first, PWA, academic-premium — bukan LMS lama atau situs pemerintahan.

## 9. Keamanan

Password hashing, secure cookie, CSRF/XSS, rate limit, RBAC, tenant isolation, audit log, validasi file, signed URL, secret management. Data klinik bersifat sensitif — akses hanya berdasarkan assignment dan role.

## 10. Monetisasi (siap, bukan prioritas MVP)

Plans: Free, Student Pro, Lecturer Pro, Campus Starter/Professional/Enterprise. Siapkan `plans`, `subscriptions`, `usage_limits`, `ai_credits`.

## 11. Akun demo (development)

| Role | Email | Password |
| --- | --- | --- |
| Student | student@lawlab.local | LawlabDemo123! |
| Lecturer | lecturer@lawlab.local | LawlabDemo123! |
| Admin | admin@lawlab.local | LawlabDemo123! |
| Superadmin | superadmin@lawlab.local | LawlabDemo123! |

Password hanya untuk development, didokumentasikan di seed — bukan production secret.

## 12. Definition of Done

Database, API, UI, validasi, permission, loading/empty/error/denied, mobile, tes critical path, lint, typecheck, build.
