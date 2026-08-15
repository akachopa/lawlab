import {
  BookOpen,
  Briefcase,
  Building2,
  FileText,
  Gavel,
  Home,
  LayoutDashboard,
  Scale,
  Search,
  Settings,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";

export const studentNav = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/research", label: "Riset", icon: Search },
  { href: "/practice/case", label: "Latihan", icon: Scale },
  { href: "/clinic", label: "Klinik", icon: Briefcase },
  { href: "/profile", label: "Profil", icon: UserRound },
];

export const lecturerNav = [
  { href: "/lecturer", label: "Beranda", icon: LayoutDashboard },
  { href: "/lecturer/classes", label: "Kelas", icon: BookOpen },
  { href: "/lecturer/students", label: "Mahasiswa", icon: Users },
  { href: "/lecturer/assignments", label: "Tugas & Penilaian", icon: FileText },
  { href: "/admin/clinic", label: "Klinik Hukum", icon: Briefcase },
  { href: "/learn", label: "Konten & Modul", icon: BookOpen },
  { href: "/practice/moot", label: "Moot Court", icon: Gavel },
  { href: "/lecturer/ai", label: "AI Usage", icon: Sparkles },
  { href: "/lecturer/reports", label: "Laporan", icon: FileText },
  { href: "/lecturer/settings", label: "Pengaturan", icon: Settings },
];

export const adminNav = [
  { href: "/admin", label: "Beranda", icon: LayoutDashboard },
  { href: "/admin/users", label: "Pengguna", icon: Users },
  { href: "/admin/sources", label: "Sumber Hukum", icon: Search },
  { href: "/admin/cases", label: "Kasus", icon: Scale },
  { href: "/admin/templates", label: "Template", icon: FileText },
  { href: "/admin/clinic", label: "Klinik", icon: Briefcase },
  { href: "/lecturer/ai", label: "AI Usage", icon: Sparkles },
  { href: "/admin/settings", label: "Institusi", icon: Building2 },
];
