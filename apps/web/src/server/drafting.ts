"use server";

import { z } from "zod";
import { detectMissingClauses, interpolateTemplate } from "@lawlab/legal-engine";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { track } from "@/lib/analytics";

const createSchema = z.object({
  templateId: z.string(),
  title: z.string().min(3),
  data: z.record(z.string()),
});

export async function createDraft(input: z.infer<typeof createSchema>) {
  const ctx = await requirePermission("drafting.write");
  const data = createSchema.parse(input);
  const template = await prisma.documentTemplate.findUnique({
    where: { id: data.templateId },
    include: { clauses: { orderBy: { sortOrder: "asc" } } },
  });
  if (!template) throw new Error("Template tidak ditemukan");

  const rendered = template.clauses.map((clause) => ({
    key: clause.key,
    title: clause.title,
    body: interpolateTemplate(clause.body, data.data),
    risk: clause.risk,
  }));
  const missing = detectMissingClauses(
    template.clauses.filter((c) => c.required).map((c) => c.key),
    rendered.map((c) => c.key),
  );
  const content = rendered.map((c) => `## ${c.title}\n${c.body}`).join("\n\n");

  const project = await prisma.draftProject.create({
    data: {
      templateId: template.id,
      userId: ctx.userId,
      title: data.title,
      dataJson: JSON.stringify(data.data),
      status: "generated",
      versions: { create: { content } },
      clauses: { create: rendered },
      reviews: { create: { missingClauses: JSON.stringify(missing), notes: "Deteksi klausul otomatis." } },
    },
    include: { clauses: true, reviews: true, versions: true, template: { include: { clauses: true } } },
  });

  await track("document_completed", ctx.userId, { template: template.slug });
  return project;
}

export async function analyzeUploadedContract(fileName: string, text: string) {
  const ctx = await requirePermission("drafting.write");
  const { analyzeContractText } = await import("@lawlab/legal-engine");
  const result = analyzeContractText(text);
  const row = await prisma.contractAnalysis.create({
    data: {
      userId: ctx.userId,
      fileName,
      fileKey: `local/${ctx.userId}/${Date.now()}-${fileName}`,
      resultJson: JSON.stringify(result),
      disclaimer: result.disclaimer,
    },
  });
  return { id: row.id, result };
}
