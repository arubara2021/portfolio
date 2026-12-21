import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { aboutContent } from "@/content/about";
import { siteConfig } from "@/content/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Reveal } from "@/components/motion/Reveal";
import { TechnicalStackGroups } from "@/components/sections/TechnicalStackGroups";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { AdaptiveView } from "@/components/adaptive/AdaptiveView";
import { MobileAboutView } from "@/components/mobile/about/MobileAboutView";
import { pageEnter, pageExit } from "@/lib/view-transitions";

const description =
  "About Arun Kumar — an AI systems engineer working on persistent memory, agent verification, production retrieval, and the evidence layer around autonomous systems.";

export const metadata: Metadata = {
  title: "About",
  description,
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: "/about",
    title: "About — Arun Kumar",
    description,
    siteName: siteConfig.name,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.role}`,
      },
    ],
  },
};

export default function AboutPage() {
  return (
    <AdaptiveView
      desktop={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <div className="container-site">
        <header className="page-hero about-hero">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />
          <div className="page-hero-grid">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-mark" aria-hidden="true" />
                About
              </p>
              <h1 className="page-title">
                I build systems that can show their work.
              </h1>
            </div>
            <div className="page-hero-copy">
              <p>{aboutContent.intro}</p>
            </div>
          </div>
        </header>

        <section className="about-section" aria-labelledby="background-heading">
          <Reveal className="about-section-label" variant="evidence">
            <span className="eyebrow-mark" aria-hidden="true" />
            <span className="case-section-rule" aria-hidden="true" />
            <span>Background</span>
          </Reveal>
          <div className="about-prose">
            <h2 id="background-heading" className="sr-only">
              Professional background
            </h2>
            {aboutContent.paragraphs.map((paragraph, index) => (
              <Reveal key={paragraph} delay={index * 0.05} variant="evidence">
                <p>{paragraph}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="about-section" id="stack" aria-labelledby="stack-heading">
          <Reveal className="about-section-label" variant="evidence">
            <span className="eyebrow-mark" aria-hidden="true" />
            <span className="case-section-rule" aria-hidden="true" />
            <span>Technical focus</span>
          </Reveal>
          <div className="about-section-content">
            <Reveal variant="evidence">
              <h2 id="stack-heading" className="case-section-title">
                Tools, arranged by the job they do.
              </h2>
              <p className="case-lead about-stack-lead">
                A working stack for retrieval-heavy AI systems, autonomous agents, and
                the data and backend layers underneath them.
              </p>
            </Reveal>
            <Reveal delay={0.05} variant="frame">
              <TechnicalStackGroups />
            </Reveal>
          </div>
        </section>

        <section className="about-section" aria-labelledby="principles-heading">
          <Reveal className="about-section-label" variant="evidence">
            <span className="eyebrow-mark" aria-hidden="true" />
            <span className="case-section-rule" aria-hidden="true" />
            <span>Operating principles</span>
          </Reveal>
          <div className="about-section-content">
            <Reveal variant="evidence">
              <h2 id="principles-heading" className="case-section-title">
                Four commitments behind every architecture.
              </h2>
            </Reveal>
            <div className="principles-list">
              {aboutContent.principles.map((principle, index) => (
                <Reveal
                  key={principle.number}
                  delay={index * 0.05}
                  variant="evidence"
                  className="principle-item"
                >
                  <span className="principle-number">{principle.number}</span>
                  <div>
                    <h3>{principle.title}</h3>
                    <p>{principle.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="about-section about-contact-section" aria-labelledby="about-contact-heading">
          <Reveal className="about-section-label" variant="evidence">
            <span className="eyebrow-mark" aria-hidden="true" />
            <span className="case-section-rule" aria-hidden="true" />
            <span>Continue</span>
          </Reveal>
          <div className="about-section-content">
            <Reveal variant="evidence">
              <h2 id="about-contact-heading" className="case-section-title">
                The work is the argument.
              </h2>
              <p className="case-lead">
                Read a case study, follow an engineering note, or reach out about a
                hard systems problem.
              </p>
              <div className="about-contact-links">
                <Link
                  href="/projects"
                  className="text-link"
                  transitionTypes={["nav-forward"]}
                >
                  <span>Explore the work</span>
                  <ArrowRightIcon className="size-3.5" />
                </Link>
                <Link
                  href="/blog"
                  className="text-link"
                  transitionTypes={["nav-forward"]}
                >
                  <span>Read engineering notes</span>
                  <ArrowRightIcon className="size-3.5" />
                </Link>
                <a href={`mailto:${siteConfig.email}`} className="text-link">
                  <span>{siteConfig.email}</span>
                  <ArrowUpRightIcon className="size-3.5" />
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    </ViewTransition>
      }
      mobile={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
          <MobileAboutView />
        </ViewTransition>
      }
    />
  );
}
