import { clinicStatusLabel } from "@/lib/utils";

const STEPS = ["submitted", "screening", "assigned", "consultation", "closed"];

export function ClinicTimeline({ status }: { status: string }) {
  const current = STEPS.includes(status) ? status : status === "review" ? "screening" : status;
  const idx = Math.max(0, STEPS.indexOf(current));
  return (
    <ol className="space-y-3">
      {STEPS.map((step, i) => (
        <li key={step} className="flex items-start gap-3">
          <span
            className={`mt-1 h-3 w-3 rounded-full ${i <= idx ? "bg-gold" : "bg-navy/15"}`}
          />
          <div>
            <p className={`text-sm ${i <= idx ? "font-semibold text-navy" : "text-mist"}`}>
              {clinicStatusLabel(step)}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
