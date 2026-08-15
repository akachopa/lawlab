import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function AdminSettingsPage() {
  await requirePermission("admin.access");
  const institution = await prisma.institution.findFirst({ include: { settings: true, faculties: { include: { programs: true } } } });
  return (
    <Card>
      <h1 className="font-serif text-2xl">{institution?.name}</h1>
      <p className="text-sm text-mist">{institution?.slug}</p>
      <ul className="mt-3 text-sm">
        {institution?.faculties.map((f) => (
          <li key={f.id}>
            {f.name} — {f.programs.map((p) => p.name).join(", ")}
          </li>
        ))}
      </ul>
    </Card>
  );
}
