import { cn } from "@/lib/utils";
import type { TextareaHTMLAttributes } from "react";

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-32 w-full rounded-xl border border-navy/15 bg-white p-3 text-sm text-navy outline-none ring-gold/40 placeholder:text-mist focus:ring-2",
        className,
      )}
      {...props}
    />
  );
}
