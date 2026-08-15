import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "gold" | "ghost" | "outline";

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition disabled:opacity-50",
        variant === "primary" && "bg-navy text-white hover:bg-navy-700",
        variant === "gold" && "bg-gold text-navy-900 hover:bg-gold-600 hover:text-white",
        variant === "ghost" && "bg-transparent text-navy hover:bg-navy-50",
        variant === "outline" && "border border-navy/15 bg-white text-navy hover:bg-navy-50",
        className,
      )}
      {...props}
    />
  );
}
