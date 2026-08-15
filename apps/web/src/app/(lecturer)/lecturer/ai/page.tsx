import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function AiUsagePage() {
  await requirePermission("ai.usage.read");
  const rows = await prisma.aiUsage.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { user: true },
  });
  const totalCost = rows.reduce((sum, r) => sum + r.estimatedCost, 0);
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">AI Usage</h1>
      <Card>
        <p className="text-sm text-mist">Estimasi biaya (baris terbaru)</p>
        <p className="font-serif text-2xl">${totalCost.toFixed(4)}</p>
      </Card>
      {rows.map((r) => (
        <Card key={r.id} className="text-sm">
          <p className="font-medium">
            {r.feature} · {r.provider}/{r.model}
          </p>
          <p className="text-mist">
            {r.user.name} · {r.inputTokens}+{r.outputTokens} token · {r.durationMs}ms
          </p>
        </Card>
      ))}
    </div>
  );
}
