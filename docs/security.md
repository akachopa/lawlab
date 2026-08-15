# Keamanan

- Password: bcrypt
- Sesi: JWT Auth.js, cookie oleh NextAuth
- RBAC: permission per role di `@lawlab/auth`
- Isolasi tenant di server, bukan hanya UI
- Audit log: login, status klinik, assignment, akses administratif
- Data klinik: hanya klien, assignee, dan peran klinik/admin
- Berkas privat: simpan key, bukan URL publik; signed URL pada fase storage S3
- Secret hanya di environment
- Rate limit / CSRF: ditangani Next.js server actions + Auth.js; perketat di edge pada produksi
