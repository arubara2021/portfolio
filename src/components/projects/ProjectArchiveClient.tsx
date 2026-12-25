"use client";

import Link from "next/link";
import {
  startTransition,
  useState,
  ViewTransition,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import type { WorkKind, WorkProject } from "@/content/work";
import { ArrowUpRightIcon } from "@/components/icons";
import { ProjectVisualScene } from "@/components/projects/ProjectVisualScenes";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { cn } from "@/lib/cn";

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

export function ProjectArchiveClient({
  projects,
}: {
  projects: readonly WorkProject[];
}) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const reduce = useHydrationSafeReducedMotion();

  const visible =
    filter === "all"
      ? projects
      : projects.filter((project) => project.kind === filter);

  const activeMeta = FILTERS.find((item) => item.value === filter) ?? FILTERS[0];
  const activeProject =
    (hoveredSlug ? visible.find((p) => p.slug === hoveredSlug) : null) ??
    visible[0] ??
    null;

  function selectFilter(next: FilterValue) {
    if (next === filter) return;
    setHoveredSlug(null);
    startTransition(() => {
      setFilter(next);
    });
  }

  function handleRowMove(event: ReactPointerEvent<HTMLAnchorElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const xPct = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    event.currentTarget.style.setProperty("--row-spot-x", `${xPct.toFixed(1)}%`);
  }

  return (
    <section
      className="archive-section"
      aria-label="Systems archive"
      onPointerLeave={() => setHoveredSlug(null)}
    >
      <div className="archive-controls">
        <div
          className="archive-filter-bar"
          role="tablist"
          aria-label="Filter systems by kind"
        >
          {FILTERS.map((item) => {
            const count =
              item.value === "all"
                ? projects.length
                : projects.filter((project) => project.kind === item.value)
                    .length;
            const active = filter === item.value;

            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectFilter(item.value)}
                className={cn("archive-filter-btn", active && "is-active")}
              >
                {active ? (
                  <ViewTransition
                    name="archive-filter-pill"
                    share="tab-underline"
                    default="none"
                  >
                    <span className="archive-filter-pill" aria-hidden="true" />
                  </ViewTransition>
                ) : null}
                <span className="archive-filter-label">{item.label}</span>
                <span className="archive-filter-count">
                  {String(count).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>
        <p className="archive-filter-desc">{activeMeta.description}</p>
      </div>

      {/* Side-by-side non-overlapping index + dedicated live visual stage */}
      <div className="cinema-archive-layout">
        <div
          className={cn(
            "cinema-index-list",
            hoveredSlug && "has-active",
          )}
          role="tabpanel"
        >
          {visible.map((project, idx) => {
            const isHovered = hoveredSlug === project.slug;
            const isStageActive = activeProject?.slug === project.slug;
            const stackPreview = project.stack.slice(0, 3);

            return (
              <ViewTransition key={project.slug}>
                <Link
                  href={`/projects/${project.slug}`}
                  transitionTypes={["nav-forward"]}
                  className={cn(
                    "cinema-index-row",
                    project.name.length >= 20 && "is-long-name",
                    (isHovered || (!hoveredSlug && isStageActive)) && "is-previewed",
                    isHovered && "is-active",
                  )}
                  onPointerEnter={() => setHoveredSlug(project.slug)}
                  onFocus={() => setHoveredSlug(project.slug)}
                  onBlur={() => setHoveredSlug(null)}
                  onPointerMove={handleRowMove}
                  style={{
                    animationDelay: `${Math.min(idx, 5) * 40}ms`,
                  }}
                >
                  {/* Mouse-tracking copper spotlight overlay */}
                  <span className="cinema-index-spot" aria-hidden="true" />

                  {/* Bottom animated copper laser hairline */}
                  <span className="cinema-index-rule" aria-hidden="true" />

                  <span className="cinema-index-num">{project.index}</span>

                  <div className="cinema-index-body">
                    <div className="cinema-index-head">
                      <ViewTransition
                        name={`project-title-${project.slug}`}
                        share="text-morph"
                        default="none"
                      >
                        <span className="cinema-index-name">{project.name}</span>
                      </ViewTransition>

                      <span className="cinema-index-meta">
                        {project.kind}
                        {project.category !== project.kind ? (
                          <>
                            <span aria-hidden="true"> · </span>
                            {project.category}
                          </>
                        ) : null}
                      </span>
                    </div>

                    <p className="cinema-index-summary">{project.summary}</p>

                    <div className="cinema-index-chips">
                      {stackPreview.map((tech) => (
                        <span key={tech} className="cinema-index-chip">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span className="cinema-index-arrow" aria-hidden="true">
                    <ArrowUpRightIcon className="size-4" />
                  </span>
                </Link>
              </ViewTransition>
            );
          })}
        </div>

        {/* Dedicated Sticky Right-Side Preview Stage (never covers titles) */}
        {activeProject ? (
          <aside
            className="cinema-stage-panel"
            aria-label={`Live preview for ${activeProject.name}`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.slug}
                className="cinema-stage-card"
                initial={reduce ? false : { opacity: 0, y: 10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              >
                <div className="cinema-stage-head">
                  <span className="cinema-stage-index">
                    FIG. {activeProject.index}
                  </span>
                  <span className="cinema-stage-kind">{activeProject.category}</span>
                </div>

                <div className="cinema-stage-canvas">
                  <ProjectVisualScene slug={activeProject.slug} />
                </div>

                <div className="cinema-stage-meta">
                  <p className="cinema-stage-title">{activeProject.name}</p>
                  <p className="cinema-stage-tagline">{activeProject.tagline}</p>

                  {activeProject.evidence.length > 0 ? (
                    <div className="cinema-stage-stats">
                      {activeProject.evidence.slice(0, 2).map((ev) => (
                        <div key={ev.label} className="cinema-stage-stat">
                          <span className="cinema-stage-stat-val">{ev.value}</span>
                          <span className="cinema-stage-stat-lbl">{ev.label}</span>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <Link
                    href={`/projects/${activeProject.slug}`}
                    transitionTypes={["nav-forward"]}
                    className="cinema-stage-cta"
                  >
                    <span>Open case study</span>
                    <ArrowUpRightIcon className="size-3.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </aside>
        ) : null}
      </div>
    </section>
  );
}
