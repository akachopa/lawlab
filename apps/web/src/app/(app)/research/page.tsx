import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { ResearchClient } from "./research-client";

export default async function ResearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireUser();
  const { q } = await searchParams;
  const threads = await prisma.researchThread.findMany({
    orderBy: { updatedAt: "desc" },
    take: 8,
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  return <ResearchClient initialQuery={q ?? ""} threads={threads} />;
}
