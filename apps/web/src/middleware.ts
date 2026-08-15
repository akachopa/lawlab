import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "./lib/auth.config";

const { auth } = NextAuth(authConfig);

const publicPaths = ["/login", "/manifest.webmanifest", "/icons", "/offline", "/forbidden"];

export default auth((request) => {
  const { pathname } = request.nextUrl;
  const isPublic = publicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (isPublic) return NextResponse.next();
  if (!request.auth?.user) {
    const login = new URL("/login", request.nextUrl.origin);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }
  const roles = request.auth.user.roles ?? [];
  if (pathname.startsWith("/admin") && !roles.some((r) => ["superadmin", "institution_admin"].includes(r))) {
    return NextResponse.redirect(new URL("/forbidden", request.nextUrl.origin));
  }
  if (
    pathname.startsWith("/lecturer") &&
    !roles.some((r) => ["superadmin", "institution_admin", "lecturer", "supervisor"].includes(r))
  ) {
    return NextResponse.redirect(new URL("/forbidden", request.nextUrl.origin));
  }
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|icon.svg|sw.js|manifest.webmanifest).*)"],
};
