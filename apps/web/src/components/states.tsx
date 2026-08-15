import { Card } from "./ui/card";

export function LoadingSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-3" aria-busy>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl bg-navy/5" />
      ))}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <Card className="text-center">
      <p className="font-serif text-lg text-navy">{title}</p>
      <p className="mt-1 text-sm text-mist">{hint}</p>
    </Card>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <Card className="border-red-200 bg-red-50">
      <p className="font-medium text-red-800">Terjadi kesalahan</p>
      <p className="mt-1 text-sm text-red-700">{message}</p>
    </Card>
  );
}

export function PermissionDenied() {
  return (
    <Card className="text-center">
      <p className="font-serif text-xl">Akses ditolak</p>
      <p className="mt-2 text-sm text-mist">Peran Anda tidak memiliki izin untuk halaman ini.</p>
    </Card>
  );
}
