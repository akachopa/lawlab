import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function LecturerHomePage() {
  await requirePermission("lecturer.access");
  const [classes, students, pending, clinic, aiCount] = await Promise.all([
    prisma.course.count(),
    prisma.institutionUser.count(),
    prisma.submission.count({ where: { status: "submitted" } }),
    prisma.clinicCase.count({ where: { status: { not: "closed" } } }),
    prisma.aiUsage.count(),
  ]);
  const usage = await prisma.aiUsage.groupBy({
    by: ["feature"],
    _count: { feature: true },
    orderBy: { _count: { feature: "desc" } },
    take: 5,
  });

  const stats = [
    ["Kelas Aktif", classes],
    ["Mahasiswa Aktif", students],
    ["Tugas Menunggu", pending],
    ["Kasus Klinik Aktif", clinic],
    ["AI Query Bulan Ini", aiCount],
  ] as const;

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl">Dasbor Dosen</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([label, value]) => (
          <Card key={label}>
            <p className="text-xs text-mist">{label}</p>
            <p className="font-serif text-3xl">{value}</p>
          </Card>
        ))}
      </div>
      <Card>
        <h2 className="font-serif text-xl">AI Usage</h2>
        <ul className="mt-2 text-sm">
          {usage.map((u) => (
            <li key={u.feature}>
              {u.feature}: {u._count.feature}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-mist">Akurasi sitasi dijaga oleh citation validation — AI tidak mengarang pasal.</p>
      </Card>
    </div>
  );
}
