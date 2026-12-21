"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Play, RotateCw, ShieldCheck } from "lucide-react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { MOBILE_CURVES, MOBILE_SPRING_SNAPPY } from "@/lib/mobile/motionPresets";

type TraceScenario = {
  id: string;
  label: string;
  query: string;
  steps: ReadonlyArray<{
    stage: string;
    detail: string;
    badge: string;
  }>;
  seal: string;
};

const SCENARIOS: ReadonlyArray<TraceScenario> = [
  {
    id: "memory",
    label: "Recall context",
    query: "Fetch deployment constraints from session history",
    steps: [
      { stage: "Retrieve", detail: "Hybrid lexical + VECTOR(1024) scan", badge: "0.04s" },
      { stage: "Filter", detail: "Decaying score keeps 5 of 20 slots", badge: "TOP 5" },
      { stage: "Ground", detail: "Links answer back to source turn #14", badge: "PINNED" },
      { stage: "Seal", detail: "Provenance logged with bounded cap", badge: "VERIFIED" },
    ],
    seal: "SHA-256 · 8F2A...41C9",
  },
  {
    id: "verify",
    label: "Refactor auth",
    query: "Patch token validator without breaking tests",
    steps: [
      { stage: "Draft", detail: "Isolated AST transform in scratch tree", badge: "DIFF" },
      { stage: "Sandbox", detail: "Executes deterministic test suite", badge: "2,081+" },
      { stage: "Gate", detail: "Zero regressions · 6/6 defects closed", badge: "PASS" },
      { stage: "Seal", detail: "Tamper-evident audit record appended", badge: "SEALED" },
    ],
    seal: "SHA-256 · C7D1...90E3",
  },
];

/**
 * Interactive live execution trace card with vertical animated timeline,
 * full readable stage details (zero truncation), and clean single-row controls.
 */
export function MobilePipelineSimulator() {
  const reduce = useHydrationSafeReducedMotion();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(reduce ? 3 : -1);
  const [running, setRunning] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number>(0);
  const autoPlayedRef = useRef(false);

  const scenario = SCENARIOS[scenarioIdx] ?? SCENARIOS[0];

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = 0;
    }
  }, []);

  useEffect(() => stopTimer, [stopTimer]);

  const runTrace = useCallback(
    (nextScenarioIdx: number) => {
      stopTimer();
      setScenarioIdx(nextScenarioIdx);
      if (reduce) {
        setStepIdx(3);
        setRunning(false);
        return;
      }
      setRunning(true);
      setStepIdx(0);
      let current = 0;
      timerRef.current = window.setInterval(() => {
        current += 1;
        setStepIdx(Math.min(current, 3));
        if (current >= 3) {
          stopTimer();
          setRunning(false);
        }
      }, 520);
    },
    [reduce, stopTimer],
  );

  // Auto-play once when scrolled into view so visitors immediately see the trace animate
  useEffect(() => {
    if (reduce || autoPlayedRef.current || typeof IntersectionObserver === "undefined") {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !autoPlayedRef.current) {
          autoPlayedRef.current = true;
          runTrace(0);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce, runTrace]);

  const progressFraction =
    stepIdx < 0 ? 0 : Math.min(1, stepIdx / (scenario.steps.length - 1));

  return (
    <div ref={cardRef} className="m-sim-card">
      {/* Header row: title + live Run/Replay pill on the same line */}
      <div className="m-sim-head">
        <div className="min-w-0">
          <span className="m-eyebrow">
            <span
              className={`m-eyebrow-mark ${running ? "is-pulsing" : ""}`.trim()}
              aria-hidden="true"
            />
            <span>Interactive trace</span>
          </span>
          <span className="m-mono-num ml-2 text-[0.6875rem] font-medium text-accent">
            {running ? "LIVE" : stepIdx >= 3 ? "SEALED" : "READY"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => runTrace(scenarioIdx)}
          aria-label="Run trace simulation"
          className="m-sim-run m-surface-pill"
        >
          {stepIdx >= 0 ? (
            <RotateCw className={`size-3 text-accent ${running ? "animate-spin" : ""}`.trim()} />
          ) : (
            <Play className="size-3 text-accent" />
          )}
          <span>{stepIdx >= 0 ? "Replay" : "Run"}</span>
        </button>
      </div>

      {/* Balanced 2-column pill switcher — matches site buttons cleanly */}
      <div className="m-sim-switcher" role="group" aria-label="Choose simulation query">
        {SCENARIOS.map((item, idx) => {
          const active = idx === scenarioIdx;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => runTrace(idx)}
              className={`m-sim-tab ${active ? "is-active" : ""}`.trim()}
            >
              {active ? (
                reduce ? (
                  <span className="m-sim-tab-pill" aria-hidden="true" />
                ) : (
                  <motion.span
                    layoutId="m-sim-tab-pill"
                    transition={MOBILE_SPRING_SNAPPY}
                    className="m-sim-tab-pill"
                    aria-hidden="true"
                  />
                )
              ) : null}
              <span className="relative z-[1]">{item.label}</span>
            </button>
          );
        })}
      </div>

      <p className="m-sim-query m-mono-num">
        <span className="text-accent">&gt;</span> {scenario.query}
      </p>

      {/* Live Vertical Animated Timeline (zero truncation, full readable details) */}
      <div className="m-sim-timeline">
        <div className="m-sim-rail" aria-hidden="true">
          <motion.span
            className="m-sim-rail-fill"
            animate={{ scaleY: progressFraction }}
            transition={
              reduce
                ? { duration: 0 }
                : { duration: 0.42, ease: MOBILE_CURVES.out }
            }
          />
        </div>

        <ol className="m-sim-list">
          {scenario.steps.map((step, idx) => {
            const done = stepIdx >= idx;
            const active = stepIdx === idx && running;
            return (
              <motion.li
                key={`${scenario.id}-${step.stage}`}
                className={`m-sim-step ${done ? "is-done" : ""} ${active ? "is-active" : ""}`.trim()}
                animate={
                  reduce
                    ? undefined
                    : {
                        opacity: done ? 1 : 0.56,
                        x: active ? 2 : 0,
                      }
                }
                transition={{ duration: 0.24, ease: MOBILE_CURVES.out }}
              >
                <span className="m-sim-dot" aria-hidden="true">
                  {done ? <Check className="size-3" strokeWidth={2.5} /> : idx + 1}
                </span>

                <div className="m-sim-body">
                  <div className="m-sim-step-top">
                    <span className="m-sim-stage">{step.stage}</span>
                    <span className="m-sim-badge m-mono-num">{step.badge}</span>
                  </div>
                  <p className="m-sim-detail">{step.detail}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>

      <AnimatePresence initial={false}>
        {stepIdx >= 3 ? (
          <motion.div
            key={scenario.seal}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: MOBILE_CURVES.out }}
            className="m-sim-seal"
          >
            <ShieldCheck className="size-4 shrink-0 text-accent" />
            <span className="m-mono-num text-[0.72rem] font-medium text-ink">
              {scenario.seal}
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
