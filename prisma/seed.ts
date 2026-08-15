import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PERMISSIONS, ROLE_PERMISSIONS, type RoleKey } from "../packages/config/src/index";

const prisma = new PrismaClient();
const DEMO_PASSWORD = "LawlabDemo123!";

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await prisma.rolePermission.deleteMany();
  await prisma.userRole.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();

  const permissionRecords = await Promise.all(
    PERMISSIONS.map((key) =>
      prisma.permission.create({ data: { key, name: key } }),
    ),
  );
  const permissionByKey = Object.fromEntries(permissionRecords.map((p) => [p.key, p]));

  for (const [roleKey, perms] of Object.entries(ROLE_PERMISSIONS) as [RoleKey, string[]][]) {
    const role = await prisma.role.create({
      data: { key: roleKey, name: roleKey.replaceAll("_", " ") },
    });
    for (const perm of perms) {
      const permission = permissionByKey[perm];
      if (!permission) continue;
      await prisma.rolePermission.create({
        data: { roleId: role.id, permissionId: permission.id },
      });
    }
  }

  const institution = await prisma.institution.upsert({
    where: { slug: "universitas-demo-lawlab" },
    update: {},
    create: {
      slug: "universitas-demo-lawlab",
      name: "Universitas Demo LAWLAB",
      type: "campus",
      settings: { create: { locale: "id-ID" } },
    },
  });

  const faculty = await prisma.faculty.upsert({
    where: { institutionId_slug: { institutionId: institution.id, slug: "fakultas-hukum" } },
    update: {},
    create: { institutionId: institution.id, name: "Fakultas Hukum", slug: "fakultas-hukum" },
  });

  const program = await prisma.program.upsert({
    where: { facultyId_slug: { facultyId: faculty.id, slug: "hukum" } },
    update: {},
    create: { facultyId: faculty.id, name: "Program Studi Hukum", slug: "hukum" },
  });

  const roles = await prisma.role.findMany();
  const roleByKey = Object.fromEntries(roles.map((r) => [r.key, r]));

  const users = [
    { email: "superadmin@lawlab.local", name: "Super Admin LAWLAB", role: "superadmin" as const },
    { email: "admin@lawlab.local", name: "Admin Fakultas", role: "institution_admin" as const },
    { email: "lecturer@lawlab.local", name: "Dr. Andini Wijaya", role: "lecturer" as const },
    { email: "lecturer2@lawlab.local", name: "Dr. Bima Santoso", role: "lecturer" as const },
    { email: "student@lawlab.local", name: "Rahma Putri", role: "student" as const, xp: 1250, level: 6 },
    { email: "student2@lawlab.local", name: "Dimas Prakoso", role: "student" as const, xp: 420, level: 3 },
    { email: "student3@lawlab.local", name: "Siti Aulia", role: "student" as const, xp: 210, level: 2 },
    { email: "student4@lawlab.local", name: "Fajar Nugraha", role: "student" as const, xp: 80, level: 1 },
    { email: "student5@lawlab.local", name: "Maya Kartika", role: "student" as const, xp: 640, level: 4 },
    { email: "student6@lawlab.local", name: "Raka Pratama", role: "student" as const, xp: 150, level: 2 },
    { email: "student7@lawlab.local", name: "Nadia Lestari", role: "student" as const, xp: 300, level: 3 },
    { email: "student8@lawlab.local", name: "Yoga Mahendra", role: "student" as const, xp: 90, level: 1 },
    { email: "student9@lawlab.local", name: "Intan Permata", role: "student" as const, xp: 510, level: 4 },
    { email: "student10@lawlab.local", name: "Bagus Wirawan", role: "student" as const, xp: 70, level: 1 },
    { email: "clinic@lawlab.local", name: "Staf Klinik Hukum", role: "clinic_staff" as const },
    { email: "supervisor@lawlab.local", name: "Supervisor Klinik", role: "supervisor" as const },
    { email: "practitioner@lawlab.local", name: "Advokat Lestari", role: "practitioner" as const },
  ];

  const createdUsers: Record<string, string> = {};
  for (const item of users) {
    const user = await prisma.user.upsert({
      where: { email: item.email },
      update: { passwordHash, name: item.name },
      create: {
        email: item.email,
        name: item.name,
        passwordHash,
        profile: {
          create: {
            headline: item.role === "student" ? "Mahasiswa Hukum" : item.role,
            level: item.level ?? 1,
            xp: item.xp ?? 0,
            streak: item.email === "student@lawlab.local" ? 5 : 0,
            domicile: "Jakarta",
          },
        },
      },
    });
    createdUsers[item.email] = user.id;
    await prisma.institutionUser.upsert({
      where: { institutionId_userId: { institutionId: institution.id, userId: user.id } },
      update: {},
      create: {
        institutionId: institution.id,
        userId: user.id,
        programId: item.role === "student" ? program.id : null,
      },
    });
    const role = roleByKey[item.role];
    if (role) {
      await prisma.userRole.upsert({
        where: {
          userId_roleId_institutionId: {
            userId: user.id,
            roleId: role.id,
            institutionId: institution.id,
          },
        },
        update: {},
        create: { userId: user.id, roleId: role.id, institutionId: institution.id },
      });
    }
  }

  await seedLearning(institution.id, createdUsers["student@lawlab.local"]!);
  await seedLegalSources();
  await seedCases(institution.id);
  await seedTemplates();
  await seedSkills(createdUsers["student@lawlab.local"]!);
  await seedClinic(institution.id, createdUsers);
  await seedMoot();
  await seedPlans();
  await seedChallenge();

  console.log("Seed selesai. Akun demo: student@lawlab.local / LawlabDemo123!");
}

async function seedLearning(institutionId: string, studentId: string) {
  const courses = [
    {
      slug: "hukum-perdata",
      title: "Hukum Perdata",
      category: "Perdata",
      description: "Perikatan, perjanjian, wanprestasi, dan perbuatan melawan hukum.",
      modules: [
        {
          title: "Pengantar Perikatan",
          lessons: [
            {
              title: "Apa itu perikatan?",
              content:
                "Perikatan adalah hubungan hukum antara dua pihak di mana satu pihak berhak atas prestasi dan pihak lain wajib memenuhinya. Dasar: Pasal 1233–1234 KUHPerdata (kutipan DEMO).",
            },
            {
              title: "Sumber perikatan",
              content:
                "Perikatan lahir dari perjanjian atau undang-undang. Bedakan kewajiban kontraktual dan kewajiban karena UU.",
            },
          ],
        },
        {
          title: "Syarat Sah Perjanjian",
          lessons: [
            {
              title: "Pasal 1320 dalam praktik",
              content:
                "Empat syarat: kesepakatan, kecakapan, objek tertentu, causa yang halal. Cacat kehendak dapat membatalkan kesepakatan.",
            },
          ],
        },
      ],
    },
    {
      slug: "hukum-pidana",
      title: "Hukum Pidana",
      category: "Pidana",
      description: "Asas legalitas, unsur delik, dan pertanggungjawaban pidana.",
      modules: [
        {
          title: "Asas Legalitas",
          lessons: [
            {
              title: "Nullum delictum",
              content:
                "Tidak ada perbuatan yang dapat dipidana kecuali berdasarkan aturan pidana dalam perundang-undangan yang telah ada.",
            },
          ],
        },
      ],
    },
    {
      slug: "hukum-bisnis",
      title: "Hukum Bisnis",
      category: "Bisnis",
      description: "Kontrak komersial, badan usaha, dan perlindungan konsumen.",
      modules: [
        {
          title: "Kontrak Komersial",
          lessons: [
            {
              title: "Struktur kontrak bisnis",
              content:
                "Identitas para pihak, objek, harga, jangka waktu, wanprestasi, force majeure, dan penyelesaian sengketa.",
            },
          ],
        },
      ],
    },
  ];

  for (const [cIndex, course] of courses.entries()) {
    const created = await prisma.course.upsert({
      where: { institutionId_slug: { institutionId, slug: course.slug } },
      update: { title: course.title, description: course.description },
      create: {
        institutionId,
        slug: course.slug,
        title: course.title,
        description: course.description,
        category: course.category,
        sortOrder: cIndex,
      },
    });
    await prisma.courseModule.deleteMany({ where: { courseId: created.id } });
    let totalLessons = 0;
    for (const [mIndex, mod] of course.modules.entries()) {
      const module = await prisma.courseModule.create({
        data: {
          courseId: created.id,
          title: mod.title,
          summary: mod.title,
          sortOrder: mIndex,
          lessons: {
            create: mod.lessons.map((lesson, lIndex) => ({
              title: lesson.title,
              content: lesson.content,
              sortOrder: lIndex,
              durationMin: 6,
              xpReward: 10,
            })),
          },
        },
        include: { lessons: true },
      });
      totalLessons += module.lessons.length;
      if (course.slug === "hukum-perdata") {
        await prisma.quiz.create({
          data: {
            moduleId: module.id,
            title: `Kuis ${mod.title}`,
            questions: {
              create: [
                {
                  prompt: "Berapa syarat sah perjanjian menurut Pasal 1320 KUHPerdata?",
                  optionsJson: JSON.stringify([
                    { key: "a", label: "Dua" },
                    { key: "b", label: "Tiga" },
                    { key: "c", label: "Empat" },
                    { key: "d", label: "Lima" },
                  ]),
                  correctKey: "c",
                  explanation: "Pasal 1320 menyebut empat syarat.",
                },
              ],
            },
          },
        });
      }
    }
    const completed = course.slug === "hukum-perdata" ? Math.round(totalLessons * 0.76) : 0;
    await prisma.courseProgress.upsert({
      where: { courseId_userId: { courseId: created.id, userId: studentId } },
      update: { completedLessons: completed, totalLessons, percent: totalLessons ? Math.round((completed / totalLessons) * 100) : 0 },
      create: {
        courseId: created.id,
        userId: studentId,
        completedLessons: completed,
        totalLessons,
        percent: totalLessons ? Math.round((completed / totalLessons) * 100) : 76,
      },
    });
  }
}

async function seedLegalSources() {
  const kuhper = await prisma.regulation.upsert({
    where: { slug: "kuhperdata" },
    update: {},
    create: {
      slug: "kuhperdata",
      title: "Kitab Undang-Undang Hukum Perdata",
      number: "KUHPerdata / BW",
      year: 1847,
      kind: "Kitab",
      body: "Burgerlijk Wetboek untuk Indonesia (kutipan DEMO untuk pendidikan).",
      status: "berlaku",
      category: "Perdata",
      isDemo: true,
      officialUrl: "https://jdih.mahkamahagung.go.id/",
      aiSummary:
        "KUHPerdata mengatur orang, benda, perikatan, dan daluwarsa. Kutipan di LAWLAB adalah DEMO — verifikasi ke naskah resmi.",
    },
  });

  const articles = [
    {
      articleNo: "Pasal 1234",
      heading: "Macam prestasi",
      text: "Tiap-tiap perikatan adalah untuk memberikan sesuatu, untuk berbuat sesuatu, atau untuk tidak berbuat sesuatu.",
    },
    {
      articleNo: "Pasal 1243",
      heading: "Ganti rugi karena wanprestasi",
      text: "Penggantian biaya, rugi dan bunga karena tak dipenuhinya suatu perikatan, barulah mulai diwajibkan apabila si berutang, setelah dinyatakan lalai memenuhi perikatannya, tetap melalaikannya, atau jika sesuatu yang harus diberikan atau dibuatnya, hanya dapat diberikan atau dibuat dalam waktu yang telah dilampaukannya.",
    },
    {
      articleNo: "Pasal 1320",
      heading: "Syarat sahnya perjanjian",
      text: "Supaya terjadi persetujuan yang sah, perlu dipenuhi empat syarat: 1. kesepakatan mereka yang mengikatkan dirinya; 2. kecakapan untuk membuat suatu perikatan; 3. suatu pokok persoalan tertentu; 4. suatu sebab yang tidak terlarang.",
    },
    {
      articleNo: "Pasal 1338",
      heading: "Kekuatan mengikat perjanjian",
      text: "Semua persetujuan yang dibuat sesuai dengan undang-undang berlaku sebagai undang-undang bagi mereka yang membuatnya. Persetujuan itu tidak dapat ditarik kembali selain dengan kesepakatan kedua belah pihak, atau karena alasan-alasan yang oleh undang-undang dinyatakan cukup untuk itu. Persetujuan harus dilaksanakan dengan itikad baik.",
    },
    {
      articleNo: "Pasal 1365",
      heading: "Perbuatan melawan hukum",
      text: "Tiap perbuatan yang melanggar hukum dan membawa kerugian kepada orang lain, mewajibkan orang yang menimbulkan kerugian itu karena kesalahannya untuk menggantikan kerugian tersebut.",
    },
  ];

  await prisma.regulationArticle.deleteMany({ where: { regulationId: kuhper.id } });
  for (const [index, article] of articles.entries()) {
    await prisma.regulationArticle.create({
      data: { regulationId: kuhper.id, ...article, sortOrder: index },
    });
  }

  const uupc = await prisma.regulation.upsert({
    where: { slug: "uu-8-1999" },
    update: {},
    create: {
      slug: "uu-8-1999",
      title: "Undang-Undang Perlindungan Konsumen",
      number: "UU No. 8 Tahun 1999",
      year: 1999,
      kind: "Undang-Undang",
      body: "Kutipan DEMO pasal-pasal yang sering diajarkan.",
      status: "berlaku",
      category: "Perlindungan Konsumen",
      isDemo: true,
      officialUrl: "https://peraturan.bpk.go.id/",
      aiSummary: "UU 8/1999 mengatur hak konsumen, kewajiban pelaku usaha, dan tanggung jawab periklanan/produk.",
    },
  });
  await prisma.regulationArticle.deleteMany({ where: { regulationId: uupc.id } });
  await prisma.regulationArticle.create({
    data: {
      regulationId: uupc.id,
      articleNo: "Pasal 4",
      heading: "Hak konsumen",
      text: "Hak konsumen meliputi hak atas kenyamanan, keamanan, dan keselamatan dalam mengonsumsi barang dan/atau jasa; hak untuk memilih; hak atas informasi yang benar, jelas, dan jujur; serta hak untuk mendapatkan advokasi, perlindungan, dan upaya penyelesaian sengketa.",
      sortOrder: 0,
    },
  });
  await prisma.regulationArticle.create({
    data: {
      regulationId: uupc.id,
      articleNo: "Pasal 7",
      heading: "Kewajiban pelaku usaha",
      text: "Pelaku usaha berkewajiban beritikad baik dalam melakukan kegiatan usahanya, memberikan informasi yang benar, jelas, dan jujur, serta memberi kesempatan kepada konsumen untuk menguji dan/atau mencoba barang/jasa tertentu.",
      sortOrder: 1,
    },
  });

  const uu13 = await prisma.regulation.upsert({
    where: { slug: "uu-13-2003" },
    update: {},
    create: {
      slug: "uu-13-2003",
      title: "Undang-Undang Ketenagakerjaan",
      number: "UU No. 13 Tahun 2003",
      year: 2003,
      kind: "Undang-Undang",
      body: "Kutipan DEMO untuk pendidikan. Perhatikan perubahan oleh UU Cipta Kerja pada praktik aktual.",
      status: "berlaku-sebagian",
      category: "Ketenagakerjaan",
      isDemo: true,
      officialUrl: "https://peraturan.bpk.go.id/",
      aiSummary: "Mengatur hubungan kerja, PKWT/PKWTT, upah, dan PHK. Selalu cek status terakhir naskah resmi.",
    },
  });
  await prisma.regulationArticle.deleteMany({ where: { regulationId: uu13.id } });
  await prisma.regulationArticle.create({
    data: {
      regulationId: uu13.id,
      articleNo: "Pasal 1 angka 15",
      heading: "Hubungan kerja",
      text: "Hubungan kerja adalah hubungan antara pengusaha dengan pekerja/buruh berdasarkan perjanjian kerja, yang mempunyai unsur pekerjaan, upah, dan perintah.",
      sortOrder: 0,
    },
  });

  const source = await prisma.legalSource.upsert({
    where: { id: "seed-source-kuhper" },
    update: {},
    create: {
      id: "seed-source-kuhper",
      title: "KUHPerdata — kutipan DEMO",
      kind: "regulation",
      officialBody: "Pemerintah Hindia Belanda / naskah yang masih dipakai",
      year: 1847,
      status: "active",
      isDemo: true,
      officialUrl: "https://jdih.mahkamahagung.go.id/",
    },
  });
  const doc = await prisma.legalDocument.upsert({
    where: { id: "seed-doc-kuhper" },
    update: {},
    create: {
      id: "seed-doc-kuhper",
      sourceId: source.id,
      title: "KUHPerdata (excerpt DEMO)",
    },
  });
  await prisma.legalChunk.deleteMany({ where: { documentId: doc.id } });
  for (const article of articles) {
    await prisma.legalChunk.create({
      data: {
        documentId: doc.id,
        text: `${article.articleNo} ${article.heading}: ${article.text}`,
        tokens: article.text.split(" ").length,
        metadata: JSON.stringify({ article: article.articleNo, demo: true }),
      },
    });
  }

  await prisma.courtDecision.upsert({
    where: { slug: "demo-pt-perdata-01" },
    update: {},
    create: {
      slug: "demo-pt-perdata-01",
      number: "DEMO-PT-PERDATA-01",
      court: "Pengadilan Negeri (skenario edukasi)",
      year: 2022,
      classification: "Perdata",
      category: "Perjanjian",
      title: "Gagal bayar dalam jual beli kendaraan",
      summary:
        "Skenario edukasi: pembeli tidak melunasi sisa harga setelah objek diserahkan. Bukan putusan pengadilan nyata.",
      facts: "Penjual menyerahkan motor; pembeli menunggak pelunasan selama 90 hari.",
      legalIssues: "Apakah keterlambatan pelunasan merupakan wanprestasi?",
      rules: "Pasal 1234, 1243, 1320, dan 1338 KUHPerdata (kutipan DEMO).",
      arguments: "Penggugat menuntut pelunasan + ganti rugi. Tergugat mendalilkan objek cacat.",
      considerations: "Hakim edukasi menimbang bukti kuitansi dan berita acara serah terima.",
      ratio: "Prestasi membayar harga adalah essensial pada jual beli; kelalaian setelah somasi dapat wanprestasi.",
      decision: "Dikabulkan sebagian — pelunasan + bunga; ganti rugi immateriil ditolak.",
      isDemo: true,
    },
  });
}

async function seedCases(institutionId: string) {
  const cases = [
    {
      slug: "jual-beli-motor",
      title: "Jual Beli Motor Tidak Lunas",
      category: "Perdata",
      difficulty: "Beginner",
      facts:
        "A menjual sebuah motor kepada B dengan harga Rp15.000.000. B membayar uang muka Rp5.000.000 dan berjanji melunasi sisanya dalam 14 hari. Motor diserahkan pada hari yang sama. Setelah 30 hari B belum melunasi. A telah mengirim somasi tertulis. B beralasan motor sering mogok.",
      expectedIssues: JSON.stringify(["Wanprestasi", "Jual beli", "Somasi"]),
      expectedBasis: JSON.stringify(["Pasal 1320", "Pasal 1243", "Pasal 1338"]),
      discussion:
        "Hubungan A-B adalah perjanjian jual beli. Prestasi B adalah membayar sisa harga. Setelah somasi, kelalaian B dapat dikualifikasi wanprestasi (Pasal 1243). Alasan mogok perlu diuji: apakah cacat tersembunyi yang dapat menunda prestasi, atau alasan yang tidak membebaskan. Jangan langsung menuduh penipuan tanpa unsur pidana.",
    },
    {
      slug: "phk-sepihak",
      title: "PHK Sepihak Tanpa Alasan Jelas",
      category: "Ketenagakerjaan",
      difficulty: "Intermediate",
      facts:
        "Rina bekerja sebagai staf administrasi selama 2 tahun dengan PKWTT. Atasan mengirim pesan WhatsApp bahwa ia 'tidak perlu masuk lagi' tanpa surat peringatan atau penetapan lembaga penyelesaian hubungan industrial.",
      expectedIssues: JSON.stringify(["PHK", "Hubungan kerja", "PKWTT"]),
      expectedBasis: JSON.stringify(["Pasal 1 angka 15", "hubungan kerja"]),
      discussion:
        "Ada unsur pekerjaan, upah, dan perintah — hubungan kerja. PHK sepihak melalui chat berisiko tidak sah. Arahkan ke mekanisme bipartit/PHI. Ini kasus edukasi, bukan nasihat kasus nyata.",
    },
    {
      slug: "iklan-menyesatkan",
      title: "Iklan Kursus Online Menyesatkan",
      category: "Perlindungan Konsumen",
      difficulty: "Beginner",
      facts:
        "Sebuah lembaga menjanjikan 'kerja di kementerian dalam 30 hari' pada iklan berbayar. Konsumen membayar Rp3.000.000 dan hanya menerima PDF umum tanpa penempatan kerja.",
      expectedIssues: JSON.stringify(["Iklan menyesatkan", "Hak konsumen", "Wanprestasi"]),
      expectedBasis: JSON.stringify(["Pasal 4", "Pasal 7"]),
      discussion:
        "Hak atas informasi yang benar dan kewajiban itikad baik pelaku usaha relevan. Tuntutan perdata/konsumen berbeda dari pidana penipuan — bedakan kualifikasinya.",
    },
    {
      slug: "nda-startup",
      title: "Kebocoran Ide Startup setelah NDA",
      category: "Bisnis",
      difficulty: "Advanced",
      facts:
        "Dua founder menandatangani NDA sebelum due diligence. Pihak kedua kemudian meluncurkan produk yang sangat mirip. NDA tidak memuat klausul jangka waktu dan penyelesaian sengketa.",
      expectedIssues: JSON.stringify(["Kerahasiaan", "Klausul tidak lengkap", "Persaingan"]),
      expectedBasis: JSON.stringify(["Pasal 1338", "Pasal 1320"]),
      discussion:
        "NDA mengikat jika syarat sah terpenuhi, tetapi klausul yang kabur menyulitkan pembuktian dan eksekusi. Missing clause adalah pelajaran drafting, bukan otomatis batalnya seluruh perjanjian.",
    },
    {
      slug: "data-pribadi",
      title: "Pembocoran Data Mahasiswa",
      category: "Cyber Law",
      difficulty: "Intermediate",
      facts:
        "Kampus mengunggah daftar nilai lengkap beserta NIK ke folder cloud publik. Seorang mahasiswa menemukan datanya terindeks mesin pencari.",
      expectedIssues: JSON.stringify(["Pelindungan data", "Perbuatan melawan hukum", "Tanggung jawab institusi"]),
      expectedBasis: JSON.stringify(["Pasal 1365"]),
      discussion:
        "Publikasi NIK dan nilai dapat menimbulkan kerugian. PMH (1365) dapat menjadi pintu perdata; regulasi pelindungan data pribadi harus dicek pada naskah resmi terkini — jangan dikarang.",
    },
  ];

  for (const item of cases) {
    await prisma.caseScenario.upsert({
      where: { slug: item.slug },
      update: item,
      create: { ...item, institutionId },
    });
  }
}

async function seedTemplates() {
  const templates = [
    {
      slug: "perjanjian-jual-beli",
      title: "Perjanjian Jual Beli",
      category: "Perdata",
      description: "Template edukasi jual beli barang bergerak.",
      fields: ["nama1", "alamat1", "nama2", "alamat2", "objek", "harga", "tempo"],
      clauses: [
        {
          key: "para_pihak",
          title: "Para Pihak",
          body: "Pihak Pertama: {{nama1}}, beralamat di {{alamat1}}. Pihak Kedua: {{nama2}}, beralamat di {{alamat2}}.",
          explanation: "Mengidentifikasi subjek hukum yang terikat.",
          risk: "high",
        },
        {
          key: "objek",
          title: "Klausul Objek",
          body: "Objek perjanjian adalah {{objek}} yang diserahkan dalam kondisi sebagaimana disepakati.",
          explanation: "Menjelaskan barang/objek yang menjadi objek perjanjian.",
          risk: "high",
        },
        {
          key: "harga",
          title: "Harga dan Pembayaran",
          body: "Harga objek adalah {{harga}} dengan tempo pembayaran {{tempo}}.",
          explanation: "Prestasi membayar harus jelas jumlah dan waktunya.",
          risk: "high",
        },
        {
          key: "wanprestasi",
          title: "Wanprestasi",
          body: "Apabila salah satu pihak lalai, pihak lainnya dapat menuntut pemenuhan atau ganti rugi setelah somasi.",
          explanation: "Mengatur akibat ingkar janji.",
          risk: "medium",
        },
        {
          key: "sengketa",
          title: "Penyelesaian Sengketa",
          body: "Sengketa diselesaikan secara musyawarah, dan jika gagal melalui pengadilan yang berwenang.",
          explanation: "Menentukan forum sengketa.",
          risk: "medium",
        },
      ],
    },
    {
      slug: "surat-kuasa",
      title: "Surat Kuasa",
      category: "Acara",
      description: "Kuasa khusus untuk tindakan hukum tertentu.",
      fields: ["pemberi", "penerima", "tindakan"],
      clauses: [
        {
          key: "kuasa",
          title: "Pemberian Kuasa",
          body: "{{pemberi}} memberi kuasa kepada {{penerima}} untuk {{tindakan}}.",
          explanation: "Lingkup kuasa harus spesifik agar tidak disalahgunakan.",
          risk: "high",
        },
      ],
    },
    {
      slug: "nda",
      title: "NDA",
      category: "Bisnis",
      description: "Perjanjian kerahasiaan edukasi.",
      fields: ["pihakA", "pihakB", "tujuan", "jangka"],
      clauses: [
        {
          key: "rahasia",
          title: "Informasi Rahasia",
          body: "{{pihakA}} dan {{pihakB}} menjaga kerahasiaan informasi yang diperoleh untuk {{tujuan}} selama {{jangka}}.",
          explanation: "Definisikan apa yang rahasia dan apa yang dikecualikan.",
          risk: "high",
        },
        {
          key: "sengketa",
          title: "Penyelesaian Sengketa",
          body: "Sengketa diselesaikan di forum yang disepakati para pihak.",
          explanation: "Forum yang kabur menyulitkan eksekusi.",
          risk: "medium",
        },
      ],
    },
    {
      slug: "somasi",
      title: "Somasi",
      category: "Perdata",
      description: "Teguran resmi sebelum menempuh gugatan.",
      fields: ["pengirim", "penerima", "prestasi", "batas"],
      clauses: [
        {
          key: "teguran",
          title: "Isi Teguran",
          body: "{{pengirim}} menegur {{penerima}} untuk memenuhi {{prestasi}} paling lambat {{batas}}.",
          explanation: "Somasi menandai saat debitur dapat dinyatakan lalai.",
          risk: "medium",
        },
      ],
    },
    {
      slug: "perjanjian-kerja",
      title: "Perjanjian Kerja",
      category: "Ketenagakerjaan",
      description: "Kerangka PKWT/PKWTT untuk latihan drafting.",
      fields: ["pengusaha", "pekerja", "jabatan", "upah"],
      clauses: [
        {
          key: "hubungan",
          title: "Hubungan Kerja",
          body: "{{pengusaha}} mempekerjakan {{pekerja}} sebagai {{jabatan}} dengan upah {{upah}}.",
          explanation: "Unsur pekerjaan, upah, dan perintah harus tampak.",
          risk: "high",
        },
      ],
    },
    {
      slug: "sewa-menyewa",
      title: "Perjanjian Sewa Menyewa",
      category: "Perdata",
      description: "Sewa properti sederhana.",
      fields: ["pemilik", "penyewa", "objek", "sewa"],
      clauses: [
        {
          key: "sewa",
          title: "Objek dan Sewa",
          body: "{{pemilik}} menyewakan {{objek}} kepada {{penyewa}} dengan sewa {{sewa}}.",
          explanation: "Objek, jangka waktu, dan harga sewa wajib jelas.",
          risk: "high",
        },
      ],
    },
    {
      slug: "mou",
      title: "MoU",
      category: "Bisnis",
      description: "Nota kesepahaman — biasanya belum mengikat penuh.",
      fields: ["lembagaA", "lembagaB", "maksud"],
      clauses: [
        {
          key: "maksud",
          title: "Maksud dan Tujuan",
          body: "{{lembagaA}} dan {{lembagaB}} bermaksud {{maksud}}.",
          explanation: "MoU sering belum menciptakan perikatan penuh — nyatakan sifatnya.",
          risk: "medium",
        },
      ],
    },
    {
      slug: "legal-opinion",
      title: "Legal Opinion",
      category: "Penelitian",
      description: "Kerangka pendapat hukum edukasi.",
      fields: ["klien", "isu", "sumber"],
      clauses: [
        {
          key: "opini",
          title: "Pendapat",
          body: "Atas isu {{isu}} milik {{klien}}, merujuk {{sumber}}, pendapat ini bersifat edukasi dan bukan nasihat final.",
          explanation: "Legal opinion harus memisahkan fakta, sumber, dan analisis.",
          risk: "low",
        },
      ],
    },
  ];

  for (const tpl of templates) {
    const created = await prisma.documentTemplate.upsert({
      where: { slug: tpl.slug },
      update: { title: tpl.title, description: tpl.description, fieldsJson: JSON.stringify(tpl.fields) },
      create: {
        slug: tpl.slug,
        title: tpl.title,
        description: tpl.description,
        category: tpl.category,
        fieldsJson: JSON.stringify(tpl.fields),
      },
    });
    await prisma.templateClause.deleteMany({ where: { templateId: created.id } });
    for (const [index, clause] of tpl.clauses.entries()) {
      await prisma.templateClause.create({
        data: { templateId: created.id, ...clause, required: true, sortOrder: index },
      });
    }
  }
}

async function seedSkills(userId: string) {
  const skills = [
    ["legal_research", "Legal Research"],
    ["case_analysis", "Case Analysis"],
    ["legal_drafting", "Legal Drafting"],
    ["advocacy", "Advocacy"],
    ["negotiation", "Negotiation"],
    ["legal_ethics", "Legal Ethics"],
  ];
  for (const [key, name] of skills) {
    const skill = await prisma.skill.upsert({
      where: { key },
      update: {},
      create: { key, name, description: name },
    });
    const level = key === "legal_research" ? 4 : key === "case_analysis" ? 3 : 2;
    await prisma.userSkill.upsert({
      where: { userId_skillId: { userId, skillId: skill.id } },
      update: { level, score: level * 20 },
      create: { userId, skillId: skill.id, level, score: level * 20 },
    });
  }
  const badges = [
    ["legal_researcher", "Legal Researcher", "Menyelesaikan riset dengan sitasi"],
    ["drafting_expert", "Drafting Expert", "Menyelesaikan 3 draf dokumen"],
    ["clinic_champion", "Clinic Champion", "Menyelesaikan pendampingan klinik"],
  ];
  for (const [key, name, description] of badges) {
    const badge = await prisma.badge.upsert({
      where: { key },
      update: {},
      create: { key, name, description },
    });
    if (key !== "clinic_champion") {
      await prisma.userBadge.upsert({
        where: { userId_badgeId: { userId, badgeId: badge.id } },
        update: {},
        create: { userId, badgeId: badge.id },
      });
    }
  }
  await prisma.certificate.create({
    data: { userId, title: "Dasar Hukum Perdata — Sertifikat DEMO", issuer: "LAWLAB" },
  });
}

async function seedClinic(
  institutionId: string,
  users: Record<string, string>,
) {
  const client = await prisma.clinicClient.create({
    data: {
      userId: users["student@lawlab.local"],
      name: "Warga Binaan Demo",
      contact: "0812-0000-0000",
      domicile: "Jakarta Selatan",
      consent: true,
    },
  });
  await prisma.clinicCase.create({
    data: {
      institutionId,
      clientId: client.id,
      category: "Perdata",
      chronology: "Klien belum menerima pelunasan jual beli motor. Kasus DEMO.",
      urgency: "medium",
      status: "consultation",
      appointments: {
        create: {
          practitionerId: users["practitioner@lawlab.local"]!,
          scheduledAt: new Date("2025-05-22T10:00:00+07:00"),
          channel: "video",
          notes: "Konsultasi awal — DEMO",
        },
      },
    },
  });
}

async function seedMoot() {
  const scenario = await prisma.mootScenario.upsert({
    where: { slug: "wanprestasi-jual-beli" },
    update: {},
    create: {
      slug: "wanprestasi-jual-beli",
      title: "Persidangan Edukasi: Wanprestasi Jual Beli",
      brief: "Penggugat menuntut pelunasan sisa harga motor. Tergugat mendalilkan cacat barang.",
      hiddenFacts: "Tergugat pernah menawar potongan harga secara lisan tanpa bukti — jangan dibocorkan ke penggugat.",
    },
  });
  await prisma.mootRole.deleteMany({ where: { scenarioId: scenario.id } });
  for (const [key, name, briefing] of [
    ["hakim", "Hakim", "Pimpin sidang, jaga netralitas, uji dalil kedua belah pihak."],
    ["penggugat", "Penggugat", "Bangun dalil wanprestasi berdasarkan somasi dan bukti bayar."],
    ["tergugat", "Tergugat", "Uji cacat objek dan proporsionalitas ganti rugi. Jangan mengada-ada fakta."],
    ["advokat", "Advokat", "Dampingi klien sesuai role yang dipilih, jaga etika."],
  ] as const) {
    await prisma.mootRole.create({ data: { scenarioId: scenario.id, key, name, briefing } });
  }
}

async function seedPlans() {
  const plans = [
    ["free", "Free"],
    ["student_pro", "Student Pro"],
    ["lecturer_pro", "Lecturer Pro"],
    ["campus_starter", "Campus Starter"],
    ["campus_professional", "Campus Professional"],
    ["campus_enterprise", "Campus Enterprise"],
  ];
  for (const [key, name] of plans) {
    await prisma.plan.upsert({
      where: { key },
      update: {},
      create: { key, name, description: `${name} — siap monetisasi, belum ditagih di MVP.` },
    });
  }
}

async function seedChallenge() {
  const today = new Date().toISOString().slice(0, 10);
  await prisma.dailyChallenge.upsert({
    where: { dateKey: today },
    update: {},
    create: {
      dateKey: today,
      question: "Apa dasar hukum wanprestasi dalam perjanjian jual beli?",
      hint: "Lihat ketentuan ganti rugi karena tidak dipenuhi perikatan.",
      xpReward: 20,
      sourceRef: "Pasal 1243 KUHPerdata (DEMO)",
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
