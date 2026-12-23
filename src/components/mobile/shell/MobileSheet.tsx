"use client";

import {
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { X } from "lucide-react";
import { useSwipeGesture } from "@/lib/mobile/useSwipeGesture";
import { useLenisContext } from "@/components/mobile/motion/LenisProvider";

const emptySubscribe = () => () => {};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * Accessible mobile bottom sheet:
 * - Swipe-down drag handle with velocity dismissal & upward rubber-band resistance
 * - Drag-coupled backdrop opacity (never leaves stale visual weight)
 * - Clean scroll lock without mobile address-bar jumps
 * - Focus entry, focus trap, Escape close, background inert, and focus restoration
 */
export function MobileSheet({
  open,
  onClose,
  onClosed,
  title,
  eyebrow,
  children,
}: {
  open: boolean;
  onClose: () => void;
  onClosed?: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  const titleId = useId();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const reduce = useHydrationSafeReducedMotion();
  const { lockScroll, unlockScroll } = useLenisContext();
  const dragY = useMotionValue(0);
  const backdropOpacity = useTransform(dragY, [0, 280], [1, 0.15]);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onClosedRef = useRef(onClosed);
  const openRef = useRef(open);

  useEffect(() => {
    onCloseRef.current = onClose;
    onClosedRef.current = onClosed;
    openRef.current = open;
  });

  useEffect(() => {
    if (!open) return;

    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousHtmlOverscroll = html.style.overscrollBehavior;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyOverscroll = body.style.overscrollBehavior;

    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    dragY.set(0);

    lockScroll();
    html.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";

    // Make every other body-level surface inert for the lifetime of the sheet.
    const inerted: Array<{
      element: HTMLElement;
      hadInert: boolean;
      ariaHidden: string | null;
    }> = [];

    Array.from(body.children).forEach((child) => {
      if (!(child instanceof HTMLElement)) return;
      if (child.hasAttribute("data-m-sheet-root")) return;
      if (
        ["SCRIPT", "STYLE", "LINK", "TEMPLATE", "NOSCRIPT"].includes(
          child.tagName,
        )
      ) {
        return;
      }
      const hadInert = child.hasAttribute("inert");
      const ariaHidden = child.getAttribute("aria-hidden");
      if (!hadInert) child.setAttribute("inert", "");
      child.setAttribute("aria-hidden", "true");
      inerted.push({ element: child, hadInert, ariaHidden });
    });

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    }, 0);

    const getFocusable = () => {
      const panel = panelRef.current;
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          element.getAttribute("aria-hidden") !== "true",
      );
    };

    const focusFirstWithin = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = getFocusable();
      (focusable[0] ?? panel).focus({ preventScroll: true });
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;

      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (!active || !panel.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus({ preventScroll: true });
        return;
      }

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      if (event.target instanceof Node && !panel.contains(event.target)) {
        focusFirstWithin();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);

      unlockScroll();
      html.style.overflow = previousHtmlOverflow;
      html.style.overscrollBehavior = previousHtmlOverscroll;
      body.style.overflow = previousBodyOverflow;
      body.style.overscrollBehavior = previousBodyOverscroll;

      inerted.forEach(({ element, hadInert, ariaHidden }) => {
        if (!hadInert) element.removeAttribute("inert");
        if (ariaHidden === null) {
          element.removeAttribute("aria-hidden");
        } else {
          element.setAttribute("aria-hidden", ariaHidden);
        }
      });

      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [dragY, open, lockScroll, unlockScroll]);

  const swipeHandlers = useSwipeGesture({
    axis: "y",
    canStepPrev: true,
    canStepNext: false,
    distanceThreshold: 92,
    onDragProgress: (offsetPx) => {
      dragY.set(offsetPx);
    },
    onSwipePrev: () => {
      onCloseRef.current();
    },
    onCancel: () => {
      animate(dragY, 0, {
        type: "spring",
        stiffness: 420,
        damping: 32,
      });
    },
  });

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence
      onExitComplete={() => {
        if (!openRef.current) onClosedRef.current?.();
      }}
    >
      {open
        ? [
            <motion.div
              key="m-sheet-backdrop"
              data-m-sheet-root=""
              style={{ position: "fixed", inset: 0, zIndex: 100 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden="true"
            >
              <motion.div
                className="m-sheet-backdrop"
                style={reduce ? undefined : { opacity: backdropOpacity }}
                onClick={() => onCloseRef.current()}
              />
            </motion.div>,
            <motion.section
              key="m-sheet-panel"
              data-m-sheet-root=""
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              data-lenis-prevent=""
              className="m-sheet-panel"
              style={{ y: dragY }}
              initial={reduce ? { opacity: 0 } : { y: "100%" }}
              animate={reduce ? { opacity: 1 } : { y: 0 }}
              exit={reduce ? { opacity: 0 } : { y: "102%" }}
              transition={
                reduce
                  ? { duration: 0.12 }
                  : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
            >
              <div className="m-sheet-panel-glass" aria-hidden="true" />
              <div className="m-sheet-grab-zone" {...swipeHandlers}>
                <span className="m-sheet-handle" aria-hidden="true" />
                <div className="m-sheet-header">
                  <div>
                    {eyebrow ? (
                      <p className="m-eyebrow">
                        <span className="m-eyebrow-mark" aria-hidden="true" />
                        <span>{eyebrow}</span>
                      </p>
                    ) : null}
                    <h2
                      id={titleId}
                      className="mt-1 font-display text-xl font-semibold tracking-tight text-ink"
                    >
                      {title}
                    </h2>
                  </div>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={() => onCloseRef.current()}
                    className="m-sheet-close"
                    aria-label={`Close ${title}`}
                  >
                    <X className="size-4" strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="m-sheet-body" data-lenis-prevent="">{children}</div>
            </motion.section>,
          ]
        : null}
    </AnimatePresence>,
    document.body,
  );
}
