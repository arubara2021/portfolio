"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { DURATION, EASE, EASE_IN_OUT, EASE_LENS, SCENE } from "@/lib/motion";
import { cn } from "@/lib/cn";

export type RevealVariant =
  | "rise"
  | "curtain"
  | "frame"
  | "subject"
  | "evidence"
  | "settle";

const VIEWPORT = { once: true, amount: "some" } as const;

/**
 * Scroll reveal with an editorial-cinematic scene grammar:
 * - `frame`: a visual subject enters slightly scaled-down and lifts into place.
 * - `subject`: a title wipes up behind its own baseline.
 * - `evidence`: support copy, metrics and rows wipe in left-to-right while rising.
 * - `settle`: quiet closing beats land with a shallow drop.
 * - `rise` / `curtain`: legacy defaults kept for compatibility.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y,
  variant = "rise",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  variant?: RevealVariant;
}) {
  const reduce = useHydrationSafeReducedMotion();

  if (reduce) {
    return (
      <div data-reveal={variant} className={cn(className)}>
        {children}
      </div>
    );
  }

  if (variant === "curtain") {
    return (
      <motion.div
        data-reveal="curtain"
        className={cn(className)}
        initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
        whileInView={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
        viewport={VIEWPORT}
        transition={{
          duration: DURATION.reveal,
          delay,
          ease: EASE_IN_OUT,
        }}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === "frame") {
    return (
      <motion.div
        data-reveal="frame"
        className={cn(className)}
        initial={{
          opacity: 0,
          y: y ?? SCENE.frame.y,
          scale: SCENE.frame.scale,
        }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: DURATION.frame, delay, ease: EASE_LENS }}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === "subject") {
    return (
      <motion.div
        data-reveal="subject"
        className={cn(className)}
        initial={{
          opacity: 0,
          y: y ?? SCENE.subject.y,
          clipPath: "inset(0% 0% 112% 0%)",
        }}
        whileInView={{
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% -14% 0%)",
        }}
        viewport={VIEWPORT}
        transition={{ duration: DURATION.subject, delay, ease: EASE_LENS }}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === "evidence") {
    return (
      <motion.div
        data-reveal="evidence"
        className={cn(className)}
        initial={{
          opacity: 0,
          y: y ?? SCENE.evidence.y,
          clipPath: "inset(-12% 8% -12% 0%)",
        }}
        whileInView={{
          opacity: 1,
          y: 0,
          clipPath: "inset(-12% 0% -12% 0%)",
        }}
        viewport={VIEWPORT}
        transition={{ duration: DURATION.evidence, delay, ease: EASE }}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === "settle") {
    return (
      <motion.div
        data-reveal="settle"
        className={cn(className)}
        initial={{
          opacity: 0,
          y: y ?? SCENE.settle.y,
          scale: SCENE.settle.scale,
        }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: DURATION.settle, delay, ease: EASE }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      data-reveal="rise"
      className={cn(className)}
      initial={{ opacity: 0, y: y ?? 14, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={VIEWPORT}
      transition={{
        duration: DURATION.reveal,
        delay,
        ease: EASE,
      }}
    >
      {children}
    </motion.div>
  );
}
