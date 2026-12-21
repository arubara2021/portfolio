"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { cn } from "@/lib/cn";

/**
 * Fixed 2px top viewport optical scroll progress beam.
 * Pure compositor scaleX — zero layout or paint cost.
 */
export function CinemaScrollBeam({ className }: { className?: string }) {
  const reduce = useHydrationSafeReducedMotion();
  const { scrollYProgress } = useScroll();

  if (reduce) return null;

  return (
    <div className={cn("cinema-scroll-rail", className)} aria-hidden="true">
      <motion.span
        className="cinema-scroll-beam"
        style={{ scaleX: scrollYProgress }}
      />
    </div>
  );
}

/**
 * Scroll-linked vertical parallax & subtle optical scale for desktop frames
 * (hero cinema stage and architectural WorkPlate frames).
 * Animates pure transform only for locked 60/120fps.
 */
export function CinemaParallax({
  children,
  className,
  yRange = [-10, 10],
  scaleRange,
}: {
  children: ReactNode;
  className?: string;
  yRange?: [number, number];
  scaleRange?: [number, number];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useHydrationSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], yRange);
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    scaleRange ? [scaleRange[0], scaleRange[1], scaleRange[0]] : [1, 1, 1],
  );

  if (reduce) {
    return <div className={cn(className)}>{children}</div>;
  }

  return (
    <div ref={ref} className={cn(className)}>
      <motion.div style={{ y, scale }}>{children}</motion.div>
    </div>
  );
}

function CinemaScrubWord({
  word,
  progress,
  start,
  end,
  accent,
}: {
  word: string;
  progress: MotionValue<number>;
  start: number;
  end: number;
  accent?: boolean;
}) {
  const opacity = useTransform(progress, [start, end], [0.34, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={cn(accent && "landing-em")}
    >
      {word}{" "}
    </motion.span>
  );
}

/**
 * Editorial scroll-scrubbed contrast illumination for the About paragraph.
 * Uses existing ink/muted tokens — zero color changes.
 */
export function CinemaScrubbedText({
  text,
  highlightWords = [],
  className,
}: {
  text: string;
  highlightWords?: readonly string[];
  className?: string;
}) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const reduce = useHydrationSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.88", "end 0.56"],
  });

  const words = text.split(/\s+/).filter(Boolean);
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  if (reduce) {
    return (
      <p className={cn(className)}>
        {words.map((word, idx) => {
          const clean = word.toLowerCase().replace(/[^a-z0-9-]/g, "");
          return (
            <span
              key={`${word}-${idx}`}
              className={highlightSet.has(clean) ? "landing-em" : undefined}
            >
              {word}{" "}
            </span>
          );
        })}
      </p>
    );
  }

  return (
    <p ref={containerRef} className={cn(className)}>
      {words.map((word, idx) => {
        const clean = word.toLowerCase().replace(/[^a-z0-9-]/g, "");
        const start = idx / Math.max(1, words.length);
        const end = Math.min(1, start + 2.2 / Math.max(1, words.length));
        return (
          <CinemaScrubWord
            key={`${word}-${idx}`}
            word={word}
            progress={scrollYProgress}
            start={start}
            end={end}
            accent={highlightSet.has(clean)}
          />
        );
      })}
    </p>
  );
}
