import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { MootClient } from "./moot-client";

export default async function MootPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const { slug } = await params;
  const scenario = await prisma.mootScenario.findUnique({
    where: { slug },
    include: { roles: true },
  });
  if (!scenario) notFound();
  return (
    <MootClient
      scenarioId={scenario.id}
      title={scenario.title}
      brief={scenario.brief}
      roles={scenario.roles.map((r) => ({ key: r.key, name: r.name, briefing: r.briefing }))}
    />
  );
}
