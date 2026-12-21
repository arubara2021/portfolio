import Link from "next/link";
import { ViewTransition } from "react";
import type { WorkProject } from "@/content/work";
import { ArrowUpRightIcon } from "@/components/icons";

export function ProjectRow({ project }: { project: WorkProject }) {
  const stackPreview = project.stack.slice(0, 3).join(" / ");

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="project-row"
      transitionTypes={["nav-forward"]}
    >
      <span className="project-row-number">{project.index}</span>
      <span className="project-row-body">
        <span className="project-row-titleline">
          <ViewTransition
            name={`project-title-${project.slug}`}
            share="text-morph"
            default="none"
          >
            <span className="project-row-name">{project.name}</span>
          </ViewTransition>
          <span className="project-row-category">
            {project.kind}
            {project.category !== project.kind ? (
              <>
                <span aria-hidden="true"> · </span>
                {project.category}
              </>
            ) : null}
          </span>
        </span>
        <span className="project-row-summary">{project.summary}</span>
        <span className="project-row-stack">{stackPreview}</span>
      </span>
      <span className="project-row-arrow" aria-hidden="true">
        <ArrowUpRightIcon className="size-4" />
      </span>
    </Link>
  );
}
