import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { workProjects } from "@/content/work";
import { siteConfig } from "@/content/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProjectArchiveClient } from "@/components/projects/ProjectArchiveClient";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRightIcon } from "@/components/icons";
import { AdaptiveView } from "@/components/adaptive/AdaptiveView";
import { MobileProjectsArchive } from "@/components/mobile/projects/MobileProjectsArchive";
import { pageEnter, pageExit } from "@/lib/view-transitions";

const description =
  "Selected AI systems, reference architecture, and engineering builds by Arun Kumar — memory, verification, retrieval, and production infrastructure.";

export const metadata: Metadata = {
  title: "Work",
  description,
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    url: "/projects",
    title: "Work — Arun Kumar",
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

export default function ProjectsPage() {
  return (
    <AdaptiveView
      desktop={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
          <div className="container-site">
            <header className="page-hero">
              <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Work" }]} />
              <div className="page-hero-grid">
                <div>
                  <p className="eyebrow">
                    <span className="eyebrow-mark" aria-hidden="true" />
                    Work archive
                  </p>
                  <h1 className="page-title">Systems, studies, and evidence.</h1>
                </div>
                <div className="page-hero-copy">
                  <p>
                    Three flagship systems, a production RAG reference architecture, and a
                    set of focused engineering builds. Each case study starts with the
                    failure mode the system was designed to make visible.
                  </p>
                  <p className="page-hero-meta">
                    08 projects <span aria-hidden="true">/</span> 03 flagship systems{" "}
                    <span aria-hidden="true">/</span> 04 engineering builds
                  </p>
                </div>
              </div>
            </header>

            <ProjectArchiveClient projects={workProjects} />

            <Reveal className="archive-tail" variant="settle">
              <p className="archive-tail-copy">
                The technical stack, working principles, and engineering approach live on
                the about page.
              </p>
              <Link
                href="/about"
                className="text-link"
                transitionTypes={["nav-forward"]}
              >
                <span>Read about my approach</span>
                <ArrowRightIcon className="size-3.5" />
              </Link>
            </Reveal>
          </div>
        </ViewTransition>
      }
      mobile={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
          <MobileProjectsArchive projects={workProjects} />
        </ViewTransition>
      }
    />
  );
}
