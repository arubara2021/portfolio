"use client";

import { useCallback, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  rubberBand,
  SWIPE_VELOCITY_THRESHOLD,
} from "@/lib/mobile/motionPresets";

export type SwipeAxis = "x" | "y";

type UseSwipeOptions = {
  axis: SwipeAxis;
  canStepPrev?: boolean;
  canStepNext?: boolean;
  distanceThreshold?: number;
  velocityThreshold?: number;
  onDragProgress?: (offsetPx: number) => void;
  onSwipePrev?: (velocityPxPerSec?: number) => void;
  onSwipeNext?: (velocityPxPerSec?: number) => void;
  onCancel?: () => void;
};

type GestureState = {
  pointerId: number;
  startX: number;
  startY: number;
  startTime: number;
  locked: SwipeAxis | null;
  lastOffset: number;
  prevOffset: number;
  prevTime: number;
  lastTime: number;
};

/**
 * Shared pointer-capture swipe engine:
 * - Multi-touch safe (ignores secondary fingers)
 * - Axis-locked so vertical page scrolling never gets hijacked
 * - Applies sublinear boundary resistance past start/end
 * - Triggers on distance OR fast flick velocity (Emil Design Engineering)
 */
export function useSwipeGesture({
  axis,
  canStepPrev = true,
  canStepNext = true,
  distanceThreshold = 52,
  velocityThreshold = SWIPE_VELOCITY_THRESHOLD,
  onDragProgress,
  onSwipePrev,
  onSwipeNext,
  onCancel,
}: UseSwipeOptions) {
  const activeRef = useRef<GestureState | null>(null);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (event.button > 0) return;
      if (activeRef.current) return; // Multi-touch guard

      const now = performance.now();
      activeRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startTime: now,
        locked: null,
        lastOffset: 0,
        prevOffset: 0,
        prevTime: now,
        lastTime: now,
      };
    },
    [],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const state = activeRef.current;
      if (!state || state.pointerId !== event.pointerId) return;

      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;

      if (!state.locked) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        const moveAxis: SwipeAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y";
        if (moveAxis !== axis) {
          // Yield cleanly to browser scrolling on perpendicular axis
          activeRef.current = null;
          onCancel?.();
          return;
        }
        state.locked = axis;
        event.currentTarget.setPointerCapture?.(event.pointerId);
      }

      const raw = axis === "x" ? dx : dy;
      let visualOffset = raw;
      if (raw > 0 && !canStepPrev) {
        visualOffset = rubberBand(raw, 48);
      } else if (raw < 0 && !canStepNext) {
        visualOffset = rubberBand(raw, 48);
      }

      const now = performance.now();
      if (now - state.lastTime > 4) {
        state.prevOffset = state.lastOffset;
        state.prevTime = state.lastTime;
        state.lastOffset = raw;
        state.lastTime = now;
      } else {
        state.lastOffset = raw;
      }
      onDragProgress?.(visualOffset);
    },
    [axis, canStepNext, canStepPrev, onCancel, onDragProgress],
  );

  const finish = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const state = activeRef.current;
      if (!state || state.pointerId !== event.pointerId) return;
      activeRef.current = null;

      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }

      if (state.locked !== axis) return;

      const elapsed = Math.max(1, performance.now() - state.startTime);
      const raw = state.lastOffset;
      const velocity = Math.abs(raw) / elapsed;
      const triggered =
        Math.abs(raw) >= distanceThreshold || velocity >= velocityThreshold;

      const instDt = Math.max(8, state.lastTime - state.prevTime);
      const instVelocityPxPerSec = ((state.lastOffset - state.prevOffset) / instDt) * 1000;
      const clampedVelocity = Math.max(-2200, Math.min(2200, instVelocityPxPerSec));

      if (triggered) {
        if (raw > 0 && canStepPrev && onSwipePrev) {
          onSwipePrev(clampedVelocity);
          return;
        }
        if (raw < 0 && canStepNext && onSwipeNext) {
          onSwipeNext(clampedVelocity);
          return;
        }
      }

      onCancel?.();
    },
    [
      axis,
      canStepNext,
      canStepPrev,
      distanceThreshold,
      onCancel,
      onSwipeNext,
      onSwipePrev,
      velocityThreshold,
    ],
  );

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: finish,
    onPointerCancel: finish,
  };
}
