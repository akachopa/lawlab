import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function ClassesPage() {
  await requirePermission("learn.manage");
  const courses = await prisma.course.findMany({ include: { modules: true } });
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Kelas</h1>
      {courses.map((c) => (
        <Card key={c.id}>
          <h2 className="font-serif text-xl">{c.title}</h2>
          <p className="text-sm text-mist">{c.modules.length} modul</p>
        </Card>
      ))}
    </div>
  );
}
