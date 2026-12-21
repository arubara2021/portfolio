export const aboutContent = {
  intro:
    "I'm an AI systems engineer who works on the part of AI that has to survive contact with production: memory, retrieval, verification, and the deterministic boundaries around autonomy.",
  paragraphs: [
    "My work starts from a simple premise: model confidence is not evidence. A system that cannot show what it retrieved, what it changed, or why it stopped is not ready to be trusted with consequential work. I build the missing evidence surface around the model rather than asking the model to be more certain.",
    "That usually means treating an AI product as a set of systems: a retrieval layer with retrieval-quality gates, a memory layer with forgetting and provenance, an agent loop with hard stops, and an audit trail that outlives the session. The model is one component. The architecture is what makes it legible.",
    "The projects on this site are independent engineering builds. Each one starts with a failure mode that probabilistic reasoning alone cannot close, then works outward to the smallest deterministic boundary that makes the behavior inspectable.",
  ],
  principles: [
    {
      number: "01",
      title: "Evidence over confidence",
      body: "A plausible answer is not a verified answer. I design around observable evidence: test results, retrieval provenance, claim-level support, and audit records.",
    },
    {
      number: "02",
      title: "Hard stops where they matter",
      body: "Autonomy needs boundaries that do not depend on the model agreeing with them. A deterministic veto is more useful than another layer of review.",
    },
    {
      number: "03",
      title: "Measure the failure mode",
      body: "Retrieval quality, faithfulness, latency, and rollback time are system properties. If a behavior matters, it should be measurable and attributable.",
    },
    {
      number: "04",
      title: "Leave the system legible",
      body: "The operator should be able to see what happened and why. Dense internal state is acceptable; opaque external behavior is not.",
    },
  ],
} as const;
