"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

const HOLD_MS = 1400;

export function HoldToDeleteButton() {
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  function cancelHold() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  }

  function startHold() {
    if (holding) return;
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setHolding(false);
      buttonRef.current?.form?.requestSubmit();
    }, HOLD_MS);
  }

  useEffect(() => cancelHold, []);

  return (
    <button
      ref={buttonRef}
      type="button"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        startHold();
      }}
      onPointerUp={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
          event.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          cancelHold();
        }
      }}
      onBlur={cancelHold}
      aria-label="Hold for 1.4 seconds to permanently delete this note"
      className="relative mt-3 inline-flex min-h-9 w-full select-none items-center justify-center gap-2 overflow-hidden rounded-md border border-accent/50 bg-accent/10 px-3 text-xs font-medium text-accent transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-accent/25"
        style={{
          clipPath: holding ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
          transition: holding
            ? `clip-path ${HOLD_MS}ms linear`
            : "clip-path 180ms cubic-bezier(0.23, 1, 0.32, 1)",
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        {holding ? "Keep holding…" : "Hold to permanently delete"}
      </span>
    </button>
  );
}
