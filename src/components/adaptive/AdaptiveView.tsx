"use client";

import type { ReactNode } from "react";
import { useViewportTier } from "@/lib/mobile/useViewportTier";

/**
 * Connects Desktop and Mobile surfaces cleanly on the exact same route:
 * - During SSR ("both"): CSS hides the inactive surface before first paint (zero CLS / zero flash).
 * - Immediately after hydration: mounts ONLY the active viewport's React tree (zero duplicate IDs,
 *   zero duplicate ViewTransition names, and zero idle RAF/canvas loops on inactive screens).
 */
export function AdaptiveView({
  desktop,
  mobile,
}: {
  desktop: ReactNode;
  mobile: ReactNode;
}) {
  const tier = useViewportTier();

  return (
    <>
      {tier !== "mobile" ? (
        <div className="adaptive-desktop">{desktop}</div>
      ) : null}
      {tier !== "desktop" ? (
        <div className="adaptive-mobile">{mobile}</div>
      ) : null}
    </>
  );
}
