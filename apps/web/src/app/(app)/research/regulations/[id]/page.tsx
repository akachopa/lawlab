import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toggleBookmark } from "@/server/research";

export default async function RegulationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const regulation = await prisma.regulation.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: { articles: { orderBy: { sortOrder: "asc" } }, relationsFrom: true, statusHistory: true },
  });
  if (!regulation) notFound();

  async function bookmark() {
    "use server";
    await toggleBookmark("regulation", regulation!.id, regulation!.title);
  }

  return (
    <div className="space-y-4">
      <Badge>{regulation.isDemo ? "Kutipan DEMO" : "Verified Source"}</Badge>
      <h1 className="font-serif text-3xl">{regulation.title}</h1>
      <p className="text-sm text-mist">
        {regulation.number} · {regulation.year} · {regulation.kind} · {regulation.status}
      </p>
      {regulation.aiSummary ? (
        <Card>
          <h2 className="font-serif text-lg">Ringkasan AI</h2>
          <p className="mt-2 text-sm leading-6">{regulation.aiSummary}</p>
        </Card>
      ) : null}
      <Card>
        <h2 className="font-serif text-lg">Daftar Isi</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          {regulation.articles.map((a) => (
            <li key={a.id}>
              {a.articleNo} {a.heading}
            </li>
          ))}
        </ol>
      </Card>
      {regulation.articles.map((article) => (
        <Card key={article.id} id={article.articleNo}>
          <h3 className="font-serif text-lg">
            {article.articleNo} {article.heading}
          </h3>
          <p className="mt-2 text-sm leading-7">{article.text}</p>
        </Card>
      ))}
      <div className="flex flex-wrap gap-2">
        <form action={bookmark}>
          <Button type="submit" variant="outline">
            Bookmark
          </Button>
        </form>
        <Link href={`/research?q=${encodeURIComponent(regulation.title)}`}>
          <Button>Tanya AI</Button>
        </Link>
        {regulation.officialUrl ? (
          <a href={regulation.officialUrl} target="_blank" rel="noreferrer">
            <Button variant="gold">Buka Sumber Resmi</Button>
          </a>
        ) : null}
      </div>
    </div>
  );
}
