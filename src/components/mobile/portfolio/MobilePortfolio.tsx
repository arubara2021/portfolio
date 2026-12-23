"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { focusAreas, siteConfig } from "@/content/site";
import {
  engineeringBuilds,
  featuredWork,
  referenceWork,
} from "@/content/work";
import type { BlogPost } from "@/lib/blog/types";
import { estimateReadingTime, formatDate } from "@/lib/blog/utils";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { MobilePipelineStrip } from "@/components/mobile/portfolio/MobilePipelineStrip";
import { MobileProofReel } from "@/components/mobile/portfolio/MobileProofReel";
import { MobileProjectReel } from "@/components/mobile/portfolio/MobileProjectReel";
import {
  MobileActionPill,
  MobileCurtainReveal,
  MobileHairlineDraw,
  MobileHeroEnter,
  MobileHeroLineReveal,
  MobileRollLink,
} from "@/components/mobile/motion/MobileMotion";
import { AccessibleSplitHeading } from "@/components/mobile/motion/AccessibleSplitHeading";
import { CinematicStaggerGroup } from "@/components/mobile/motion/CinematicPrimitives";
import { pageEnter, pageExit } from "@/lib/view-transitions";

const secondarySystems = [...referenceWork, ...engineeringBuilds];

export function MobilePortfolio({
  latestPosts,
}: {
  latestPosts: readonly BlogPost[];
}) {
  return (
    <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <div className="m-root">
        {/* Hero System Briefing */}
        <section className="m-container m-page-hero" aria-labelledby="m-portfolio-hero">
          <MobileHeroEnter>
            <p className="m-eyebrow">
              <span className="m-eyebrow-mark" aria-hidden="true" />
              <span>{siteConfig.hero.eyebrow}</span>
            </p>
            <MobileHeroLineReveal delay={0.03}>
              <h1 id="m-portfolio-hero" className="m-page-title">
                I build AI systems you can{" "}
                <span className="m-serif-italic text-accent">reason about.</span>
              </h1>
            </MobileHeroLineReveal>
            <p className="m-page-lead">{siteConfig.hero.supporting}</p>
            <p className="mt-2.5 font-sans text-xs font-medium text-muted">
              {siteConfig.availability}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3.5">
              <MobileActionPill
                href={siteConfig.hero.primary.href}
                variant="primary"
                label={siteConfig.hero.primary.label}
                transitionTypes={["nav-forward"]}
                icon={<ArrowRightIcon className="size-3.5" />}
              />
              <MobileRollLink
                href={siteConfig.hero.secondary.href}
                label={siteConfig.hero.secondary.label}
                transitionTypes={["nav-forward"]}
                trailing={<ArrowUpRightIcon className="size-3.5" />}
              />
            </div>
          </MobileHeroEnter>

          <MobilePipelineStrip />
        </section>

        {/* Evidence Proof Reel */}
        <section className="m-section" aria-label="Evidence metrics">
          <div className="m-container">
            <MobileCurtainReveal variant="evidence">
              <p className="m-eyebrow">
                <span className="m-eyebrow-mark" aria-hidden="true" />
                <span>Evidence</span>
              </p>
              <AccessibleSplitHeading
                as="h2"
                mode="scroll"
                text="Measured in the work, not asserted on top of it."
                className="m-section-title mt-1.5"
              />
            </MobileCurtainReveal>
          </div>
          <MobileProofReel />
        </section>

        {/* Flagship Work */}
        <section className="m-section" aria-labelledby="m-pf-work">
          <div className="m-container">
            <MobileCurtainReveal>
              <div className="m-section-head">
                <AccessibleSplitHeading
                  as="h2"
                  id="m-pf-work"
                  mode="scroll"
                  text="Selected work"
                  className="m-section-title"
                />
                <MobileRollLink
                  href="/projects"
                  label="Browse all 8"
                  transitionTypes={["nav-forward"]}
                  trailing={<ArrowRightIcon className="size-3.5" />}
                />
              </div>
            </MobileCurtainReveal>

            <MobileProjectReel projects={featuredWork} />

            <div className="mt-6">
              <p className="m-eyebrow mb-2.5">
                <span className="m-eyebrow-mark" aria-hidden="true" />
                <span>Additional systems ({secondarySystems.length})</span>
              </p>
              <CinematicStaggerGroup className="grid grid-cols-1 gap-2" stagger="tight">
                {secondarySystems.map((project) => (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    transitionTypes={["nav-forward"]}
                    className="m-surface-card flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-ink transition-transform duration-150 active:scale-[0.98]"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="m-mono-num text-xs text-accent">
                        {project.index}
                      </span>
                      <span className="truncate font-display text-sm font-medium">
                        {project.name}
                      </span>
                    </span>
                    <ArrowUpRightIcon className="size-3.5 shrink-0 text-muted" />
                  </Link>
                ))}
              </CinematicStaggerGroup>
            </div>
          </div>
        </section>

        {/* Latest Notes */}
        <section className="m-section" aria-labelledby="m-pf-writing">
          <div className="m-container">
            <MobileCurtainReveal>
              <div className="m-section-head">
                <AccessibleSplitHeading
                  as="h2"
                  id="m-pf-writing"
                  mode="scroll"
                  text="Engineering notes"
                  className="m-section-title"
                />
                <MobileRollLink
                  href="/blog"
                  label="All notes"
                  transitionTypes={["nav-forward"]}
                  trailing={<ArrowRightIcon className="size-3.5" />}
                />
              </div>
            </MobileCurtainReveal>

            {latestPosts.length > 0 ? (
              <div className="space-y-2.5">
                {latestPosts.map((post, idx) => {
                  const published = post.publishedAt ?? post.createdAt;
                  const readTime = estimateReadingTime(post.content);
                  return (
                    <Link
                      key={post.id}
                      href={`/blog/${post.slug}`}
                      transitionTypes={["nav-forward"]}
                      className="m-archive-card"
                    >
                      <div className="m-eyebrow">
                        <span>{String(idx + 1).padStart(2, "0")}</span>
                        <span aria-hidden="true">/</span>
                        <time dateTime={published}>{formatDate(published)}</time>
                        <span aria-hidden="true">/</span>
                        <span>{readTime} min</span>
                      </div>
                      <h3 className="font-display text-base font-medium leading-snug text-ink">
                        {post.title}
                      </h3>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="m-surface-card rounded-xl border border-line bg-surface p-4">
                <p className="text-sm text-muted">
                  The first engineering notes are in preparation.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* About Thesis Preview */}
        <section className="m-section border-b-0" aria-labelledby="m-pf-about">
          <div className="m-container">
            <MobileCurtainReveal variant="frame">
              <h2 id="m-pf-about" className="m-section-title">
                Engineer first.{" "}
                <span className="m-serif-italic text-accent">Evidence always.</span>
              </h2>
              <MobileHairlineDraw className="my-3" />
              <p className="text-sm leading-relaxed text-ink">
                {siteConfig.about.short}
              </p>
              <div className="mt-4 space-y-2.5">
                {focusAreas.map((area) => (
                  <div
                    key={area.number}
                    className="m-surface-card rounded-xl border border-line bg-surface p-3.5"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="m-mono-num text-xs text-accent">
                        {area.number}
                      </span>
                      <span className="font-display text-sm font-medium text-ink">
                        {area.label}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {area.detail}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <MobileRollLink
                  href="/about"
                  label="More about my approach"
                  transitionTypes={["nav-forward"]}
                  trailing={<ArrowRightIcon className="size-3.5" />}
                />
              </div>
            </MobileCurtainReveal>
          </div>
        </section>
      </div>
    </ViewTransition>
  );
}
