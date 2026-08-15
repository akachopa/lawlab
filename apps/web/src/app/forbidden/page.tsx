import { PermissionDenied } from "@/components/states";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-ivory p-6">
      <PermissionDenied />
    </div>
  );
}
