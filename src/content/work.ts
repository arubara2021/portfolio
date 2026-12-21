export type WorkKind = "Flagship system" | "Reference architecture" | "Engineering build";

export type WorkLink = {
  label: string;
  href: string;
};

export type WorkDetail = {
  title: string;
  body: string;
};

export type WorkEvidence = {
  value: string;
  label: string;
  note?: string;
};

export type WorkProject = {
  slug: string;
  index: string;
  name: string;
  category: string;
  kind: WorkKind;
  summary: string;
  tagline: string;
  intro: string;
  problem: string;
  approach: WorkDetail[];
  decisions: WorkDetail[];
  evidence: WorkEvidence[];
  evidenceLabel?: string;
  evidenceNote?: string;
  stack: string[];
  links: WorkLink[];
  diagram?: "contextos" | "athena";
  verificationFlow?: boolean;
  playbook?: boolean;
};

export const workProjects: WorkProject[] = [
  {
    slug: "contextos",
    index: "01",
    name: "ContextOS",
    category: "Memory systems",
    kind: "Flagship system",
    summary: "Persistent memory for AI assistants.",
    tagline: "Persistent AI Memory Layer",
    intro:
      "ContextOS is a persistent, decaying memory layer that distills documents and conversations into a knowledge graph. It gives an assistant continuity without treating every memory as permanent.",
    problem:
      "Most assistants treat memory as a transcript window. Useful context disappears when the session ends, while anything that does persist can accumulate without bound — including untrusted text injected through documents or conversation. ContextOS treats memory as a stateful system with retrieval, reinforcement, and forgetting.",
    approach: [
      {
        title: "One CockroachDB core",
        body: "Relational memory state, VECTOR(1024) embeddings, and graph edges live together. Provenance and relationships stay in the same transactional system as the memory itself.",
      },
      {
        title: "Three retrieval signals",
        body: "Vector search, lexical ILIKE matching, and single-hop graph expansion converge at a query router. Each signal catches a different failure mode of the other two.",
      },
      {
        title: "Bounded forgetting",
        body: "An access-based reinforcement loop keeps useful memories alive. A GitHub Actions decay worker retires stale memories behind a maximum 20-memory forgetting budget.",
      },
      {
        title: "A trust boundary before storage",
        body: "An injection suppression gate filters untrusted content before it can enter the memory surface. Multi-provider LLM routing adds cooldown fallback when a provider fails.",
      },
    ],
    decisions: [
      {
        title: "Keep state, vectors, and edges together",
        body: "A separate vector store or graph database would introduce consistency gaps and extra failure modes. CockroachDB carries all three representations in one core.",
      },
      {
        title: "Make forgetting an explicit, budgeted job",
        body: "Decay runs asynchronously through GitHub Actions with a hard cap per pass. Memory hygiene becomes a reviewable system behavior rather than an ad hoc delete.",
      },
      {
        title: "Trust access as a weak signal",
        body: "Repeated access reinforces a memory, but it cannot protect it forever. The forgetting budget keeps reinforcement from turning into an unbounded retention policy.",
      },
      {
        title: "Assume retrieved text may be hostile",
        body: "The injection suppression gate sits before storage. Untrusted content does not get the benefit of the doubt just because it arrived in a document.",
      },
    ],
    evidence: [
      {
        value: "VECTOR(1024)",
        label: "Embeddings stored alongside relational state and graph edges",
      },
      {
        value: "03",
        label: "Retrieval signals: vector, lexical, and single-hop graph",
      },
      {
        value: "20",
        label: "Maximum memories retired in one decay pass",
      },
    ],
    evidenceLabel: "System facts",
    evidenceNote:
      "Implementation facts from the current ContextOS repository. The product is live and can be inspected directly.",
    stack: [
      "TypeScript",
      "React 18",
      "Express",
      "CockroachDB",
      "Vercel",
      "GitHub Actions",
      "Jest",
    ],
    links: [
      { label: "Live deployment", href: "https://contextos-frontend.vercel.app/" },
      { label: "GitHub", href: "https://github.com/arubara2021/contextos" },
    ],
    diagram: "contextos",
  },
  {
    slug: "codeguardian",
    index: "02",
    name: "CodeGuardian",
    category: "Verification systems",
    kind: "Flagship system",
    summary: "Deterministic verification for autonomous code refactoring.",
    tagline: "Autonomous Code-Refactoring Agent",
    intro:
      "An autonomous refactoring agent that refuses to certify its own work when deterministic evidence disagrees with its models. The pipeline treats a proposed patch as a claim to be tested, not a result to be announced.",
    problem:
      "Model confidence is not evidence. An autonomous refactor can produce a plausible patch that changes behavior, reaches outside its stated blast radius, or passes only because the reviewer shares the same blind spots. CodeGuardian surrounds autonomy with deterministic gates and makes the agent stop when proof is missing.",
    approach: [
      {
        title: "Structure before change",
        body: "A Rust Code Property Graph gives the agent symbol-level, cross-file context before it proposes a refactor. Cross-file blast-radius analysis then fixes the boundary of the change.",
      },
      {
        title: "Behavior before refactor",
        body: "Characterization tests capture the current behavior. A candidate patch has to preserve that behavior inside a Bubblewrap sandbox using pytest and mypy.",
      },
      {
        title: "Deterministic gates before model review",
        body: "A deterministic pre-scan can veto a patch before any model-based reviewer sees it. Some failures should never reach a probabilistic judge.",
      },
      {
        title: "Independent review, then a seal",
        body: "Independent cross-family verifiers review only after the deterministic gates clear. The final outcome is sealed in a SHA-256 hash-chained audit log that connects the patch to its evidence.",
      },
    ],
    decisions: [
      {
        title: "Refuse self-certification",
        body: "The model that proposes a change is not trusted to approve it. Different model families provide independent verdicts after the deterministic checks have passed.",
      },
      {
        title: "Compute the change boundary",
        body: "Blast radius is derived from the code property graph rather than guessed from the patch text. The agent is not allowed to silently reach beyond the computed surface.",
      },
      {
        title: "Isolate the evidence",
        body: "Candidate patches execute inside Bubblewrap. pytest is the behavioral evidence; mypy is the static evidence. Both run away from the host.",
      },
      {
        title: "Make the audit trail tamper-evident",
        body: "Each audit entry links to the previous one with SHA-256. A passing result is inseparable from the checks and verdicts that produced it.",
      },
    ],
    evidence: [
      { value: "2,081", label: "passing tests" },
      { value: "6/6", label: "audit defects closed" },
    ],
    evidenceLabel: "Reported verification evidence",
    evidenceNote:
      "Reported results from the project's verification run. The 11-slot flow shows how the evidence is produced.",
    stack: ["Python 3.12", "Rust", "Bubblewrap", "pytest", "mypy", "SHA-256"],
    links: [{ label: "GitHub", href: "https://github.com/arubara2021/CodeGuardian" }],
    verificationFlow: true,
  },
  {
    slug: "athena",
    index: "03",
    name: "Athena",
    category: "Research agents",
    kind: "Flagship system",
    summary: "A research agent that turns goals into sourced curricula.",
    tagline: "Autonomous Research & Curriculum Agent",
    intro:
      "Athena converts a learning goal into a sourced, printable curriculum. It is designed to show where each resource came from and to refuse when the corpus cannot support the goal.",
    problem:
      "Research agents often optimize for output. A curriculum needs provenance: which material was admitted, why it was ranked, and what happens when the evidence base is thin. Athena separates the autonomous loop from the deterministic floor that constrains it.",
    approach: [
      {
        title: "A deterministic lower pipeline",
        body: "Corpus ingestion, local retrieval, heuristic admission, and curriculum assembly run as a traceable lower pipeline. The autonomous controller can only work on material that pipeline admits.",
      },
      {
        title: "Think–Act–Observe–Reflect",
        body: "The controller iterates through a TAOR loop: plan the next research action, act on local tools, observe what came back, and reflect before continuing.",
      },
      {
        title: "An eight-signal heuristic floor",
        body: "Eight deterministic signals establish a baseline before any model ranks a candidate. Material must clear the floor before autonomous ranking begins.",
      },
      {
        title: "Hybrid retrieval and a courage to refuse",
        body: "SQLite FTS5 and vector retrieval combine locally. Concurrent multi-model consensus ranks with a judge fallback. When the corpus lacks support, Athena refuses explicitly rather than manufacturing an answer.",
      },
    ],
    decisions: [
      {
        title: "No corpus support means no claim",
        body: "Refusal is a first-class outcome, not an error path. The system is allowed to return an incomplete curriculum when the evidence does not justify the next step.",
      },
      {
        title: "Put determinism under the autonomy",
        body: "The eight-signal floor limits what the TAOR loop can see and rank. Autonomy operates above a baseline that does not depend on a model's confidence.",
      },
      {
        title: "Use consensus before a judge",
        body: "Independent models rank concurrently. A judge is the fallback for disagreement, not the default authority over every decision.",
      },
      {
        title: "Keep the corpus local",
        body: "SQLite FTS5 and vector retrieval keep the working corpus on the machine. The architecture favors inspectable local state over an opaque hosted index.",
      },
    ],
    evidence: [
      { value: "08", label: "deterministic heuristic signals" },
      { value: "FTS5 + vector", label: "local hybrid retrieval" },
      { value: "Explicit", label: "refusal when the corpus lacks support" },
    ],
    evidenceLabel: "Architecture facts",
    evidenceNote:
      "The lower pipeline is deterministic; the TAOR controller and consensus ranking sit above it.",
    stack: ["Python", "SQLite FTS5 + Vector", "Pydantic", "Typer", "httpx"],
    links: [{ label: "GitHub", href: "https://github.com/arubara2021/Athena" }],
    diagram: "athena",
  },
  {
    slug: "rag-engineering-playbook",
    index: "04",
    name: "RAG Engineering Playbook",
    category: "Reference architecture",
    kind: "Reference architecture",
    summary: "A production blueprint for retrieval, serving, and control.",
    tagline: "High-Scale Production RAG Playbook",
    intro:
      "A nine-stage reference architecture for retrieval systems that need to be fast, faithful, observable, and reversible under load. The playbook separates ingestion, serving, and control so each failure mode has an explicit owner.",
    problem:
      "At scale, retrieval failures are rarely one problem. They are parsing mistakes, stale indexes, cache collisions, unverified claims, and releases that cannot be rolled back quickly. A useful architecture has to make each of those failure modes attributable and reversible.",
    approach: [
      {
        title: "Ingestion is a reversible record",
        body: "Modality-aware parsing, reversible noise and injection cleaning, parent-child and late chunking, Matryoshka truncation, 1-bit quantization, and synchronized BM25/SPLADE and dense shards.",
      },
      {
        title: "Serving is a verification surface",
        body: "A tenant-scoped semantic cache, adaptive routing, hybrid retrieval with reciprocal rank fusion, cross-encoder reranking, and claim-level NLI verification.",
      },
      {
        title: "Control is part of the product",
        body: "Stage attribution, counterfactual replay, signed rollouts, automated canary rollback, and golden-set recall gates keep releases bounded.",
      },
    ],
    decisions: [
      {
        title: "Retrieval is a hybrid system",
        body: "Fuse lexical and dense retrieval with RRF, then rerank with a cross-encoder. No single retrieval mode is trusted on its own.",
      },
      {
        title: "Verify at the claim level",
        body: "Treat claim-level NLI faithfulness and golden-set recall as release gates for answer quality, not as post-hoc dashboards.",
      },
      {
        title: "Rollouts must be reversible",
        body: "Pair signed rollouts with counterfactual replay, stage attribution, and automated canary rollback so a bad release has a bounded blast radius.",
      },
    ],
    evidence: [
      { value: "< 5 ms", label: "P50 semantic cache" },
      { value: "> 98%", label: "NLI claim faithfulness" },
      { value: "< 60 s", label: "Automated canary rollback" },
    ],
    evidenceLabel: "Published target guardrails",
    evidenceNote:
      "Targets published with the playbook. The stage-by-stage architecture below shows where each one is enforced.",
    stack: [
      "BM25 / SPLADE",
      "Dense retrieval",
      "RRF",
      "Cross-encoder reranking",
      "NLI verification",
      "Semantic cache",
      "Canary rollouts",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/arubara2021/rag-engineering-playbook",
      },
    ],
    playbook: true,
  },
  {
    slug: "civicresolve",
    index: "05",
    name: "CivicResolve",
    category: "Civic systems",
    kind: "Engineering build",
    summary: "An auditable evidence chain for civic closures.",
    tagline: "Forensic Civic Grievance Platform",
    intro:
      "CivicResolve makes honest civic closures auditable rather than assumable. A six-link forensic evidence chain and an append-only, hash-chained Civic Asset Passport record what happened around a resolution.",
    problem:
      "A closed complaint is not the same as a resolved one. Civic teams need a way to demonstrate that a closure was supported by evidence — and to detect when it was not — without turning the audit trail into another opaque dashboard.",
    approach: [
      {
        title: "Six-link forensic evidence chain",
        body: "The platform assembles a chain of forensic evidence around each closure, making the path from report to resolution inspectable.",
      },
      {
        title: "Append-only Civic Asset Passport",
        body: "The passport is hash-chained and append-only. New evidence can be added without rewriting history, and later inspection can detect tampering.",
      },
      {
        title: "Deterministic closure checks",
        body: "The verification path is deterministic where it can be, with Gemini used around the evidence rather than as the source of truth.",
      },
    ],
    decisions: [
      {
        title: "Evidence before automation",
        body: "The system records the forensic chain first. Model assistance is layered around that record, not substituted for it.",
      },
      {
        title: "Append, never rewrite",
        body: "The hash-chained passport makes the history itself an audit surface. Honest closures stay inspectable after the fact.",
      },
    ],
    evidence: [
      { value: "0/5", label: "false positives on honest closures (reported)" },
      { value: "0.141s", label: "p95 deterministic latency (reported)" },
    ],
    evidenceLabel: "Reported results",
    evidenceNote:
      "Reported results from the CivicResolve project. They describe deterministic checks around honest closure cases.",
    stack: ["FastAPI", "Gemini", "Next.js 16", "SQLite WAL", "Docker"],
    links: [{ label: "GitHub", href: "https://github.com/arubara2021/civicresolve" }],
  },
  {
    slug: "faultline",
    index: "06",
    name: "Faultline",
    category: "Reliability systems",
    kind: "Engineering build",
    summary: "SRE dependency mapping with revenue blast-radius analysis.",
    tagline: "Incident Impact & Root-Cause Platform",
    intro:
      "Faultline maps microservice dependencies, computes a revenue blast radius with breadth-first search, and writes root-cause summaries with AWS Bedrock.",
    problem:
      "Incidents are usually prioritized by service topology, but business impact gets reconstructed after the fact. Faultline connects dependency structure to revenue exposure before a postmortem is written.",
    approach: [
      {
        title: "Aurora PostgreSQL Serverless v2 through RDS Proxy",
        body: "The platform keeps service and dependency state in Aurora PostgreSQL Serverless v2, accessed through RDS Proxy for connection management.",
      },
      {
        title: "BFS revenue blast radius",
        body: "Breadth-first traversal across the dependency graph computes which revenue surfaces sit downstream of a failing service.",
      },
      {
        title: "Bedrock root-cause summaries",
        body: "AWS Bedrock turns the computed topology and incident context into a root-cause summary for responders.",
      },
    ],
    decisions: [
      {
        title: "Start from the graph",
        body: "Revenue impact is derived from dependency traversal, not from a manually maintained priority list.",
      },
      {
        title: "Keep the database managed",
        body: "Aurora Serverless v2 and RDS Proxy keep the operational surface small while preserving relational querying over topology.",
      },
    ],
    evidence: [
      { value: "BFS", label: "revenue blast-radius traversal" },
      { value: "RDS Proxy", label: "Aurora PostgreSQL Serverless v2 access" },
      { value: "Bedrock", label: "root-cause summaries" },
    ],
    evidenceLabel: "Architecture at a glance",
    stack: ["Next.js 16", "Drizzle ORM", "Aurora Postgres", "AWS Bedrock"],
    links: [{ label: "GitHub", href: "https://github.com/arubara2021/Faultline" }],
  },
  {
    slug: "clarity",
    index: "07",
    name: "Clarity",
    category: "Local-first tools",
    kind: "Engineering build",
    summary: "A local-first concept decoder for dense source material.",
    tagline: "Local-First Concept Decoder",
    intro:
      "Clarity turns dense documents into navigable concept maps while keeping the source material local. PDF.js and IndexedDB hold the working set; React Flow and Dagre make the map legible.",
    problem:
      "Understanding a complex source often means extracting structure from it, but sending an entire document to a hosted service is not always a viable trade. Clarity keeps the document on the device while still producing an explorable map.",
    approach: [
      {
        title: "Local documents, local state",
        body: "PDF.js parses documents in the browser and IndexedDB stores the working state. The source does not need to leave the client to become navigable.",
      },
      {
        title: "Animation-frame flushing over SSE",
        body: "Streamed events are flushed on animation frames so the visual map stays smooth while the model stream arrives.",
      },
      {
        title: "Guarded extraction and graph layout",
        body: "An SSRF-guarded URL extractor handles remote sources. React Flow and Dagre turn concepts into a laid-out, navigable graph.",
      },
    ],
    decisions: [
      {
        title: "Local-first is an architecture, not a tagline",
        body: "Parsing, storage, and the working graph stay on the client. The network is an input boundary, not the default home for source material.",
      },
      {
        title: "Treat URL extraction as an attack surface",
        body: "The extractor guards against SSRF instead of trusting a user-supplied URL.",
      },
    ],
    evidence: [
      { value: "PDF.js", label: "in-browser document parsing" },
      { value: "IndexedDB", label: "local working state" },
      { value: "SSRF-guarded", label: "URL extraction boundary" },
    ],
    evidenceLabel: "Architecture at a glance",
    stack: ["Next.js 16", "React 19", "Vercel AI SDK", "Dexie", "React Flow"],
    links: [{ label: "GitHub", href: "https://github.com/arubara2021/clarity-concept-decoder" }],
  },
  {
    slug: "tamil2braille",
    index: "08",
    name: "tamil2braille",
    category: "Accessibility systems",
    kind: "Engineering build",
    summary: "Bounded-memory Tamil Unicode to BRF conversion.",
    tagline: "Tamil Unicode → Embosser-Ready BRF",
    intro:
      "tamil2braille streams Tamil Unicode documents into embosser-ready BRF files through Liblouis C, keeping memory bounded even on large inputs.",
    problem:
      "Converting a large Tamil document to braille can easily exceed memory limits if the whole file is materialized at once. The converter needs to stay within a predictable memory envelope while producing a valid BRF artifact.",
    approach: [
      {
        title: "Stream through Liblouis",
        body: "The document is processed in a bounded stream through Liblouis C rather than loaded as one in-memory string.",
      },
      {
        title: "Serialize conversion work",
        body: "Concurrency locking protects the Liblouis conversion path when requests overlap.",
      },
      {
        title: "FastAPI delivery",
        body: "A small FastAPI surface accepts documents and returns the generated BRF, with PyMuPDF handling PDF input.",
      },
    ],
    decisions: [
      {
        title: "Bound memory by design",
        body: "Streaming and serialized conversion keep peak memory predictable instead of relying on the input being small.",
      },
      {
        title: "Keep the converter testable",
        body: "The conversion path is covered by tests, including the large-document case that motivated the architecture.",
      },
    ],
    evidence: [
      { value: "16.02 s", label: "23.69 MB, 10,536-page PDF (reported)" },
      { value: "< 200 MB", label: "peak RAM during conversion" },
      { value: "41", label: "tests passing" },
    ],
    evidenceLabel: "Reported results",
    evidenceNote:
      "Reported on a 23.69 MB / 10,536-page PDF: 16.02 seconds under 200 MB peak RAM, with 41 tests passing.",
    stack: ["Python 3.12", "FastAPI", "Liblouis", "PyMuPDF", "Docker"],
    links: [{ label: "GitHub", href: "https://github.com/arubara2021/tamil2braille" }],
  },
];

export const featuredWork = workProjects.filter(
  (project) => project.kind === "Flagship system",
);

export const referenceWork = workProjects.filter(
  (project) => project.kind === "Reference architecture",
);

export const engineeringBuilds = workProjects.filter(
  (project) => project.kind === "Engineering build",
);

export function getWorkProject(slug: string): WorkProject | undefined {
  return workProjects.find((project) => project.slug === slug);
}

export function getNextProject(slug: string): WorkProject {
  const index = workProjects.findIndex((project) => project.slug === slug);
  return workProjects[(index + 1) % workProjects.length];
}

export function getPrevProject(slug: string): WorkProject {
  const index = workProjects.findIndex((project) => project.slug === slug);
  const safeIndex = index === -1 ? 0 : index;
  return workProjects[(safeIndex - 1 + workProjects.length) % workProjects.length];
}

export const verificationSlots = [
  {
    number: "01",
    title: "Structural recon",
    mechanism: "Rust CPG",
    detail:
      "Build a symbol-level, cross-file map of the code before any change is proposed.",
  },
  {
    number: "02",
    title: "Blast radius",
    mechanism: "Cross-file analysis",
    detail:
      "Compute the dependent surface the refactor can touch and fix the boundary of the change.",
  },
  {
    number: "03",
    title: "Characterization",
    mechanism: "Behavior capture",
    detail:
      "Record the current behavior so that 'unchanged' has an executable definition.",
  },
  {
    number: "04",
    title: "Candidate patch",
    mechanism: "Proposed refactor",
    detail:
      "Produce a candidate patch constrained to the computed blast radius.",
  },
  {
    number: "05",
    title: "Pre-scan",
    mechanism: "Deterministic veto",
    detail:
      "Reject unsafe or out-of-scope patches before any model-based reviewer is involved.",
  },
  {
    number: "06",
    title: "Sandbox",
    mechanism: "Bubblewrap",
    detail:
      "Execute the candidate in an isolated environment, away from the host filesystem and network.",
  },
  {
    number: "07",
    title: "pytest",
    mechanism: "Behavioral evidence",
    detail:
      "Run the behavioral suite, including characterization tests, against the isolated patch.",
  },
  {
    number: "08",
    title: "mypy",
    mechanism: "Static evidence",
    detail:
      "Check the type surface. Static failures are evidence against the patch, not a warning to ignore.",
  },
  {
    number: "09",
    title: "Independent review",
    mechanism: "Cross-family verifiers",
    detail:
      "Three independent model families review the patch after deterministic checks have passed.",
  },
  {
    number: "10",
    title: "Reconciliation",
    mechanism: "Evidence agreement",
    detail:
      "Reconcile behavioral, static, and independent verdicts. Disagreement blocks certification.",
  },
  {
    number: "11",
    title: "Audit seal",
    mechanism: "SHA-256 chain",
    detail:
      "Seal the decision into a hash-chained audit log that connects the patch to its evidence.",
  },
] as const;
