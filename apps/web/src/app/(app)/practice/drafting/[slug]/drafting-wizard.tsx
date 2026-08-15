"use client";

import { useState, useTransition } from "react";
import { createDraft } from "@/server/drafting";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ErrorState, LoadingSkeleton } from "@/components/states";

const LABELS: Record<string, string> = {
  nama1: "Pihak Pertama — Nama",
  alamat1: "Pihak Pertama — Alamat",
  nama2: "Pihak Kedua — Nama",
  alamat2: "Pihak Kedua — Alamat",
  objek: "Objek",
  harga: "Harga",
  tempo: "Tempo pembayaran",
};

export function DraftingWizard({
  templateId,
  title,
  fields,
  clauses,
}: {
  templateId: string;
  title: string;
  fields: string[];
  clauses: { key: string; title: string; body: string; explanation: string; risk: string }[];
}) {
  const [step, setStep] = useState(2);
  const [data, setData] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState<string | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <div className="space-y-4">
      <p className="text-xs text-gold">Langkah {step} dari 4</p>
      <h1 className="font-serif text-3xl">{title}</h1>
      <div className="flex gap-2 text-xs">
        {["Template", "Data", "Klausul", "Preview"].map((label, i) => (
          <span key={label} className={`rounded-full px-2 py-1 ${step === i + 1 ? "bg-navy text-white" : "bg-white"}`}>
            {i + 1}. {label}
          </span>
        ))}
      </div>

      {step === 2 ? (
        <Card className="space-y-3">
          <h2 className="font-serif text-xl">Isi Data</h2>
          {fields.map((field) => (
            <label key={field} className="block text-sm">
              <span className="mb-1 block text-mist">{LABELS[field] ?? field}</span>
              <Input value={data[field] ?? ""} onChange={(e) => setData((d) => ({ ...d, [field]: e.target.value }))} />
            </label>
          ))}
          <Button onClick={() => setStep(3)}>Lanjut tinjau klausul</Button>
        </Card>
      ) : null}

      {step === 3 ? (
        <div className="space-y-3">
          {clauses.map((clause) => (
            <Card key={clause.key}>
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg">{clause.title}</h3>
                <Badge>{clause.risk} risk</Badge>
              </div>
              <p className="mt-2 text-sm leading-6">{clause.explanation}</p>
              <p className="mt-2 rounded-xl bg-ivory p-3 text-sm">{clause.body}</p>
            </Card>
          ))}
          <Button
            onClick={() =>
              start(async () => {
                setError(null);
                try {
                  const project = await createDraft({ templateId, title, data });
                  setPreview(project.versions[0]?.content ?? "");
                  setMissing(JSON.parse(project.reviews[0]?.missingClauses ?? "[]") as string[]);
                  setStep(4);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Gagal generate");
                }
              })
            }
          >
            Generate draf
          </Button>
        </div>
      ) : null}

      {pending ? <LoadingSkeleton /> : null}
      {error ? <ErrorState message={error} /> : null}

      {step === 4 && preview ? (
        <Card>
          <h2 className="font-serif text-xl">Preview</h2>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-7">{preview}</pre>
          <p className="mt-4 text-sm text-mist">Missing clause: {missing.length ? missing.join(", ") : "Tidak ada."}</p>
          <p className="mt-2 text-xs text-mist">Dokumen ini untuk latihan. Bukan nasihat hukum definitif.</p>
        </Card>
      ) : null}
    </div>
  );
}
