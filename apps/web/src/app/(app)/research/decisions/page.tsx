import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/states";

export default async function DecisionsPage() {
  await requireUser();
  const decisions = await prisma.courtDecision.findMany({ orderBy: { year: "desc" } });
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-gold">Court Decision Explorer</p>
        <h1 className="font-serif text-3xl">Putusan</h1>
        <p className="text-sm text-mist">Skenario edukasi berlabel DEMO — bukan putusan pengadilan nyata.</p>
      </div>
      {decisions.length === 0 ? (
        <EmptyState title="Belum ada putusan terindeks" hint="Admin dapat menambahkan brief edukasi." />
      ) : (
        decisions.map((d) => (
          <Link key={d.id} href={`/research/decisions/${d.slug}`}>
            <Card>
              <div className="flex justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg">{d.title}</h2>
                  <p className="text-sm text-mist">
                    {d.number} · {d.court} · {d.year}
                  </p>
                </div>
                <Badge>{d.isDemo ? "DEMO" : d.classification}</Badge>
              </div>
            </Card>
          </Link>
        ))
      )}
    </div>
  );
}
