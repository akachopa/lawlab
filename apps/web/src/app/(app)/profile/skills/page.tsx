import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatXp } from "@/lib/utils";

const LEVELS = ["", "Beginner", "Developing", "Competent", "Advanced", "Expert"];

export default async function SkillsPage() {
  const user = await requireUser();
  const [profile, skills, badges, certificates] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.userId } }),
    prisma.userSkill.findMany({ where: { userId: user.userId }, include: { skill: true } }),
    prisma.userBadge.findMany({ where: { userId: user.userId }, include: { badge: true } }),
    prisma.certificate.findMany({ where: { userId: user.userId } }),
  ]);

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="font-serif text-3xl">{user.name}</h1>
        <p className="text-mist">Mahasiswa Hukum</p>
        <p className="mt-2">
          Level {profile?.level ?? 6} · {formatXp(profile?.xp ?? 1250)} XP
        </p>
      </Card>
      <Card>
        <h2 className="font-serif text-xl">Skill radar</h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {skills.map((item) => (
            <div key={item.id}>
              <div className="flex justify-between text-sm">
                <span>{item.skill.name}</span>
                <span>{LEVELS[item.level] ?? item.level}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-navy/10">
                <div className="h-full rounded-full bg-gold" style={{ width: `${item.level * 20}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-mist">Level hanya naik berdasarkan evidence: course, kasus, drafting, moot, klinik, penilaian dosen.</p>
      </Card>
      <Card>
        <h2 className="font-serif text-xl">Lencana</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {badges.map((b) => (
            <Badge key={b.id}>{b.badge.name}</Badge>
          ))}
        </div>
      </Card>
      <Card>
        <h2 className="font-serif text-xl">Sertifikat</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {certificates.map((c) => (
            <li key={c.id}>{c.title}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
