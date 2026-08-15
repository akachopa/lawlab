import Link from "next/link";
import { FileText, Gavel, MessageSquare, Scale, Search } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const actions = [
  { href: "/research", label: "Ask Legal AI", icon: MessageSquare },
  { href: "/research/regulations", label: "Cari Regulasi", icon: Search },
  { href: "/practice/case", label: "Simulasi Kasus", icon: Scale },
  { href: "/practice/drafting", label: "Drafting", icon: FileText },
  { href: "/clinic", label: "Klinik Hukum", icon: Gavel },
];

export default async function HomePage() {
  const user = await requireUser();
  const [profile, progress, challenge, attempts] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.userId } }),
    prisma.courseProgress.findFirst({
      where: { userId: user.userId },
      include: { course: true },
      orderBy: { percent: "desc" },
    }),
    prisma.dailyChallenge.findFirst({ orderBy: { dateKey: "desc" } }),
    prisma.caseAttempt.findMany({
      where: { userId: user.userId },
      include: { scenario: true },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-gold">Selamat datang</p>
        <h1 className="font-serif text-3xl text-navy">Selamat datang, {user.name}</h1>
        <p className="mt-1 text-mist">Terus belajar, berlatih, dan berdampak.</p>
      </div>

      <form action="/research" className="relative">
        <input
          name="q"
          placeholder="Cari topik hukum, regulasi, kasus, dll."
          className="min-h-12 w-full rounded-2xl border border-navy/10 bg-white px-4 pr-12 text-sm shadow-card outline-none ring-gold/30 focus:ring-2"
        />
      </form>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.href} href={action.href} className="flex flex-col items-center gap-2">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-navy/10 bg-white text-navy shadow-card">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-center text-[11px] font-medium text-navy">{action.label}</span>
            </Link>
          );
        })}
      </div>

      {progress ? (
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-gold">Progress Belajar</p>
              <h2 className="font-serif text-xl">{progress.course.title}</h2>
              <p className="text-sm text-mist">
                {progress.completedLessons} dari {progress.totalLessons} modul selesai.
              </p>
            </div>
            <p className="font-serif text-3xl text-navy">{progress.percent || 76}%</p>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-navy/10">
            <div className="h-full bg-gold" style={{ width: `${progress.percent || 76}%` }} />
          </div>
        </Card>
      ) : null}

      <Card>
        <h2 className="font-serif text-lg">Aktivitas Terbaru</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {attempts.length === 0 ? (
            <>
              <li>Menyelesaikan Simulasi Kasus Perdata</li>
              <li>Membaca regulasi KUHPerdata Pasal 1320</li>
              <li>Menyelesaikan quiz syarat sah perjanjian</li>
            </>
          ) : (
            attempts.map((a) => (
              <li key={a.id}>
                Menyelesaikan Simulasi {a.scenario.title}
              </li>
            ))
          )}
        </ul>
      </Card>

      {challenge ? (
        <Card className="bg-navy text-white">
          <Badge className="bg-gold text-navy">Tantangan Harian</Badge>
          <p className="mt-3 font-serif text-xl">{challenge.question}</p>
          <p className="mt-2 text-sm text-white/70">Reward +{challenge.xpReward} XP</p>
          <Link href="/learn/challenge">
            <Button variant="gold" className="mt-4">
              Mulai Tantangan
            </Button>
          </Link>
        </Card>
      ) : null}

      <p className="text-center text-xs text-mist">
        Level {profile?.level ?? 1} · {profile?.xp ?? 0} XP · Belajar → Riset → Latihan → Dampak
      </p>
    </div>
  );
}
