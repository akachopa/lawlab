import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminSourcesPage() {
  await requirePermission("source.manage");
  const sources = await prisma.legalSource.findMany({ include: { documents: true } });
  const regulations = await prisma.regulation.findMany();
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Sumber Hukum</h1>
      <p className="text-sm text-mist">Status: Draft · Processing · Active · Needs Review · Deprecated. Data awal berlabel DEMO.</p>
      {sources.map((s) => (
        <Card key={s.id}>
          <div className="flex justify-between">
            <h2 className="font-serif text-lg">{s.title}</h2>
            <Badge>{s.status}</Badge>
          </div>
          <p className="text-sm text-mist">
            {s.kind} · {s.documents.length} dokumen · {s.isDemo ? "DEMO" : "resmi"}
          </p>
        </Card>
      ))}
      {regulations.map((r) => (
        <Card key={r.id}>
          <h2 className="font-serif text-lg">{r.title}</h2>
          <p className="text-sm text-mist">
            {r.number} · {r.status}
          </p>
        </Card>
      ))}
    </div>
  );
}
