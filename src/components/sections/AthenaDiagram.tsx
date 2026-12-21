"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/cn";

type TaorPhase = "think" | "act" | "observe" | "reflect";

const PHASES: ReadonlyArray<{
  key: TaorPhase;
  label: string;
  x: number;
  y: number;
  tone: string;
  arc: string;
  detail: string;
}> = [
  {
    key: "think",
    label: "Think",
    x: 154,
    y: 62,
    tone: "var(--accent)",
    arc: "M244 81 C278 88 296 103 300 120",
    detail: "Decompose the learning goal into concrete source requirements before querying tools.",
  },
  {
    key: "act",
    label: "Act",
    x: 256,
    y: 122,
    tone: "var(--muted)",
    arc: "M300 158 C289 181 266 196 244 200",
    detail: "Query the local SQLite FTS5 + vector hybrid RAG pipeline for candidate material.",
  },
  {
    key: "observe",
    label: "Observe",
    x: 154,
    y: 182,
    tone: "var(--muted)",
    arc: "M156 200 C134 196 111 181 100 158",
    detail: "Receive only candidates that clear the deterministic eight-signal admission floor.",
  },
  {
    key: "reflect",
    label: "Reflect",
    x: 54,
    y: 122,
    tone: "var(--signal)",
    arc: "M100 120 C104 99 123 84 156 79",
    detail: "Check corpus support across consensus models — emit a sourced path or explicit refusal.",
  },
];

export function AthenaDiagram() {
  const [active, setActive] = useState<TaorPhase>("think");
  const reduce = useReducedMotion();
  const current = PHASES.find((phase) => phase.key === active) ?? PHASES[0];

  return (
    <figure className="w-full">
      <div className="diagram-header">
        <span className="eyebrow">Agent topology</span>
        <div className="diagram-pills" role="group" aria-label="Inspect TAOR phase">
          {PHASES.map((phase) => (
            <button
              key={phase.key}
              type="button"
              onClick={() => setActive(phase.key)}
              aria-pressed={active === phase.key}
              className={cn("diagram-pill", active === phase.key && "is-active")}
            >
              {phase.label}
            </button>
          ))}
        </div>
      </div>

      <svg
        viewBox="0 0 400 500"
        role="img"
        aria-label="Athena agent topology: an autonomous Think, Act, Observe, Reflect controller sits above a deterministic local pipeline of corpus, SQLite FTS5 plus vector retrieval, an eight-signal heuristic floor, and a grounded answer or explicit refusal."
        className="mt-3 w-full"
      >
        <defs>
          <marker
            id="athena-arrow"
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
            id="athena-arrow-active"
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
          <rect
            x="10"
            y="20"
            width="380"
            height="210"
            rx="8"
            fill="var(--surface)"
            stroke="var(--line-strong)"
          />
          <rect x="10" y="20" width="3" height="210" rx="1.5" fill="var(--accent)" />
          <text
            x="28"
            y="42"
            fill="var(--accent)"
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "9px",
              letterSpacing: "0.12em",
            }}
          >
            AUTONOMOUS CONTROLLER
          </text>
          <text
            x="28"
            y="57"
            fill="var(--muted)"
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "9px",
              letterSpacing: "0.04em",
            }}
          >
            think → act → observe → reflect
          </text>

          {PHASES.map((phase) => {
            const isSelected = active === phase.key;
            return (
              <g key={`arc-${phase.key}`}>
                <path
                  d={phase.arc}
                  fill="none"
                  stroke={isSelected ? "var(--accent)" : "var(--line-strong)"}
                  strokeWidth={isSelected ? 1.5 : 1}
                  markerEnd={
                    isSelected
                      ? "url(#athena-arrow-active)"
                      : "url(#athena-arrow)"
                  }
                />
                {!reduce ? (
                  <path
                    d={phase.arc}
                    pathLength={100}
                    className={cn("diagram-flow", isSelected && "is-highlighted")}
                  />
                ) : null}
              </g>
            );
          })}

          {PHASES.map((node) => {
            const isSelected = active === node.key;
            return (
              <g
                key={node.key}
                onClick={() => setActive(node.key)}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${node.label} phase`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActive(node.key);
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width="92"
                  height="36"
                  rx="5"
                  fill="var(--canvas)"
                  stroke={isSelected ? "var(--accent)" : "var(--line-strong)"}
                  strokeWidth={isSelected ? 1.5 : 1}
                />
                <circle
                  cx={node.x + 12}
                  cy={node.y + 12}
                  r={isSelected ? 3 : 2}
                  fill={isSelected ? "var(--accent)" : node.tone}
                />
                <text
                  x={node.x + 46}
                  y={node.y + 23}
                  textAnchor="middle"
                  fill="var(--ink)"
                  style={{
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                    fontSize: "12px",
                    letterSpacing: "0.01em",
                  }}
                >
                  {node.label}
                </text>
              </g>
            );
          })}

          <line
            x1="20"
            y1="252"
            x2="380"
            y2="252"
            stroke="var(--line)"
            strokeWidth="0.8"
          />
          <text
            x="200"
            y="266"
            textAnchor="middle"
            fill="var(--faint)"
            style={{
              fontFamily: "var(--font-jetbrains-mono), monospace",
              fontSize: "8.5px",
              letterSpacing: "0.12em",
            }}
          >
            DETERMINISTIC LOWER PIPELINE
          </text>

          {[
            {
              y: 282,
              title: "Local corpus",
              sub: "documents + curriculum material",
              tone: "var(--signal)",
              focusOn: ["act"] as TaorPhase[],
            },
            {
              y: 338,
              title: "SQLite FTS5 + vector",
              sub: "hybrid retrieval, local-first",
              tone: "var(--signal)",
              focusOn: ["act", "observe"] as TaorPhase[],
            },
            {
              y: 394,
              title: "8-signal heuristic floor",
              sub: "deterministic admission before ranking",
              tone: "var(--accent)",
              focusOn: ["observe"] as TaorPhase[],
            },
            {
              y: 450,
              title: "Grounded answer / explicit refusal",
              sub: "no corpus evidence → no claim",
              tone: "var(--ink)",
              focusOn: ["reflect", "think"] as TaorPhase[],
            },
          ].map((node, index, list) => {
            const emphasized = node.focusOn.includes(active);
            return (
              <g
                key={node.title}
                style={{
                  opacity: emphasized ? 1 : 0.72,
                  transition: "opacity 200ms ease",
                }}
              >
                <rect
                  x="60"
                  y={node.y}
                  width="280"
                  height="46"
                  rx="5"
                  fill="var(--canvas)"
                  stroke={emphasized ? "var(--accent)" : "var(--line-strong)"}
                  strokeWidth={emphasized ? 1.3 : 1}
                />
                <circle cx="76" cy={node.y + 16} r="2.3" fill={node.tone} />
                <text
                  x="91"
                  y={node.y + 21}
                  fill="var(--ink)"
                  style={{
                    fontFamily: "var(--font-space-grotesk), sans-serif",
                    fontSize: "12.5px",
                    fontWeight: 500,
                  }}
                >
                  {node.title}
                </text>
                <text
                  x="91"
                  y={node.y + 35}
                  fill="var(--faint)"
                  style={{
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                    fontSize: "8px",
                    letterSpacing: "0.02em",
                  }}
                >
                  {node.sub}
                </text>
                {index < list.length - 1 ? (
                  <>
                    <path
                      d={`M200 ${node.y + 46} V ${node.y + 56}`}
                      fill="none"
                      stroke="var(--line-strong)"
                      strokeWidth="1"
                      markerEnd="url(#athena-arrow)"
                    />
                    {!reduce && emphasized ? (
                      <path
                        d={`M200 ${node.y + 46} V ${node.y + 56}`}
                        pathLength={100}
                        className="diagram-flow is-highlighted"
                      />
                    ) : null}
                  </>
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>

      <figcaption className="diagram-caption">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={current.key}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE }}
            className="block"
          >
            <strong className="font-mono uppercase tracking-[0.08em] text-[var(--accent)] mr-2">
              {current.label}:
            </strong>
            {current.detail}
          </motion.span>
        </AnimatePresence>
      </figcaption>
    </figure>
  );
}
