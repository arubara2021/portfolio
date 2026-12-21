export const ragPlaybook = {
  title: "High-Scale Production RAG Playbook",
  github: "https://github.com/arubara2021/rag-engineering-playbook",
  intro:
    "A nine-stage reference architecture for retrieval systems that need to be fast, faithful, observable, and reversible under load.",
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
          short: "Parse",
          title: "Modality-aware parsing",
          detail:
            "Parse each input according to its modality instead of flattening everything into plain text.",
        },
        {
          number: "01",
          short: "Clean",
          title: "Reversible noise & injection cleaning",
          detail:
            "Remove noise and injection patterns while preserving a reversible record of what changed.",
        },
        {
          number: "02",
          short: "Chunk",
          title: "Parent-child chunking",
          detail:
            "Maintain document hierarchy through parent-child relationships rather than isolated fixed-size slices.",
        },
        {
          number: "03",
          short: "Embed",
          title: "Late chunking",
          detail:
            "Carry document-level context into the embedding step before chunk boundaries are finalized.",
        },
        {
          number: "04",
          short: "Index",
          title: "Matryoshka, 1-bit & synchronized shards",
          detail:
            "Apply Matryoshka truncation and 1-bit quantization, with BM25/SPLADE and dense shards kept synchronized.",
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
          short: "Cache",
          title: "Tenant-scoped semantic cache",
          detail:
            "A tenant-scoped semantic cache absorbs repeated work below the 5 ms P50 target.",
        },
        {
          number: "06",
          short: "Route",
          title: "Adaptive routing + hybrid retrieval",
          detail:
            "Adaptive routing selects the retrieval path. Hybrid retrieval fuses results with RRF and cross-encoder reranking.",
        },
        {
          number: "07",
          short: "Verify",
          title: "Claim-level NLI verification",
          detail:
            "Each answer claim is checked against retrieved evidence with an NLI verifier, targeting above 98% claim faithfulness.",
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
            "Stage-level attribution and counterfactual replay support signed rollouts. Canary rollback and golden-set recall gates keep regressions contained.",
        },
      ],
    },
  ],
  guardrails: [
    { value: "< 5 ms", label: "P50 semantic cache" },
    { value: "> 98%", label: "NLI claim faithfulness" },
    { value: "< 60 s", label: "Automated canary rollback" },
  ],
  adrs: [
    {
      number: "ADR 01",
      title: "Retrieval is a hybrid system",
      decision:
        "Fuse lexical and dense retrieval with RRF, then rerank with a cross-encoder. No single retrieval mode is trusted on its own.",
    },
    {
      number: "ADR 02",
      title: "Verify at the claim level",
      decision:
        "Treat claim-level NLI faithfulness and golden-set recall as release gates for answer quality, not as post-hoc dashboards.",
    },
    {
      number: "ADR 03",
      title: "Rollouts must be reversible",
      decision:
        "Pair signed rollouts with counterfactual replay, stage attribution, and automated canary rollback so a bad release has a bounded blast radius.",
    },
  ],
} as const;

export type RagPlane = (typeof ragPlaybook.planes)[number];
export type RagStage = RagPlane["stages"][number];
