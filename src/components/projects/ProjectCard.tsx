import Link from "next/link";
import { ViewTransition } from "react";
import type { WorkProject } from "@/content/work";
import { ArrowUpRightIcon } from "@/components/icons";
import { ProjectGlyph } from "@/components/projects/ProjectGlyph";

export function ProjectCard({ project }: { project: WorkProject }) {
  const facts = project.evidence.slice(0, 3);

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="project-card"
      transitionTypes={["nav-forward"]}
    >
      <span className="project-card-rail" aria-hidden="true" />

      <span className="project-card-main">
        <span className="project-card-top">
          <span className="project-card-index">{project.index}</span>
          <span className="project-card-kind">
            {project.kind}
            <span aria-hidden="true"> / </span>
            {project.category}
          </span>
        </span>

        <span className="project-card-titleline">
          <ViewTransition
            name={`project-title-${project.slug}`}
            share="text-morph"
            default="none"
          >
            <span className="project-card-name">{project.name}</span>
          </ViewTransition>
          <span className="project-card-arrow" aria-hidden="true">
            <ArrowUpRightIcon className="size-4" />
          </span>
        </span>

        <span className="project-card-summary">{project.summary}</span>

        <span className="project-card-spec" role="list" aria-label="System facts">
          {facts.map((fact) => (
            <span key={fact.label} className="project-card-fact" role="listitem">
              <span className="project-card-value">{fact.value}</span>
              <span className="project-card-label">{fact.label}</span>
            </span>
          ))}
        </span>

        <span className="project-card-stack">
          {project.stack.map((item, index) => (
            <span key={item}>
              {index > 0 ? (
                <span className="project-card-stack-sep" aria-hidden="true">
                  {" / "}
                </span>
              ) : null}
              {item}
            </span>
          ))}
        </span>
      </span>

      <ViewTransition
        name={`project-plate-${project.slug}`}
        share="morph"
        default="none"
      >
        <span className="project-card-glyph" aria-hidden="true">
          <ProjectGlyph slug={project.slug} />
        </span>
      </ViewTransition>
    </Link>
  );
}
