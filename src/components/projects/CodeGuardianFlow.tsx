"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { verificationSlots } from "@/content/work";
import { cn } from "@/lib/cn";
import { EASE } from "@/lib/motion";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";

const panelId = "codeguardian-verification-panel";

const shortLabels = [
  "Recon",
  "Blast radius",
  "Behavior",
  "Patch",
  "Pre-scan",
  "Sandbox",
  "pytest",
  "mypy",
  "Review",
  "Reconcile",
  "Seal",
] as const;

const panelVariants = {
  initial: (direction: number) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction > 0 ? 18 : -18,
    scale: 0.985,
  }),
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction === 0 ? 0 : direction > 0 ? -18 : 18,
    scale: 0.985,
  }),
};

export function CodeGuardianFlow() {
  const [[active, direction], setSelection] = useState<[number, number]>([0, 0]);
  const reduce = useHydrationSafeReducedMotion();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const slot = verificationSlots[active];
  const progress = active / (verificationSlots.length - 1);

  function select(nextIndex: number) {
    if (nextIndex === active) return;
    const bounded = Math.max(0, Math.min(verificationSlots.length - 1, nextIndex));
    setSelection(([prev]) => [bounded, bounded > prev ? 1 : -1]);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = verificationSlots.length - 1;
    let next = index;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = index === last ? 0 : index + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = index === 0 ? last : index - 1;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = last;
    } else {
      return;
    }

    event.preventDefault();
    setSelection(([prev]) => [next, next >= prev ? 1 : -1]);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="verification-flow">
      <div
        className="verification-rail"
        role="tablist"
        aria-label="CodeGuardian verification slots"
      >
        <span
          aria-hidden="true"
          className="verification-line verification-line-horizontal"
        />
        <span
          aria-hidden="true"
          className="verification-progress verification-progress-horizontal"
          style={{ transform: `scaleX(${progress})` }}
        />
        <span
          aria-hidden="true"
          className="verification-line verification-line-vertical"
        />
        <span
          aria-hidden="true"
          className="verification-progress verification-progress-vertical"
          style={{ transform: `scaleY(${progress})` }}
        />

        {verificationSlots.map((item, index) => {
          const selected = active === index;
          const passed = index < active;
          return (
            <button
              key={item.number}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={`verification-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              aria-label={`${item.number} — ${item.title}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={cn(
                "verification-slot",
                selected && "is-active",
                passed && "is-passed",
                index === verificationSlots.length - 1 && "is-final",
              )}
            >
              <span className="verification-dot" aria-hidden="true" />
              <span className="verification-number">{item.number}</span>
              <span className="verification-slot-title">{shortLabels[index]}</span>
            </button>
          );
        })}
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`verification-tab-${active}`}
        className="verification-panel"
      >
        <div className="verification-panel-controls">
          <div className="verification-panel-kicker">
            <span className="eyebrow">
              Slot {slot.number} / {String(verificationSlots.length).padStart(2, "0")}
            </span>
            <span className="verification-mechanism">
              {active === verificationSlots.length - 1 ? (
                <svg
                  viewBox="0 0 16 16"
                  className="verification-seal-check"
                  aria-hidden="true"
                >
                  <path
                    d="M3 8.5l3.2 3.2L13 4.8"
                    pathLength={100}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : null}
              {slot.mechanism}
            </span>
          </div>

          <div className="verification-step-buttons">
            <button
              type="button"
              onClick={() => select(active - 1)}
              disabled={active === 0}
              aria-label="Previous verification slot"
              className="verification-step-btn"
            >
              <ArrowLeftIcon className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => select(active + 1)}
              disabled={active === verificationSlots.length - 1}
              aria-label="Next verification slot"
              className="verification-step-btn"
            >
              <ArrowRightIcon className="size-3.5" />
            </button>
          </div>
        </div>

        <div className="verification-panel-stage">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={slot.number}
              custom={direction}
              variants={
                reduce
                  ? {
                      initial: { opacity: 0 },
                      animate: { opacity: 1 },
                      exit: { opacity: 0 },
                    }
                  : panelVariants
              }
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: reduce ? 0.14 : 0.22, ease: EASE }}
              className="verification-panel-inner"
            >
              <h3>{slot.title}</h3>
              <p>{slot.detail}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
