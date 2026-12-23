"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "@/components/site/ThemeProvider";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { siteConfig } from "@/content/site";
import { EASE } from "@/lib/motion";

export function MobileHeaderStrip() {
  const { theme, mounted, toggleTheme } = useTheme();
  const reduce = useHydrationSafeReducedMotion();
  const isLight = mounted && theme === "light";

  return (
    <header className="m-header-strip">
      <div className="m-header-inner">
        <Link
          href="/"
          className="m-header-brand"
          transitionTypes={["nav-back"]}
          aria-label={`${siteConfig.name} — cover sheet`}
        >
          <span className="m-header-dot" aria-hidden="true" />
          <span>Arun</span>
        </Link>

        <div className="m-header-actions">
          <button
            type="button"
            onClick={(event) => {
              toggleTheme(event.currentTarget);
            }}
            aria-label={isLight ? "Switch to dark theme" : "Switch to light theme"}
            title={isLight ? "Switch to dark theme" : "Switch to light theme"}
            data-theme-toggle
            className="m-theme-orb"
          >
            <span className="m-theme-orb-stack" aria-hidden="true">
              <motion.span
                initial={false}
                animate={
                  isLight
                    ? { opacity: 1, rotate: 0, scale: 1 }
                    : { opacity: 0, rotate: -70, scale: 0.72 }
                }
                transition={reduce ? { duration: 0.1 } : { duration: 0.24, ease: EASE }}
                className="m-theme-orb-icon"
              >
                <SunMedium className="size-[1.05rem]" strokeWidth={2} />
              </motion.span>
              <motion.span
                initial={false}
                animate={
                  isLight
                    ? { opacity: 0, rotate: 70, scale: 0.72 }
                    : { opacity: 1, rotate: 0, scale: 1 }
                }
                transition={reduce ? { duration: 0.1 } : { duration: 0.24, ease: EASE }}
                className="m-theme-orb-icon"
              >
                <MoonStar className="size-[1.05rem]" strokeWidth={1.9} />
              </motion.span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
