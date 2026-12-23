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

const DECK_SPRING = {
  type: "spring" as const,
  stiffness: 260,
  damping: 32,
  mass: 0.9,
  restDelta: 0.5,
  restSpeed: 10,
};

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

  // Cinematic 3D coverflow depth curve driven smoothly by dragX
  const scale = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [0.92, 1, 0.92],
  );
  const opacity = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [0.54, 1, 0.54],
  );
  const y = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [10, 0, 10],
  );
  const rotateY = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [-8, 0, 8],
  );
  // Subtle counter-parallax inside the artwork viewport window
  const stageX = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [-22, 0, 22],
  );
  const stageScale = useTransform(
    dragX,
    [centerX - range, centerX, centerX + range],
    [1.06, 1, 1.06],
  );

  return (
    <motion.div
      className="flex flex-[0_0_calc(100%-1.5rem)] min-w-0"
      style={
        reduce
          ? undefined
          : {
              scale,
              opacity,
              y,
              rotateY,
              transformPerspective: 1100,
              transformOrigin: "center center",
            }
      }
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
        <div className="m-deck-stage">
          <motion.div
            className="w-full"
            style={reduce ? undefined : { x: stageX, scale: stageScale }}
          >
            <MobileProjectLoop slug={project.slug} variant="deck" active={active} />
          </motion.div>
        </div>

        <div className="m-deck-body">
          <div className="m-deck-kicker">
            <span className="m-mono-num text-accent">{project.index}</span>
            <span className="m-deck-kicker-rule" aria-hidden="true" />
            <span>{project.category}</span>
          </div>

          <ViewTransition
            name={`m-project-title-${project.slug}`}
            share="m-text-morph"
            default="none"
          >
            <h3 className="m-deck-card-title">{project.name}</h3>
          </ViewTransition>

          <p className="m-deck-summary">{card.summary}</p>

          <ViewTransition
            name={`m-project-plate-${project.slug}`}
            share="m-plate-morph"
            default="none"
          >
            <ul className="m-deck-specs" aria-label="System highlights">
              {card.facts.map((fact) => (
                <li key={fact} className="m-deck-spec-row">
                  <span className="m-deck-spec-dot" aria-hidden="true" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </ViewTransition>
        </div>

        <div className="m-deck-cta">
          <span className="inline-flex items-center gap-1.5">
            <span>Open case study</span>
            <LinkSpinnerBadge />
          </span>
          <span className="m-deck-cta-disc" aria-hidden="true">
            <ArrowRightIcon className="size-3.5" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Cinema-grade physics-driven horizontal swipe deck for Featured Systems:
 * - Zero teleport bug: stride ResizeObserver is decoupled from activeIndex springs
 * - Interruptible velocity-carrying spring settling with rubber-band edges
 * - Subtle 3D perspective rotateY tilt, depth scale/y, and inner stage counter-parallax
 */
export function MobileWorkDeck({
  cards,
}: {
  cards: readonly LandingWorkCard[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stride, setStride] = useState(320);
  const trackRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const springCtrlRef = useRef<ReturnType<typeof animate> | null>(null);
  const pendingVelocityRef = useRef<number | undefined>(undefined);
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

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const measureOffset = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return 0;
    const child = track.children.item(index) as HTMLElement | null;
    if (!child) return 0;
    return -child.offsetLeft;
  }, []);

  // Measure stride ONLY on mount/resize — never teleport dragX on activeIndex change!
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
      // Only align directly on viewport resize when no active spring is gliding
      if (!springCtrlRef.current) {
        dragX.set(measureOffset(activeIndexRef.current));
      }
    };

    updateStride();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateStride);
      return () => window.removeEventListener("resize", updateStride);
    }

    const ro = new ResizeObserver(updateStride);
    ro.observe(track);
    return () => ro.disconnect();
  }, [dragX, measureOffset]);

  // Smoothly animate to the new slide carrying release velocity
  useEffect(() => {
    const targetX = measureOffset(activeIndex);
    springCtrlRef.current?.stop();

    if (reduce) {
      pendingVelocityRef.current = undefined;
      dragX.set(targetX);
      return;
    }

    const velocity = pendingVelocityRef.current;
    pendingVelocityRef.current = undefined;

    const ctrl = animate(dragX, targetX, {
      ...DECK_SPRING,
      ...(velocity !== undefined ? { velocity } : {}),
    });
    springCtrlRef.current = ctrl;
    ctrl.then(() => {
      if (springCtrlRef.current === ctrl) {
        springCtrlRef.current = null;
      }
    });

    return () => {
      ctrl.stop();
      if (springCtrlRef.current === ctrl) {
        springCtrlRef.current = null;
      }
    };
  }, [activeIndex, dragX, measureOffset, reduce]);

  const step = (delta: number, velocity?: number) => {
    setActiveIndex((prev) => {
      const next = clampIndex(prev + delta);
      if (next !== prev) {
        pendingVelocityRef.current = velocity;
        triggerDeckHaptic();
      }
      return next;
    });
  };

  const swipeHandlers = useSwipeGesture({
    axis: "x",
    canStepPrev: activeIndex > 0,
    canStepNext: activeIndex < count - 1,
    distanceThreshold: 36,
    onDragProgress: (offsetPx) => {
      // Immediately interrupt any in-flight spring so card sticks 1:1 to finger
      if (springCtrlRef.current) {
        springCtrlRef.current.stop();
        springCtrlRef.current = null;
      }
      if (Math.abs(offsetPx) > 6) dragMovedRef.current = true;
      dragX.set(measureOffset(activeIndex) + offsetPx);
    },
    onSwipePrev: (velocity) => {
      lastDragEndedAtRef.current = performance.now();
      dragMovedRef.current = false;
      step(-1, velocity);
    },
    onSwipeNext: (velocity) => {
      lastDragEndedAtRef.current = performance.now();
      dragMovedRef.current = false;
      step(1, velocity);
    },
    onCancel: () => {
      if (dragMovedRef.current) {
        lastDragEndedAtRef.current = performance.now();
        dragMovedRef.current = false;
      }
      const targetX = measureOffset(activeIndex);
      springCtrlRef.current?.stop();
      if (reduce) {
        dragX.set(targetX);
      } else {
        const ctrl = animate(dragX, targetX, DECK_SPRING);
        springCtrlRef.current = ctrl;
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
