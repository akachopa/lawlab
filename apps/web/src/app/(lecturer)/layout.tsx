import { AppShell } from "@/components/shell/app-shell";
import { lecturerNav } from "@/components/shell/nav";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function LecturerLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePermission("lecturer.access");
  return (
    <AppShell name={user.name} sidebar={lecturerNav}>
      {children}
    </AppShell>
  );
}
