import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "outline" | "solid" | "signal" | "accent";

const variants: Record<Variant, string> = {
  outline: "border-line text-muted",
  solid: "border-line-strong bg-raised text-ink",
  signal: "border-signal/30 bg-signal/10 text-signal",
  accent: "border-accent/35 bg-accent/10 text-accent",
};

export function Tag({
  children,
  variant = "outline",
  className,
  ...props
}: {
  children: ReactNode;
  variant?: Variant;
} & ComponentPropsWithoutRef<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 font-mono text-[length:var(--text-micro,0.75rem)] font-medium uppercase leading-[1.35] tracking-[0.07em] tabular-nums",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
