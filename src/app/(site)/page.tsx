import type { CSSProperties } from "react";
import Link from "next/link";
import { ViewTransition } from "react";
import { landingContent } from "@/content/landing";
import { siteConfig, socials } from "@/content/site";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  SocialIcon,
} from "@/components/icons";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { MobileCinemaStage } from "@/components/mobile/landing/MobileCinemaStage";
import { LandingSeedProvider } from "@/components/landing/LandingSeed";
import { WorkPlate } from "@/components/landing/WorkPlate";
import { Reveal } from "@/components/motion/Reveal";
import { CinematicAtmosphere } from "@/components/motion/CinematicAtmosphere";
import {
  CinemaParallax,
  CinemaScrollBeam,
  CinemaScrubbedText,
} from "@/components/motion/CinemaScroll";
import { AdaptiveView } from "@/components/adaptive/AdaptiveView";
import { MobileLanding } from "@/components/mobile/landing/MobileLanding";

function enterDelay(ms: number): CSSProperties {
  return { "--enter-delay": `${ms}ms` } as CSSProperties;
}

/* Shrinking non-uniform stagger curves (per choreograph/SKILL.md) */
const FOCUS_DELAYS = [0.04, 0.095, 0.135, 0.16] as const;
const WORK_DELAYS = [0, 0.06, 0.105, 0.135] as const;

export default function LandingPage() {
  const year = new Date().getFullYear();

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    jobTitle: siteConfig.role,
    description: siteConfig.description,
    url: siteConfig.url,
    email: `mailto:${siteConfig.email}`,
    sameAs: socials.map((social) => social.href),
    knowsAbout: [
      "Retrieval-augmented generation",
      "Agentic AI systems",
      "AI memory architectures",
      "LLM guardrails",
      "Multi-agent orchestration",
      "Hybrid retrieval",
      "Software engineering",
    ],
  };

  return (
    <LandingSeedProvider>
      <AdaptiveView
        desktop={
          <>
            <CinemaScrollBeam />

            {/* Masthead — choreographed cinematic entrance */}
            <div className="landing-masthead">
              <CinematicAtmosphere variant="desktop" />

              <div className="landing-container landing-masthead-inner">
                <section className="landing-hero" aria-labelledby="landing-name">
                  <div className="landing-hero-copy">
                    <p
                      className="landing-role"
                      data-enter="fade"
                      style={enterDelay(110)}
                    >
                      <span className="landing-role-mark" aria-hidden="true" />
                      <span>{landingContent.roleLine.join(" · ")}</span>
                    </p>

                    <h1 id="landing-name" className="landing-name">
                      <span className="landing-name-reveal">
                        <span
                          className="landing-name-line"
                          style={enterDelay(60)}
                        >
                          {landingContent.name}
                          <span className="landing-name-dot" aria-hidden="true">
                            .
                          </span>
                        </span>
                      </span>
                    </h1>

                    <p
                      className="landing-positioning"
                      data-enter="support"
                      style={enterDelay(170)}
                    >
                      I design AI systems that make their reasoning{" "}
                      <span className="landing-em">observable</span> — with{" "}
                      <span className="landing-em">bounded memory</span>,{" "}
                      <span className="landing-em">grounded retrieval</span>, and{" "}
                      <span className="landing-em">
                        deterministic verification
                      </span>
                      .
                    </p>

                    <ul
                      className="landing-socials"
                      aria-label="Social profiles"
                      data-enter="support"
                      style={enterDelay(220)}
                    >
                      {socials.map((social) => (
                        <li key={social.label}>
                          <a
                            href={social.href}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="landing-social-link"
                            aria-label={`${social.label} — ${social.handle}`}
                          >
                            <SocialIcon icon={social.icon} />
                            <span>{social.label}</span>
                            <ArrowUpRightIcon className="landing-social-arrow" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className="landing-portrait-col"
                    data-enter="stage"
                    style={enterDelay(90)}
                  >
                    <CinemaParallax
                      yRange={[0, -16]}
                      scaleRange={[1, 0.988]}
                      className="w-full max-w-[34rem]"
                    >
                      <MobileCinemaStage
                        variant="desktop"
                        className="w-full"
                        autoPlayDefault={true}
                      />
                    </CinemaParallax>
                  </div>
                </section>
              </div>
            </div>

            <section
              className="landing-section"
              aria-labelledby="landing-about-title"
            >
              <div className="landing-container">
                <Reveal variant="subject">
                  <div className="landing-section-head">
                    <h2 id="landing-about-title" className="landing-section-title">
                      <span className="landing-section-index" aria-hidden="true">
                        01
                      </span>
                      <span>{landingContent.about.label}</span>
                    </h2>
                  </div>
                </Reveal>

                <div className="landing-about-grid">
                  <Reveal className="landing-about-copy" variant="evidence" delay={0.04}>
                    <p className="landing-about-lead">{landingContent.about.lead}</p>
                    <CinemaScrubbedText
                      text={landingContent.about.body}
                      highlightWords={[
                        "evidence",
                        "measurable,",
                        "attributable,",
                        "safe",
                      ]}
                      className="landing-about-body"
                    />
                    <p className="landing-about-edu">
                      <span className="landing-about-edu-label">Education</span>
                      <span>{landingContent.about.education}</span>
                    </p>
                  </Reveal>

                  <ol className="landing-focus" aria-label="Focus areas">
                    {landingContent.focus.map((item, index) => (
                      <li key={item.number}>
                        <Reveal
                          className="landing-focus-row"
                          variant="evidence"
                          delay={FOCUS_DELAYS[index] ?? 0.16}
                        >
                          <span className="landing-focus-index" aria-hidden="true">
                            {item.number}
                          </span>
                          <div className="landing-focus-copy">
                            <h3 className="landing-focus-label">{item.label}</h3>
                            <p className="landing-focus-detail">{item.detail}</p>
                          </div>
                        </Reveal>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>

            {/* 02 — Selected work */}
            <section
              className="landing-section landing-work"
              aria-labelledby="landing-work-title"
            >
              <div className="landing-container">
                <Reveal variant="subject">
                  <div className="landing-section-head">
                    <h2 id="landing-work-title" className="landing-section-title">
                      <span className="landing-section-index" aria-hidden="true">
                        02
                      </span>
                      <span>{landingContent.work.label}</span>
                    </h2>
                    <Link
                      href="/projects"
                      className="landing-section-link"
                      transitionTypes={["nav-forward"]}
                    >
                      <span>{landingContent.work.viewAll}</span>
                      <ArrowRightIcon className="size-3.5" />
                    </Link>
                  </div>
                </Reveal>

                <div className="landing-work-grid">
                  {landingContent.work.cards.map((card, index) => {
                    const { project } = card;
                    return (
                      <Reveal
                        key={project.slug}
                        variant="frame"
                        delay={WORK_DELAYS[index] ?? 0.135}
                      >
                        <Link
                          href={`/projects/${project.slug}`}
                          className="landing-work-card"
                          transitionTypes={["nav-forward"]}
                        >
                          <div className="landing-work-copy">
                            <p className="landing-work-meta">
                              <span className="landing-work-index" aria-hidden="true">
                                {project.index}
                              </span>
                              <span>{project.kind}</span>
                              <span aria-hidden="true">/</span>
                              <span>{project.category}</span>
                            </p>

                            <ViewTransition
                              name={`project-title-${project.slug}`}
                              share="text-morph"
                              default="none"
                            >
                              <h3 className="landing-work-name">{project.name}</h3>
                            </ViewTransition>

                            <p className="landing-work-summary">{card.summary}</p>

                            <ul className="landing-work-facts" aria-label="System facts">
                              {card.facts.map((fact) => (
                                <li key={fact} className="landing-work-fact">
                                  {fact}
                                </li>
                              ))}
                            </ul>

                            <span className="landing-work-open">
                              <span>Read case study</span>
                              <ArrowRightIcon className="size-3.5" />
                            </span>
                          </div>

                          <CinemaParallax yRange={[-10, 10]}>
                            <WorkPlate
                              slug={project.slug}
                              index={project.index}
                              caption={card.figure}
                            />
                          </CinemaParallax>
                        </Link>
                      </Reveal>
                    );
                  })}
                </div>

                <Reveal className="landing-archive" variant="settle" delay={0.08}>
                  <div className="landing-archive-head">
                    <span className="landing-archive-label">
                      <span className="eyebrow-mark" aria-hidden="true" />
                      {landingContent.work.archiveLabel}
                    </span>
                    <span className="landing-archive-count" aria-hidden="true">
                      {String(landingContent.work.archive.length).padStart(2, "0")}{" "}
                      systems
                    </span>
                  </div>
                  <ul className="landing-archive-list">
                    {landingContent.work.archive.map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/projects/${item.slug}`}
                          className="landing-archive-link"
                          transitionTypes={["nav-forward"]}
                        >
                          <span className="landing-archive-index" aria-hidden="true">
                            {item.index}
                          </span>
                          <span className="landing-archive-name">{item.name}</span>
                          <span className="landing-archive-arrow" aria-hidden="true">
                            <ArrowUpRightIcon className="size-3" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </section>

            {/* 03 — Full portfolio */}
            <section
              className="landing-section landing-portfolio"
              aria-labelledby="landing-portfolio-title"
            >
              <div className="landing-container">
                <Reveal variant="subject">
                  <div className="landing-portfolio-head">
                    <h2
                      id="landing-portfolio-title"
                      className="landing-section-title"
                    >
                      <span className="landing-section-index" aria-hidden="true">
                        03
                      </span>
                      <span>Full portfolio</span>
                    </h2>
                    <p className="landing-portfolio-note">
                      {landingContent.closing.portfolioNote}
                    </p>
                  </div>
                </Reveal>

                <Reveal variant="curtain" delay={0.04}>
                  <Link
                    href="/portfolio"
                    className="landing-portfolio-link"
                    transitionTypes={["nav-forward"]}
                  >
                    <span className="landing-portfolio-text">
                      {landingContent.closing.portfolioLabel}
                    </span>
                    <span className="landing-portfolio-arrow" aria-hidden="true">
                      <ArrowRightIcon className="size-6" />
                    </span>
                  </Link>
                </Reveal>
              </div>
            </section>

            {/* 04 — Contact / closing */}
            <footer
              id="contact"
              className="landing-closing"
              aria-labelledby="landing-contact-title"
            >
              <div className="landing-container">
                <Reveal variant="subject">
                  <div className="landing-section-head">
                    <h2 id="landing-contact-title" className="landing-section-title">
                      <span className="landing-section-index" aria-hidden="true">
                        04
                      </span>
                      <span>Contact</span>
                    </h2>
                  </div>
                </Reveal>

                <Reveal className="landing-closing-grid" variant="evidence" delay={0.04}>
                  <p className="landing-closing-note">
                    {landingContent.closing.contactNote}
                  </p>
                  <div className="landing-closing-email">
                    <a
                      href={`mailto:${landingContent.closing.email}`}
                      className="landing-email"
                    >
                      {landingContent.closing.email}
                    </a>
                    <CopyEmailButton email={landingContent.closing.email} />
                  </div>
                </Reveal>

                <Reveal className="landing-colophon" variant="settle" delay={0.06}>
                  <span>
                    © {year} {landingContent.name}
                  </span>
                  <span className="landing-colophon-edu">
                    {landingContent.about.education}
                  </span>
                  <span aria-hidden="true">End of sheet — 00</span>
                </Reveal>
              </div>
            </footer>
          </>
        }
        mobile={<MobileLanding year={year} />}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personSchema).replace(/</g, "\\u003c"),
        }}
      />
    </LandingSeedProvider>
  );
}
