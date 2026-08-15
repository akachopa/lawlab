import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Source_Serif_4 } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "LAWLAB — Belajar, Meneliti, Mempraktikkan Hukum",
  description:
    "AI-Powered Legal Education, Research & Legal Clinic Platform. AI membantu, sumber hukum dan supervisi manusia tetap utama.",
  applicationName: "LAWLAB",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "LAWLAB", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#1B2A4A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${sans.variable} ${serif.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
