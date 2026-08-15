import Link from "next/link";
import { getMyClinicCases } from "@/server/clinic";
import { requireUser } from "@/lib/session";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClinicTimeline } from "@/components/clinic-timeline";
import { clinicStatusLabel } from "@/lib/utils";
import { EmptyState } from "@/components/states";

export default async function ClinicPage() {
  await requireUser();
  const cases = await getMyClinicCases();
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-gold">Klinik Hukum Digital</p>
          <h1 className="font-serif text-3xl">Kasus Anda</h1>
        </div>
        <Link href="/clinic/new">
          <Button>Ajukan kasus</Button>
        </Link>
      </div>
      {cases.length === 0 ? <EmptyState title="Belum ada kasus" hint="Ajukan pendampingan dengan persetujuan data." /> : null}
      {cases.map((item) => (
        <Card key={item.id}>
          <div className="flex justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl">{item.category}</h2>
              <p className="text-sm text-mist">{item.chronology}</p>
            </div>
            <Badge>{clinicStatusLabel(item.status)}</Badge>
          </div>
          <div className="mt-4">
            <ClinicTimeline status={item.status} />
          </div>
          {item.appointments[0] ? (
            <p className="mt-3 text-sm">
              Konsultasi: {item.appointments[0].scheduledAt.toLocaleString("id-ID")} ({item.appointments[0].channel})
            </p>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
