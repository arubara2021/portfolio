"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  ViewTransition,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import type { LandingWorkCard } from "@/content/landing";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { useSwipeGesture } from "@/lib/mobile/useSwipeGesture";
import { LinkSpinnerBadge } from "@/components/mobile/motion/MobileMotion";
import { MobileProjectLoop } from "@/components/mobile/projects/MobileProjectLoop";

function triggerDeckHaptic() {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(6);
    }
  } catch {
    // Ignore unsupported haptics
  }
}

function DeckCard({
  card,
  index,
  active,
  stride,
  dragX,
  reduce,
}: {
  card: LandingWorkCard;
  index: number;
  active: boolean;
  stride: number;
  dragX: MotionValue<number>;
  reduce: boolean;
}) {
  const { project } = card;
  const centerX = -index * stride;
  const range = Math.max(180, stride);

  const scale = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [0.94, 1, 0.94],
  );
  const opacity = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [0.62, 1, 0.62],
  );
  const rotate = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [-2.4, 0, 2.4],
  );

  return (
    <motion.div
      className="flex flex-[0_0_calc(100%-1.5rem)] min-w-0"
      style={reduce ? undefined : { scale, opacity, rotate }}
    >
      <Link
        href={`/projects/${project.slug}`}
        transitionTypes={["nav-forward"]}
        data-deck-index={index}
        inert={!active}
        aria-hidden={active ? undefined : true}
        tabIndex={active ? 0 : -1}
        className={`m-deck-card w-full flex-1 ${active ? "is-active" : ""}`.trim()}
      >
        <div>
          <MobileProjectLoop slug={project.slug} variant="deck" active={active} />

          <div className="m-eyebrow mt-3.5">
            <span>{project.index}</span>
            <span aria-hidden="true">/</span>
            <span>{project.category}</span>
          </div>

          <ViewTransition
            name={`m-project-title-${project.slug}`}
            share="m-text-morph"
            default="none"
          >
            <h3 className="m-deck-card-title mt-1.5">{project.name}</h3>
          </ViewTransition>

          <p className="mt-2 text-sm leading-relaxed text-muted">
            {card.summary}
          </p>
        </div>

        <ViewTransition
          name={`m-project-plate-${project.slug}`}
          share="m-plate-morph"
          default="none"
        >
          <div className="m-deck-facts">
            {card.facts.map((fact) => (
              <span key={fact} className="m-fact-pill">
                {fact}
              </span>
            ))}
          </div>
        </ViewTransition>

        <div className="flex items-center justify-between border-t border-line pt-3 text-xs font-medium text-ink">
          <span className="inline-flex items-center gap-1.5 text-accent">
            <span>Open case study</span>
            <LinkSpinnerBadge />
          </span>
          <ArrowRightIcon className="size-3.5 text-accent" />
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Physics-driven horizontal swipe deck for Featured Systems on Mobile "/":
 * - Real-time drag-coupled scale, rotation, and opacity via MotionValues
 * - Velocity-aware spring settling & rubber-band edge resistance
 * - Arrow-key stepping, live slide announcements, and inert offscreen slides
 */
export function MobileWorkDeck({
  cards,
}: {
  cards: readonly LandingWorkCard[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stride, setStride] = useState(320);
  const trackRef = useRef<HTMLDivElement>(null);
  const lastDragEndedAtRef = useRef(0);
  const dragMovedRef = useRef(false);
  const reduce = useHydrationSafeReducedMotion();
  const dragX = useMotionValue(0);

  const count = cards.length;
  const activeCard = cards[activeIndex];
  const clampIndex = useCallback(
    (idx: number) => Math.max(0, Math.min(count - 1, idx)),
    [count],
  );

  const measureOffset = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return 0;
    const child = track.children.item(index) as HTMLElement | null;
    if (!child) return 0;
    return -child.offsetLeft;
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateStride = () => {
      const first = track.children.item(0) as HTMLElement | null;
      const second = track.children.item(1) as HTMLElement | null;
      if (first && second) {
        setStride(Math.max(180, second.offsetLeft - first.offsetLeft));
      } else if (first) {
        setStride(Math.max(180, first.offsetWidth));
      }
      dragX.set(measureOffset(activeIndex));
    };

    updateStride();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateStride);
      return () => window.removeEventListener("resize", updateStride);
    }

    const ro = new ResizeObserver(updateStride);
    ro.observe(track);
    return () => ro.disconnect();
  }, [activeIndex, dragX, measureOffset]);

  useEffect(() => {
    const targetX = measureOffset(activeIndex);
    if (reduce) {
      dragX.set(targetX);
      return;
    }
    const ctrl = animate(dragX, targetX, {
      type: "spring",
      stiffness: 360,
      damping: 30,
      mass: 0.7,
    });
    return () => ctrl.stop();
  }, [activeIndex, dragX, measureOffset, reduce]);

  const step = (delta: number) => {
    setActiveIndex((prev) => {
      const next = clampIndex(prev + delta);
      if (next !== prev) triggerDeckHaptic();
      return next;
    });
  };

  const swipeHandlers = useSwipeGesture({
    axis: "x",
    canStepPrev: activeIndex > 0,
    canStepNext: activeIndex < count - 1,
    distanceThreshold: 40,
    onDragProgress: (offsetPx) => {
      if (Math.abs(offsetPx) > 6) dragMovedRef.current = true;
      dragX.set(measureOffset(activeIndex) + offsetPx);
    },
    onSwipePrev: () => {
      lastDragEndedAtRef.current = performance.now();
      dragMovedRef.current = false;
      step(-1);
    },
    onSwipeNext: () => {
      lastDragEndedAtRef.current = performance.now();
      dragMovedRef.current = false;
      step(1);
    },
    onCancel: () => {
      if (dragMovedRef.current) {
        lastDragEndedAtRef.current = performance.now();
        dragMovedRef.current = false;
      }
      const targetX = measureOffset(activeIndex);
      if (reduce) {
        dragX.set(targetX);
      } else {
        animate(dragX, targetX, {
          type: "spring",
          stiffness: 380,
          damping: 32,
        });
      }
    },
  });

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    const target = event.target as HTMLElement | null;
    if (target?.closest("input, textarea, select")) return;

    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  };

  const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const card = target.closest<HTMLElement>("[data-deck-index]");

    if (
      dragMovedRef.current ||
      performance.now() - lastDragEndedAtRef.current < 160
    ) {
      event.preventDefault();
      event.stopPropagation();
      dragMovedRef.current = false;
      return;
    }

    if (!card) return;
    const index = Number(card.dataset.deckIndex);
    if (Number.isFinite(index) && index !== activeIndex) {
      event.preventDefault();
      event.stopPropagation();
      triggerDeckHaptic();
      setActiveIndex(clampIndex(index));
    }
  };

  return (
    <div
      className="m-deck"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured systems"
      onKeyDown={handleKeyDown}
    >
      <div
        className="m-deck-viewport"
        {...swipeHandlers}
        onClickCapture={handleClickCapture}
      >
        <motion.div
          ref={trackRef}
          id="m-featured-deck-track"
          className="m-deck-track"
          style={{ x: dragX }}
        >
          {cards.map((card, index) => (
            <DeckCard
              key={card.project.slug}
              card={card}
              index={index}
              active={index === activeIndex}
              stride={stride}
              dragX={dragX}
              reduce={reduce}
            />
          ))}
        </motion.div>
      </div>

      <div className="m-deck-controls">
        <div className="m-deck-dots" role="group" aria-label="Choose featured project">
          {cards.map((card, idx) => (
            <button
              key={card.project.slug}
              type="button"
              aria-pressed={idx === activeIndex}
              aria-label={`Show ${card.project.name}`}
              aria-controls="m-featured-deck-track"
              onClick={() => {
                if (idx !== activeIndex) triggerDeckHaptic();
                setActiveIndex(idx);
              }}
              className={`m-deck-dot ${idx === activeIndex ? "is-active" : ""}`.trim()}
            >
              <span className="m-deck-dot-bar" aria-hidden="true" />
            </button>
          ))}
        </div>

        <div className="m-deck-meta">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => step(-1)}
            aria-label="Previous featured project"
            className="m-deck-arrow"
          >
            <ArrowLeftIcon className="size-3.5" />
          </button>
          <span className="m-mono-num text-xs text-muted" aria-hidden="true">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(count).padStart(2, "0")}
          </span>
          <button
            type="button"
            disabled={activeIndex === count - 1}
            onClick={() => step(1)}
            aria-label="Next featured project"
            className="m-deck-arrow"
          >
            <ArrowRightIcon className="size-3.5" />
          </button>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {activeCard
          ? `${activeIndex + 1} of ${count}: ${activeCard.project.name}. Use left and right arrow keys to change project.`
          : ""}
      </p>
    </div>
  );
}
