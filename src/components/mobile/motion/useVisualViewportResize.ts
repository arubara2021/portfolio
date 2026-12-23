"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MOBILE_CINEMATIC_QUERY,
  registerMotionTokens,
} from "@/lib/motion/tokens";

/**
 * Keeps ScrollTrigger measurements aligned on mobile chrome resizes while
 * ignoring virtual-keyboard resizes when inputs or textareas are focused.
 */
export function useVisualViewportResize(): void {
  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;
    registerMotionTokens();

    let raf = 0;
    const handleResize = () => {
      if (!window.matchMedia(MOBILE_CINEMATIC_QUERY).matches) return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    const viewport = window.visualViewport;
    viewport.addEventListener("resize", handleResize);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      viewport.removeEventListener("resize", handleResize);
    };
  }, []);
}
