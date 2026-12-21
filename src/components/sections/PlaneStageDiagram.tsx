import type { CSSProperties } from "react";
import type { RagStage } from "@/content/rag";

export function PlaneStageDiagram({
  id,
  label,
  stages,
}: {
  id: string;
  label: string;
  stages: readonly Pick<RagStage, "number" | "short">[];
}) {
  const rowHeight = 62;
  const height = stages.length * rowHeight + 8;
  const markerId = `rag-${id}-arrow`;

  return (
    <svg
      viewBox={`0 0 320 ${height}`}
      role="img"
      aria-label={`${label} stage diagram`}
      className="w-full"
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 8 8"
          refX="6.5"
          refY="4"
          markerWidth="4.5"
          markerHeight="4.5"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L8 4 L0 8 Z" fill="var(--line-strong)" />
        </marker>
      </defs>
      <g aria-hidden="true">
        {stages.map((stage, index) => {
          const y = 8 + index * rowHeight;
          const stageDelay = `${index * 65}ms`;
          return (
            <g
              key={stage.number}
              className="rag-stage-node"
              style={{ "--stage-delay": stageDelay } as CSSProperties}
            >
              <rect
                x="6"
                y={y}
                width="308"
                height="44"
                rx="5"
                fill="var(--canvas)"
                stroke={index === stages.length - 1 ? "var(--accent)" : "var(--line-strong)"}
                strokeOpacity={index === stages.length - 1 ? 0.65 : 1}
              />
              <rect
                x="12"
                y={y + 12}
                width="24"
                height="20"
                rx="3"
                fill="var(--surface)"
                stroke="var(--line)"
              />
              <text
                x="24"
                y={y + 26}
                textAnchor="middle"
                fill="var(--accent)"
                style={{
                  fontFamily: "var(--font-jetbrains-mono), monospace",
                  fontSize: "9.5px",
                  letterSpacing: "0.04em",
                }}
              >
                {stage.number}
              </text>
              <text
                x="48"
                y={y + 27}
                fill="var(--ink)"
                style={{
                  fontFamily: "var(--font-space-grotesk), sans-serif",
                  fontSize: "13.5px",
                  fontWeight: 500,
                  letterSpacing: "-0.01em",
                }}
              >
                {stage.short}
              </text>
              <circle
                cx="302"
                cy={y + 22}
                r="2.2"
                fill={
                  index === stages.length - 1
                    ? "var(--accent)"
                    : index === 0
                      ? "var(--signal)"
                      : "var(--line-strong)"
                }
              />
              {index < stages.length - 1 ? (
                <line
                  x1="160"
                  y1={y + 44}
                  x2="160"
                  y2={y + 56}
                  stroke="var(--line-strong)"
                  strokeWidth="1"
                  markerEnd={`url(#${markerId})`}
                />
              ) : null}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
