import { requirePermission } from "@/lib/session";
import { Card } from "@/components/ui/card";

export default async function LecturerSettingsPage() {
  await requirePermission("lecturer.access");
  return (
    <Card>
      <h1 className="font-serif text-2xl">Pengaturan dosen</h1>
      <p className="mt-2 text-sm text-mist">Rubrik, notifikasi, dan preferensi kelas dapat ditambah pada fase berikutnya.</p>
    </Card>
  );
}
