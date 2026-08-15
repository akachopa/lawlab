import { AppShell } from "@/components/shell/app-shell";
import { adminNav } from "@/components/shell/nav";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePermission("admin.access");
  return (
    <AppShell name={user.name} sidebar={adminNav}>
      {children}
    </AppShell>
  );
}
