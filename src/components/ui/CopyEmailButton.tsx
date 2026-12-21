"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { cn } from "@/lib/cn";
import { EASE } from "@/lib/motion";

type CopyState = "idle" | "copied" | "error";

export function CopyEmailButton({
  email,
  className,
  compact = false,
}: {
  email: string;
  className?: string;
  compact?: boolean;
}) {
  const [state, setState] = useState<CopyState>("idle");
  const shouldReduceMotion = useHydrationSafeReducedMotion();

  useEffect(() => {
    if (state === "idle") return;
    const timeout = window.setTimeout(() => setState("idle"), 2200);
    return () => window.clearTimeout(timeout);
  }, [state]);

  async function copyEmail() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = email;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!copied) throw new Error("Copy command failed");
      }
      setState("copied");
      try {
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate(8);
        }
      } catch {
        // Ignore unsupported haptic calls
      }
    } catch {
      setState("error");
    }
  }

  const isCopied = state === "copied";
  const isError = state === "error";

  return (
    <div className={cn("inline-flex items-center", className)}>
      <button
        type="button"
        onClick={copyEmail}
        aria-label={
          isCopied
            ? "Email address copied"
            : isError
              ? "Copy failed. Copy email address manually."
              : "Copy email address"
        }
        className={cn("copy-email-btn", compact && "is-compact")}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={state}
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 4, scale: 0.96 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.96 }
            }
            transition={{ duration: shouldReduceMotion ? 0.12 : 0.16, ease: EASE }}
            className="inline-flex items-center gap-2"
          >
            {isCopied ? (
              <Check aria-hidden="true" className="size-3.5 text-signal" strokeWidth={2} />
            ) : isError ? (
              <TriangleAlert aria-hidden="true" className="size-3.5 text-accent" strokeWidth={1.8} />
            ) : (
              <Copy aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
            )}
            <span>{isCopied ? "Copied" : isError ? "Failed" : "Copy"}</span>
          </motion.span>
        </AnimatePresence>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {isCopied
          ? "Email address copied to clipboard."
          : isError
            ? "Copy failed. Select the email address manually."
            : ""}
      </span>
    </div>
  );
}
