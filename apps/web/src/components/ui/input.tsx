import { cn } from "@/lib/utils";
import type { InputHTMLAttributes } from "react";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "min-h-11 w-full rounded-xl border border-navy/15 bg-white px-3 text-sm text-navy outline-none ring-gold/40 placeholder:text-mist focus:ring-2",
        className,
      )}
      {...props}
    />
  );
}
