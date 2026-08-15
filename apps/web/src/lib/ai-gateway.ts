import { createAiGateway } from "@lawlab/ai";
import { prisma } from "./db";

export function getAiGateway(userId?: string, institutionId?: string | null) {
  return createAiGateway({
    openaiKey: process.env.OPENAI_API_KEY,
    fastModel: process.env.OPENAI_FAST_MODEL,
    reasoningModel: process.env.OPENAI_REASONING_MODEL,
    usage: {
      async record(usage) {
        if (!userId) return;
        await prisma.aiUsage.create({
          data: {
            userId,
            institutionId: institutionId ?? null,
            feature: usage.feature,
            provider: usage.provider,
            model: usage.model,
            inputTokens: usage.inputTokens,
            outputTokens: usage.outputTokens,
            durationMs: usage.durationMs,
            estimatedCost: usage.estimatedCost,
          },
        });
      },
    },
  });
}
