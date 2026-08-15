import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { signOut } from "@/lib/auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatXp } from "@/lib/utils";

export default async function ProfilePage() {
  const user = await requireUser();
  const profile = await prisma.profile.findUnique({ where: { userId: user.userId } });

  async function logout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <div className="space-y-4">
      <Card>
        <p className="text-xs text-gold">{user.roles.join(" · ")}</p>
        <h1 className="font-serif text-3xl">{user.name}</h1>
        <p className="text-mist">{profile?.headline ?? "Pengguna LAWLAB"}</p>
        <p className="mt-3 text-sm">
          Level {profile?.level ?? 1} · {formatXp(profile?.xp ?? 0)} XP · streak {profile?.streak ?? 0}
        </p>
      </Card>
      <div className="grid grid-cols-2 gap-3">
        <Link href="/profile/skills"><Card>Skill Passport</Card></Link>
        <Link href="/learn"><Card>Belajar</Card></Link>
        <Link href="/practice/moot"><Card>Moot Court</Card></Link>
        <Link href="/practice/contracts"><Card>Contract Analyzer</Card></Link>
      </div>
      {user.roles.some((r) => ["lecturer", "supervisor", "institution_admin", "superadmin"].includes(r)) ? (
        <Link href="/lecturer"><Button variant="outline" className="w-full">Dasbor Dosen</Button></Link>
      ) : null}
      {user.roles.some((r) => ["institution_admin", "superadmin"].includes(r)) ? (
        <Link href="/admin"><Button variant="outline" className="w-full">Dasbor Admin</Button></Link>
      ) : null}
      <form action={logout}>
        <Button type="submit" variant="ghost" className="w-full">
          Keluar
        </Button>
      </form>
    </div>
  );
}
