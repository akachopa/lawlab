import Link from "next/link";
import { CASE_CATEGORIES, DIFFICULTIES } from "@lawlab/config";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/states";

export default async function CaseLibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; difficulty?: string }>;
}) {
  await requireUser();
  const { category, difficulty } = await searchParams;
  const cases = await prisma.caseScenario.findMany({
    where: {
      isPublished: true,
      ...(category ? { category } : {}),
      ...(difficulty ? { difficulty } : {}),
    },
    orderBy: { title: "asc" },
  });

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-gold">Case Simulator</p>
        <h1 className="font-serif text-3xl">Perpustakaan Kasus</h1>
      </div>
      <form className="flex flex-wrap gap-2">
        <select name="category" defaultValue={category} className="min-h-11 rounded-xl border border-navy/10 bg-white px-3 text-sm">
          <option value="">Semua kategori</option>
          {CASE_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select name="difficulty" defaultValue={difficulty} className="min-h-11 rounded-xl border border-navy/10 bg-white px-3 text-sm">
          <option value="">Semua tingkat</option>
          {DIFFICULTIES.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <button className="rounded-xl bg-navy px-4 text-sm text-white">Filter</button>
      </form>
      {cases.length === 0 ? <EmptyState title="Tidak ada kasus" hint="Coba ubah filter." /> : null}
      <div className="grid gap-3 md:grid-cols-2">
        {cases.map((item) => (
          <Link key={item.id} href={`/practice/case/${item.slug}`}>
            <Card className="h-full">
              <div className="flex gap-2">
                <Badge>{item.category}</Badge>
                <Badge className="bg-navy/5 text-navy">{item.difficulty}</Badge>
              </div>
              <h2 className="mt-3 font-serif text-xl">{item.title}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-mist">{item.facts}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
