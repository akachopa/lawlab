import { redirect } from "next/navigation";
import { Scale } from "lucide-react";
import { auth, signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const session = await auth();
  if (session) redirect("/");
  const params = await searchParams;

  async function login(formData: FormData) {
    "use server";
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    await signIn("credentials", {
      email,
      password,
      redirectTo: params.callbackUrl || "/",
    });
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ivory px-4">
      <Card className="w-full max-w-md p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-navy text-gold">
            <Scale className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-serif text-2xl text-navy">LAWLAB</h1>
            <p className="text-xs text-gold">Hukum. Teknologi. Dampak Nyata.</p>
          </div>
        </div>
        <p className="mb-6 text-sm text-mist">
          Masuk untuk belajar, meneliti, dan mempraktikkan hukum. AI membantu — sumber dan supervisi manusia tetap utama.
        </p>
        {params.error ? <p className="mb-3 text-sm text-red-700">Email atau kata sandi tidak valid.</p> : null}
        <form action={login} className="space-y-3">
          <Input name="email" type="email" placeholder="student@lawlab.local" required defaultValue="student@lawlab.local" />
          <Input name="password" type="password" placeholder="Kata sandi" required defaultValue="LawlabDemo123!" />
          <Button type="submit" className="w-full">
            Masuk
          </Button>
        </form>
        <div className="mt-6 space-y-1 text-xs text-mist">
          <p>Demo: student@lawlab.local · lecturer@lawlab.local · admin@lawlab.local</p>
          <p>Kata sandi development: LawlabDemo123!</p>
        </div>
      </Card>
    </div>
  );
}
