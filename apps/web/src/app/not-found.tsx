import { EmptyState } from "@/components/states";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ivory p-6">
      <EmptyState title="Halaman tidak ditemukan" hint="Kembali ke beranda LAWLAB." />
    </div>
  );
}
