import {
  ROLE_PERMISSIONS,
  type PermissionKey,
  type RoleKey,
} from "@lawlab/config";

export interface AuthContext {
  userId: string;
  email: string;
  name: string;
  roles: RoleKey[];
  institutionId: string | null;
  permissions: PermissionKey[];
}

export function permissionsForRoles(roles: RoleKey[]): PermissionKey[] {
  const set = new Set<PermissionKey>();
  for (const role of roles) {
    for (const permission of ROLE_PERMISSIONS[role] ?? []) {
      set.add(permission);
    }
  }
  return [...set];
}

export function hasPermission(ctx: AuthContext, permission: PermissionKey): boolean {
  return ctx.permissions.includes(permission) || ctx.roles.includes("superadmin");
}

export function hasAnyRole(ctx: AuthContext, roles: RoleKey[]): boolean {
  return ctx.roles.some((role) => roles.includes(role));
}

export function assertPermission(ctx: AuthContext, permission: PermissionKey): void {
  if (!hasPermission(ctx, permission)) {
    throw new PermissionDeniedError(permission);
  }
}

export function assertTenantAccess(
  ctx: AuthContext,
  resourceInstitutionId: string | null | undefined,
): void {
  if (ctx.roles.includes("superadmin")) return;
  if (!resourceInstitutionId) return;
  if (ctx.institutionId !== resourceInstitutionId) {
    throw new TenantIsolationError();
  }
}

export function tenantWhere(ctx: AuthContext): { institutionId?: string | null } | object {
  if (ctx.roles.includes("superadmin")) return {};
  if (!ctx.institutionId) return { institutionId: null };
  return {
    OR: [{ institutionId: ctx.institutionId }, { institutionId: null }],
  };
}

export class PermissionDeniedError extends Error {
  constructor(permission: string) {
    super(`Permission denied: ${permission}`);
    this.name = "PermissionDeniedError";
  }
}

export class TenantIsolationError extends Error {
  constructor() {
    super("Tenant isolation violation");
    this.name = "TenantIsolationError";
  }
}

export function canAccessClinicCase(input: {
  ctx: AuthContext;
  clientUserId?: string | null;
  assigneeIds: string[];
}): boolean {
  const { ctx, clientUserId, assigneeIds } = input;
  if (hasAnyRole(ctx, ["superadmin", "institution_admin", "clinic_staff", "supervisor"])) {
    return true;
  }
  if (clientUserId && clientUserId === ctx.userId) return true;
  return assigneeIds.includes(ctx.userId);
}

export { ROLE_PERMISSIONS };
export type { RoleKey, PermissionKey };
