import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/states";

export default async function RegulationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kind?: string; year?: string; status?: string }>;
}) {
  await requireUser();
  const { q, kind, year, status } = await searchParams;
  const regulations = await prisma.regulation.findMany({
    where: {
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { number: { contains: q } },
              { category: { contains: q } },
            ],
          }
        : {}),
      ...(kind ? { kind } : {}),
      ...(status ? { status } : {}),
      ...(year ? { year: Number(year) } : {}),
    },
    include: { articles: true },
    orderBy: { year: "desc" },
  });

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-gold">Regulation Explorer</p>
        <h1 className="font-serif text-3xl">Regulasi</h1>
      </div>
      <form className="grid gap-2 sm:grid-cols-4">
        <input name="q" defaultValue={q} placeholder="Cari regulasi" className="min-h-11 rounded-xl border border-navy/10 bg-white px-3 text-sm" />
        <input name="kind" defaultValue={kind} placeholder="Jenis" className="min-h-11 rounded-xl border border-navy/10 bg-white px-3 text-sm" />
        <input name="year" defaultValue={year} placeholder="Tahun" className="min-h-11 rounded-xl border border-navy/10 bg-white px-3 text-sm" />
        <input name="status" defaultValue={status} placeholder="Status" className="min-h-11 rounded-xl border border-navy/10 bg-white px-3 text-sm" />
      </form>
      {regulations.length === 0 ? (
        <EmptyState title="Tidak ada regulasi" hint="Ubah filter atau indeks sumber resmi." />
      ) : (
        <div className="space-y-3">
          {regulations.map((reg) => (
            <Link key={reg.id} href={`/research/regulations/${reg.id}`}>
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-lg">{reg.title}</h2>
                    <p className="text-sm text-mist">
                      {reg.number} · {reg.year} · {reg.body}
                    </p>
                  </div>
                  <Badge>{reg.isDemo ? "DEMO" : reg.status}</Badge>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
