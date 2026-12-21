"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import type { LandingFocus } from "@/content/landing";
import { MOBILE_CURVES, MOBILE_SPRING_DETENT } from "@/lib/mobile/motionPresets";

function FocusMicroSim({ number, reduce }: { number: string; reduce: boolean }) {
  if (number === "01") {
    const heights = [0.95, 0.78, 0.88, 0.62, 0.45, 0.92, 0.56, 0.34, 0.72, 0.25];
    return (
      <div className="m-focus-sim" aria-hidden="true">
        <div className="m-focus-sim-bars">
          {heights.map((h, i) => (
            <motion.span
              key={i}
              className="m-focus-sim-bar"
              style={{ opacity: 0.35 + h * 0.65 }}
              initial={reduce ? { scaleY: h } : { scaleY: 0.2 }}
              animate={
                reduce
                  ? { scaleY: h }
                  : { scaleY: [h * 0.55, h, h * 0.68, h] }
              }
              transition={
                reduce
                  ? { duration: 0 }
                  : {
                      duration: 2.6 + (i % 3) * 0.4,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "easeInOut",
                      delay: i * 0.08,
                    }
              }
            />
          ))}
        </div>
        <span className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium text-accent">CAP 20</span>
      </div>
    );
  }

  if (number === "02") {
    return (
      <div className="m-focus-sim" aria-hidden="true">
        <svg viewBox="0 0 180 28" className="h-7 w-full max-w-[12rem]">
          <path d="M6 7 C60 7 82 14 134 14" fill="none" stroke="var(--line-strong)" strokeWidth="1.25" />
          <path d="M6 21 C60 21 82 14 134 14" fill="none" stroke="var(--accent)" strokeOpacity="0.65" strokeWidth="1.25" />
          <circle cx="6" cy="7" r="2.5" fill="var(--ink)" />
          <circle cx="6" cy="21" r="2.5" fill="var(--accent)" />
          {!reduce ? (
            <>
              <motion.circle
                cy="7"
                r="2.4"
                fill="var(--ink)"
                animate={{ cx: [10, 128], cy: [7, 14], opacity: [0.9, 0.2] }}
                transition={{ duration: 1.8, repeat: Number.POSITIVE_INFINITY, ease: "easeOut" }}
              />
              <motion.circle
                cy="21"
                r="2.4"
                fill="var(--accent)"
                animate={{ cx: [10, 128], cy: [21, 14], opacity: [1, 0.2] }}
                transition={{ duration: 1.8, delay: 0.45, repeat: Number.POSITIVE_INFINITY, ease: "easeOut" }}
              />
            </>
          ) : null}
          <circle cx="136" cy="14" r="4" fill="var(--accent)" />
          <line x1="142" y1="14" x2="174" y2="14" stroke="var(--accent)" strokeWidth="1.5" />
        </svg>
        <span className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium text-accent">HYBRID</span>
      </div>
    );
  }

  return (
    <div className="m-focus-sim" aria-hidden="true">
      <div className="flex flex-1 items-center gap-2">
        {["AST", "TEST", "HASH"].map((label, idx) => (
          <motion.span
            key={label}
            className="m-focus-gate-pill m-mono-num"
            animate={
              reduce
                ? undefined
                : { borderColor: ["var(--line)", "var(--accent)", "var(--line)"] }
            }
            transition={
              reduce
                ? undefined
                : {
                    duration: 2.2,
                    delay: idx * 0.45,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                  }
            }
          >
            {label}
          </motion.span>
        ))}
      </div>
      <span className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium text-accent">SEALED</span>
    </div>
  );
}

export function MobileThesisDrawer({
  items,
}: {
  items: readonly LandingFocus[];
}) {
  const [openNum, setOpenNum] = useState<string | null>(items[0]?.number ?? "01");
  const reduce = useHydrationSafeReducedMotion();
  const baseId = useId();

  return (
    <div className="m-focus-accordion">
      {items.map((item) => {
        const isOpen = openNum === item.number;
        const triggerId = `${baseId}-trigger-${item.number}`;
        const panelId = `${baseId}-panel-${item.number}`;

        return (
          <div
            key={item.number}
            className={`m-focus-item ${isOpen ? "is-open" : ""}`.trim()}
          >
            <button
              id={triggerId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() =>
                setOpenNum((prev) => (prev === item.number ? null : item.number))
              }
              className="m-focus-trigger"
            >
              <span className="flex items-center gap-3">
                <span className="m-mono-num text-xs text-accent">
                  {item.number}
                </span>
                <span className="font-display text-base font-medium tracking-tight text-ink">
                  {item.label}
                </span>
              </span>
              {reduce ? (
                <span
                  aria-hidden="true"
                  className={`m-mono-num text-sm text-muted ${isOpen ? "m-plus-open" : ""}`.trim()}
                >
                  +
                </span>
              ) : (
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={MOBILE_SPRING_DETENT}
                  className="m-mono-num text-sm text-muted"
                >
                  +
                </motion.span>
              )}
            </button>

            {reduce ? (
              isOpen ? (
                <div id={panelId} role="region" aria-labelledby={triggerId}>
                  <div className="m-focus-panel">
                    <p>{item.detail}</p>
                    <FocusMicroSim number={item.number} reduce />
                  </div>
                </div>
              ) : null
            ) : (
              <AnimatePresence initial={false}>
                {isOpen ? (
                  <motion.div
                    key="panel"
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: MOBILE_CURVES.out }}
                    style={{ overflow: "hidden" }}
                  >
                    <div className="m-focus-panel">
                      <p>{item.detail}</p>
                      <FocusMicroSim number={item.number} reduce={false} />
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            )}
          </div>
        );
      })}
    </div>
  );
}
