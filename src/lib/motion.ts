export const EASE = [0.23, 1, 0.32, 1] as [number, number, number, number];
export const EASE_OUT = [0.23, 1, 0.32, 1] as [number, number, number, number];
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as [number, number, number, number];
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as [number, number, number, number];
/** Gentle optical settle used for editorial scene frames. */
export const EASE_LENS = [0.16, 1, 0.3, 1] as [number, number, number, number];

export const DURATION = {
  instant: 0.12,
  fast: 0.16,
  base: 0.24,
  slow: 0.45,
  reveal: 0.56,
  /* Editorial scene beats: frame → subject → evidence → settle */
  frame: 0.62,
  subject: 0.68,
  evidence: 0.5,
  settle: 0.42,
} as const;

export const STAGGER = {
  tight: 0.035,
  base: 0.055,
  loose: 0.08,
  scene: 0.09,
} as const;

/**
 * Travel distances for the editorial scene grammar. Each beat lands closer to
 * rest than the one before it, so a section reads as one settling composition.
 */
export const SCENE = {
  frame: { y: 22, scale: 0.965 },
  subject: { y: 16 },
  evidence: { y: 10 },
  settle: { y: 6, scale: 0.992 },
} as const;

export const MOTION = {
  ease: EASE,
  duration: DURATION,
  stagger: STAGGER,
  scene: SCENE,
} as const;
