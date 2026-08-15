import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function MootLibraryPage() {
  await requireUser();
  const scenarios = await prisma.mootScenario.findMany({ include: { roles: true } });
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-gold">Moot Court</p>
        <h1 className="font-serif text-3xl">Simulasi Persidangan</h1>
        <p className="text-sm text-mist">Fase teks. AI menjaga peran dan tidak membocorkan hidden fact.</p>
      </div>
      {scenarios.map((s) => (
        <Link key={s.id} href={`/practice/moot/${s.slug}`}>
          <Card>
            <h2 className="font-serif text-xl">{s.title}</h2>
            <p className="text-sm text-mist">{s.brief}</p>
          </Card>
        </Link>
      ))}
    </div>
  );
}
