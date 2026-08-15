"use server";

import { z } from "zod";
import { composeGroundedAnswer } from "@lawlab/legal-engine";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { track } from "@/lib/analytics";
import { tenantWhere } from "@lawlab/auth";

const askSchema = z.object({
  question: z.string().min(8).max(2000),
  mode: z.enum(["quick", "deep", "regulation", "decision", "academic"]).default("quick"),
  threadId: z.string().optional(),
});

export async function askLegalAi(input: z.infer<typeof askSchema>) {
  const ctx = await requirePermission("research.read");
  const data = askSchema.parse(input);

  const [articles, decisions] = await Promise.all([
    prisma.regulationArticle.findMany({
      include: { regulation: true },
      take: 200,
    }),
    prisma.courtDecision.findMany({
      where: tenantWhere(ctx),
      take: 50,
    }),
  ]);

  const answer = composeGroundedAnswer({
    query: data.question,
    articles: articles.map((article) => ({
      id: article.id,
      regulationId: article.regulationId,
      regulationTitle: article.regulation.title,
      regulationNumber: article.regulation.number,
      year: article.regulation.year,
      kind: article.regulation.kind,
      articleNo: article.articleNo,
      heading: article.heading,
      text: article.text,
      officialUrl: article.regulation.officialUrl,
      isDemo: article.regulation.isDemo,
      slug: article.regulation.slug,
    })),
    decisions: decisions.map((d) => ({
      id: d.id,
      slug: d.slug,
      number: d.number,
      court: d.court,
      year: d.year,
      title: d.title,
      summary: d.summary,
      officialUrl: d.officialUrl,
      isDemo: d.isDemo,
    })),
  });

  const thread = data.threadId
    ? await prisma.researchThread.update({
        where: { id: data.threadId },
        data: { updatedAt: new Date(), title: data.question.slice(0, 80), mode: data.mode },
      })
    : await prisma.researchThread.create({
        data: { userId: ctx.userId, title: data.question.slice(0, 80), mode: data.mode },
      });

  await prisma.researchMessage.create({
    data: { threadId: thread.id, role: "user", content: data.question },
  });
  await prisma.researchMessage.create({
    data: {
      threadId: thread.id,
      role: "assistant",
      content: answer.ringkasan,
      payload: JSON.stringify(answer),
    },
  });

  const request = await prisma.aiRequest.create({
    data: { userId: ctx.userId, feature: "legal_research", prompt: data.question },
  });
  const response = await prisma.aiResponse.create({
    data: {
      requestId: request.id,
      content: JSON.stringify(answer),
      provider: answer.provider,
      model: answer.model,
    },
  });
  for (const source of answer.sources) {
    await prisma.aiCitation.create({
      data: {
        responseId: response.id,
        citationId: null,
        documentId: source.document_id,
        sourceUrl: source.source_url,
        article: source.article,
        section: source.section,
        confidence: source.confidence,
        verified: source.verified,
        label: source.label,
      },
    });
  }

  await prisma.aiUsage.create({
    data: {
      userId: ctx.userId,
      institutionId: ctx.institutionId,
      feature: "legal_research",
      provider: answer.provider,
      model: answer.model,
      inputTokens: Math.ceil(data.question.length / 4),
      outputTokens: Math.ceil(answer.analisis.length / 4),
      durationMs: 12,
      estimatedCost: 0,
    },
  });

  await track("research_query", ctx.userId, { mode: data.mode });
  return { threadId: thread.id, answer };
}

export async function saveResearch(input: { title: string; body: string; sources: string }) {
  const ctx = await requirePermission("research.write");
  const project = await prisma.researchProject.create({
    data: {
      userId: ctx.userId,
      institutionId: ctx.institutionId,
      title: input.title,
      notes: { create: { userId: ctx.userId, title: input.title, body: input.body } },
    },
  });
  await track("research_saved", ctx.userId, { projectId: project.id });
  return project;
}

export async function toggleBookmark(kind: string, refId: string, title: string) {
  const ctx = await requirePermission("research.write");
  const existing = await prisma.bookmark.findUnique({
    where: { userId_kind_refId: { userId: ctx.userId, kind, refId } },
  });
  if (existing) {
    await prisma.bookmark.delete({ where: { id: existing.id } });
    return { bookmarked: false };
  }
  await prisma.bookmark.create({ data: { userId: ctx.userId, kind, refId, title } });
  return { bookmarked: true };
}
