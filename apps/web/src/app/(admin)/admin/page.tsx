import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function AdminHomePage() {
  await requirePermission("admin.access");
  const [users, sources, cases, templates, clinic] = await Promise.all([
    prisma.user.count(),
    prisma.regulation.count(),
    prisma.caseScenario.count(),
    prisma.documentTemplate.count(),
    prisma.clinicCase.count(),
  ]);
  const stats = [
    ["Pengguna", users],
    ["Regulasi", sources],
    ["Kasus", cases],
    ["Template", templates],
    ["Klinik", clinic],
  ] as const;
  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl">Admin Institusi</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {stats.map(([label, value]) => (
          <Card key={label}>
            <p className="text-xs text-mist">{label}</p>
            <p className="font-serif text-3xl">{value}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
