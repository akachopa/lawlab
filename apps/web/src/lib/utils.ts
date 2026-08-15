import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatXp(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function clinicStatusLabel(status: string) {
  const map: Record<string, string> = {
    submitted: "Dikirim",
    screening: "Direview",
    accepted: "Diterima",
    assigned: "Ditugaskan ke Praktisi",
    student_analysis: "Analisis mahasiswa",
    supervisor_review: "Review supervisor",
    consultation: "Konsultasi Dijadwalkan",
    recommendation: "Rekomendasi",
    closed: "Selesai",
    review: "Direview",
  };
  return map[status] ?? status;
}
