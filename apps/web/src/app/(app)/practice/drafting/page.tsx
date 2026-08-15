import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function DraftingLibraryPage() {
  await requireUser();
  const templates = await prisma.documentTemplate.findMany({ orderBy: { title: "asc" } });
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-gold">Legal Drafting Lab</p>
        <h1 className="font-serif text-3xl">Pilih Template</h1>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {templates.map((tpl, index) => (
          <Link key={tpl.id} href={`/practice/drafting/${tpl.slug}`}>
            <Card>
              <p className="text-xs text-gold">Langkah 1 · {index + 1}</p>
              <h2 className="font-serif text-xl">{tpl.title}</h2>
              <p className="mt-1 text-sm text-mist">{tpl.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
