import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function ReportsPage() {
  await requirePermission("lecturer.access");
  const [research, cases, drafts] = await Promise.all([
    prisma.analyticsEvent.count({ where: { name: "research_query" } }),
    prisma.analyticsEvent.count({ where: { name: "case_completed" } }),
    prisma.analyticsEvent.count({ where: { name: "document_completed" } }),
  ]);
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Laporan</h1>
      <Card>Riset: {research}</Card>
      <Card>Kasus selesai: {cases}</Card>
      <Card>Draf selesai: {drafts}</Card>
    </div>
  );
}
