"use client";

import Link from "next/link";
import { type PointerEvent as ReactPointerEvent } from "react";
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
  MobileHairlineDraw,
  MobileRollLink,
  MobileScrollBeam,
  MobileScrubbedText,
} from "@/components/mobile/motion/MobileMotion";
import { AccessibleSplitHeading } from "@/components/mobile/motion/AccessibleSplitHeading";
import {
  CinematicParallaxLayer,
  CinematicReveal,
  CinematicStaggerGroup,
} from "@/components/mobile/motion/CinematicPrimitives";
import { MotionTokens } from "@/lib/motion/tokens";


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
          <CinematicParallaxLayer
            className="pointer-events-none absolute inset-0 overflow-hidden"
            innerClassName="relative h-full w-full"
            yStart={0}
            yEnd={MotionTokens.parallax.bgSlow}
          >
            <CinematicAtmosphere variant="mobile" />
            <span className="cm-aura-orb m-hero-depth-orb" aria-hidden="true" data-decorative-motion="" />
          </CinematicParallaxLayer>

          <CinematicStaggerGroup
            className="m-container m-landing-hero-inner"
            itemSelector="[data-cm-hero-item]"
            stagger="medium"
            mode="mount"
            delay={0.04}
          >
            <div className="m-hero-topbar" data-cm-hero-item="">
              <p className="m-eyebrow">
                <span className="m-eyebrow-mark" aria-hidden="true" />
                <span>{landingContent.roleLine.join(" · ")}</span>
              </p>
            </div>

            {/* Lead: Kinetic Display Headline (synced with document.fonts.ready) */}
            <AccessibleSplitHeading
              as="h1"
              id="m-landing-name"
              mode="mount"
              delay={0.06}
              text={landingContent.name}
              ariaLabel={`${landingContent.name}.`}
              suffix={
                <span className="m-landing-dot" aria-hidden="true">
                  .
                </span>
              }
              className="m-landing-title"
            />

            {/* Support: Editorial Lead with Instrument Serif Italic Emphasis */}
            <p className="m-landing-lead" data-cm-hero-item="">
              I design AI systems that make their reasoning{" "}
              <span className="m-landing-em">observable</span> — with{" "}
              <span className="m-landing-em">bounded memory</span>,{" "}
              <span className="m-landing-em">grounded retrieval</span>, and{" "}
              <span className="m-landing-em">deterministic verification</span>.
            </p>

            {/* Support: Balanced 2x2 Smoked Glass Social Grid */}
            <div
              className="m-social-grid"
              aria-label="Social profiles"
              data-cm-hero-item=""
            >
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
          </CinematicStaggerGroup>

          <div className="cm-depth-stage m-container relative z-[2] mt-4">
            <CinematicReveal mode="mount" variant="frame" delay={0.22}>
              <CinematicParallaxLayer
                yStart={0}
                yEnd={-MotionTokens.parallax.fgSubtle}
                scaleEnd={0.986}
              >
                <MobileCinemaStage variant="mobile" autoPlayDefault={false} />
              </CinematicParallaxLayer>
            </CinematicReveal>
          </div>
        </section>

        {/* 01 — About & Focus Pillars */}
        <section className="m-section cm-section-depth" aria-labelledby="m-about-title">
          <div className="m-container relative z-[1]">
            <div className="m-section-head">
              <AccessibleSplitHeading
                as="h2"
                id="m-about-title"
                mode="scroll"
                text={landingContent.about.label}
                ariaLabel={`01 ${landingContent.about.label}`}
                prefix={
                  <span className="m-mono-num self-center text-xs text-accent">
                    01
                  </span>
                }
                className="m-section-title"
              />
            </div>
            <MobileHairlineDraw />

            <div className="mt-5">
              <CinematicReveal variant="subtle">
                <p className="m-about-lead">{landingContent.about.lead}</p>
              </CinematicReveal>

              <MobileScrubbedText
                text={landingContent.about.body}
                highlightWords={["evidence", "measurable,", "attributable,", "safe"]}
                className="m-about-scrub mt-5"
              />

              <CinematicReveal variant="lift" delay={0.04}>
                <div className="m-edu-card m-surface-pill cm-float-card mt-5">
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
              </CinematicReveal>
            </div>

            <CinematicReveal variant="lift" delay={0.05} className="mt-5">
              <MobileThesisDrawer items={landingContent.focus} />
            </CinematicReveal>
          </div>
        </section>

        {/* 02 — Selected Work Swipe Deck */}
        <section className="m-section cm-section-depth" aria-labelledby="m-work-title">
          <CinematicParallaxLayer
            className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden"
            innerClassName="relative h-full w-full"
            yStart={-14}
            yEnd={18}
          >
            <span className="cm-aura-orb m-work-depth-orb" aria-hidden="true" />
          </CinematicParallaxLayer>

          <div className="m-container relative z-[1]">
            <div className="m-section-head">
              <AccessibleSplitHeading
                as="h2"
                id="m-work-title"
                mode="scroll"
                text={landingContent.work.label}
                ariaLabel={`02 ${landingContent.work.label}`}
                prefix={
                  <span className="m-mono-num self-center text-xs text-accent">
                    02
                  </span>
                }
                className="m-section-title"
              />
              <MobileRollLink
                href="/projects"
                label={landingContent.work.viewAll}
                transitionTypes={["nav-forward"]}
                trailing={<ArrowRightIcon className="size-3.5" />}
              />
            </div>
          </div>

          <div className="relative z-[1]">
            <MobileWorkDeck cards={landingContent.work.cards} />
          </div>

          <div className="m-container relative z-[1] mt-6">
            <p className="m-eyebrow mb-2.5">
              <span className="m-eyebrow-mark" aria-hidden="true" />
              <span>{landingContent.work.archiveLabel}</span>
            </p>
            <CinematicStaggerGroup
              className="flex flex-wrap gap-2"
              stagger="tight"
            >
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
            </CinematicStaggerGroup>
          </div>
        </section>

        {/* 03 — Full portfolio (exact reference layout with elevated tactile craft) */}
        <section
          className="m-section cm-ref-section"
          aria-labelledby="m-portfolio-title"
        >
          <div className="m-container">
            <CinematicReveal variant="subtle">
              <div className="m-section-head">
                <AccessibleSplitHeading
                  as="h2"
                  id="m-portfolio-title"
                  mode="scroll"
                  text="Full portfolio"
                  ariaLabel="03 Full portfolio"
                  prefix={
                    <span className="m-mono-num self-center text-xs text-accent">
                      03
                    </span>
                  }
                  className="m-section-title"
                />
              </div>

              <p className="cm-ref-copy">
                {landingContent.closing.portfolioNote}
              </p>

              <div className="cm-ref-actions">
                <Link
                  href="/portfolio"
                  transitionTypes={["nav-forward"]}
                  className="cm-ref-btn cm-ref-btn--primary"
                >
                  <span>{landingContent.closing.portfolioLabel}</span>
                  <ArrowRightIcon className="cm-ref-btn-icon size-4" />
                </Link>
              </div>
            </CinematicReveal>
          </div>
        </section>

        {/* 04 — Contact (exact reference layout: matched solid email + Copy buttons) */}
        <footer
          id="contact"
          className="m-section cm-ref-contact"
          aria-labelledby="m-contact-title"
        >
          <div className="m-container">
            <CinematicReveal variant="subtle">
              <div className="m-section-head">
                <AccessibleSplitHeading
                  as="h2"
                  id="m-contact-title"
                  mode="scroll"
                  text="Contact"
                  ariaLabel="04 Contact"
                  prefix={
                    <span className="m-mono-num self-center text-xs text-accent">
                      04
                    </span>
                  }
                  className="m-section-title"
                />
              </div>

              <p className="cm-ref-copy">
                {landingContent.closing.contactNote}
              </p>

              <div className="cm-ref-actions cm-ref-actions--row">
                <a
                  href={`mailto:${landingContent.closing.email}`}
                  className="cm-ref-btn cm-ref-btn--primary cm-ref-btn--email"
                >
                  <span className="min-w-0 truncate">
                    {landingContent.closing.email}
                  </span>
                  <ArrowUpRightIcon className="cm-ref-btn-icon size-3.5" />
                </a>
                <CopyEmailButton
                  email={landingContent.closing.email}
                  className="cm-ref-copy-btn"
                />
              </div>

              <div className="cm-ref-colophon">
                <span>
                  © {year} {landingContent.name}
                </span>
                <span>Cover sheet</span>
              </div>
            </CinematicReveal>
          </div>
        </footer>
    </div>
  );
}
