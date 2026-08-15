import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function AdminTemplatesPage() {
  await requirePermission("admin.access");
  const templates = await prisma.documentTemplate.findMany({ include: { clauses: true } });
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Template</h1>
      {templates.map((t) => (
        <Card key={t.id}>
          <h2 className="font-serif text-lg">{t.title}</h2>
          <p className="text-sm text-mist">{t.clauses.length} klausul</p>
        </Card>
      ))}
    </div>
  );
}
