import { Card } from "@/components/ui/card";

export default function OfflinePage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ivory p-6">
      <Card>
        <h1 className="font-serif text-2xl">Mode offline</h1>
        <p className="mt-2 text-sm text-mist">Materi yang sudah dibuka dapat dibaca ulang. Riset AI membutuhkan koneksi.</p>
      </Card>
    </div>
  );
}
