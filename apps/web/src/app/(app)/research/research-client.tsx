"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { askLegalAi, saveResearch } from "@/server/research";
import type { ResearchAnswer } from "@lawlab/legal-engine";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/states";

const MODES = [
  { key: "quick", label: "Quick Answer" },
  { key: "deep", label: "Deep Research" },
  { key: "regulation", label: "Regulation" },
  { key: "decision", label: "Court Decision" },
  { key: "academic", label: "Academic" },
] as const;

type Thread = {
  id: string;
  title: string;
  messages: { id: string; role: string; content: string; payload: string }[];
};

export function ResearchClient({
  initialQuery,
  threads,
}: {
  initialQuery: string;
  threads: Thread[];
}) {
  const [question, setQuestion] = useState(initialQuery || "Apa syarat sah perjanjian menurut KUHPerdata?");
  const [mode, setMode] = useState<(typeof MODES)[number]["key"]>("quick");
  const [answer, setAnswer] = useState<ResearchAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit() {
    setError(null);
    start(async () => {
      try {
        const result = await askLegalAi({ question, mode });
        setAnswer(result.answer);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Gagal memproses riset");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-gold">AI Legal Assistant</p>
          <h1 className="font-serif text-3xl text-navy">Riset Hukum</h1>
        </div>
        <div className="flex gap-2 text-sm">
          <Link className="text-navy underline" href="/research/regulations">
            Regulasi
          </Link>
          <Link className="text-navy underline" href="/research/decisions">
            Putusan
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {MODES.map((item) => (
          <button
            key={item.key}
            onClick={() => setMode(item.key)}
            className={`rounded-full px-3 py-1 text-xs ${mode === item.key ? "bg-navy text-white" : "bg-white text-navy"}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <Card>
        <Textarea value={question} onChange={(e) => setQuestion(e.target.value)} />
        <Button className="mt-3" onClick={submit} disabled={pending}>
          {pending ? "Mencari sumber..." : "Tanyakan"}
        </Button>
      </Card>

      {pending ? <LoadingSkeleton /> : null}
      {error ? <ErrorState message={error} /> : null}
      {!pending && !answer ? (
        <EmptyState
          title="Mulai percakapan riset"
          hint="AI hanya merangkum sumber yang terindeks. Tidak ada sitasi, tidak ada pasal yang dikarang."
        />
      ) : null}

      {answer ? (
        <div className="space-y-3">
          <Card>
            <h2 className="font-serif text-xl">Ringkasan</h2>
            <p className="mt-2 text-sm leading-6">{answer.ringkasan}</p>
          </Card>
          <Card>
            <h2 className="font-serif text-xl">Dasar Hukum</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {answer.dasarHukum.length ? answer.dasarHukum.map((item) => <li key={item}>{item}</li>) : <li>Tidak ada</li>}
            </ul>
          </Card>
          <Card>
            <h2 className="font-serif text-xl">Analisis</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{answer.analisis}</p>
          </Card>
          <Card>
            <h2 className="font-serif text-xl">Putusan Terkait</h2>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {answer.putusanTerkait.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="font-serif text-xl">Counter Argument</h2>
            <p className="mt-2 text-sm leading-6">{answer.counterArgument}</p>
          </Card>
          <div className="space-y-2">
            <h2 className="font-serif text-xl">Sumber</h2>
            {answer.sources.length === 0 ? (
              <EmptyState title="Sumber terverifikasi belum ditemukan." hint="LAWLAB tidak akan mengarang pasal atau putusan." />
            ) : (
              answer.sources.map((source) => (
                <Card key={source.citation_id} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{source.title}</p>
                    <p className="text-sm text-mist">{source.article}</p>
                    <Badge className="mt-2">{source.label}</Badge>
                  </div>
                  <Link href={`/research/regulations/${source.document_id}`}>
                    <Button variant="outline">Buka Sumber</Button>
                  </Link>
                </Card>
              ))
            )}
          </div>
          {answer.warning ? <p className="text-sm text-gold-600">{answer.warning}</p> : null}
          <Button
            variant="outline"
            onClick={() =>
              saveResearch({
                title: question.slice(0, 80),
                body: answer.analisis,
                sources: JSON.stringify(answer.sources),
              })
            }
          >
            Simpan riset
          </Button>
        </div>
      ) : null}

      {threads.length ? (
        <Card>
          <h2 className="font-serif text-lg">Riwayat</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {threads.map((t) => (
              <li key={t.id} className="text-mist">
                {t.title}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
