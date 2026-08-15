"use server";

import { z } from "zod";
import { evaluateCaseAnswer } from "@lawlab/legal-engine";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/session";
import { track } from "@/lib/analytics";

const submitSchema = z.object({
  caseId: z.string(),
  answer: z.string().min(20),
  issues: z.array(z.string()).default([]),
});

export async function submitCaseAttempt(input: z.infer<typeof submitSchema>) {
  const ctx = await requirePermission("case.attempt");
  const data = submitSchema.parse(input);
  const scenario = await prisma.caseScenario.findUnique({ where: { id: data.caseId } });
  if (!scenario) throw new Error("Kasus tidak ditemukan");

  const evaluation = evaluateCaseAnswer({
    answer: data.answer,
    selectedIssues: data.issues,
    expectedIssues: JSON.parse(scenario.expectedIssues) as string[],
    expectedBasis: JSON.parse(scenario.expectedBasis) as string[],
    facts: scenario.facts,
    discussion: scenario.discussion,
  });

  const attempt = await prisma.caseAttempt.create({
    data: {
      caseId: scenario.id,
      userId: ctx.userId,
      issuesJson: JSON.stringify(data.issues),
      answer: data.answer,
      evaluation: {
        create: {
          score: evaluation.score,
          category: evaluation.category,
          issueSpotting: evaluation.issueSpotting,
          legalBasis: evaluation.legalBasis,
          legalReasoning: evaluation.legalReasoning,
          argumentation: evaluation.argumentation,
          conclusion: evaluation.conclusion,
          strongPoints: JSON.stringify(evaluation.strongPoints),
          missedIssues: JSON.stringify(evaluation.missedIssues),
          basisNotes: evaluation.basisNotes,
          counterArgument: evaluation.counterArgument,
          discussion: evaluation.discussion,
        },
      },
    },
    include: { evaluation: true },
  });

  const skill = await prisma.skill.findUnique({ where: { key: "case_analysis" } });
  if (skill) {
    await prisma.skillEvidence.create({
      data: {
        userId: ctx.userId,
        skillId: skill.id,
        kind: "case",
        refId: attempt.id,
        points: Math.round(evaluation.score / 10),
      },
    });
    await prisma.userSkill.upsert({
      where: { userId_skillId: { userId: ctx.userId, skillId: skill.id } },
      update: { score: { increment: Math.round(evaluation.score / 10) } },
      create: { userId: ctx.userId, skillId: skill.id, score: Math.round(evaluation.score / 10), level: 1 },
    });
  }

  await prisma.profile.updateMany({
    where: { userId: ctx.userId },
    data: { xp: { increment: 30 } },
  });

  await track("case_completed", ctx.userId, { caseId: scenario.id, score: evaluation.score });
  return { attemptId: attempt.id, evaluation };
}
