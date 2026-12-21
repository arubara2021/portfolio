"use client";

import { useId, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { MOBILE_CURVES, MOBILE_SPRING_SNAPPY } from "@/lib/mobile/motionPresets";

const PIPELINE_STAGES = [
  {
    id: "ingest",
    label: "Ingest",
    note: "Provenance preserved across lexical and vector indexes.",
  },
  {
    id: "ground",
    label: "Ground",
    note: "Bounded retrieval signals filter noise before generation.",
  },
  {
    id: "verify",
    label: "Verify",
    note: "Deterministic checks and isolated execution veto regressions.",
  },
  {
    id: "seal",
    label: "Seal",
    note: "Tamper-evident audit trail links outputs back to evidence.",
  },
] as const;

export function MobilePipelineStrip() {
  const reduce = useHydrationSafeReducedMotion();
  const { scrollYProgress } = useScroll();
  const [scrollStage, setScrollStage] = useState(0);
  const [pinnedStage, setPinnedStage] = useState<number | null>(null);
  const noteId = useId();

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(3, Math.max(0, Math.floor(latest * 4)));
    setScrollStage((prev) => (prev === next ? prev : next));
  });

  const activeStage = pinnedStage ?? scrollStage;
  const current = PIPELINE_STAGES[activeStage] ?? PIPELINE_STAGES[0];

  return (
    <div className="m-pipeline-ribbon">
      <div className="flex items-center justify-between gap-2">
        <span className="m-eyebrow">
          <span className="m-eyebrow-mark" aria-hidden="true" />
          <span>System telemetry</span>
        </span>
        <span className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium uppercase tracking-wider text-muted">
          Stage 0{activeStage + 1} / 04
        </span>
      </div>

      {/* Continuous flowing signal track */}
      <div className="m-pipeline-track" aria-hidden="true">
        <motion.span
          className="m-pipeline-fill"
          animate={{ scaleX: (activeStage + 1) / PIPELINE_STAGES.length }}
          transition={
            reduce
              ? { duration: 0 }
              : { duration: 0.36, ease: MOBILE_CURVES.out }
          }
        />
        {!reduce ? <span className="m-packet-runner" /> : null}
      </div>

      <div
        className="m-pipeline-nodes"
        role="group"
        aria-label="Architecture stages"
      >
        {PIPELINE_STAGES.map((stage, index) => {
          const lit = index === activeStage;
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={lit}
              aria-controls={noteId}
              onClick={() =>
                setPinnedStage((prev) => (prev === index ? null : index))
              }
              className={`m-pipeline-node relative ${lit ? "is-lit" : ""}`.trim()}
            >
              {lit ? (
                reduce ? (
                  <span
                    className="pointer-events-none absolute -inset-px rounded-[inherit] border border-accent bg-accent-wash"
                    aria-hidden="true"
                  />
                ) : (
                  <motion.span
                    layoutId="m-pipeline-active-bg"
                    transition={MOBILE_SPRING_SNAPPY}
                    className="pointer-events-none absolute -inset-px rounded-[inherit] border border-accent bg-accent-wash"
                    aria-hidden="true"
                  />
                )
              ) : null}
              <span className="relative z-[1]">{stage.label}</span>
            </button>
          );
        })}
      </div>

      {reduce ? (
        <p
          id={noteId}
          className="mt-2.5 text-xs leading-relaxed text-muted"
        >
          {current.note}
        </p>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.p
            key={current.id}
            id={noteId}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: MOBILE_CURVES.out }}
            className="mt-2.5 text-xs leading-relaxed text-muted"
          >
            {current.note}
          </motion.p>
        </AnimatePresence>
      )}

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Stage 0{activeStage + 1} of 04: {current.label}. {current.note}
      </p>
    </div>
  );
}
