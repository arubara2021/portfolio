export const ragPlaybook = {
  title: "High-Scale Production RAG Architecture",
  github: "https://github.com/arubara2021/rag-engineering-playbook",
  intro:
    "A nine-stage reference architecture for retrieval systems engineered from a baseline of five 40-page PDFs to scale to a million concurrent tenants.",
  planes: [
    {
      id: "ingestion",
      number: "01",
      range: "00–04",
      title: "Ingestion Plane",
      summary:
        "Turn heterogeneous source material into synchronized lexical and dense indexes without losing provenance.",
      stages: [
        {
          number: "00",
          short: "Intake",
          title: "Validation and modality routing",
          detail:
            "Validate file types, MIME and content mismatches, size limits, and UTF-8 encoding before routing each accepted file to a modality-specific parser.",
        },
        {
          number: "01",
          short: "Parsing",
          title: "Selective parsing & layout reconstruction",
          detail:
            "Classify document intent once per file, route pages selectively across text, OCR, layout, and multimodal parsers, and reconstruct reading order, heading trees, intact tables, and page plus bounding-box provenance.",
        },
        {
          number: "02",
          short: "Cleaning",
          title: "Reversible noise & injection cleaning",
          detail:
            "Detect cross-page repetition, low-entropy noise, near-duplicates, and hidden injections. Route only flagged blocks through deterministic, statistical, or LLM tiers while logging reversible removals with monotonic offset deltas.",
        },
        {
          number: "03",
          short: "Chunking",
          title: "Parent–child & late chunking",
          detail:
            "Apply intent-driven structural boundaries with a bounded semantic fallback. Pair ~300-token child retrieval units with ~1,500-token parent synthesis payloads, index table summaries beside full payloads, and apply late chunking over long-context token hidden states.",
        },
        {
          number: "04",
          short: "Index",
          title: "Embedding & synchronized indexing",
          detail:
            "Use single-vector embeddings with a gated multi-vector path, Matryoshka truncation, 1-bit binary quantization in RAM, and NVMe rescoring across tenant-tiered HNSW, IVF-PQ, and DiskANN shards beside synchronized BM25 and SPLADE indexes.",
        },
      ],
    },
    {
      id: "serving",
      number: "02",
      range: "05–07",
      title: "Serving Plane",
      summary:
        "Serve the right context under latency pressure, then verify what the answer actually claims.",
      stages: [
        {
          number: "05",
          short: "Cache · Route",
          title: "Cache, understand, and route",
          detail:
            "Check a tenant- and version-scoped semantic cache with a sub-five-millisecond P50 lookup and fast-path bypass. Gate rewriting, expansion, and decomposition to at most four sub-queries, then route across complexity tiers with explicit misroute fallbacks.",
        },
        {
          number: "06",
          short: "Hybrid Retrieval",
          title: "Pushed-down dense + sparse retrieval",
          detail:
            "Execute tenant-filtered dense and sparse searches in parallel, merge with query-aware RRF, rerank the top 30–50 candidates with a calibrated cross-encoder and MMR diversity, and hydrate parent context and intact tables with provenance.",
        },
        {
          number: "07",
          short: "Generation",
          title: "Grounded generation & NLI verification",
          detail:
            "Evaluate context sufficiency and escalate along a bounded ladder from retrieval to full-document read to an extra hop. Verify atomic claims against cited spans with NLI, isolate untrusted context, and enforce per-request and per-tenant token budgets.",
        },
      ],
    },
    {
      id: "control",
      number: "03",
      range: "08",
      title: "Control Loop Plane",
      summary:
        "Make failures observable, attributable, and reversible before they become incidents.",
      stages: [
        {
          number: "08",
          short: "Control",
          title: "Attribution, replay & signed rollouts",
          detail:
            "Trace failures to stages 01–07 and validate them with counterfactual replay. Ship immutable signed bundles with rollback under sixty seconds and cache invalidation, watch drift through silent gates, and fail releases when golden-set recall drops above five percent.",
        },
      ],
    },
  ],
  guardrails: [
    { value: "< 5 ms", label: "Semantic cache lookup · P50 target (P99 < 20 ms)" },
    { value: "< 10 ms", label: "Gate & adaptive router · P50 target (P99 < 30 ms)" },
    { value: "< 25 ms", label: "Hybrid scatter-gather · P50 target (P99 < 80 ms)" },
    { value: "< 400 ms", label: "Fast-path time-to-first-token" },
    { value: "< 80 ms", label: "Claim-level NLI verification per claim" },
    { value: "< 60 s", label: "Automated canary rollback with cache invalidation" },
    { value: "> 98%", label: "NLI claim faithfulness gate" },
    { value: "> 5%", label: "Golden-set recall drop gate fails release" },
  ],
  adrs: [
    {
      number: "ADR-001",
      title: "Why Parent–Child Hierarchical Chunking",
      decision:
        "Retrieve with ~300-token child units while hydrating ~1,500-token parent payloads for synthesis. Table summaries sit alongside full table payloads so structure and surrounding context survive retrieval.",
    },
    {
      number: "ADR-002",
      title: "Why Dual-Channel Hybrid Retrieval",
      decision:
        "Run tenant-filtered dense and sparse searches in parallel, merge them with query-aware RRF, then rerank the top 30–50 candidates with a calibrated cross-encoder. Dense-only misses exact codes; sparse-only misses paraphrases.",
    },
    {
      number: "ADR-003",
      title: "Why Late Chunking via Token-Level Span Pooling",
      decision:
        "Embed long-context token hidden states before pooling spans into chunk representations, preserving cross-sentence coreference and surrounding context that isolated chunk embeddings lose.",
    },
  ],
} as const;

export type RagPlane = (typeof ragPlaybook.planes)[number];
export type RagStage = RagPlane["stages"][number];
