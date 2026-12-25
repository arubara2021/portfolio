"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import type { WorkProject } from "@/content/work";
import { ragPlaybook } from "@/content/rag";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { MobileGuardianScrubber } from "@/components/mobile/projects/MobileGuardianScrubber";
import { MobileDiagramInspector } from "@/components/mobile/projects/MobileDiagramInspector";
import { MobileProjectLoop } from "@/components/mobile/projects/MobileProjectLoop";
import {
  MobileCurtainReveal,
  MobileHairlineDraw,
  MobileRollLink,
} from "@/components/mobile/motion/MobileMotion";
import { AccessibleSplitHeading } from "@/components/mobile/motion/AccessibleSplitHeading";
import { CinematicStaggerGroup } from "@/components/mobile/motion/CinematicPrimitives";
import { pageEnter, pageExit } from "@/lib/view-transitions";

export function MobileCaseStudy({
  project,
  prev,
  next,
}: {
  project: WorkProject;
  prev: WorkProject;
  next: WorkProject;
}) {
  const isPlaybook = Boolean(project.playbook);

  return (
    <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <ViewTransition
        key={project.slug}
        name="m-case-shell"
        share="m-case-crossfade"
        default="none"
      >
        <article className="m-root">
          <header className="m-container m-page-hero">
            <div className="mb-3">
              <MobileRollLink
                href="/projects"
                label="All work"
                transitionTypes={["nav-back"]}
                trailing={<ArrowLeftIcon className="size-3.5" />}
              />
            </div>

            <p className="m-eyebrow">
              <span className="m-eyebrow-mark" aria-hidden="true" />
              <span>
                {project.index} / {project.kind}
              </span>
            </p>

            <ViewTransition
              name={`m-project-title-${project.slug}`}
              share="m-text-morph"
              default="none"
            >
              <h1 className="m-page-title">{project.name}</h1>
            </ViewTransition>
            <p className="mt-2 font-sans text-xs font-medium text-accent">
              {project.tagline}
            </p>
            <p className="m-page-lead">{project.intro}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span key={tech} className="m-fact-pill">
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {project.links.map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={`m-btn-fill px-4 ${idx === 0 ? "m-btn-fill--primary" : ""}`.trim()}
                >
                  <span>{item.label}</span>
                  <ArrowUpRightIcon className="size-3.5" />
                </a>
              ))}
            </div>

            <div className="mt-5">
              <MobileProjectLoop slug={project.slug} variant="hero" />
            </div>
          </header>

          {/* Problem */}
          <section className="m-section">
            <div className="m-container">
              <MobileCurtainReveal variant="evidence">
                <p className="m-eyebrow">
                  <span className="m-eyebrow-mark" aria-hidden="true" />
                  <span>Problem</span>
                </p>
                <AccessibleSplitHeading
                  as="h2"
                  mode="scroll"
                  text="The failure mode worth designing around."
                  className="m-section-title mt-1.5"
                />
                <p className="mt-3 text-base leading-relaxed text-ink">
                  {project.problem}
                </p>
              </MobileCurtainReveal>
            </div>
          </section>

          {/* Architecture & Interactive Inspector / Scrubber */}
          <section className="m-section">
            <div className="m-container space-y-5">
              <MobileCurtainReveal variant="evidence">
                <p className="m-eyebrow">
                  <span className="m-eyebrow-mark" aria-hidden="true" />
                  <span>Architecture</span>
                </p>
                <AccessibleSplitHeading
                  as="h2"
                  mode="scroll"
                  text="How the system is put together."
                  className="m-section-title mt-1.5"
                />
              </MobileCurtainReveal>

              <CinematicStaggerGroup className="space-y-3" stagger="medium">
                {project.approach.map((step, idx) => (
                  <div
                    key={step.title}
                    className="m-surface-card cm-float-card rounded-xl border border-line bg-surface p-4"
                  >
                      <p className="font-display text-sm font-semibold text-ink">
                        <span className="m-mono-num mr-2 text-xs font-normal text-accent">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {step.title}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {step.body}
                      </p>
                  </div>
                ))}
              </CinematicStaggerGroup>

              {project.diagram ? (
                <ViewTransition
                  name={`m-project-plate-${project.slug}`}
                  share="m-plate-morph"
                  default="none"
                >
                  <div className="pt-2">
                    <MobileDiagramInspector mode={project.diagram} />
                  </div>
                </ViewTransition>
              ) : null}

              {project.verificationFlow ? (
                <ViewTransition
                  name={`m-project-plate-${project.slug}`}
                  share="m-plate-morph"
                  default="none"
                >
                  <div className="pt-2">
                    <MobileGuardianScrubber />
                  </div>
                </ViewTransition>
              ) : null}

              {isPlaybook ? (
                <div className="pt-2">
                  <MobileDiagramInspector mode="playbook" />
                </div>
              ) : null}
            </div>
          </section>

          {/* Playbook Guardrails & Architecture Decisions */}
          {isPlaybook ? (
            <>
              <section className="m-section">
                <div className="m-container">
                  <MobileCurtainReveal variant="evidence">
                    <p className="m-eyebrow">
                      <span className="m-eyebrow-mark" aria-hidden="true" />
                      <span>Guardrails</span>
                    </p>
                    <AccessibleSplitHeading
                      as="h2"
                      mode="scroll"
                      text="Targets that are enforced, not aspirational."
                      className="m-section-title mt-1.5"
                    />
                  </MobileCurtainReveal>

                  <dl className="mt-4 grid grid-cols-1 gap-2.5">
                    {ragPlaybook.guardrails.map((g) => (
                      <div
                        key={g.label}
                        className="m-surface-card rounded-xl border border-line bg-surface p-4"
                      >
                        <dt className="font-display text-xl font-semibold text-accent">
                          {g.value}
                        </dt>
                        <dd className="mt-1 text-sm text-ink">{g.label}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    Published target guardrails from the playbook. Ingestion and serving own
                    the lookup, routing, retrieval, and claim-verification budgets; the
                    control loop owns rollback time and the golden-set release gate.
                  </p>
                </div>
              </section>

              <section className="m-section">
                <div className="m-container space-y-3">
                  <MobileCurtainReveal variant="evidence">
                    <p className="m-eyebrow">
                      <span className="m-eyebrow-mark" aria-hidden="true" />
                      <span>Decisions</span>
                    </p>
                    <AccessibleSplitHeading
                      as="h2"
                      mode="scroll"
                      text="Three architecture decisions."
                      className="m-section-title mt-1.5"
                    />
                  </MobileCurtainReveal>

                  {ragPlaybook.adrs.map((adr, idx) => (
                    <MobileCurtainReveal
                      key={adr.number}
                      variant="frame"
                      delay={Math.min(idx, 3) * 0.03}
                    >
                      <div className="m-surface-card rounded-xl border border-line bg-surface p-4">
                        <p className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium text-accent">
                          {adr.number}
                        </p>
                        <h3 className="mt-1 font-display text-base font-semibold text-ink">
                          {adr.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">
                          {adr.decision}
                        </p>
                      </div>
                    </MobileCurtainReveal>
                  ))}

                  <MobileRollLink
                    href={ragPlaybook.github}
                    external
                    label="Open the playbook on GitHub"
                    trailing={<ArrowUpRightIcon className="size-3.5" />}
                  />
                </div>
              </section>
            </>
          ) : null}

          {/* Decisions & Evidence */}
          {!isPlaybook ? (
            <>
              <section className="m-section">
                <div className="m-container space-y-3">
                  <MobileCurtainReveal variant="evidence">
                    <p className="m-eyebrow">
                      <span className="m-eyebrow-mark" aria-hidden="true" />
                      <span>Decisions</span>
                    </p>
                    <AccessibleSplitHeading
                      as="h2"
                      mode="scroll"
                      text="Choices that keep behavior legible."
                      className="m-section-title mt-1.5"
                    />
                  </MobileCurtainReveal>

                  {project.decisions.map((decision, idx) => (
                    <MobileCurtainReveal
                      key={decision.title}
                      variant="frame"
                      delay={Math.min(idx, 3) * 0.03}
                    >
                      <div className="m-surface-card rounded-xl border border-line bg-surface p-4">
                        <p className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium text-accent">
                          {String(idx + 1).padStart(2, "0")}
                        </p>
                        <h3 className="mt-1 font-display text-base font-semibold text-ink">
                          {decision.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted">
                          {decision.body}
                        </p>
                      </div>
                    </MobileCurtainReveal>
                  ))}
                </div>
              </section>

              <section className="m-section">
                <div className="m-container">
                  <MobileCurtainReveal variant="evidence">
                    <p className="m-eyebrow">
                      <span className="m-eyebrow-mark" aria-hidden="true" />
                      <span>{project.evidenceLabel ?? "Evidence"}</span>
                    </p>
                    <AccessibleSplitHeading
                      as="h2"
                      mode="scroll"
                      text="What the system can show."
                      className="m-section-title mt-1.5"
                    />
                  </MobileCurtainReveal>

                  <MobileCurtainReveal variant="evidence">
                    <dl className="mt-4 grid grid-cols-1 gap-2.5">
                      {project.evidence.map((ev) => (
                        <div
                          key={ev.label}
                          className="m-surface-card rounded-xl border border-line bg-surface p-4"
                        >
                          <dt className="font-display text-xl font-semibold text-accent">
                            {ev.value}
                          </dt>
                          <dd className="mt-1 text-sm text-ink">{ev.label}</dd>
                        </div>
                      ))}
                    </dl>
                  </MobileCurtainReveal>
                  {project.evidenceNote ? (
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      {project.evidenceNote}
                    </p>
                  ) : null}
                </div>
              </section>
            </>
          ) : null}

          {/* Sibling Project Switcher */}
          <div className="m-container py-6">
            <MobileHairlineDraw className="mb-4" />
            <MobileCurtainReveal variant="settle">
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href={`/projects/${prev.slug}`}
                  transitionTypes={["nav-back"]}
                  className="m-sibling-card flex flex-col justify-between justify-self-stretch text-ink"
                >
                  <span className="m-eyebrow">
                    <ArrowLeftIcon className="size-3" />
                    <span>Prev {prev.index}</span>
                  </span>
                  <span className="mt-1.5 font-display text-sm font-semibold leading-snug">
                    {prev.name}
                  </span>
                </Link>

                <Link
                  href={`/projects/${next.slug}`}
                  transitionTypes={["nav-forward"]}
                  className="m-sibling-card flex flex-col items-end justify-between text-right text-ink"
                >
                  <span className="m-eyebrow">
                    <span>Next {next.index}</span>
                    <ArrowRightIcon className="size-3" />
                  </span>
                  <span className="mt-1.5 w-full font-display text-sm font-semibold leading-snug">
                    {next.name}
                  </span>
                </Link>
              </div>
            </MobileCurtainReveal>
          </div>
        </article>
      </ViewTransition>
    </ViewTransition>
  );
}
