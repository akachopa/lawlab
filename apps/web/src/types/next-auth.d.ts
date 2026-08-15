import type { PermissionKey, RoleKey } from "@lawlab/auth";
import "next-auth";

declare module "next-auth" {
  interface User {
    roles?: RoleKey[];
    institutionId?: string | null;
  }

  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      roles: RoleKey[];
      institutionId: string | null;
      permissions: PermissionKey[];
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    roles?: RoleKey[];
    institutionId?: string | null;
  }
}
