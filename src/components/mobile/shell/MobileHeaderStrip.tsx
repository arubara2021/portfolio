"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { siteConfig } from "@/content/site";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { MobileScrollBeam } from "@/components/mobile/motion/MobileMotion";

const ROUTE_CODES: ReadonlyArray<{ match: string; label: string }> = [
  { match: "/portfolio", label: "Portfolio" },
  { match: "/projects", label: "Work" },
  { match: "/blog", label: "Blog" },
  { match: "/about", label: "About" },
];

export function MobileHeaderStrip() {
  const pathname = usePathname() || "/";
  const reduce = useHydrationSafeReducedMotion();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 18);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const activeLabel =
    ROUTE_CODES.find(
      (item) => pathname === item.match || pathname.startsWith(`${item.match}/`),
    )?.label ?? "Sheet";

  return (
    <header
      className="m-header-strip"
      data-scrolled={scrolled ? "true" : "false"}
    >
      <div className="m-header-inner">
        <Link
          href="/"
          className="m-header-brand"
          transitionTypes={["nav-back"]}
          aria-label={`${siteConfig.name} — cover sheet`}
        >
          <span className="m-header-dot" aria-hidden="true" />
          <span>{siteConfig.brand}</span>
        </Link>

        <button
          type="button"
          className="m-header-route"
          aria-live="polite"
          aria-label={`${activeLabel} — scroll to top`}
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: reduce ? "auto" : "smooth",
            })
          }
        >
          <span className="m-header-route-dot" aria-hidden="true" />
          <span>{activeLabel}</span>
        </button>

        <div className="m-header-actions">
          <ThemeToggle />
        </div>
      </div>

      {!reduce ? (
        <div className="m-header-progress-track" aria-hidden="true">
          <MobileScrollBeam className="m-header-progress-fill" />
        </div>
      ) : null}
    </header>
  );
}
