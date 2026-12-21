import Link from "next/link";
import { engineeringBuilds, featuredWork, referenceWork } from "@/content/work";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRightIcon } from "@/components/icons";

const secondarySystems = [...referenceWork, ...engineeringBuilds];

export function SelectedWork() {
  return (
    <section id="work" className="section-work">
      <div className="container-site">
        <Reveal variant="subject">
          <SectionHeading
            eyebrow="Selected work"
            title="Systems built to show their evidence."
            description="Three flagship architectures where memory, verification, and retrieval are the core design — not an afterthought."
            className="section-heading-wide"
          />
        </Reveal>

        <div className="project-list">
          {featuredWork.map((project, index) => (
            <Reveal key={project.slug} variant="frame" delay={index * 0.075}>
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>

        <Reveal className="portfolio-archive-strip" variant="settle" delay={0.08}>
          <div className="portfolio-archive-head">
            <span className="eyebrow">
              <span className="eyebrow-mark" aria-hidden="true" />
              Also in the archive ({String(secondarySystems.length).padStart(2, "0")})
            </span>
            <Link
              href="/projects"
              className="text-link"
              transitionTypes={["nav-forward"]}
            >
              <span>Browse all 8 systems</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
          <ul className="portfolio-archive-grid" aria-label="Additional systems">
            {secondarySystems.map((project) => (
              <li key={project.slug}>
                <Link
                  href={`/projects/${project.slug}`}
                  className="portfolio-archive-item"
                  transitionTypes={["nav-forward"]}
                >
                  <span className="portfolio-archive-index">{project.index}</span>
                  <span className="portfolio-archive-name">{project.name}</span>
                  <span className="portfolio-archive-cat">{project.category}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
