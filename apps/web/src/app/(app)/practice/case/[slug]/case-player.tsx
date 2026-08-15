"use client";

import { useState, useTransition } from "react";
import { submitCaseAttempt } from "@/server/cases";
import type { CaseEvaluationResult } from "@lawlab/legal-engine";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/score-ring";
import { ErrorState, LoadingSkeleton } from "@/components/states";

export function CasePlayer({
  caseId,
  title,
  facts,
  optionalTags,
}: {
  caseId: string;
  title: string;
  facts: string;
  optionalTags: string[];
}) {
  const [issues, setIssues] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<CaseEvaluationResult | null>(null);
  const [showDiscussion, setShowDiscussion] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function toggle(tag: string) {
    setIssues((prev) => (prev.includes(tag) ? prev.filter((i) => i !== tag) : [...prev, tag]));
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-gold">Case Simulator</p>
        <h1 className="font-serif text-3xl">{title}</h1>
      </div>
      <Card>
        <h2 className="font-serif text-xl">Fakta Kasus</h2>
        <p className="mt-2 text-sm leading-7">{facts}</p>
      </Card>
      <Card>
        <h2 className="font-serif text-xl">Issue Spotting</h2>
        <p className="mt-1 text-sm text-mist">Isu hukum apa yang dapat Anda temukan? Tag bersifat opsional — bukan jawaban.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {optionalTags.map((tag) => (
            <button
              key={tag}
              onClick={() => toggle(tag)}
              className={`rounded-full px-3 py-1 text-xs ${issues.includes(tag) ? "bg-navy text-white" : "bg-navy/5 text-navy"}`}
            >
              {tag}
            </button>
          ))}
        </div>
      </Card>
      <Card>
        <h2 className="font-serif text-xl">Jawaban Anda</h2>
        <Textarea
          className="mt-3"
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Tulis isu, dasar hukum, nalar, dan kesimpulan..."
        />
        <Button
          className="mt-3"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              try {
                const res = await submitCaseAttempt({ caseId, answer, issues });
                setResult(res.evaluation);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Gagal menilai");
              }
            })
          }
        >
          Submit
        </Button>
      </Card>
      {pending ? <LoadingSkeleton /> : null}
      {error ? <ErrorState message={error} /> : null}
      {result ? (
        <Card>
          <h2 className="font-serif text-xl">Hasil AI & Feedback</h2>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <ScoreRing score={result.score} />
            <div>
              <p className="text-sm text-mist">Score</p>
              <p className="font-serif text-2xl">
                {result.score} / 100
              </p>
              <Badge className="mt-2">{result.category}</Badge>
            </div>
          </div>
          <ul className="mt-4 space-y-1 text-sm">
            <li>Issue Spotting: {result.issueSpotting}</li>
            <li>Legal Basis: {result.legalBasis}</li>
            <li>Legal Reasoning: {result.legalReasoning}</li>
            <li>Argumentation: {result.argumentation}</li>
            <li>Conclusion: {result.conclusion}</li>
          </ul>
          <h3 className="mt-4 font-serif text-lg">Strong Point</h3>
          <ul className="list-disc pl-5 text-sm">
            {result.strongPoints.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <h3 className="mt-4 font-serif text-lg">Missed Issue</h3>
          <p className="text-sm">{result.missedIssues.join(", ") || "Tidak ada yang terlewat secara signifikan."}</p>
          <h3 className="mt-4 font-serif text-lg">Legal Basis</h3>
          <p className="text-sm">{result.basisNotes}</p>
          <h3 className="mt-4 font-serif text-lg">Counter Argument</h3>
          <p className="text-sm">{result.counterArgument}</p>
          <Button className="mt-4" variant="outline" onClick={() => setShowDiscussion(true)}>
            Lihat Pembahasan Lengkap
          </Button>
          {showDiscussion ? <p className="mt-3 whitespace-pre-wrap text-sm leading-7">{result.discussion}</p> : null}
        </Card>
      ) : null}
    </div>
  );
}
