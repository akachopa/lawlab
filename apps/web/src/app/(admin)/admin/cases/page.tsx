import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function AdminCasesPage() {
  await requirePermission("admin.access");
  const cases = await prisma.caseScenario.findMany();
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Kasus</h1>
      {cases.map((c) => (
        <Card key={c.id}>
          <h2 className="font-serif text-lg">{c.title}</h2>
          <p className="text-sm text-mist">
            {c.category} · {c.difficulty}
          </p>
        </Card>
      ))}
    </div>
  );
}
