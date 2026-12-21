"use client";

import { useSyncExternalStore } from "react";
import { MOBILE_QUERY } from "@/lib/mobile/motionPresets";

export type ViewportTier = "both" | "mobile" | "desktop";

function subscribeMobile(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(MOBILE_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getMobileSnapshot(): ViewportTier {
  if (typeof window === "undefined") return "both";
  return window.matchMedia(MOBILE_QUERY).matches ? "mobile" : "desktop";
}

function getServerSnapshot(): ViewportTier {
  return "both";
}

/**
 * SSR returns "both" (each side hidden cleanly at initial paint by CSS media queries),
 * then commits the active viewport immediately on client hydration with zero flash or CLS.
 */
export function useViewportTier(): ViewportTier {
  return useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    getServerSnapshot,
  );
}

const COARSE_QUERY = "(pointer: coarse)";

function subscribeCoarse(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia(COARSE_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getCoarseSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(COARSE_QUERY).matches;
}

export function useIsCoarsePointer(): boolean {
  return useSyncExternalStore(
    subscribeCoarse,
    getCoarseSnapshot,
    () => false,
  );
}
