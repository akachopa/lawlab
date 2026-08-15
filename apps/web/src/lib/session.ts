import { redirect } from "next/navigation";
import { hasPermission, type AuthContext, type PermissionKey } from "@lawlab/auth";
import { auth } from "./auth";

export async function getAuthContext(): Promise<AuthContext | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    userId: session.user.id,
    email: session.user.email ?? "",
    name: session.user.name ?? "",
    roles: session.user.roles,
    institutionId: session.user.institutionId,
    permissions: session.user.permissions,
  };
}

export async function requireUser() {
  const ctx = await getAuthContext();
  if (!ctx) redirect("/login");
  return ctx;
}

export async function requirePermission(permission: PermissionKey) {
  const ctx = await requireUser();
  if (!hasPermission(ctx, permission)) redirect("/forbidden");
  return ctx;
}
