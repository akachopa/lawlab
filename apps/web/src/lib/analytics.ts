import { prisma } from "./db";

export async function track(name: string, userId?: string, payload: Record<string, unknown> = {}) {
  await prisma.analyticsEvent.create({
    data: { name, userId, payload: JSON.stringify(payload) },
  });
  if (process.env.ANALYTICS_SINK === "console") {
    console.info("[analytics]", name, payload);
  }
}
