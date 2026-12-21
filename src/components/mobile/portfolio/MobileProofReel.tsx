"use client";

import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { metrics } from "@/content/site";

function getScrollInputRange(idx: number, total: number): {
  input: number[];
  scaleOutput: number[];
  opacityOutput: number[];
} {
  if (total <= 1) {
    return { input: [0, 1], scaleOutput: [1, 1], opacityOutput: [1, 1] };
  }
  if (total === 2) {
    return idx === 0
      ? { input: [0, 1], scaleOutput: [1, 0.95], opacityOutput: [1, 0.74] }
      : { input: [0, 1], scaleOutput: [0.95, 1], opacityOutput: [0.74, 1] };
  }

  const denom = total - 1;
  const center = idx / denom;
  const span = 1 / denom;

  if (idx === 0) {
    return {
      input: [0, span, 1],
      scaleOutput: [1, 0.95, 0.95],
      opacityOutput: [1, 0.74, 0.74],
    };
  }
  if (idx === denom) {
    return {
      input: [0, 1 - span, 1],
      scaleOutput: [0.95, 0.95, 1],
      opacityOutput: [0.74, 0.74, 1],
    };
  }

  return {
    input: [Math.max(0, center - span), center, Math.min(1, center + span)],
    scaleOutput: [0.95, 1, 0.95],
    opacityOutput: [0.74, 1, 0.74],
  };
}

function ProofCard({
  metric,
  idx,
  total,
  active,
  scrollXProgress,
  reduce,
}: {
  metric: (typeof metrics)[number];
  idx: number;
  total: number;
  active: boolean;
  scrollXProgress: MotionValue<number>;
  reduce: boolean;
}) {
  const { input, scaleOutput, opacityOutput } = getScrollInputRange(idx, total);
  const scale = useTransform(scrollXProgress, input, scaleOutput);
  const opacity = useTransform(scrollXProgress, input, opacityOutput);

  return (
    <motion.article
      className={`m-proof-card ${active ? "is-active" : ""}`.trim()}
      aria-roledescription="slide"
      aria-label={`${idx + 1} of ${total}`}
      data-signal={"signal" in metric && metric.signal ? "true" : undefined}
      style={reduce ? undefined : { scale, opacity }}
    >
      <p className="m-proof-val">{metric.value}</p>
      <p className="mt-1.5 text-sm font-medium text-ink">{metric.label}</p>
      <p className="mt-1 font-mono text-[length:var(--text-micro,0.75rem)] tracking-wide text-muted">
        {metric.context}
      </p>
    </motion.article>
  );
}

export function MobileProofReel() {
  const reelRef = useRef<HTMLDivElement>(null);
  const reduce = useHydrationSafeReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const { scrollXProgress } = useScroll({ container: reelRef });

  useMotionValueEvent(scrollXProgress, "change", (latest) => {
    const idx = Math.round(latest * (metrics.length - 1));
    const bounded = Math.max(0, Math.min(metrics.length - 1, idx));
    setActiveIdx((prev) => (prev === bounded ? prev : bounded));
  });

  const activeMetric = metrics[activeIdx] ?? metrics[0];

  return (
    <div className="mt-3">
      <div
        ref={reelRef}
        className="m-proof-reel"
        role="region"
        aria-roledescription="carousel"
        aria-label="Evidence metrics reel"
        tabIndex={0}
      >
        {metrics.map((metric, idx) => (
          <ProofCard
            key={metric.label}
            metric={metric}
            idx={idx}
            total={metrics.length}
            active={idx === activeIdx}
            scrollXProgress={scrollXProgress}
            reduce={reduce}
          />
        ))}
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Metric {activeIdx + 1} of {metrics.length}: {activeMetric.value},{" "}
        {activeMetric.label}.
      </p>

      {/* Scroll-linked reel progress bar */}
      <div className="m-container mt-1 flex items-center justify-between gap-4">
        <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-line">
          <motion.div
            className="h-full origin-left bg-accent"
            style={{ scaleX: scrollXProgress }}
          />
        </div>
        <span className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium text-muted">
          {String(activeIdx + 1).padStart(2, "0")} /{" "}
          {String(metrics.length).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
