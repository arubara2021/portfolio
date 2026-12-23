"use client";

import React, { useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { segmentWords } from "@/lib/motion/typography";
import {
  MOBILE_CINEMATIC_MOTION_QUERY,
  MotionTokens,
  registerMotionTokens,
  resolveEase,
} from "@/lib/motion/tokens";
import { cn } from "@/lib/cn";

export interface AccessibleSplitHeadingProps {
  text: string;
  /** Accessible full-label override when combining text with a styled suffix. */
  ariaLabel?: string;
  /** Optional inline accent element rendered after the text (e.g. dot or serif italic). */
  suffix?: ReactNode;
  locale?: string;
  className?: string;
  id?: string;
  as?: "h1" | "h2" | "h3" | "h4";
  /** Hero uses "mount"; section headings use "scroll". */
  mode?: "mount" | "scroll";
  delay?: number;
  /** Optional leading index badge (e.g. `01`) kept outside word segmentation. */
  prefix?: ReactNode;
}

/**
 * Accessible kinetic heading synchronized with `document.fonts.ready`:
 * - Locale-aware `Intl.Segmenter` word splitting preserving natural line wrap
 * - Single `aria-label` on heading tag with `aria-hidden` word masks
 * - Strictly scoped to `<= 768px` & `prefers-reduced-motion: no-preference`
 * - `revertOnUpdate: true` avoids accumulated tweens on prop/locale updates
 */
export function AccessibleSplitHeading({
  text,
  ariaLabel,
  suffix,
  locale = "en",
  className = "",
  id,
  as: Tag = "h2",
  mode = "scroll",
  delay = 0,
  prefix,
}: AccessibleSplitHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const [isFontsLoaded, setIsFontsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (isMounted) setIsFontsLoaded(true);
      });
    } else {
      queueMicrotask(() => {
        if (isMounted) setIsFontsLoaded(true);
      });
    }
    return () => {
      isMounted = false;
    };
  }, []);

  const words = segmentWords(text, locale);

  useGSAP(
    () => {
      if (!isFontsLoaded) return;
      registerMotionTokens();

      const mm = gsap.matchMedia();
      mm.add(MOBILE_CINEMATIC_MOTION_QUERY, () => {
        const targets = gsap.utils.toArray<HTMLElement>(
          ".cm-split-word",
          containerRef.current,
        );
        if (targets.length === 0) return;

        const ease = resolveEase("cinematic");
        const baseConfig: gsap.TweenVars = {
          yPercent: 105,
          opacity: 0,
          duration:
            mode === "mount"
              ? MotionTokens.duration.long
              : MotionTokens.duration.medium + 0.18,
          stagger:
            mode === "mount"
              ? MotionTokens.stagger.medium
              : MotionTokens.stagger.tight + 0.015,
          ease,
          delay,
          clearProps: "willChange,transform",
        };

        if (mode === "scroll") {
          gsap.from(targets, {
            ...baseConfig,
            scrollTrigger: {
              trigger: containerRef.current,
              start: "top 92%",
              once: true,
            },
          });
        } else {
          gsap.from(targets, baseConfig);
        }
      });

      mm.add("(prefers-reduced-motion: reduce), (min-width: 769px)", () => {
        gsap.set(".cm-split-word", {
          yPercent: 0,
          opacity: 1,
          clearProps: "transform",
        });
      });

      return () => mm.revert();
    },
    {
      scope: containerRef,
      dependencies: [text, isFontsLoaded, locale, mode, delay],
      revertOnUpdate: true,
    },
  );

  return (
    <Tag
      ref={containerRef}
      id={id}
      className={cn("cm-split-heading", className)}
      aria-label={ariaLabel ?? text}
    >
      {prefix ? (
        <span aria-hidden="true" className="contents">
          {prefix}
        </span>
      ) : null}
      <span aria-hidden="true" className="contents">
        {words.map((word, i) => {
          const isLast = i === words.length - 1;
          return (
            <span key={`${i}-${word}`} className="cm-split-mask">
              <span className="cm-split-word">
                {word}
                {isLast && suffix ? suffix : null}
              </span>
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
