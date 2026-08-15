import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { CasePlayer } from "./case-player";

export default async function CaseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const { slug } = await params;
  const scenario = await prisma.caseScenario.findUnique({ where: { slug } });
  if (!scenario) notFound();
  const optionalTags = ["Wanprestasi", "Penipuan", "PMH", "Cacat kehendak", "PHK", "Iklan menyesatkan", "Kerahasiaan"];
  return (
    <CasePlayer
      caseId={scenario.id}
      title={scenario.title}
      facts={scenario.facts}
      optionalTags={optionalTags}
    />
  );
}
