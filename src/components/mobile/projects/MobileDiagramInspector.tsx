"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { ragPlaybook } from "@/content/rag";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { MobileSheet } from "@/components/mobile/shell/MobileSheet";
import { MOBILE_CURVES, MOBILE_SPRING_SNAPPY } from "@/lib/mobile/motionPresets";

type NodeItem = {
  id: string;
  tag: string;
  title: string;
  summary: string;
  role: string;
};

const CONTEXTOS_NODES: readonly NodeItem[] = [
  {
    id: "store",
    tag: "01 Core",
    title: "CockroachDB Core",
    role: "Transactional state + VECTOR(1024) + provenance edges",
    summary:
      "Relational memory state, high-dimensional embeddings, and graph edges live in a single transactional store to eliminate multi-database consistency drift.",
  },
  {
    id: "vector",
    tag: "02 Signal",
    title: "Vector Recall",
    role: "Cosine similarity retrieval",
    summary:
      "Finds semantically related memories even when exact terminology differs across conversations.",
  },
  {
    id: "lexical",
    tag: "03 Signal",
    title: "Lexical Match",
    role: "Exact ILIKE pattern matching",
    summary:
      "Preserves exact precision for symbol names, filenames, and identifiers that dense embeddings smooth out.",
  },
  {
    id: "graph",
    tag: "04 Signal",
    title: "Graph Expansion",
    role: "Bounded single-hop traversal",
    summary:
      "Expands directly along provenance edges from matched nodes without uncontrolled multi-hop drift.",
  },
  {
    id: "decay",
    tag: "05 Control",
    title: "Decay & Trust Gate",
    role: "Injection suppression + 20-memory cap",
    summary:
      "Filters hostile text before memory persistence and retires stale entries on a budgeted GitHub Actions decay pass.",
  },
];

const ATHENA_NODES: readonly NodeItem[] = [
  {
    id: "think",
    tag: "01 TAOR",
    title: "Think",
    role: "Goal decomposition before tool execution",
    summary:
      "Translates learning queries into explicit source requirements before touching retrieval indexes.",
  },
  {
    id: "act",
    tag: "02 TAOR",
    title: "Act",
    role: "SQLite FTS5 + vector hybrid query",
    summary:
      "Executes local-first hybrid retrieval across indexed documentation corpora with low operational latency.",
  },
  {
    id: "observe",
    tag: "03 TAOR",
    title: "Observe",
    role: "Eight-signal admission floor",
    summary:
      "Rejects weak candidates deterministically using explicit lexical, rank, and overlap heuristics.",
  },
  {
    id: "reflect",
    tag: "04 TAOR",
    title: "Reflect",
    role: "Cross-model support consensus",
    summary:
      "Verifies source grounding across model verdicts and issues an explicit sourced answer or structured refusal.",
  },
];

export function MobileDiagramInspector({
  mode,
}: {
  mode: "contextos" | "athena" | "playbook";
}) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [activePlaneIdx, setActivePlaneIdx] = useState(0);
  const reduce = useHydrationSafeReducedMotion();

  const nodes: readonly NodeItem[] =
    mode === "contextos"
      ? CONTEXTOS_NODES
      : mode === "athena"
        ? ATHENA_NODES
        : (ragPlaybook.planes[activePlaneIdx]?.stages ?? []).map((s) => ({
            id: s.number,
            tag: `Stage ${s.number}`,
            title: s.title,
            role: `${ragPlaybook.planes[activePlaneIdx]?.title ?? ""} · ${s.short}`,
            summary: s.detail,
          }));

  const activeNode = selectedIdx !== null ? nodes[selectedIdx] ?? null : null;

  return (
    <div className="space-y-4">
      {mode === "playbook" ? (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Architecture planes"
        >
          {ragPlaybook.planes.map((plane, idx) => {
            const active = idx === activePlaneIdx;
            return (
              <button
                key={plane.id}
                type="button"
                aria-pressed={active}
                aria-controls="m-diagram-nodes"
                onClick={() => {
                  setActivePlaneIdx(idx);
                  setSelectedIdx(null);
                }}
                className={`m-chip-btn ${active ? "is-active" : ""}`.trim()}
              >
                {active ? (
                  reduce ? (
                    <span className="m-chip-pill-bg" aria-hidden="true" />
                  ) : (
                    <motion.span
                      layoutId="m-plane-pill"
                      transition={MOBILE_SPRING_SNAPPY}
                      className="m-chip-pill-bg"
                      aria-hidden="true"
                    />
                  )
                ) : null}
                <span className="m-chip-text">
                  <span className="m-mono-num mr-1 text-accent">
                    {plane.number}
                  </span>
                  {plane.title}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="m-eyebrow">
        <span className="m-eyebrow-mark" aria-hidden="true" />
        <span>Tap any stage to inspect</span>
      </p>

      {reduce ? (
        <div
          className={`m-node-grid${mode === "playbook" ? " m-node-grid--playbook" : ""}`}
          id="m-diagram-nodes"
        >
          {nodes.map((node, idx) => (
            <button
              key={node.id}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={selectedIdx === idx}
              onClick={() => setSelectedIdx(idx)}
              className={`m-node-btn ${selectedIdx === idx ? "is-active" : ""}`.trim()}
            >
              <span className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium uppercase tracking-wider text-accent">
                {node.tag}
              </span>
              <span className="font-display text-sm font-semibold leading-tight text-ink">
                {node.title}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={mode === "playbook" ? activePlaneIdx : mode}
            className={`m-node-grid${mode === "playbook" ? " m-node-grid--playbook" : ""}`}
            id="m-diagram-nodes"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: MOBILE_CURVES.out }}
          >
            {nodes.map((node, idx) => (
              <button
                key={node.id}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={selectedIdx === idx}
                onClick={() => setSelectedIdx(idx)}
                className={`m-node-btn ${selectedIdx === idx ? "is-active" : ""}`.trim()}
              >
                <span className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium uppercase tracking-wider text-accent">
                  {node.tag}
                </span>
                <span className="font-display text-sm font-semibold leading-tight text-ink">
                  {node.title}
                </span>
              </button>
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      <MobileSheet
        open={activeNode !== null}
        onClose={() => setSelectedIdx(null)}
        eyebrow={activeNode?.tag}
        title={activeNode?.title ?? ""}
      >
        {activeNode ? (
          <div className="space-y-4">
            <p className="rounded-lg border border-line bg-canvas px-3.5 py-2.5 font-sans text-xs font-medium text-accent">
              {activeNode.role}
            </p>
            <p className="text-sm leading-relaxed text-ink">
              {activeNode.summary}
            </p>

            <div className="flex items-center justify-between border-t border-line pt-3">
              <button
                type="button"
                disabled={(selectedIdx ?? 0) <= 0}
                onClick={() =>
                  setSelectedIdx((i) => (i !== null ? Math.max(0, i - 1) : null))
                }
                className="m-scrubber-btn"
              >
                <ArrowLeftIcon className="size-3.5" />
                <span>Previous</span>
              </button>
              <span className="m-mono-num text-xs text-muted">
                {String((selectedIdx ?? 0) + 1).padStart(2, "0")} /{" "}
                {String(nodes.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                disabled={(selectedIdx ?? 0) >= nodes.length - 1}
                onClick={() =>
                  setSelectedIdx((i) =>
                    i !== null ? Math.min(nodes.length - 1, i + 1) : null,
                  )
                }
                className="m-scrubber-btn"
              >
                <span>Next</span>
                <ArrowRightIcon className="size-3.5" />
              </button>
            </div>
          </div>
        ) : null}
      </MobileSheet>
    </div>
  );
}
