import { describe, expect, it } from "vitest";
import {
  assertTenantAccess,
  canAccessClinicCase,
  hasPermission,
  permissionsForRoles,
  TenantIsolationError,
  type AuthContext,
} from "./index";

function ctx(partial: Partial<AuthContext>): AuthContext {
  return {
    userId: "u1",
    email: "a@b.c",
    name: "A",
    roles: ["student"],
    institutionId: "inst-1",
    permissions: permissionsForRoles(partial.roles ?? ["student"]),
    ...partial,
  };
}

describe("rbac", () => {
  it("grants student research but not admin", () => {
    const student = ctx({ roles: ["student"] });
    expect(hasPermission(student, "research.read")).toBe(true);
    expect(hasPermission(student, "admin.access")).toBe(false);
  });

  it("superadmin bypasses tenant checks", () => {
    const admin = ctx({ roles: ["superadmin"], institutionId: "inst-1" });
    expect(() => assertTenantAccess(admin, "inst-other")).not.toThrow();
  });

  it("blocks cross-tenant access", () => {
    const student = ctx({ roles: ["student"], institutionId: "inst-1" });
    expect(() => assertTenantAccess(student, "inst-2")).toThrow(TenantIsolationError);
  });

  it("limits clinic documents to assignees and client", () => {
    const student = ctx({ userId: "s1", roles: ["student"] });
    expect(canAccessClinicCase({ ctx: student, clientUserId: "c1", assigneeIds: ["s1"] })).toBe(true);
    expect(canAccessClinicCase({ ctx: student, clientUserId: "c1", assigneeIds: ["other"] })).toBe(false);
  });
});
