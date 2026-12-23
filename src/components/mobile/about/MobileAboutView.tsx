"use client";

import { useRef, useState, ViewTransition } from "react";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { aboutContent } from "@/content/about";
import { stackDomains } from "@/content/stack";
import { siteConfig } from "@/content/site";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import {
  MobileCurtainReveal,
  MobileHairlineDraw,
  MobileHeroEnter,
  MobileHeroLineReveal,
  MobileRollLink,
} from "@/components/mobile/motion/MobileMotion";
import { MOBILE_CURVES, MOBILE_SPRING_SNAPPY } from "@/lib/mobile/motionPresets";
import { AccessibleSplitHeading } from "@/components/mobile/motion/AccessibleSplitHeading";
import { CinematicStaggerGroup } from "@/components/mobile/motion/CinematicPrimitives";
import { pageEnter, pageExit } from "@/lib/view-transitions";

export function MobileAboutView() {
  const [domainIdx, setDomainIdx] = useState(0);
  const reduce = useHydrationSafeReducedMotion();
  const principlesRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: principlesProgress } = useScroll({
    target: principlesRef,
    offset: ["start 0.85", "end 0.5"],
  });
  const activeDomain = stackDomains[domainIdx] ?? stackDomains[0];

  const stackPanelContents = (
    <>
      <p className="font-sans text-xs font-medium text-accent">
        {activeDomain.descriptor}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {activeDomain.items.map((item) => (
          <span key={item} className="m-fact-pill text-ink">
            {item}
          </span>
        ))}
      </div>
    </>
  );

  return (
    <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <div className="m-root">
        <header className="m-container m-page-hero">
          <MobileHeroEnter>
            <p className="m-eyebrow">
              <span className="m-eyebrow-mark" aria-hidden="true" />
              <span>About</span>
            </p>
            <MobileHeroLineReveal delay={0.03}>
              <h1 className="m-page-title">
                I build systems that can{" "}
                <span className="m-serif-italic text-accent">show their work.</span>
              </h1>
            </MobileHeroLineReveal>
            <p className="m-page-lead">{aboutContent.intro}</p>
          </MobileHeroEnter>
        </header>

        <section className="m-section" aria-labelledby="m-about-bg">
          <div className="m-container space-y-3.5">
            <h2 id="m-about-bg" className="m-eyebrow">
              <span className="m-eyebrow-mark" aria-hidden="true" />
              <span>Background</span>
            </h2>
            {aboutContent.paragraphs.map((p, idx) => (
              <MobileCurtainReveal
                key={p}
                delay={idx * 0.035}
                variant="rise"
              >
                <p className="text-base leading-relaxed text-ink">{p}</p>
              </MobileCurtainReveal>
            ))}
          </div>
        </section>

        {/* Toggle-button Stack Explorer */}
        <section className="m-section" id="m-stack" aria-labelledby="m-about-stack">
          <div className="m-container">
            <MobileCurtainReveal variant="evidence">
              <p className="m-eyebrow">
                <span className="m-eyebrow-mark" aria-hidden="true" />
                <span>Technical focus</span>
              </p>
              <AccessibleSplitHeading
                as="h2"
                id="m-about-stack"
                mode="scroll"
                text="Tools, arranged by the job they do."
                className="m-section-title mt-1.5"
              />
            </MobileCurtainReveal>

            <div
              className="mt-4 flex flex-wrap gap-2"
              role="group"
              aria-label="Stack domains"
            >
              {stackDomains.map((domain, idx) => {
                const active = idx === domainIdx;
                return (
                  <button
                    key={domain.number}
                    type="button"
                    aria-pressed={active}
                    aria-controls="m-stack-panel"
                    onClick={() => setDomainIdx(idx)}
                    className={`m-chip-btn ${active ? "is-active" : ""}`.trim()}
                  >
                    {active ? (
                      reduce ? (
                        <span className="m-chip-pill-bg" aria-hidden="true" />
                      ) : (
                        <motion.span
                          layoutId="m-stack-tab"
                          transition={MOBILE_SPRING_SNAPPY}
                          className="m-chip-pill-bg"
                          aria-hidden="true"
                        />
                      )
                    ) : null}
                    <span className="m-chip-text">
                      <span className="m-mono-num mr-1 text-accent">
                        {domain.number}
                      </span>
                      {domain.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {reduce ? (
              <div
                id="m-stack-panel"
                role="region"
                aria-label={`${activeDomain.title} stack`}
                className="m-stack-panel mt-4"
              >
                {stackPanelContents}
              </div>
            ) : (
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeDomain.number}
                  id="m-stack-panel"
                  role="region"
                  aria-label={`${activeDomain.title} stack`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: MOBILE_CURVES.out }}
                  className="m-stack-panel mt-4"
                >
                  {stackPanelContents}
                </motion.div>
              </AnimatePresence>
            )}

            <p
              className="sr-only"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              Showing {activeDomain.title}: {activeDomain.descriptor}
            </p>
          </div>
        </section>

        {/* Operating Principles */}
        <section className="m-section" aria-labelledby="m-about-principles">
          <div className="m-container space-y-4">
            <MobileCurtainReveal variant="evidence">
              <p className="m-eyebrow">
                <span className="m-eyebrow-mark" aria-hidden="true" />
                <span>Operating principles</span>
              </p>
              <AccessibleSplitHeading
                as="h2"
                id="m-about-principles"
                mode="scroll"
                text="Four commitments behind every architecture."
                className="m-section-title mt-1.5"
              />
            </MobileCurtainReveal>

            <div ref={principlesRef} className="m-principles-timeline">
              <div className="m-principles-rail" aria-hidden="true">
                {!reduce ? (
                  <motion.span
                    className="m-principles-rail-fill"
                    style={{ scaleY: principlesProgress }}
                  />
                ) : (
                  <span className="m-principles-rail-fill" style={{ transform: "scaleY(1)" }} />
                )}
              </div>

              <CinematicStaggerGroup className="space-y-3 pl-5" stagger="medium">
                {aboutContent.principles.map((principle) => (
                  <div
                    key={principle.number}
                    className="m-surface-card cm-float-card rounded-xl border border-line bg-surface p-4"
                  >
                      <div className="flex items-baseline gap-2.5">
                        <span className="m-mono-num text-xs text-accent">
                          {principle.number}
                        </span>
                        <h3 className="font-display text-base font-semibold text-ink">
                          {principle.title}
                        </h3>
                      </div>
                      <MobileHairlineDraw className="my-2.5" />
                      <p className="text-sm leading-relaxed text-muted">
                        {principle.body}
                      </p>
                  </div>
                ))}
              </CinematicStaggerGroup>
            </div>
          </div>
        </section>

        {/* Elsewhere & Direct Contact */}
        <section className="m-container py-6">
          <MobileCurtainReveal variant="frame">
            <h2 className="m-section-title">
              The work is the{" "}
              <span className="m-serif-italic text-accent">argument.</span>
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <MobileRollLink
                href="/projects"
                label="Explore the work"
                transitionTypes={["nav-forward"]}
                trailing={<ArrowRightIcon className="size-3.5" />}
              />
              <MobileRollLink
                href="/blog"
                label="Read notes"
                transitionTypes={["nav-forward"]}
                trailing={<ArrowRightIcon className="size-3.5" />}
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href={`mailto:${siteConfig.email}`}
                className="m-btn-fill m-btn-fill--primary max-w-full [overflow-wrap:anywhere]"
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {siteConfig.email}
                </span>
                <ArrowUpRightIcon className="size-3.5" />
              </a>
              <CopyEmailButton email={siteConfig.email} compact />
            </div>
          </MobileCurtainReveal>
        </section>
      </div>
    </ViewTransition>
  );
}
