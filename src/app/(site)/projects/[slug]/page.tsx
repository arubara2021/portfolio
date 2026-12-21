import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";
import {
  getNextProject,
  getPrevProject,
  getWorkProject,
  workProjects,
  type WorkProject,
} from "@/content/work";
import { siteConfig } from "@/content/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Reveal } from "@/components/motion/Reveal";
import { ContextOsDiagram } from "@/components/sections/ContextOsDiagram";
import { AthenaDiagram } from "@/components/sections/AthenaDiagram";
import { CodeGuardianFlow } from "@/components/projects/CodeGuardianFlow";
import { RagPlaybookCase } from "@/components/projects/RagPlaybookCase";
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { AdaptiveView } from "@/components/adaptive/AdaptiveView";
import { MobileCaseStudy } from "@/components/mobile/projects/MobileCaseStudy";
import { pageEnter, pageExit } from "@/lib/view-transitions";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-static";

export function generateStaticParams() {
  return workProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getWorkProject(slug);

  if (!project) {
    return {
      title: "Project not found",
      robots: { index: false, follow: false },
    };
  }

  const description = `${project.summary} ${project.tagline} by Arun Kumar.`;

  return {
    title: project.name,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      url: `/projects/${project.slug}`,
      title: `${project.name} — ${project.tagline}`,
      description,
      siteName: siteConfig.name,
      images: [
        {
          url: "/og.png",
          width: 1200,
          height: 630,
          alt: `${project.name} — ${project.tagline}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} — ${project.tagline}`,
      description,
      creator: "@AruBaraa",
      images: ["/og.png"],
    },
  };
}

function CaseSection({
  number,
  label,
  title,
  children,
  className,
}: {
  number?: string;
  label: string;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Reveal className={`case-section ${className ?? ""}`.trim()} variant="frame">
      <div className="case-section-label">
        {number ? (
          <span>{number}</span>
        ) : (
          <span className="eyebrow-mark" aria-hidden="true" />
        )}
        <span className="case-section-rule" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <div className="case-section-body">
        {title ? <h2 className="case-section-title">{title}</h2> : null}
        {children}
      </div>
    </Reveal>
  );
}

function ProjectMeta({ project }: { project: WorkProject }) {
  return (
    <div className="project-meta">
      <div className="project-meta-block">
        <p className="eyebrow">
          <span className="eyebrow-mark" aria-hidden="true" />
          Stack
        </p>
        <ul className="project-stack-list" aria-label="Project stack">
          {project.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="project-meta-block">
        <p className="eyebrow">
          <span className="eyebrow-mark" aria-hidden="true" />
          Links
        </p>
        <ul className="project-link-list">
          {project.links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="text-link"
              >
                <span>{link.label}</span>
                <ArrowUpRightIcon className="size-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getWorkProject(slug);

  if (!project) notFound();

  const prev = getPrevProject(project.slug);
  const next = getNextProject(project.slug);
  const isPlaybook = Boolean(project.playbook);

  return (
    <AdaptiveView
      desktop={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <ViewTransition
        key={project.slug}
        name="case-study-shell"
        share="case-crossfade"
        default="none"
      >
        <article className="container-site project-page">
          <header className="project-hero">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Work", href: "/projects" },
                { label: project.name },
              ]}
            />

            <div className="project-kicker">
              <span className="project-kicker-index">{project.index}</span>
              <span className="project-kicker-rule" aria-hidden="true" />
              <span>{project.kind}</span>
              {project.category !== project.kind ? (
                <>
                  <span aria-hidden="true">/</span>
                  <span>{project.category}</span>
                </>
              ) : null}
            </div>

            <ViewTransition
              name={`project-title-${project.slug}`}
              share="text-morph"
              default="none"
            >
              <h1 className="project-title">{project.name}</h1>
            </ViewTransition>
            <p className="project-tagline">{project.tagline}</p>
            <p className="project-intro">{project.intro}</p>

            <ProjectMeta project={project} />
          </header>

          <div className="case-study">
            <CaseSection
              label="Problem"
              title="The failure mode worth designing around."
            >
              <p className="case-lead">{project.problem}</p>
            </CaseSection>

            <CaseSection
              label="Architecture"
              title="How the system is put together."
            >
              <div className="approach-list">
                {project.approach.map((item, index) => (
                  <Reveal
                    key={item.title}
                    variant="evidence"
                    delay={Math.min(index, 4) * 0.05}
                  >
                    <div className="approach-item">
                      <span className="approach-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>

              {project.diagram === "contextos" ? (
                <ViewTransition
                  name={`project-plate-${project.slug}`}
                  share="morph"
                  default="none"
                >
                  <div className="diagram-shell">
                    <ContextOsDiagram />
                  </div>
                </ViewTransition>
              ) : null}

              {project.diagram === "athena" ? (
                <ViewTransition
                  name={`project-plate-${project.slug}`}
                  share="morph"
                  default="none"
                >
                  <div className="diagram-shell">
                    <AthenaDiagram />
                  </div>
                </ViewTransition>
              ) : null}
            </CaseSection>

            {project.verificationFlow ? (
              <CaseSection
                label="Verification"
                title="Eleven slots between a patch and a seal."
              >
                <p className="case-lead">
                  CodeGuardian does not let the proposing model certify its own work.
                  Each slot adds a different kind of evidence; disagreement at any gate
                  blocks certification.
                </p>
                <ViewTransition
                  name={`project-plate-${project.slug}`}
                  share="morph"
                  default="none"
                >
                  <CodeGuardianFlow />
                </ViewTransition>
              </CaseSection>
            ) : null}

            {isPlaybook ? (
              <Reveal className="case-playbook" variant="frame">
                <RagPlaybookCase />
              </Reveal>
            ) : null}

            {!isPlaybook ? (
              <CaseSection
                label="Decisions"
                title="The choices that make the behavior legible."
              >
                <div className="decision-list">
                  {project.decisions.map((decision, index) => (
                    <Reveal
                      key={decision.title}
                      variant="evidence"
                      delay={Math.min(index, 4) * 0.05}
                    >
                      <div className="decision-item">
                        <span className="decision-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3>{decision.title}</h3>
                          <p>{decision.body}</p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </CaseSection>
            ) : null}

            {!isPlaybook ? (
              <CaseSection
                label={project.evidenceLabel ?? "Evidence"}
                title="What the system can show."
              >
                <dl className="evidence-grid">
                  {project.evidence.map((item) => (
                    <div key={item.label} className="evidence-item">
                      <dt>{item.value}</dt>
                      <dd>{item.label}</dd>
                    </div>
                  ))}
                </dl>
                {project.evidenceNote ? (
                  <p className="case-note">{project.evidenceNote}</p>
                ) : null}
              </CaseSection>
            ) : null}
          </div>

          <footer className="project-footer">
            <div className="project-footer-back">
              <Link
                href="/projects"
                className="text-link"
                transitionTypes={["nav-back"]}
              >
                <ArrowRightIcon className="size-3.5 rotate-180" />
                <span>Back to all work</span>
              </Link>
            </div>

            <div className="project-footer-siblings">
              <Link
                href={`/projects/${prev.slug}`}
                className="next-project next-project--prev"
                transitionTypes={["nav-back"]}
              >
                <span className="next-project-meta">
                  <ArrowLeftIcon className="size-3.5" />
                  <span className="eyebrow">Previous</span>
                  <span>{prev.index}</span>
                </span>
                <span className="next-project-name">{prev.name}</span>
              </Link>

              <Link
                href={`/projects/${next.slug}`}
                className="next-project"
                transitionTypes={["nav-forward"]}
              >
                <span className="next-project-meta">
                  <span className="eyebrow">Next project</span>
                  <span>{next.index}</span>
                  <ArrowUpRightIcon className="size-3.5" />
                </span>
                <span className="next-project-name">{next.name}</span>
              </Link>
            </div>
          </footer>
        </article>
      </ViewTransition>
    </ViewTransition>
      }
      mobile={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
          <MobileCaseStudy project={project} prev={prev} next={next} />
        </ViewTransition>
      }
    />
  );
}
