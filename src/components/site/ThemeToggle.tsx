"use client";

import { motion } from "motion/react";
import { MoonIcon, SunIcon } from "@/components/icons";
import { useTheme } from "@/components/site/ThemeProvider";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, mounted, toggleTheme } = useTheme();
  const reduce = useHydrationSafeReducedMotion();
  const isLight = mounted && theme === "light";

  return (
    <button
      type="button"
      onClick={(event) => {
        toggleTheme(event.currentTarget);
      }}
      aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
      title={isLight ? "Switch to dark theme" : "Switch to light theme"}
      data-theme-toggle
      className={cn("theme-toggle", className)}
    >
      <span className="theme-toggle-stack" aria-hidden="true">
        <motion.span
          initial={false}
          animate={
            isLight
              ? { opacity: 1, rotate: 0, scale: 1 }
              : { opacity: 0, rotate: -65, scale: 0.9 }
          }
          transition={reduce ? { duration: 0.12 } : { duration: 0.2, ease: EASE }}
          className="theme-icon"
        >
          <SunIcon className="size-[1.1rem]" />
        </motion.span>
        <motion.span
          initial={false}
          animate={
            isLight
              ? { opacity: 0, rotate: 65, scale: 0.9 }
              : { opacity: 1, rotate: 0, scale: 1 }
          }
          transition={reduce ? { duration: 0.12 } : { duration: 0.2, ease: EASE }}
          className="theme-icon"
        >
          <MoonIcon className="size-[1.1rem]" />
        </motion.span>
      </span>
    </button>
  );
}
