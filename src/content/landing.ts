import { siteConfig } from "@/content/site";
import { workProjects, type WorkProject } from "@/content/work";

function getProject(slug: string): WorkProject {
  const project = workProjects.find((item) => item.slug === slug);
  if (!project) {
    throw new Error(`Unknown work project: ${slug}`);
  }
  return project;
}

export type LandingFocus = {
  number: string;
  label: string;
  detail: string;
};

export type LandingWorkCard = {
  project: WorkProject;
  summary: string;
  facts: string[];
  figure: string;
};

export type LandingArchiveItem = {
  slug: string;
  name: string;
  index: string;
};

export const landingContent = {
  roleLine: ["AI Systems Engineer", "Software Engineer"],
  name: siteConfig.name,
  positioning:
    "I design AI systems that make their reasoning observable — with bounded memory, grounded retrieval, and deterministic verification.",
  about: {
    label: "About",
    lead: "I am a software engineer building AI systems that stay inspectable in production. My work focuses on persistent memory, retrieval quality, and deterministic verification around autonomous agents.",
    body: "Model confidence is not evidence. I design architectures that expose what was retrieved, what changed, and why a process stopped — so behavior stays measurable, attributable, and safe to operate.",
    education: siteConfig.education.hero,
  },
  focus: [
    {
      number: "01",
      label: "Memory systems",
      detail: "Persistent, bounded memory with provenance.",
    },
    {
      number: "02",
      label: "Retrieval & grounding",
      detail: "Hybrid retrieval with claim-level support.",
    },
    {
      number: "03",
      label: "Verification",
      detail: "Deterministic gates and sealed audit trails.",
    },
  ] satisfies readonly LandingFocus[],
  work: {
    label: "Selected Work",
    index: "02",
    viewAll: "View all work",
    cards: [
      {
        project: getProject("contextos"),
        summary: "Persistent, decaying memory layer for AI assistants.",
        facts: [
          "VECTOR(1024)",
          "3 retrieval signals",
          "20-memory forgetting cap",
        ],
        figure: "Retrieval & memory lattice",
      },
      {
        project: getProject("codeguardian"),
        summary:
          "Deterministic verification for autonomous code refactoring.",
        facts: [
          "2,081+ tests",
          "6/6 audit defects closed",
          "SHA-256 sealed trail",
        ],
        figure: "Verification & audit seal",
      },
    ] satisfies LandingWorkCard[],
    archiveLabel: "Also in the archive:",
    archive: [
      "athena",
      "rag-engineering-playbook",
      "civicresolve",
      "faultline",
      "clarity",
      "tamil2braille",
      "verity",
    ].map((slug): LandingArchiveItem => {
      const project = getProject(slug);
      return {
        slug: project.slug,
        name: project.name,
        index: project.index,
      };
    }),
  },
  closing: {
    portfolioLabel: "Explore the full portfolio",
    portfolioNote:
      "Case studies, architecture diagrams, verification traces, and engineering decisions across nine systems.",
    contactNote:
      "For AI systems engineering roles and technical collaborations.",
    email: siteConfig.email,
  },
} as const;
