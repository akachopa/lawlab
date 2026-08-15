"use client";

import { useState, useTransition } from "react";
import { sendMootMessage, startMootSession } from "@/server/moot";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export function MootClient({
  scenarioId,
  title,
  brief,
  roles,
}: {
  scenarioId: string;
  title: string;
  brief: string;
  roles: { key: string; name: string; briefing: string }[];
}) {
  const [role, setRole] = useState(roles[0]?.key ?? "penggugat");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ speaker: string; body: string }[]>([]);
  const [score, setScore] = useState<{ total: number; suggestions: string } | null>(null);
  const [text, setText] = useState("");
  const [pending, start] = useTransition();

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl">{title}</h1>
      <Card>
        <h2 className="font-serif text-lg">Case Brief</h2>
        <p className="mt-2 text-sm leading-6">{brief}</p>
      </Card>
      <Card>
        <h2 className="font-serif text-lg">Pilih peran</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {roles.map((r) => (
            <button
              key={r.key}
              onClick={() => setRole(r.key)}
              className={`rounded-full px-3 py-1 text-xs ${role === r.key ? "bg-navy text-white" : "bg-navy/5"}`}
            >
              {r.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-mist">{roles.find((r) => r.key === role)?.briefing}</p>
        <Button
          className="mt-3"
          onClick={() =>
            start(async () => {
              const session = await startMootSession(scenarioId, role);
              setSessionId(session.id);
            })
          }
        >
          Mulai sidang
        </Button>
      </Card>
      {sessionId ? (
        <Card>
          <div className="space-y-2 text-sm">
            {messages.map((m, i) => (
              <p key={i}>
                <strong className="capitalize">{m.speaker}:</strong> {m.body}
              </p>
            ))}
          </div>
          <Textarea className="mt-3" value={text} onChange={(e) => setText(e.target.value)} />
          <Button
            className="mt-3"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const updated = await sendMootMessage(sessionId, text);
                setMessages((updated?.messages ?? []).map((m) => ({ speaker: m.speaker, body: m.body })));
                if (updated?.score) setScore({ total: updated.score.total, suggestions: updated.score.suggestions });
                setText("");
              })
            }
          >
            Kirim argumen
          </Button>
        </Card>
      ) : null}
      {score ? (
        <Card>
          <h2 className="font-serif text-lg">Evaluasi</h2>
          <p className="text-sm">Skor {score.total}/100</p>
          <p className="mt-2 text-sm">{score.suggestions}</p>
        </Card>
      ) : null}
    </div>
  );
}
