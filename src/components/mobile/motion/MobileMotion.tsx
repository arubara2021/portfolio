"use client";

import Link, { useLinkStatus } from "next/link";
import { useRef, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { cn } from "@/lib/cn";
import {
  MOBILE_CURVES,
  MOBILE_SCENE,
  MOBILE_SPRING_DETENT,
} from "@/lib/mobile/motionPresets";

/** Immediate above-the-fold entrance — compositor transform + opacity with ease-out */
export function MobileHeroEnter({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useHydrationSafeReducedMotion();

  if (reduce) {
    return (
      <motion.div
        className={cn(className)}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.34,
        delay,
        ease: MOBILE_CURVES.out,
      }}
    >
      {children}
    </motion.div>
  );
}

/** Masked kinetic typography line rise for hero display titles */
export function MobileHeroLineReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useHydrationSafeReducedMotion();

  if (reduce) {
    return <div className={cn(className)}>{children}</div>;
  }

  return (
    <div className={cn("m-mask-line", className)}>
      <motion.div
        initial={{ opacity: 0, y: "105%" }}
        animate={{ opacity: 1, y: "0%" }}
        transition={{
          duration: 0.38,
          delay,
          ease: MOBILE_CURVES.out,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Scroll-triggered reveal (compositor-only opacity + translateY, never stuck invisible) */
export function MobileCurtainReveal({
  children,
  className,
  delay = 0,
  variant = "curtain",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: "curtain" | "rise" | "frame" | "evidence" | "settle";
}) {
  const reduce = useHydrationSafeReducedMotion();

  if (reduce) {
    return (
      <div className={cn(className)} data-reveal={variant}>
        {children}
      </div>
    );
  }

  const viewport = {
    once: true,
    amount: "some",
    margin: "0px 0px -32px 0px",
  } as const;

  if (variant === "frame") {
    return (
      <motion.div
        className={cn(className)}
        data-reveal="frame"
        initial={{
          opacity: 0,
          y: MOBILE_SCENE.frame.y,
          scale: MOBILE_SCENE.frame.scale,
        }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={viewport}
        transition={{
          duration: MOBILE_SCENE.frame.duration,
          delay,
          ease: MOBILE_CURVES.lens,
        }}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === "evidence") {
    return (
      <motion.div
        className={cn(className)}
        data-reveal="evidence"
        initial={{
          opacity: 0,
          y: MOBILE_SCENE.evidence.y,
          clipPath: "inset(-10% 7% -10% 0%)",
        }}
        whileInView={{
          opacity: 1,
          y: 0,
          clipPath: "inset(-10% 0% -10% 0%)",
        }}
        viewport={viewport}
        transition={{
          duration: MOBILE_SCENE.evidence.duration,
          delay,
          ease: MOBILE_CURVES.out,
        }}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === "settle") {
    return (
      <motion.div
        className={cn(className)}
        data-reveal="settle"
        initial={{
          opacity: 0,
          y: MOBILE_SCENE.settle.y,
          scale: MOBILE_SCENE.settle.scale,
        }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={viewport}
        transition={{
          duration: MOBILE_SCENE.settle.duration,
          delay,
          ease: MOBILE_CURVES.out,
        }}
      >
        {children}
      </motion.div>
    );
  }

  const isCurtain = variant === "curtain";
  const yOffset = isCurtain ? MOBILE_SCENE.reveal.y : 8;

  return (
    <motion.div
      className={cn(className)}
      data-reveal={variant}
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewport}
      transition={{
        duration: MOBILE_SCENE.reveal.duration,
        delay,
        ease: MOBILE_CURVES.out,
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked parallax frame — reverses smoothly as user scrolls back up.
 * Animates pure transform only for locked 60/120fps.
 */
export function MobileScrollParallax({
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

/** Scroll-triggered hairline divider rule drawing left -> right */
export function MobileHairlineDraw({ className }: { className?: string }) {
  const reduce = useHydrationSafeReducedMotion();

  if (reduce) {
    return <div className={cn("h-px w-full bg-line", className)} aria-hidden="true" />;
  }

  return (
    <motion.div
      aria-hidden="true"
      className={cn("h-px w-full origin-left bg-line-strong", className)}
      initial={{ scaleX: 0, opacity: 0.35 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.34, ease: MOBILE_CURVES.out }}
    />
  );
}

/** Scroll-linked top optical progress beam using Motion ScrollValue */
export function MobileScrollBeam({ className }: { className?: string }) {
  const reduce = useHydrationSafeReducedMotion();
  const { scrollYProgress } = useScroll();

  if (reduce) return null;

  return (
    <motion.div
      aria-hidden="true"
      className={cn("h-full w-full origin-left bg-accent", className)}
      style={{ scaleX: scrollYProgress }}
    />
  );
}

function ScrubWord({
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
  const opacity = useTransform(progress, [start, end], [0.28, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={cn(accent && "text-accent-bright")}
    >
      {word}{" "}
    </motion.span>
  );
}

/**
 * Apple-keynote style scroll-scrubbed paragraph illumination:
 * Each word lights up smoothly in lockstep with thumb scroll position.
 */
export function MobileScrubbedText({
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
    offset: ["start 0.9", "end 0.52"],
  });

  const words = text.split(/\s+/).filter(Boolean);
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));

  if (reduce) {
    return (
      <p className={cn(className)}>
        {words.map((word, idx) => {
          const clean = word.toLowerCase().replace(/[^a-z0-9-]/g, "");
          return (
            <span key={`${word}-${idx}`} className={highlightSet.has(clean) ? "text-accent-bright" : undefined}>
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
        const end = Math.min(1, start + 1.8 / Math.max(1, words.length));
        return (
          <ScrubWord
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

/** Tiny inline Next 16 loading indicator attached inside Link navigation items */
export function LinkSpinnerBadge() {
  const { pending } = useLinkStatus();
  if (!pending) return null;

  return (
    <span
      aria-hidden="true"
      className="m-spinner-ring inline-block size-2.5 rounded-full border border-accent border-t-transparent"
    />
  );
}

/** Tactile directional link with micro-press feedback and fine-pointer text roll */
export function MobileRollLink({
  href,
  label,
  trailing,
  className,
  transitionTypes,
  external = false,
}: {
  href: string;
  label: string;
  trailing?: ReactNode;
  className?: string;
  transitionTypes?: string[];
  external?: boolean;
}) {
  const inner = (
    <>
      <span className="m-roll-window">
        <span className="m-roll-track">
          <span>{label}</span>
          <span aria-hidden="true" className="text-accent">
            {label}
          </span>
        </span>
      </span>
      <LinkSpinnerBadge />
      {trailing}
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={cn("m-roll-link", className)}
      >
        <span className="m-roll-window">
          <span className="m-roll-track">
            <span>{label}</span>
            <span aria-hidden="true" className="text-accent">
              {label}
            </span>
          </span>
        </span>
        {trailing}
      </a>
    );
  }

  return (
    <Link
      href={href}
      transitionTypes={transitionTypes}
      className={cn("m-roll-link", className)}
    >
      {inner}
    </Link>
  );
}

/** Micro-interaction tactile detent button/link */
export function MobileActionPill({
  href,
  label,
  icon,
  className,
  variant = "default",
  transitionTypes,
  onClick,
}: {
  href?: string;
  label: string;
  icon?: ReactNode;
  className?: string;
  variant?: "default" | "primary";
  transitionTypes?: string[];
  onClick?: () => void;
}) {
  const reduce = useHydrationSafeReducedMotion();
  const variantClass = variant === "primary" ? "m-btn-fill--primary" : "";

  if (href) {
    return (
      <Link
        href={href}
        transitionTypes={transitionTypes}
        className={cn("m-btn-fill", variantClass, className)}
      >
        <span>{label}</span>
        <LinkSpinnerBadge />
        {icon}
      </Link>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={reduce ? undefined : { scale: 0.955 }}
      transition={MOBILE_SPRING_DETENT}
      className={cn("m-btn-fill", variantClass, className)}
    >
      <span>{label}</span>
      {icon}
    </motion.button>
  );
}
