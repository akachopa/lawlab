import { redirect } from "next/navigation";
import { submitClinicCase } from "@/server/clinic";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default async function NewClinicPage() {
  await requireUser();

  async function submit(formData: FormData) {
    "use server";
    await submitClinicCase({
      name: String(formData.get("name")),
      contact: String(formData.get("contact")),
      domicile: String(formData.get("domicile")),
      category: String(formData.get("category")),
      chronology: String(formData.get("chronology")),
      urgency: String(formData.get("urgency")) as "low" | "medium" | "high",
      consent: true,
    });
    redirect("/clinic");
  }

  return (
    <Card>
      <h1 className="font-serif text-2xl">Ajukan Kasus Klinik</h1>
      <form action={submit} className="mt-4 space-y-3">
        <Input name="name" placeholder="Nama" required />
        <Input name="contact" placeholder="Kontak" required />
        <Input name="domicile" placeholder="Domisili" required />
        <Input name="category" placeholder="Kategori" defaultValue="Perdata" required />
        <select name="urgency" className="min-h-11 w-full rounded-xl border border-navy/15 bg-white px-3 text-sm">
          <option value="low">Rendah</option>
          <option value="medium">Sedang</option>
          <option value="high">Tinggi</option>
        </select>
        <Textarea name="chronology" placeholder="Kronologi" required />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="consent" required /> Saya menyetujui pemrosesan data sensitif untuk pendampingan.
        </label>
        <Button type="submit">Kirim</Button>
      </form>
    </Card>
  );
}
