import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/states";

export default async function AssignmentsPage() {
  await requirePermission("learn.manage");
  const items = await prisma.assignment.findMany({ include: { submissions: true, course: true } });
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Tugas & Penilaian</h1>
      {items.length === 0 ? <EmptyState title="Belum ada tugas" hint="Buat assignment dari course." /> : null}
      {items.map((a) => (
        <Card key={a.id}>
          <h2 className="font-serif text-lg">{a.title}</h2>
          <p className="text-sm text-mist">
            {a.course.title} · {a.submissions.length} pengumpulan
          </p>
        </Card>
      ))}
    </div>
  );
}
