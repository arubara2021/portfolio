import { EASE_DRAWER, EASE_IN_OUT, EASE_LENS, EASE_OUT } from "@/lib/motion";

export const MOBILE_QUERY = "(max-width: 879px)";

/** Gesture thresholds aligned with Emil Design Engineering guidelines */
export const SWIPE_VELOCITY_THRESHOLD = 0.11; // px/ms flick detection
export const SWIPE_DISTANCE_RATIO = 0.24; // fraction of element width/height

export const MOBILE_SPRING_SNAPPY = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.7,
} as const;

export const MOBILE_SPRING_SHEET = {
  type: "spring",
  duration: 0.46,
  bounce: 0.14,
} as const;

export const MOBILE_SPRING_DETENT = {
  type: "spring",
  stiffness: 520,
  damping: 28,
  mass: 0.55,
} as const;

export const MOBILE_CURVES = {
  out: EASE_OUT,
  lens: EASE_LENS,
  inOut: EASE_IN_OUT,
  drawer: EASE_DRAWER,
} as const;

/** Shorter editorial scene beats for touch-first viewports. */
export const MOBILE_SCENE = {
  frame: { duration: 0.42, y: 14, scale: 0.972 },
  subject: { duration: 0.46, y: 12 },
  evidence: { duration: 0.34, y: 8 },
  settle: { duration: 0.3, y: 5, scale: 0.994 },
  reveal: { duration: 0.3, y: 12 },
} as const;

export const MOBILE_STAGGER = {
  tight: 0.025,
  base: 0.04,
  loose: 0.06,
} as const;

/** Sublinear rubber-band resistance beyond bounds — never feels like a hard wall */
export function rubberBand(offset: number, maxOvershoot = 56): number {
  const sign = offset < 0 ? -1 : 1;
  const mag = Math.abs(offset);
  const damped = maxOvershoot * (1 - Math.exp(-mag / (maxOvershoot * 1.8)));
  return sign * damped;
}
