"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { Pause, Play } from "lucide-react";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
} from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { verificationSlots } from "@/content/work";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { useSwipeGesture } from "@/lib/mobile/useSwipeGesture";
import { MOBILE_CURVES, MOBILE_SPRING_DETENT } from "@/lib/mobile/motionPresets";

export function MobileGuardianScrubber() {
  const [slotIndex, setSlotIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [playing, setPlaying] = useState(false);
  const reduce = useHydrationSafeReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);
  const dragOffsetX = useMotionValue(0);

  const total = verificationSlots.length;
  const activeSlot = verificationSlots[slotIndex] ?? verificationSlots[0];
  const isFinalSeal = slotIndex === total - 1;

  // Optional auto-walkthrough playback (guided video-style step sequence)
  useEffect(() => {
    if (!playing || reduce) return;
    const id = window.setInterval(() => {
      setSlotIndex((prev) => {
        if (prev >= total - 1) {
          setPlaying(false);
          return prev;
        }
        setDirection(1);
        return prev + 1;
      });
    }, 1850);
    return () => window.clearInterval(id);
  }, [playing, reduce, total]);

  const goTo = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(total - 1, nextIdx));
    if (bounded === slotIndex) return;
    setPlaying(false);
    setDirection(bounded > slotIndex ? 1 : -1);
    setSlotIndex(bounded);
  };

  const resetDragOffset = () => {
    if (reduce) {
      dragOffsetX.set(0);
      return;
    }
    animate(dragOffsetX, 0, {
      type: "spring",
      stiffness: 420,
      damping: 32,
    });
  };

  const swipeHandlers = useSwipeGesture({
    axis: "x",
    canStepPrev: slotIndex > 0,
    canStepNext: slotIndex < total - 1,
    distanceThreshold: 38,
    onDragProgress: (offsetPx) => {
      dragOffsetX.set(offsetPx * 0.42);
    },
    onSwipePrev: () => {
      resetDragOffset();
      goTo(slotIndex - 1);
    },
    onSwipeNext: () => {
      resetDragOffset();
      goTo(slotIndex + 1);
    },
    onCancel: resetDragOffset,
  });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const active = rail.children.item(slotIndex) as HTMLElement | null;
    if (!active) return;
    const targetLeft = Math.max(
      0,
      active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2,
    );
    rail.scrollTo({
      left: targetLeft,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [reduce, slotIndex]);

  const seal = reduce ? (
    <svg
      viewBox="0 0 28 28"
      role="img"
      aria-label="Audit seal verified"
      className="size-7 shrink-0 text-accent"
    >
      <circle
        cx="14"
        cy="14"
        r="11"
        fill="var(--accent-wash)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M9 14.5L12.5 18L19.5 10.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  ) : (
    <motion.svg
      viewBox="0 0 28 28"
      role="img"
      aria-label="Audit seal verified"
      className="size-7 shrink-0 text-accent"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={MOBILE_SPRING_DETENT}
    >
      <circle
        cx="14"
        cy="14"
        r="11"
        fill="var(--accent-wash)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <motion.path
        d="M9 14.5L12.5 18L19.5 10.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.36, ease: MOBILE_CURVES.out }}
      />
    </motion.svg>
  );

  const stageBody = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium uppercase tracking-wider text-muted">
            Slot {activeSlot.number} · {activeSlot.mechanism}
          </p>
          <h3 className="mt-1 font-display text-lg font-medium text-ink">
            {activeSlot.title}
          </h3>
        </div>

        {isFinalSeal ? seal : null}
      </div>

      <p className="text-sm leading-relaxed text-muted">{activeSlot.detail}</p>
    </>
  );

  return (
    <div
      className="m-scrubber"
      onPointerDown={(e: ReactPointerEvent<HTMLDivElement>) => {
        if ((e.target as Element).closest("button")) return;
        swipeHandlers.onPointerDown(e);
      }}
      onPointerMove={swipeHandlers.onPointerMove}
      onPointerUp={swipeHandlers.onPointerUp}
      onPointerCancel={swipeHandlers.onPointerCancel}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="m-eyebrow">
          <span className="m-eyebrow-mark" aria-hidden="true" />
          <span>Swipe verification pipeline</span>
        </span>
        <span className="m-mono-num text-xs text-accent">
          {activeSlot.number} / {String(total).padStart(2, "0")}
        </span>
      </div>

      <div className="m-scrubber-stage" id="m-scrubber-stage">
        {reduce ? (
          <div className="flex flex-1 flex-col justify-between gap-3">
            {stageBody}
          </div>
        ) : (
          <motion.div
            style={{ x: dragOffsetX }}
            className="flex flex-1 flex-col justify-between"
          >
            <AnimatePresence mode="popLayout" custom={direction} initial={false}>
              <motion.div
                key={activeSlot.number}
                custom={direction}
                initial={{ opacity: 0, x: direction * 24, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -24, scale: 0.985 }}
                transition={{ duration: 0.22, ease: MOBILE_CURVES.out }}
                className="flex flex-1 flex-col justify-between gap-3"
              >
                {stageBody}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* 11-slot scrollable toggle-button progress rail (44px hit areas) */}
      <div
        ref={railRef}
        className="m-scrubber-dots"
        role="group"
        aria-label="Verification slots"
      >
        {verificationSlots.map((slot, idx) => (
          <button
            key={slot.number}
            type="button"
            aria-pressed={idx === slotIndex}
            aria-controls="m-scrubber-stage"
            aria-label={`Slot ${slot.number}: ${slot.title}`}
            onClick={() => goTo(idx)}
            className={`m-scrubber-pip ${
              idx === slotIndex ? "is-active" : idx < slotIndex ? "is-done" : ""
            }`.trim()}
          >
            <span className="m-scrubber-pip-bar" aria-hidden="true" />
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={slotIndex === 0}
          onClick={() => goTo(slotIndex - 1)}
          className="m-scrubber-btn"
        >
          <ArrowLeftIcon className="size-3.5" />
          <span>Prev</span>
        </button>

        {!reduce ? (
          <button
            type="button"
            onClick={() => {
              if (slotIndex === total - 1 && !playing) {
                setDirection(-1);
                setSlotIndex(0);
                setPlaying(true);
              } else {
                setPlaying((p) => !p);
              }
            }}
            aria-label={playing ? "Pause verification walkthrough" : "Auto-play verification walkthrough"}
            aria-pressed={playing}
            className={`m-scrubber-btn m-scrubber-play ${playing ? "is-playing" : ""}`.trim()}
          >
            {playing ? <Pause className="size-3.5 text-accent" /> : <Play className="size-3.5 text-accent" />}
            <span>{playing ? "Pause" : slotIndex === total - 1 ? "Replay" : "Play"}</span>
          </button>
        ) : null}

        <button
          type="button"
          disabled={slotIndex === total - 1}
          onClick={() => goTo(slotIndex + 1)}
          className="m-scrubber-btn"
        >
          <span>Next</span>
          <ArrowRightIcon className="size-3.5" />
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Slot {activeSlot.number} of {total}: {activeSlot.title}.{" "}
        {activeSlot.detail}
      </p>
    </div>
  );
}
