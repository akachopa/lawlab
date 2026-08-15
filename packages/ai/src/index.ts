export type ModelTier = "fast" | "reasoning" | "embedding";

export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiCompletionRequest {
  feature: string;
  tier: ModelTier;
  messages: AiMessage[];
  temperature?: number;
  maxTokens?: number;
}

export interface AiCompletionResult {
  content: string;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  durationMs: number;
  estimatedCost: number;
  usedFallback: boolean;
}

export interface AiProvider {
  name: string;
  supports(tier: ModelTier): boolean;
  complete(request: AiCompletionRequest): Promise<AiCompletionResult>;
}

export interface UsageRecorder {
  record(usage: Omit<AiCompletionResult, "content" | "usedFallback"> & { feature: string }): Promise<void> | void;
}

const COST_PER_1K: Record<string, { in: number; out: number }> = {
  "gpt-4o-mini": { in: 0.00015, out: 0.0006 },
  "gpt-4o": { in: 0.0025, out: 0.01 },
  local: { in: 0, out: 0 },
};

export function estimateCost(model: string, inputTokens: number, outputTokens: number): number {
  const rate = COST_PER_1K[model] ?? { in: 0, out: 0 };
  return (inputTokens / 1000) * rate.in + (outputTokens / 1000) * rate.out;
}

export class OpenAiProvider implements AiProvider {
  name = "openai";

  constructor(
    private readonly apiKey: string,
    private readonly models: { fast: string; reasoning: string },
  ) {}

  supports(tier: ModelTier): boolean {
    return tier !== "embedding" && Boolean(this.apiKey);
  }

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const started = Date.now();
    const model = request.tier === "reasoning" ? this.models.reasoning : this.models.fast;
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: request.temperature ?? 0.2,
        max_tokens: request.maxTokens ?? 1200,
        messages: request.messages,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI error ${response.status}`);
    }

    const json = (await response.json()) as {
      choices: { message: { content?: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const content = json.choices[0]?.message.content ?? "";
    const inputTokens = json.usage?.prompt_tokens ?? 0;
    const outputTokens = json.usage?.completion_tokens ?? 0;
    return {
      content,
      provider: this.name,
      model,
      inputTokens,
      outputTokens,
      durationMs: Date.now() - started,
      estimatedCost: estimateCost(model, inputTokens, outputTokens),
      usedFallback: false,
    };
  }
}

export class DeterministicProvider implements AiProvider {
  name = "local-legal-engine";

  supports(): boolean {
    return true;
  }

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const started = Date.now();
    const lastUser = [...request.messages].reverse().find((m) => m.role === "user");
    const content = lastUser?.content ?? "";
    return {
      content,
      provider: this.name,
      model: "local",
      inputTokens: Math.ceil(content.length / 4),
      outputTokens: Math.ceil(content.length / 4),
      durationMs: Date.now() - started,
      estimatedCost: 0,
      usedFallback: true,
    };
  }
}

export class AiGateway {
  constructor(
    private readonly providers: AiProvider[],
    private readonly usage?: UsageRecorder,
  ) {}

  async complete(request: AiCompletionRequest): Promise<AiCompletionResult> {
    const eligible = this.providers.filter((p) => p.supports(request.tier));
    let lastError: unknown;
    for (const provider of eligible) {
      try {
        const result = await provider.complete(request);
        await this.usage?.record({
          feature: request.feature,
          provider: result.provider,
          model: result.model,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          durationMs: result.durationMs,
          estimatedCost: result.estimatedCost,
        });
        return result;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError instanceof Error ? lastError : new Error("Semua AI provider gagal");
  }
}

export function createAiGateway(options: {
  openaiKey?: string;
  fastModel?: string;
  reasoningModel?: string;
  usage?: UsageRecorder;
}): AiGateway {
  const providers: AiProvider[] = [];
  if (options.openaiKey) {
    providers.push(
      new OpenAiProvider(options.openaiKey, {
        fast: options.fastModel ?? "gpt-4o-mini",
        reasoning: options.reasoningModel ?? "gpt-4o",
      }),
    );
  }
  providers.push(new DeterministicProvider());
  return new AiGateway(providers, options.usage);
}
