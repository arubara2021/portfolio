"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { useSpring, type MotionStyle } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";

const SHEEN_POSITION_SPRING = {
  stiffness: 180,
  damping: 24,
  mass: 0.55,
  restDelta: 0.2,
} as const;

const SHEEN_OPACITY_SPRING = {
  stiffness: 260,
  damping: 32,
  mass: 0.5,
} as const;

/**
 * One physical specular highlight for a liquid-glass surface.
 * Uses a spring rather than repainting a radial gradient on every pointer move,
 * so the highlight glides across the glass and settles naturally.
 */
export function useLiquidSheen(radius = 104) {
  const reduce = useHydrationSafeReducedMotion();
  const x = useSpring(0, SHEEN_POSITION_SPRING);
  const y = useSpring(0, SHEEN_POSITION_SPRING);
  const opacity = useSpring(0, SHEEN_OPACITY_SPRING);
  const hasLanded = useRef(false);

  const position = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: event.clientX - rect.left - radius,
      y: event.clientY - rect.top - radius,
    };
  };

  const onPointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduce) return;
    const next = position(event);
    if (!hasLanded.current) {
      x.jump(next.x);
      y.jump(next.y);
      hasLanded.current = true;
    } else {
      x.set(next.x);
      y.set(next.y);
    }
    opacity.set(1);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduce) return;
    const next = position(event);
    x.set(next.x);
    y.set(next.y);
    opacity.set(1);
  };

  const fadeOut = () => {
    if (reduce) return;
    opacity.set(0);
  };

  const sheenStyle: MotionStyle = { x, y, opacity };
  const sheenHandlers = reduce
    ? {}
    : {
        onPointerEnter,
        onPointerMove,
        onPointerLeave: fadeOut,
        onPointerDown: onPointerMove,
        onPointerUp: (event: ReactPointerEvent<HTMLElement>) => {
          if (event.pointerType !== "mouse") fadeOut();
        },
        onPointerCancel: fadeOut,
      };

  return { sheenStyle, sheenHandlers, reduce };
}
