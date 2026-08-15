import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { assignClinicCase, updateClinicStatus } from "@/server/clinic";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { clinicStatusLabel } from "@/lib/utils";

export default async function AdminClinicPage() {
  const ctx = await requirePermission("clinic.manage");
  const cases = await prisma.clinicCase.findMany({
    include: { client: true, assignments: true },
    orderBy: { createdAt: "desc" },
  });
  const staff = await prisma.user.findMany({
    where: {
      userRoles: { some: { role: { key: { in: ["student", "supervisor", "practitioner", "lecturer"] } } } },
    },
    take: 20,
  });

  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Klinik — internal</h1>
      {cases.map((item) => (
        <Card key={item.id}>
          <h2 className="font-serif text-lg">{item.client.name}</h2>
          <p className="text-sm text-mist">
            {item.category} · {clinicStatusLabel(item.status)}
          </p>
          <p className="mt-2 text-sm">{item.chronology}</p>
          <form
            className="mt-3 flex flex-wrap gap-2"
            action={async (formData) => {
              "use server";
              await updateClinicStatus(item.id, String(formData.get("status")));
            }}
          >
            <select name="status" defaultValue={item.status} className="rounded-xl border border-navy/15 px-3 text-sm">
              {["submitted", "screening", "accepted", "assigned", "consultation", "recommendation", "closed"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <Button type="submit" variant="outline">
              Ubah status
            </Button>
          </form>
          <form
            className="mt-2 flex flex-wrap gap-2"
            action={async (formData) => {
              "use server";
              await assignClinicCase(item.id, String(formData.get("assigneeId")), String(formData.get("role")));
            }}
          >
            <select name="assigneeId" className="rounded-xl border border-navy/15 px-3 text-sm">
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input name="role" defaultValue="student" className="rounded-xl border border-navy/15 px-3 text-sm" />
            <Button type="submit">Assign</Button>
          </form>
          <p className="mt-2 text-xs text-mist">Audit: setiap perubahan status dan assignment tercatat. Tenant: {ctx.institutionId}</p>
        </Card>
      ))}
    </div>
  );
}
