import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { permissionsForRoles, type RoleKey } from "@lawlab/auth";
import { prisma } from "./db";
import { authConfig } from "./auth.config";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
          }),
        ]
      : []),
    Credentials({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
          include: {
            userRoles: { include: { role: true } },
            institutionUsers: true,
          },
        });
        if (!user?.passwordHash || !user.isActive) return null;
        const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!ok) return null;
        const roles = user.userRoles.map((ur) => ur.role.key as RoleKey);
        const institutionId = user.institutionUsers[0]?.institutionId ?? null;
        await prisma.auditLog.create({
          data: {
            userId: user.id,
            institutionId,
            action: "login",
            entity: "user",
            entityId: user.id,
          },
        });
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          roles,
          institutionId,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async session({ session, token }) {
      const roles = (token.roles as RoleKey[]) ?? [];
      session.user.id = token.sub ?? "";
      session.user.roles = roles;
      session.user.institutionId = (token.institutionId as string | null) ?? null;
      session.user.permissions = permissionsForRoles(roles);
      return session;
    },
  },
});
