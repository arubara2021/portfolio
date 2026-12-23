"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";

export const MOBILE_CINEMATIC_QUERY = "(max-width: 768px)";
export const MOBILE_CINEMATIC_MOTION_QUERY =
  "(max-width: 768px) and (prefers-reduced-motion: no-preference)";
export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

let registered = false;
let customEaseAvailable = false;

/**
 * Idempotent GSAP plugin + CustomEase registration.
 * Falls back cleanly to built-in power eases if CustomEase cannot initialize.
 */
export function registerMotionTokens(): void {
  if (typeof window === "undefined" || registered) return;
  try {
    gsap.registerPlugin(ScrollTrigger, CustomEase);
    if (!CustomEase.get("ease-couture")) {
      CustomEase.create("ease-couture", "0.25, 0.1, 0.25, 1");
    }
    if (!CustomEase.get("ease-cinematic-out")) {
      CustomEase.create("ease-cinematic-out", "0.16, 1, 0.3, 1");
    }
    customEaseAvailable = true;
    registered = true;
  } catch {
    gsap.registerPlugin(ScrollTrigger);
    customEaseAvailable = false;
    registered = true;
  }
}

/**
 * Single source of truth for mobile cinematic motion timing, easing, stagger,
 * and parallax travel distances. Mirror values live in
 * `src/app/styles/mobile/cinematic-tokens.css`.
 */
export const MotionTokens = {
  duration: {
    instant: 0,
    micro: 0.18,
    short: 0.28,
    medium: 0.45,
    long: 0.85,
    cinematic: 1.15,
  },
  durationMs: {
    instant: 0,
    micro: 180,
    short: 280,
    medium: 450,
    long: 850,
    cinematic: 1150,
  },
  easing: {
    snappy: "power2.out",
    standard: "power3.out",
    cinematic: "ease-cinematic-out",
    couture: "ease-couture",
    linear: "none",
  },
  cssEasing: {
    snappy: "cubic-bezier(0.16, 1, 0.3, 1)",
    standard: "cubic-bezier(0.22, 1, 0.36, 1)",
    cinematic: "cubic-bezier(0.16, 1, 0.3, 1)",
    couture: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    linear: "linear",
  },
  stagger: {
    tight: 0.03,
    medium: 0.06,
    dramatic: 0.1,
  },
  travel: {
    subtle: 12,
    reveal: 22,
    frame: 28,
    tiltDeg: 3.5,
  },
  parallax: {
    bgSlow: 26,
    mid: 14,
    fgSubtle: 8,
  },
} as const;

export type MotionEaseKey = keyof typeof MotionTokens.easing;

/** Resolves a registered CustomEase name with a native GSAP fallback. */
export function resolveEase(key: MotionEaseKey): string {
  registerMotionTokens();
  if (!customEaseAvailable && (key === "cinematic" || key === "couture")) {
    return key === "cinematic" ? "expo.out" : "power2.inOut";
  }
  return MotionTokens.easing[key];
}

export type DeviceMotionTier = 1 | 2 | 3;

/**
 * Computes graceful degradation tier (per cinematic-ui-ux SKILL.md):
 * - Tier 3: reduced motion, desktop-excluded pass, or very low memory (<= 2GB)
 * - Tier 2: balanced 60 FPS mobile profile
 */
export function getMobileMotionTier(): DeviceMotionTier {
  if (typeof window === "undefined") return 3;
  if (!window.matchMedia(MOBILE_CINEMATIC_QUERY).matches) return 3;
  if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return 3;
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return 3;
  return 2;
}
