# LAWLAB

**AI-Powered Legal Education, Research & Legal Clinic Platform**

LAWLAB membantu mahasiswa, dosen, klinik, dan praktisi untuk **belajar → meneliti → menganalisis → berargumentasi → menyusun → mempraktikkan → membangun kompetensi**.

AI adalah asisten, bukan otoritas. Sumber hukum dan supervisi manusia tetap utama.

## Mulai cepat

```bash
cp .env.example .env
pnpm install
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm dev
```

Masuk sebagai `student@lawlab.local` / `LawlabDemo123!`

Spesifikasi produk: [`plan.md`](./plan.md)  
Progress implementasi: [`IMPLEMENTATION.md`](./IMPLEMENTATION.md)  
Dokumentasi: [`docs/`](./docs)

## Stack

Next.js · TypeScript · Tailwind · Prisma · Auth.js · Zod · Vitest

## Struktur

```
apps/web          aplikasi utama (mahasiswa, dosen, admin)
packages/*        config, auth, ai, legal-engine, search, database, ui
workers/*         ingest, embedding, parser, notifikasi
prisma/           schema + seed
```
