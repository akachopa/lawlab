import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { submitDailyChallenge } from "@/server/learn";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";

export default async function ChallengePage() {
  await requireUser();
  const challenge = await prisma.dailyChallenge.findFirst({ orderBy: { dateKey: "desc" } });
  if (!challenge) return <Card>Tidak ada tantangan hari ini.</Card>;

  async function submit(formData: FormData) {
    "use server";
    await submitDailyChallenge(challenge!.id, String(formData.get("answer") ?? ""));
    redirect("/");
  }

  return (
    <Card>
      <p className="text-xs text-gold">+{challenge.xpReward} XP</p>
      <h1 className="font-serif text-2xl">{challenge.question}</h1>
      <form action={submit} className="mt-4 space-y-3">
        <Textarea name="answer" placeholder="Tulis dasar hukum dan nalar singkat..." required />
        <Button type="submit">Kirim jawaban</Button>
      </form>
    </Card>
  );
}
