"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/cn";

type SignalKey = "all" | "vector" | "lexical" | "graph";

const SIGNALS: Record<
  SignalKey,
  { label: string; detail: string }
> = {
  all: {
    label: "All signals",
    detail:
      "Relational state, embeddings, and graph edges live together in CockroachDB. All three signals converge at the router before touching decaying memory.",
  },
  vector: {
    label: "Vector",
    detail:
      "Semantic cosine retrieval over VECTOR(1024) embeddings finds conceptually related memories even when terminology differs.",
  },
  lexical: {
    label: "Lexical",
    detail:
      "Exact ILIKE pattern matching catches identifiers, file names, and symbols that dense embeddings often smooth over.",
  },
  graph: {
    label: "Graph",
    detail:
      "Single-hop relational traversal expands from matched memories along provenance edges without runaway multi-hop drift.",
  },
};

const BRANCHES = [
  {
    key: "vector" as const,
    x: 10,
    center: 63,
    label: "Vector",
    tone: "var(--signal)",
    topPath: "M200 84 V110 H63 V140",
    bottomPath: "M63 198 V228 H200 V256",
  },
  {
    key: "lexical" as const,
    x: 147,
    center: 200,
    label: "Lexical",
    tone: "var(--muted)",
    topPath: "M200 84 V140",
    bottomPath: "M200 198 V256",
  },
  {
    key: "graph" as const,
    x: 284,
    center: 337,
    label: "Graph",
    tone: "var(--accent)",
    topPath: "M200 84 V110 H337 V140",
    bottomPath: "M337 198 V228 H200 V256",
  },
] as const;

export function ContextOsDiagram() {
  const [selected, setSelected] = useState<SignalKey>("all");
  const reduce = useHydrationSafeReducedMotion();

  const toggle = (key: "vector" | "lexical" | "graph") => {
    setSelected((current) => (current === key ? "all" : key));
  };

  return (
    <figure className="w-full">
      <div className="diagram-header">
        <span className="eyebrow">Memory flow</span>
        <div className="diagram-pills" role="group" aria-label="Inspect retrieval signal">
          {(["all", "vector", "lexical", "graph"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              aria-pressed={selected === key}
              className={cn("diagram-pill", selected === key && "is-active")}
            >
              {SIGNALS[key].label}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 400 430"
        role="img"
        aria-label="ContextOS memory flow: CockroachDB feeds vector, lexical, and graph retrieval signals into a query router, which reads from and writes to a decaying memory surface."
        className="mt-3 w-full"
      >
        <defs>
          <marker
            id="contextos-arrow"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 Z" fill="var(--line-strong)" />
          </marker>
          <marker
            id="contextos-arrow-active"
            viewBox="0 0 8 8"
            refX="6.5"
            refY="4"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L8 4 L0 8 Z" fill="var(--accent)" />
          </marker>
        </defs>

        <g>
          {/* Base connectors */}
          {BRANCHES.map((branch) => {
            const active = selected === "all" || selected === branch.key;
            const highlighted = selected === branch.key;
            return (
              <g
                key={`paths-${branch.key}`}
                style={{
                  opacity: active ? 1 : 0.25,
                  transition: "opacity 200ms ease",
                }}
              >
                <path
                  d={branch.topPath}
                  fill="none"
                  stroke={highlighted ? "var(--accent)" : "var(--line-strong)"}
                  strokeWidth={highlighted ? 1.4 : 1}
                  markerEnd={
                    highlighted
                      ? "url(#contextos-arrow-active)"
                      : "url(#contextos-arrow)"
                  }
                />
                <path
                  d={branch.bottomPath}
                  fill="none"
                  stroke={highlighted ? "var(--accent)" : "var(--line-strong)"}
                  strokeWidth={highlighted ? 1.4 : 1}
                  markerEnd={
                    highlighted
                      ? "url(#contextos-arrow-active)"
                      : "url(#contextos-arrow)"
                  }
                />
                {!reduce ? (
                  <>
                    <path
                      d={branch.topPath}
                      pathLength={100}
                      className={cn(
                        "diagram-flow",
                        highlighted && "is-highlighted",
                      )}
                    />
                    <path
                      d={branch.bottomPath}
                      pathLength={100}
                      className={cn(
                        "diagram-flow",
                        highlighted && "is-highlighted",
                      )}
                      style={{ animationDelay: "-1.1s" }}
                    />
                  </>
                ) : null}
              </g>
            );
          })}

          <path
            d="M200 318 V350"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.2"
            markerEnd="url(#contextos-arrow-active)"
          />
          {!reduce ? (
            <path
              d="M200 318 V350"
              pathLength={100}
              className="diagram-flow is-highlighted"
              style={{ animationDelay: "-0.6s" }}
            />
          ) : null}

          {/* CockroachDB node */}
          <rect
            x="60"
            y="20"
            width="280"
            height="64"
            rx="6"
            fill="var(--surface)"
            stroke="var(--line-strong)"
          />
          <rect x="60" y="20" width="3" height="64" rx="1.5" fill="var(--accent)" />
          <text
            x="200"
            y="48"
            textAnchor="middle"
            fill="var(--ink)"
            style={{
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontSize: "16px",
              fontWeight: 500,
              letterSpacing: "-0.02em",
            }}
          >
            CockroachDB
          </text>
          <text
            x="200"
            y="66"
            textAnchor="middle"
            fill="var(--muted)"
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "9.5px",
              letterSpacing: "0.04em",
            }}
          >
            relational + VECTOR(1024) + graph
          </text>

          {/* Interactive signal nodes */}
          {BRANCHES.map((branch) => {
            const active = selected === "all" || selected === branch.key;
            const highlighted = selected === branch.key;
            return (
              <g
                key={branch.key}
                onClick={() => toggle(branch.key)}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${branch.label} retrieval signal`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggle(branch.key);
                  }
                }}
                style={{
                  cursor: "pointer",
                  opacity: active ? 1 : 0.35,
                  transition: "opacity 200ms ease",
                }}
              >
                <rect
                  x={branch.x}
                  y="140"
                  width="106"
                  height="58"
                  rx="5"
                  fill="var(--canvas)"
                  stroke={highlighted ? "var(--accent)" : "var(--line-strong)"}
                  strokeWidth={highlighted ? 1.5 : 1}
                />
                <circle
                  cx={branch.center}
                  cy="160"
                  r={highlighted ? 3.5 : 2.5}
                  fill={highlighted ? "var(--accent)" : branch.tone}
                />
                <text
                  x={branch.center}
                  y="181"
                  textAnchor="middle"
                  fill="var(--ink)"
                  style={{
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                    fontSize: "11px",
                    letterSpacing: "0.02em",
                  }}
                >
                  {branch.label}
                </text>
              </g>
            );
          })}

          {/* Query Router */}
          <rect
            x="85"
            y="256"
            width="230"
            height="62"
            rx="6"
            fill="var(--surface)"
            stroke="var(--line-strong)"
          />
          <text
            x="200"
            y="281"
            textAnchor="middle"
            fill="var(--ink)"
            style={{
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontSize: "15px",
              fontWeight: 500,
              letterSpacing: "-0.01em",
            }}
          >
            Query Router
          </text>
          <text
            x="200"
            y="299"
            textAnchor="middle"
            fill="var(--muted)"
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "9.5px",
              letterSpacing: "0.04em",
            }}
          >
            vector + lexical ILIKE + single-hop
          </text>

          {/* Decaying Memory */}
          <rect
            x="85"
            y="350"
            width="230"
            height="76"
            rx="6"
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeOpacity="0.55"
          />
          <rect x="85" y="350" width="3" height="76" rx="1.5" fill="var(--accent)" />
          <text
            x="200"
            y="374"
            textAnchor="middle"
            fill="var(--ink)"
            style={{
              fontFamily: "var(--font-space-grotesk), sans-serif",
              fontSize: "15px",
              fontWeight: 500,
            }}
          >
            Decaying Memory
          </text>
          <text
            x="200"
            y="392"
            textAnchor="middle"
            fill="var(--muted)"
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "9px",
              letterSpacing: "0.03em",
            }}
          >
            max 20 per pass
          </text>
          <text
            x="200"
            y="405"
            textAnchor="middle"
            fill="var(--muted)"
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "9px",
              letterSpacing: "0.03em",
            }}
          >
            reinforced on access
          </text>
        </g>
      </svg>

      <figcaption className="diagram-caption">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={selected}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="block"
          >
            {SIGNALS[selected].detail}
          </motion.span>
        </AnimatePresence>
      </figcaption>
    </figure>
  );
}
