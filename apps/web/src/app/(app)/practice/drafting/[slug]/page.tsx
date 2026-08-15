import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { DraftingWizard } from "./drafting-wizard";

export default async function DraftingPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const { slug } = await params;
  const template = await prisma.documentTemplate.findUnique({
    where: { slug },
    include: { clauses: { orderBy: { sortOrder: "asc" } } },
  });
  if (!template) notFound();
  return (
    <DraftingWizard
      templateId={template.id}
      title={template.title}
      fields={JSON.parse(template.fieldsJson) as string[]}
      clauses={template.clauses.map((c) => ({
        key: c.key,
        title: c.title,
        body: c.body,
        explanation: c.explanation,
        risk: c.risk,
      }))}
    />
  );
}
