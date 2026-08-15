"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Scale } from "lucide-react";
import { studentNav } from "./nav";
import { cn } from "@/lib/utils";

export function AppShell({
  children,
  name,
  sidebar,
}: {
  children: React.ReactNode;
  name: string;
  sidebar?: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }[];
}) {
  const pathname = usePathname();
  const items = sidebar ?? studentNav;

  return (
    <div className="min-h-dvh bg-ivory">
      <header className="sticky top-0 z-30 border-b border-navy/10 bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-gold">
              <Scale className="h-4 w-4" />
            </span>
            <div>
              <p className="font-serif text-lg leading-none text-navy">LAWLAB</p>
              <p className="text-[10px] tracking-wide text-gold">Hukum. Teknologi. Dampak Nyata.</p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <button className="rounded-full border border-navy/10 p-2 text-navy" aria-label="Notifikasi">
              <Bell className="h-4 w-4" />
            </button>
            <Link href="/profile" className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-xs text-white">
              {name.slice(0, 1)}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="sticky top-24 space-y-1">
            {items.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm",
                    active ? "bg-navy text-white" : "text-navy/70 hover:bg-white",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 safe-bottom">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-navy/10 bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 px-2 py-2">
          {studentNav.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 text-[11px]",
                  active ? "text-navy" : "text-mist",
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
