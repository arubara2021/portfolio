"use client";

import Link from "next/link";
import { useRef, ViewTransition } from "react";
import { motion, useInView } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import type { WorkProject } from "@/content/work";
import { ArrowRightIcon } from "@/components/icons";
import {
  LinkSpinnerBadge,
  MobileCurtainReveal,
} from "@/components/mobile/motion/MobileMotion";

function MiniSystemGlyph({ slug }: { slug: string }) {
  const reduce = useHydrationSafeReducedMotion();
  const wrapRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(wrapRef, { amount: 0.1 });
  const animate = inView && !reduce;

  if (slug === "codeguardian") {
    return (
      <span ref={wrapRef} className="inline-flex shrink-0">
        <svg viewBox="0 0 36 36" className="size-9" aria-hidden="true">
          <rect
            x="5"
            y="5"
            width="26"
            height="26"
            rx="6"
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="1.25"
          />
          <motion.path
            d="M18 10L25 13V18.5C25 22.8 21.8 25.8 18 27C14.2 25.8 11 22.8 11 18.5V13L18 10Z"
            fill="var(--accent-wash)"
            stroke="var(--accent)"
            strokeWidth="1.4"
            animate={animate ? { opacity: [0.65, 1, 0.65] } : undefined}
            transition={
              animate
                ? {
                    duration: 2.6,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                  }
                : undefined
            }
          />
        </svg>
      </span>
    );
  }

  if (slug === "athena") {
    return (
      <span ref={wrapRef} className="inline-flex shrink-0">
        <svg viewBox="0 0 36 36" className="size-9" aria-hidden="true">
          <motion.circle
            cx="18"
            cy="18"
            r="11"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.3"
            strokeDasharray="10 6"
            animate={animate ? { rotate: 360 } : undefined}
            transition={
              animate
                ? {
                    duration: 10,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "linear",
                  }
                : undefined
            }
            style={{ transformOrigin: "18px 18px" }}
          />
          <circle cx="18" cy="18" r="3" fill="var(--accent)" />
        </svg>
      </span>
    );
  }

  return (
    <span ref={wrapRef} className="inline-flex shrink-0">
      <svg viewBox="0 0 36 36" className="size-9" aria-hidden="true">
        <line
          x1="9"
          y1="26"
          x2="18"
          y2="10"
          stroke="var(--line-strong)"
          strokeWidth="1.2"
        />
        <line
          x1="27"
          y1="26"
          x2="18"
          y2="10"
          stroke="var(--line-strong)"
          strokeWidth="1.2"
        />
        <line
          x1="9"
          y1="26"
          x2="27"
          y2="26"
          stroke="var(--line-strong)"
          strokeWidth="1.2"
        />
        <motion.circle
          cx="18"
          cy="10"
          r="3.2"
          fill="var(--accent)"
          animate={animate ? { scale: [1, 1.2, 1] } : undefined}
          transition={
            animate
              ? {
                  duration: 2.2,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }
              : undefined
          }
          style={{ transformOrigin: "18px 10px" }}
        />
        <circle cx="9" cy="26" r="2.6" fill="var(--ink)" />
        <circle cx="27" cy="26" r="2.6" fill="var(--muted)" />
      </svg>
    </span>
  );
}

export function MobileProjectReel({
  projects,
}: {
  projects: readonly WorkProject[];
}) {
  return (
    <div className="space-y-3">
      {projects.map((project, idx) => (
        <MobileCurtainReveal
          key={project.slug}
          variant="frame"
          delay={Math.min(idx, 3) * 0.035}
        >
          <Link
            href={`/projects/${project.slug}`}
            transitionTypes={["nav-forward"]}
            className="m-archive-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="m-eyebrow">
                  <span>{project.index}</span>
                  <span aria-hidden="true">/</span>
                  <span>{project.category}</span>
                </p>
                <ViewTransition
                  name={`m-project-title-${project.slug}`}
                  share="m-text-morph"
                  default="none"
                >
                  <h3 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
                    {project.name}
                  </h3>
                </ViewTransition>
              </div>
              <ViewTransition
                name={`m-project-plate-${project.slug}`}
                share="m-plate-morph"
                default="none"
              >
                <MiniSystemGlyph slug={project.slug} />
              </ViewTransition>
            </div>

            <p className="text-sm leading-relaxed text-muted">
              {project.summary}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {project.stack.slice(0, 3).map((tech) => (
                <span key={tech} className="m-fact-pill">
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-1 flex items-center justify-between border-t border-line pt-2.5 text-xs font-medium text-accent">
              <span className="inline-flex items-center gap-1.5">
                <span>Inspect case study</span>
                <LinkSpinnerBadge />
              </span>
              <ArrowRightIcon className="size-3.5" />
            </div>
          </Link>
        </MobileCurtainReveal>
      ))}
    </div>
  );
}
