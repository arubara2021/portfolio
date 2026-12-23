"use client";

import type { ReactNode } from "react";
import { MotionPauseProvider } from "@/components/mobile/motion/DecorativePauseContext";
import { LenisProvider } from "@/components/mobile/motion/LenisProvider";
import { useVisualViewportResize } from "@/components/mobile/motion/useVisualViewportResize";

function ViewportResizeSync() {
  useVisualViewportResize();
  return null;
}

/**
 * Zero-DOM context composition mounted inside AdaptiveSiteChrome.
 * Lenis and ScrollTrigger guards internally restrict activation to <= 768px
 * with `prefers-reduced-motion: no-preference`, so desktop stays untouched.
 */
export function MobileCinematicShell({ children }: { children: ReactNode }) {
  return (
    <MotionPauseProvider>
      <LenisProvider>
        <ViewportResizeSync />
        {children}
      </LenisProvider>
    </MotionPauseProvider>
  );
}
