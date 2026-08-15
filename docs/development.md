# Pengembangan

```bash
cp .env.example .env
pnpm install
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm dev
```

Buka http://localhost:3000

Akun demo (hanya development):

| Email | Peran | Password |
| --- | --- | --- |
| student@lawlab.local | student | LawlabDemo123! |
| lecturer@lawlab.local | lecturer | LawlabDemo123! |
| admin@lawlab.local | institution_admin | LawlabDemo123! |
| superadmin@lawlab.local | superadmin | LawlabDemo123! |

Perintah mutu:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

CI: `.github/workflows/ci.yml` menjalankan install → lint → typecheck → test → build.
