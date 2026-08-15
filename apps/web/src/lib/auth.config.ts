import type { NextAuthConfig } from "next-auth";
import { permissionsForRoles, type RoleKey } from "@lawlab/auth";

export const authConfig = {
  trustHost: true,
  secret: process.env.AUTH_SECRET ?? "lawlab-dev-secret-change-me-32ch",
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const publicPaths = ["/login", "/manifest.webmanifest", "/icons", "/offline", "/forbidden"];
      if (publicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`))) {
        return true;
      }
      if (!auth?.user) return false;
      const roles = auth.user.roles ?? [];
      if (pathname.startsWith("/admin") && !roles.some((r) => ["superadmin", "institution_admin"].includes(r))) {
        return false;
      }
      if (
        pathname.startsWith("/lecturer") &&
        !roles.some((r) => ["superadmin", "institution_admin", "lecturer", "supervisor"].includes(r))
      ) {
        return false;
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.roles = user.roles ?? [];
        token.institutionId = user.institutionId ?? null;
      }
      return token;
    },
    session({ session, token }) {
      const roles = (token.roles as RoleKey[]) ?? [];
      session.user.id = token.sub ?? "";
      session.user.roles = roles;
      session.user.institutionId = (token.institutionId as string | null | undefined) ?? null;
      session.user.permissions = permissionsForRoles(roles);
      return session;
    },
  },
} satisfies NextAuthConfig;
