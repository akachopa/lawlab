import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function DecisionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const { slug } = await params;
  const decision = await prisma.courtDecision.findUnique({ where: { slug } });
  if (!decision) notFound();
  const sections = [
    ["Facts", decision.facts],
    ["Legal Issues", decision.legalIssues],
    ["Rules", decision.rules],
    ["Arguments", decision.arguments],
    ["Judge Consideration", decision.considerations],
    ["Ratio Decidendi", decision.ratio],
    ["Decision", decision.decision],
  ] as const;

  return (
    <div className="space-y-4">
      <Badge>Case Brief {decision.isDemo ? "DEMO" : ""}</Badge>
      <h1 className="font-serif text-3xl">{decision.title}</h1>
      <p className="text-sm text-mist">
        {decision.number} · {decision.court} · {decision.year} · {decision.classification}
      </p>
      {sections.map(([title, body]) => (
        <Card key={title}>
          <h2 className="font-serif text-lg">{title}</h2>
          <p className="mt-2 text-sm leading-7">{body}</p>
        </Card>
      ))}
      <Link href={`/research?q=${encodeURIComponent(decision.title)}`}>
        <Button>Tanya AI</Button>
      </Link>
    </div>
  );
}
