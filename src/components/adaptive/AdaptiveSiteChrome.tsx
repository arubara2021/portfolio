"use client";

import type { ReactNode } from "react";
import { ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { LandingDock } from "@/components/landing/LandingDock";
import { MobileHeaderStrip } from "@/components/mobile/shell/MobileHeaderStrip";
import { MobileCommandPill } from "@/components/mobile/shell/MobileCommandPill";
import { MobileFooter } from "@/components/mobile/shell/MobileFooter";
import { useViewportTier } from "@/lib/mobile/useViewportTier";
import { MobileCinematicShell } from "@/components/mobile/motion/MobileCinematicShell";
import { pageEnter, pageExit } from "@/lib/view-transitions";

/**
 * Coordinates site chrome cleanly without duplicating `{children}` or `<main>`:
 * - During SSR ("both"), CSS `.adaptive-desktop` and `.adaptive-mobile` hide the
 *   inactive chrome at initial paint (zero flicker, zero CLS).
 * - After client hydration, only the active viewport's chrome stays mounted.
 */
export function AdaptiveSiteChrome({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname() || "/";
  const isLanding = pathname === "/";
  const tier = useViewportTier();

  return (
    <MobileCinematicShell>
      {tier !== "mobile" && !isLanding ? (
        <div className="adaptive-desktop">
          <div className="trace-rail" aria-hidden="true">
            <span className="trace-rail-label">Evidence sheet</span>
            <span className="trace-rail-track">
              <span className="trace-rail-progress" />
            </span>
            <span className="trace-rail-mark" />
          </div>
          <SiteHeader />
        </div>
      ) : null}

      {tier !== "desktop" && !isLanding ? (
        <div className="adaptive-mobile">
          <MobileHeaderStrip />
        </div>
      ) : null}

      <main
        id="main"
        className={
          tier === "mobile"
            ? isLanding
              ? "m-main m-landing"
              : "m-main"
            : isLanding
              ? "landing-root"
              : undefined
        }
      >
        <ViewTransition
          key={pathname}
          enter={pageEnter}
          exit={pageExit}
          default="none"
        >
          {children}
        </ViewTransition>
      </main>

      {tier !== "mobile" ? (
        <div className="adaptive-desktop">
          {isLanding ? <LandingDock /> : <SiteFooter />}
        </div>
      ) : null}

      {tier !== "desktop" ? (
        <div className="adaptive-mobile">
          {!isLanding ? <MobileFooter /> : null}
          <MobileCommandPill />
        </div>
      ) : null}
    </MobileCinematicShell>
  );
}
