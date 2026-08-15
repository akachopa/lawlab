import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function StudentsPage() {
  await requirePermission("lecturer.access");
  const students = await prisma.user.findMany({
    where: { userRoles: { some: { role: { key: "student" } } } },
    include: { profile: true },
  });
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Mahasiswa</h1>
      {students.map((s) => (
        <Card key={s.id} className="flex justify-between">
          <div>
            <p className="font-medium">{s.name}</p>
            <p className="text-sm text-mist">{s.email}</p>
          </div>
          <p className="text-sm">{s.profile?.xp ?? 0} XP</p>
        </Card>
      ))}
    </div>
  );
}
