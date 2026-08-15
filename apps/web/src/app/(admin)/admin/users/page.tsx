import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function AdminUsersPage() {
  await requirePermission("user.manage");
  const users = await prisma.user.findMany({
    include: { userRoles: { include: { role: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="space-y-3">
      <h1 className="font-serif text-3xl">Pengguna</h1>
      {users.map((u) => (
        <Card key={u.id} className="flex justify-between text-sm">
          <div>
            <p className="font-medium">{u.name}</p>
            <p className="text-mist">{u.email}</p>
          </div>
          <p>{u.userRoles.map((r) => r.role.key).join(", ")}</p>
        </Card>
      ))}
    </div>
  );
}
