"use client";

import { useState, useTransition } from "react";
import { analyzeUploadedContract } from "@/server/drafting";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/states";

export default function ContractAnalyzerPage() {
  const [text, setText] = useState("Pihak Pertama wajib menyerahkan barang. Harga Rp15.000.000.");
  const [result, setResult] = useState<Awaited<ReturnType<typeof analyzeUploadedContract>>["result"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-gold">Contract Analyzer</p>
        <h1 className="font-serif text-3xl">Analisis Kontrak</h1>
        <p className="text-sm text-mist">Unggah teks kontrak (PDF/DOCX parser penuh menyusul). Hasil bukan nasihat hukum definitif.</p>
      </div>
      <Card>
        <Textarea value={text} onChange={(e) => setText(e.target.value)} />
        <Button
          className="mt-3"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setError(null);
              try {
                const res = await analyzeUploadedContract("kontrak-demo.txt", text);
                setResult(res.result);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Gagal analisis");
              }
            })
          }
        >
          Analisis
        </Button>
      </Card>
      {error ? <ErrorState message={error} /> : null}
      {result ? (
        <div className="space-y-3">
          <Card>
            <h2 className="font-serif text-lg">Executive Summary</h2>
            <p className="mt-2 text-sm">{result.executiveSummary}</p>
          </Card>
          <Card>
            <h2 className="font-serif text-lg">Key Obligations</h2>
            <p className="mt-2 text-sm">{result.keyObligations}</p>
          </Card>
          <Card>
            <h2 className="font-serif text-lg">Risk</h2>
            <ul className="mt-2 list-disc pl-5 text-sm">
              {result.risks.map((r) => (
                <li key={r.label}>
                  {r.label} ({r.level}) — {r.note}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="font-serif text-lg">Missing Clauses</h2>
            <p className="text-sm">{result.missingClauses.join(", ") || "Tidak terdeteksi"}</p>
          </Card>
          <Card>
            <h2 className="font-serif text-lg">Recommendations</h2>
            <ul className="list-disc pl-5 text-sm">
              {result.recommendations.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-mist">{result.disclaimer}</p>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
