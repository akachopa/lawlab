# Database

Prisma schema di `prisma/schema.prisma`.

Lokal/dev: **SQLite** (`DATABASE_URL=file:./dev.db`) agar lingkungan tanpa Postgres tetap jalan.

Staging/production: ganti provider ke `postgresql` dan aktifkan **pgvector** untuk embedding. Field `LegalChunk.embedding` sudah disiapkan sebagai string JSON pada SQLite.

Migrasi wajib melalui Prisma. Jangan ubah skema production secara manual.

Entitas mengikuti `plan.md`: auth, institusi, belajar, sumber hukum, riset, kasus, moot, drafting, klinik, skill, AI, audit, monetisasi (plan/subscription/usage_limit).
