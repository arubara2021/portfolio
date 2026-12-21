"use client";

import Link from "next/link";
import { type PointerEvent as ReactPointerEvent } from "react";
import { motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { landingContent } from "@/content/landing";
import { socials } from "@/content/site";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  SocialIcon,
} from "@/components/icons";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { MobileCinemaStage } from "@/components/mobile/landing/MobileCinemaStage";
import { MobileWorkDeck } from "@/components/mobile/landing/MobileWorkDeck";
import { MobileThesisDrawer } from "@/components/mobile/landing/MobileThesisDrawer";
import { CinematicAtmosphere } from "@/components/motion/CinematicAtmosphere";
import {
  MobileActionPill,
  MobileCurtainReveal,
  MobileHairlineDraw,
  MobileHeroLineReveal,
  MobileRollLink,
  MobileScrollBeam,
  MobileScrollParallax,
  MobileScrubbedText,
} from "@/components/mobile/motion/MobileMotion";
import { MOBILE_CURVES } from "@/lib/mobile/motionPresets";


function updateSheen(event: ReactPointerEvent<HTMLAnchorElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
  const y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
  event.currentTarget.style.setProperty("--sheen-x", `${x.toFixed(1)}%`);
  event.currentTarget.style.setProperty("--sheen-y", `${y.toFixed(1)}%`);
  event.currentTarget.dataset.sheen = "true";
}

function clearSheen(event: ReactPointerEvent<HTMLAnchorElement>) {
  delete event.currentTarget.dataset.sheen;
}

export function MobileLanding({ year }: { year: number }) {
  const reduce = useHydrationSafeReducedMotion();

  return (
    <div className="m-root">
        {/* Scroll-linked top optical scrub beam */}
        {!reduce ? (
          <div className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-0.5 bg-transparent">
            <MobileScrollBeam />
          </div>
        ) : null}

        {/* Pocket Field Instrument Hero */}
        <section className="m-landing-hero" aria-labelledby="m-landing-name">
          <CinematicAtmosphere variant="mobile" />

          <div className="m-container m-landing-hero-inner">
            <motion.div
              className="m-hero-topbar"
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0.12 : 0.24,
                ease: MOBILE_CURVES.out,
              }}
            >
              <p className="m-eyebrow">
                <span className="m-eyebrow-mark" aria-hidden="true" />
                <span>{landingContent.roleLine.join(" · ")}</span>
              </p>
            </motion.div>

            {/* Lead: Kinetic Masked Display Headline */}
            <MobileHeroLineReveal delay={0.02}>
              <h1 id="m-landing-name" className="m-landing-title">
                {landingContent.name}
                <span className="m-landing-dot" aria-hidden="true">
                  .
                </span>
              </h1>
            </MobileHeroLineReveal>

            {/* Support: Editorial Lead with Instrument Serif Italic Emphasis */}
            <motion.p
              className="m-landing-lead"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0.12 : 0.32,
                delay: reduce ? 0 : 0.06,
                ease: MOBILE_CURVES.out,
              }}
            >
              I design AI systems that make their reasoning{" "}
              <span className="m-landing-em">observable</span> — with{" "}
              <span className="m-landing-em">bounded memory</span>,{" "}
              <span className="m-landing-em">grounded retrieval</span>, and{" "}
              <span className="m-landing-em">deterministic verification</span>.
            </motion.p>

            {/* Support: Balanced 2x2 Matte Surface Social Grid */}
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0.12 : 0.34,
                delay: reduce ? 0 : 0.12,
                ease: MOBILE_CURVES.out,
              }}
            >
              <div className="m-social-grid" aria-label="Social profiles">
                {socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="m-social-pill"
                    aria-label={`${social.label} — ${social.handle}`}
                    onPointerDown={updateSheen}
                    onPointerMove={updateSheen}
                    onPointerUp={clearSheen}
                    onPointerLeave={clearSheen}
                  >
                    <span className="relative z-[1] inline-flex items-center gap-2">
                      <SocialIcon icon={social.icon} />
                      <span>{social.label}</span>
                    </span>
                    <ArrowUpRightIcon className="relative z-[1] size-3.5 text-accent/80" />
                  </a>
                ))}
              </div>
            </motion.div>
          </div>

            <div className="m-container relative z-[2] mt-4">
            <MobileScrollParallax yRange={[0, -10]} scaleRange={[1, 0.992]}>
              <MobileCinemaStage variant="mobile" autoPlayDefault={false} />
            </MobileScrollParallax>
          </div>
        </section>

        {/* 01 — About & Focus Pillars */}
        <section className="m-section" aria-labelledby="m-about-title">
          <div className="m-container">
            <MobileCurtainReveal>
              <div className="m-section-head">
                <h2 id="m-about-title" className="m-section-title">
                  <span className="m-mono-num mr-2 text-xs text-accent">01</span>
                  <span>{landingContent.about.label}</span>
                </h2>
              </div>
              <MobileHairlineDraw />
            </MobileCurtainReveal>

            <div className="mt-5">
              <p className="m-about-lead">
                {landingContent.about.lead}
              </p>

              <MobileScrubbedText
                text={landingContent.about.body}
                highlightWords={["evidence", "measurable,", "attributable,", "safe"]}
                className="m-about-scrub mt-5"
              />

              <div className="m-edu-card m-surface-pill mt-5">
                <span className="m-seed-pulse shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-[length:var(--text-label,0.8125rem)] font-medium leading-snug text-ink">
                    5-Year Integrated BSc + MSc in Software Engineering
                  </p>
                  <p className="m-mono-num mt-0.5 text-[length:var(--text-micro,0.75rem)] font-medium text-accent">
                    Graduating June 2027
                  </p>
                </div>
              </div>
            </div>

            <MobileCurtainReveal variant="evidence" delay={0.05} className="mt-5">
              <MobileThesisDrawer items={landingContent.focus} />
            </MobileCurtainReveal>
          </div>
        </section>

        {/* 02 — Selected Work Swipe Deck */}
        <section className="m-section" aria-labelledby="m-work-title">
          <div className="m-container">
            <MobileCurtainReveal>
              <div className="m-section-head">
                <h2 id="m-work-title" className="m-section-title">
                  <span className="m-mono-num mr-2 text-xs text-accent">02</span>
                  <span>{landingContent.work.label}</span>
                </h2>
                <MobileRollLink
                  href="/projects"
                  label={landingContent.work.viewAll}
                  transitionTypes={["nav-forward"]}
                  trailing={<ArrowRightIcon className="size-3.5" />}
                />
              </div>
            </MobileCurtainReveal>
          </div>

          <MobileWorkDeck cards={landingContent.work.cards} />

          <div className="m-container mt-6">
            <MobileCurtainReveal variant="evidence">
              <p className="m-eyebrow mb-2.5">
                <span className="m-eyebrow-mark" aria-hidden="true" />
                <span>{landingContent.work.archiveLabel}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {landingContent.work.archive.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/projects/${item.slug}`}
                    transitionTypes={["nav-forward"]}
                    className="m-chip-link"
                  >
                    <span className="m-chip-index" aria-hidden="true">
                      {item.index}
                    </span>
                    <span className="m-chip-name">{item.name}</span>
                    <span className="m-chip-arrow" aria-hidden="true">
                      <ArrowUpRightIcon className="size-3" />
                    </span>
                  </Link>
                ))}
              </div>
            </MobileCurtainReveal>
          </div>
        </section>

        {/* 03 — Portfolio Briefing Jump */}
        <section className="m-section" aria-labelledby="m-portfolio-title">
          <div className="m-container">
            <MobileCurtainReveal variant="frame">
              <h2 id="m-portfolio-title" className="m-section-title">
                <span className="m-mono-num mr-2 text-xs text-accent">03</span>
                <span>Full portfolio</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {landingContent.closing.portfolioNote}
              </p>
              <div className="mt-4">
                <MobileActionPill
                  href="/portfolio"
                  variant="primary"
                  label={landingContent.closing.portfolioLabel}
                  transitionTypes={["nav-forward"]}
                  icon={<ArrowRightIcon className="size-4" />}
                />
              </div>
            </MobileCurtainReveal>
          </div>
        </section>

        {/* 04 — Contact / Closing Sheet */}
        <footer
          id="contact"
          className="m-section border-b-0"
          aria-labelledby="m-contact-title"
        >
          <div className="m-container">
            <MobileCurtainReveal variant="frame">
              <h2 id="m-contact-title" className="m-section-title">
                <span className="m-mono-num mr-2 text-xs text-accent">04</span>
                <span>Contact</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {landingContent.closing.contactNote}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${landingContent.closing.email}`}
                  className="m-btn-fill m-btn-fill--primary max-w-full [overflow-wrap:anywhere]"
                >
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {landingContent.closing.email}
                  </span>
                  <ArrowUpRightIcon className="size-3.5" />
                </a>
                <CopyEmailButton email={landingContent.closing.email} />
              </div>

              <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-line pt-4 font-sans text-xs text-faint">
                <span>
                  © {year} {landingContent.name}
                </span>
                <span>Cover sheet</span>
              </div>
            </MobileCurtainReveal>
          </div>
        </footer>
    </div>
  );
}
