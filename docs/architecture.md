# Arsitektur LAWLAB

## Keputusan

Aplikasi MVP memakai **satu Next.js App Router** (`apps/web`) dengan route group:

- `(app)` mahasiswa / pengguna
- `(lecturer)` dasbor dosen
- `(admin)` institusi

Alasan: auth, design system, dan tenant context terbagi. `apps/admin` dan `apps/api` dapat dipisah nanti tanpa mengubah kontrak domain.

Paket:

- `@lawlab/config` — env, role, permission
- `@lawlab/auth` — RBAC + isolasi tenant
- `@lawlab/database` — Prisma client
- `@lawlab/ai` — AI Gateway + routing + fallback
- `@lawlab/search` — hybrid keyword search
- `@lawlab/legal-engine` — RAG grounded, evaluasi kasus, drafting
- `@lawlab/ui` — token visual

Worker (`workers/*`) disiapkan untuk ingest, embedding, parser, notifikasi.

## Multi-tenant

Tenant = `Institution`. Query sensitif memakai `tenantWhere()` di backend. Superadmin dapat lintas tenant. Frontend filter **bukan** satu-satunya kontrol.

## AI

`Application → AI Gateway → OpenAI (opsional) / Deterministic Legal Engine`

Jika `OPENAI_API_KEY` kosong, jawaban riset tetap dihasilkan dari hybrid search + komposisi ter-grounding. Citation tanpa `citation_id` + `document_id` + `article` ditolak.
