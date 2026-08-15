"use server";

import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";

const PHASES = ["brief", "role", "prep", "session", "argument", "counter", "closing", "eval"] as const;

export async function startMootSession(scenarioId: string, roleKey: string) {
  const ctx = await requireUser();
  return prisma.mootSession.create({
    data: { scenarioId, userId: ctx.userId, roleKey, phase: "prep" },
  });
}

export async function sendMootMessage(sessionId: string, body: string) {
  const ctx = await requireUser();
  const session = await prisma.mootSession.findFirst({
    where: { id: sessionId, userId: ctx.userId },
    include: { scenario: { include: { roles: true } } },
  });
  if (!session) throw new Error("Sesi tidak ditemukan");

  await prisma.mootMessage.create({
    data: { sessionId, speaker: session.roleKey, body, phase: session.phase },
  });

  const opponent = session.scenario.roles.find((r) => r.key !== session.roleKey);
  const reply = composeMootReply(session.roleKey, body, session.scenario.brief, session.scenario.hiddenFacts);
  await prisma.mootMessage.create({
    data: {
      sessionId,
      speaker: opponent?.key ?? "hakim",
      body: reply,
      phase: session.phase,
    },
  });

  const idx = PHASES.indexOf(session.phase as (typeof PHASES)[number]);
  const next = PHASES[Math.min(idx + 1, PHASES.length - 1)] ?? "eval";
  await prisma.mootSession.update({ where: { id: sessionId }, data: { phase: next } });

  if (next === "eval") {
    const quality = Math.min(95, 55 + Math.floor(body.length / 20));
    await prisma.mootScore.upsert({
      where: { sessionId },
      update: { argumentQuality: quality, legalBasis: 70, consistency: 75, total: Math.round((quality + 70 + 75) / 3), suggestions: "Perkuat sitasi pasal dan jaga konsistensi fakta." },
      create: { sessionId, argumentQuality: quality, legalBasis: 70, consistency: 75, total: Math.round((quality + 70 + 75) / 3), suggestions: "Perkuat sitasi pasal dan jaga konsistensi fakta." },
    });
  }

  return prisma.mootSession.findUnique({
    where: { id: sessionId },
    include: { messages: true, score: true, scenario: true },
  });
}

function composeMootReply(userRole: string, userText: string, brief: string, hiddenFacts: string) {
  const leaked = hiddenFacts && userText.toLowerCase().includes(hiddenFacts.slice(0, 12).toLowerCase());
  if (leaked) {
    return "Majelis mengingatkan: fakta yang tidak terungkap dalam berkas tidak boleh dikemukakan. Tetap pada case brief.";
  }
  if (userRole === "penggugat" || userRole === "advokat") {
    return `Sebagai Tergugat, kami menolak dalil tersebut. ${brief} Cacat objek harus diuji sebelum wanprestasi dinyatakan.`;
  }
  if (userRole === "tergugat") {
    return "Penggugat tetap pada dalil somasi dan bukti pembayaran. Mohon majelis menilai prestasi esensial jual beli.";
  }
  return "Majelis mencatat argumen. Para pihak diminta merujuk fakta yang telah terungkap saja.";
}

export const mootPhaseSchema = z.enum(PHASES);
