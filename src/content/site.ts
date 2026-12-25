export const siteConfig = {
  name: "Arun Kumar",
  brand: "ARUN KUMAR",
  monogram: "AK",
  role: "AI Systems Engineer",
  title: "Arun Kumar — AI Systems Engineer",
  availability: "Open to International AI Roles · June 2027",
  location: "Based in India · Open to International Relocation & Remote Roles",
  email: "arun0xyz@gmail.com",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  description:
    "AI Systems Engineer building verifiable multi-agent loops, persistent memory layers, and production-grade RAG pipelines.",
  education: {
    hero: "5-Year Integrated BSc + MSc in Software Engineering · Graduating June 2027",
    footer: "Integrated BSc + MSc in Software Engineering · 5-Year Program · Graduating June 2027",
  },
  hero: {
    eyebrow: "AI Systems Engineer",
    headline: "I build AI systems you can reason about.",
    supporting:
      "Persistent memory, agent workflows, and production retrieval—engineered with evidence and care.",
    primary: {
      label: "View selected work",
      href: "/projects",
    },
    secondary: {
      label: "Read engineering notes",
      href: "/blog",
    },
  },
  about: {
    short:
      "I'm Arun Kumar, an AI systems engineer focused on the part of AI that has to survive contact with production: memory, retrieval, verification, and the deterministic boundaries around autonomy.",
    supporting:
      "My work starts from a simple premise: model confidence is not evidence. I build systems that expose their reasoning, keep hard stops where they matter, and make the evidence legible to the people operating them.",
  },
} as const;

export type NavItem = {
  label: string;
  href: string;
  external?: boolean;
};

export const navItems: NavItem[] = [
  { label: "Portfolio", href: "/portfolio" },
  { label: "Work", href: "/projects" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
];

export type Social = {
  icon: "github" | "linkedin" | "x" | "devpost";
  label: string;
  handle: string;
  href: string;
};

export const socials: Social[] = [
  {
    icon: "github",
    label: "GitHub",
    handle: "arubara2021",
    href: "https://github.com/arubara2021",
  },
  {
    icon: "linkedin",
    label: "LinkedIn",
    handle: "Arun Kumar",
    href: "https://www.linkedin.com/in/arun-kumar-4693a6270",
  },
  {
    icon: "x",
    label: "X",
    handle: "@AruBaraa",
    href: "https://x.com/AruBaraa",
  },
  {
    icon: "devpost",
    label: "Devpost",
    handle: "arubara2021",
    href: "https://devpost.com/arubara2021",
  },
];

export const focusAreas = [
  {
    number: "01",
    label: "Persistent memory",
    detail: "Decaying, bounded memory layers with provenance and graph structure.",
  },
  {
    number: "02",
    label: "Agent verification",
    detail: "Deterministic gates and independent evidence around autonomous loops.",
  },
  {
    number: "03",
    label: "Production retrieval",
    detail: "Hybrid retrieval, claim-level faithfulness, and reversible releases.",
  },
] as const;

export const metrics = [
  {
    value: "2,081+",
    label: "Verified Sandbox Tests",
    context: "CodeGuardian",
    signal: true,
  },
  {
    value: "09 Stages",
    label: "Production RAG Blueprint",
    context: "rag-engineering-playbook",
  },
  {
    value: "09 Repos",
    label: "Open-Source AI & Systems Projects",
    context: "github.com/arubara2021",
  },
  {
    value: "SHA-256",
    label: "Hash-Chained Audit & Evidence Trails",
    context: "CodeGuardian · CivicResolve · Verity",
  },
] as const;
