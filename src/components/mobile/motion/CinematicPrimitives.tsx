"use client";

import React, { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLenisContext } from "@/components/mobile/motion/LenisProvider";
import {
  MOBILE_CINEMATIC_MOTION_QUERY,
  MotionTokens,
  registerMotionTokens,
  resolveEase,
} from "@/lib/motion/tokens";
import { cn } from "@/lib/cn";

/**
 * Mobile-only (<= 768px) ScrollTrigger entrance primitive.
 * Compositor-only transform + opacity, `once: true` so elements stay readable.
 */
export function CinematicReveal({
  children,
  className,
  variant = "lift",
  delay = 0,
  mode = "scroll",
}: {
  children: ReactNode;
  className?: string;
  variant?: "lift" | "frame" | "subtle";
  delay?: number;
  mode?: "mount" | "scroll";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotionTokens();
      const mm = gsap.matchMedia();

      mm.add(MOBILE_CINEMATIC_MOTION_QUERY, () => {
        const el = ref.current;
        if (!el) return;

        const y =
          variant === "frame"
            ? MotionTokens.travel.frame
            : variant === "subtle"
              ? MotionTokens.travel.subtle
              : MotionTokens.travel.reveal;
        const scale = variant === "frame" ? 0.972 : variant === "lift" ? 0.988 : 1;
        const duration =
          variant === "frame"
            ? MotionTokens.duration.long - 0.12
            : variant === "subtle"
              ? MotionTokens.duration.medium
              : MotionTokens.duration.medium + 0.16;

        const vars: gsap.TweenVars = {
          opacity: 0,
          y,
          scale,
          duration,
          delay,
          ease: resolveEase(variant === "frame" ? "cinematic" : "standard"),
          clearProps: "willChange,transform",
        };

        if (mode === "mount") {
          gsap.from(el, vars);
        } else {
          gsap.from(el, {
            ...vars,
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
            },
          });
        }
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [variant, delay, mode], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={cn(className)}>
      {children}
    </div>
  );
}

/**
 * Domino-staggered entrance for mobile card lists / chip groups (<= 768px).
 * Queries strictly inside `containerRef.current` (never global document selectors).
 */
export function CinematicStaggerGroup({
  children,
  className,
  itemSelector = ":scope > *",
  stagger = "medium",
  mode = "scroll",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  itemSelector?: string;
  stagger?: keyof typeof MotionTokens.stagger;
  mode?: "mount" | "scroll";
  delay?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotionTokens();
      const mm = gsap.matchMedia();

      mm.add(MOBILE_CINEMATIC_MOTION_QUERY, () => {
        const container = containerRef.current;
        if (!container) return;

        const items = gsap.utils.toArray<HTMLElement>(
          itemSelector,
          container,
        );
        if (items.length === 0) return;

        const vars: gsap.TweenVars = {
          opacity: 0,
          y: MotionTokens.travel.reveal,
          scale: 0.985,
          duration: MotionTokens.duration.medium + 0.12,
          stagger: MotionTokens.stagger[stagger],
          delay,
          ease: resolveEase("cinematic"),
          clearProps: "willChange,transform",
        };

        if (mode === "mount") {
          gsap.from(items, vars);
        } else {
          gsap.from(items, {
            ...vars,
            scrollTrigger: {
              trigger: container,
              start: "top 92%",
              once: true,
            },
          });
        }
      });

      return () => mm.revert();
    },
    {
      scope: containerRef,
      dependencies: [itemSelector, stagger, mode, delay],
      revertOnUpdate: true,
    },
  );

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}

/**
 * Scrubbed Y-axis parallax depth layer strictly on <= 768px.
 * Compositor-only transform (`translate3d`).
 */
export function CinematicParallaxLayer({
  children,
  className,
  innerClassName,
  yStart = -MotionTokens.parallax.mid,
  yEnd = MotionTokens.parallax.mid,
  scaleEnd,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  yStart?: number;
  yEnd?: number;
  scaleEnd?: number;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      registerMotionTokens();
      const mm = gsap.matchMedia();

      mm.add(MOBILE_CINEMATIC_MOTION_QUERY, () => {
        const trigger = outerRef.current;
        const target = innerRef.current;
        if (!trigger || !target) return;

        gsap.fromTo(
          target,
          { y: yStart, scale: 1 },
          {
            y: yEnd,
            scale: scaleEnd ?? 1,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.55,
              invalidateOnRefresh: true,
              onToggle: (self) => {
                target.style.willChange = self.isActive ? "transform" : "auto";
              },
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: outerRef, dependencies: [yStart, yEnd, scaleEnd], revertOnUpdate: true },
  );

  return (
    <div ref={outerRef} className={cn(className)}>
      <div ref={innerRef} className={cn("w-full", innerClassName)}>
        {children}
      </div>
    </div>
  );
}

/**
 * Accessible anchor navigation coordinated with Lenis completion callback:
 * Moves keyboard focus and updates browser history strictly after scroll finishes.
 */
export function CinematicAnchorLink({
  href,
  offset = -72,
  children,
  className = "",
  onClick,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  offset?: number;
}) {
  const { scrollTo } = useLenisContext();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;

    if (href.startsWith("#")) {
      e.preventDefault();
      const targetId = href.substring(1);
      const targetEl = document.getElementById(targetId);

      if (targetEl) {
        scrollTo(targetEl, {
          offset,
          duration: MotionTokens.duration.long,
          onComplete: () => {
            window.history.pushState(null, "", href);
            const originalTabIndex = targetEl.getAttribute("tabindex");
            targetEl.setAttribute("tabindex", "-1");
            targetEl.focus({ preventScroll: true });

            const onBlur = () => {
              if (originalTabIndex !== null) {
                targetEl.setAttribute("tabindex", originalTabIndex);
              } else {
                targetEl.removeAttribute("tabindex");
              }
              targetEl.removeEventListener("blur", onBlur);
            };
            targetEl.addEventListener("blur", onBlur);
          },
        });
      }
    }
  };

  return (
    <a href={href} onClick={handleClick} className={className} {...props}>
      {children}
    </a>
  );
}
