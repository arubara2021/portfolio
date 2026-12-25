"use client";

import Link from "next/link";
import { useState, ViewTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import type { WorkKind, WorkProject } from "@/content/work";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { MobileProjectLoop } from "@/components/mobile/projects/MobileProjectLoop";
import {
  LinkSpinnerBadge,
  MobileCurtainReveal,
  MobileHeroEnter,
  MobileRollLink,
} from "@/components/mobile/motion/MobileMotion";
import { MOBILE_CURVES, MOBILE_SPRING_SNAPPY } from "@/lib/mobile/motionPresets";
import { AccessibleSplitHeading } from "@/components/mobile/motion/AccessibleSplitHeading";
import { pageEnter, pageExit } from "@/lib/view-transitions";

type FilterValue = "all" | WorkKind;

const FILTERS: ReadonlyArray<{
  value: FilterValue;
  label: string;
  description: string;
}> = [
  {
    value: "all",
    label: "All",
    description: "All nine documented systems and builds.",
  },
  {
    value: "Flagship system",
    label: "Flagship",
    description: "Memory, deterministic verification, and grounded research.",
  },
  {
    value: "Reference architecture",
    label: "Reference",
    description: "Nine-stage production RAG retrieval & control blueprint.",
  },
  {
    value: "Engineering build",
    label: "Builds",
    description:
      "Focused civic, SRE, local-first, accessibility, and agent-infrastructure systems.",
  },
] as const;

export function MobileProjectsArchive({
  projects,
}: {
  projects: readonly WorkProject[];
}) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const reduce = useHydrationSafeReducedMotion();

  const visible =
    filter === "all"
      ? projects
      : projects.filter((project) => project.kind === filter);
  const activeMeta = FILTERS.find((item) => item.value === filter) ?? FILTERS[0];

  const selectFilter = (next: FilterValue) => {
    if (next === filter) return;
    setFilter(next);
  };

  return (
    <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <div className="m-root">
        <header className="m-container m-page-hero">
          <MobileHeroEnter>
            <p className="m-eyebrow">
              <span className="m-eyebrow-mark" aria-hidden="true" />
              <span>Work archive</span>
            </p>
            <AccessibleSplitHeading
              as="h1"
              mode="mount"
              delay={0.04}
              text="Systems, studies, and"
              ariaLabel="Systems, studies, and evidence."
              suffix={
                <span className="m-serif-italic text-accent"> evidence.</span>
              }
              className="m-page-title"
            />
            <p className="m-page-lead">
              Each system starts with the failure mode the architecture was built to
              make visible.
            </p>
          </MobileHeroEnter>
        </header>

        <div className="m-sticky-filters">
          <div
            className="m-chip-rail"
            role="group"
            aria-label="Filter systems"
          >
            {FILTERS.map((item) => {
              const count =
                item.value === "all"
                  ? projects.length
                  : projects.filter((p) => p.kind === item.value).length;
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  aria-controls="m-projects-results"
                  onClick={() => selectFilter(item.value)}
                  className={`m-chip-btn ${active ? "is-active" : ""}`.trim()}
                >
                  {active ? (
                    reduce ? (
                      <span className="m-chip-pill-bg" aria-hidden="true" />
                    ) : (
                      <motion.span
                        layoutId="m-filter-pill"
                        transition={MOBILE_SPRING_SNAPPY}
                        className="m-chip-pill-bg"
                        aria-hidden="true"
                      />
                    )
                  ) : null}
                  <span className="m-chip-text">{item.label}</span>
                  <span className="m-chip-text m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium text-accent">
                    {String(count).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="m-container mt-2 font-sans text-xs text-muted">
            {activeMeta.description}
          </p>
          <p
            className="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            Showing {visible.length} of {projects.length} systems:{" "}
            {activeMeta.label}.
          </p>
        </div>

        <section
          id="m-projects-results"
          className="m-container py-5"
          aria-label={`${activeMeta.label} systems`}
        >
          <div className="space-y-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((project, idx) => (
                <motion.div
                  key={project.slug}
                  layout={!reduce}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: reduce ? 0.12 : 0.22,
                      delay: reduce ? 0 : Math.min(idx, 4) * 0.02,
                      ease: MOBILE_CURVES.out,
                    },
                  }}
                  exit={{
                    opacity: 0,
                    scale: reduce ? 1 : 0.97,
                    transition: { duration: 0.12, delay: 0, ease: MOBILE_CURVES.out },
                  }}
                >
                  <Link
                    href={`/projects/${project.slug}`}
                    transitionTypes={["nav-forward"]}
                    className="m-archive-card"
                  >
                    <MobileProjectLoop slug={project.slug} variant="compact" />

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="m-eyebrow">
                          <span>{project.index}</span>
                          <span aria-hidden="true">/</span>
                          <span className="truncate">{project.kind}</span>
                        </p>
                        <ViewTransition
                          name={`m-project-title-${project.slug}`}
                          share="m-text-morph"
                          default="none"
                        >
                          <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-ink">
                            {project.name}
                          </h2>
                        </ViewTransition>
                      </div>
                      <ArrowUpRightIcon className="size-4 shrink-0 text-accent" />
                    </div>

                    <p className="text-sm leading-relaxed text-muted">
                      {project.summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="font-sans text-xs text-faint">
                        {project.stack.slice(0, 3).join(" · ")}
                      </span>
                      <LinkSpinnerBadge />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="mt-8 border-t border-line pt-5">
            <MobileCurtainReveal variant="settle">
              <p className="mb-2 text-sm text-muted">
                Technical stack and engineering principles live on the about page.
              </p>
              <MobileRollLink
                href="/about"
                label="Read about my approach"
                transitionTypes={["nav-forward"]}
                trailing={<ArrowRightIcon className="size-3.5" />}
              />
            </MobileCurtainReveal>
          </div>
        </section>
      </div>
    </ViewTransition>
  );
}
