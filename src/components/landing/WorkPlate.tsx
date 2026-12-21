import { ViewTransition, type CSSProperties } from "react";

type WorkPlateProps = {
  slug: string;
  index: string;
  caption: string;
};

function flowStyle(delay: string, duration: string): CSSProperties {
  return {
    "--flow-delay": delay,
    "--flow-dur": duration,
  } as CSSProperties;
}

function pulseStyle(delay: string): CSSProperties {
  return { "--pulse-delay": delay } as CSSProperties;
}

function cssVar(name: string, value: number): CSSProperties {
  return { [name]: value } as CSSProperties;
}

/* ------------------------------------------------------------------ */
/* ContextOS — retrieval & memory lattice                              */
/* ------------------------------------------------------------------ */

const MEMORY_NODES = [
  { x: 236, y: 52 },
  { x: 292, y: 40 },
  { x: 322, y: 78 },
  { x: 378, y: 50 },
  { x: 406, y: 96 },
  { x: 256, y: 112 },
  { x: 228, y: 170 },
  { x: 298, y: 146 },
  { x: 352, y: 114 },
  { x: 392, y: 162 },
  { x: 330, y: 196 },
  { x: 272, y: 214 },
  { x: 380, y: 214 },
  { x: 416, y: 206 },
] as const;

const MEMORY_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 11],
  [2, 7],
  [7, 8],
  [8, 3],
  [8, 9],
  [7, 10],
  [11, 10],
  [10, 12],
  [9, 12],
  [9, 4],
  [13, 12],
  [13, 9],
];

const MEMORY_SIGNALS = new Set([1, 8, 10]);

const HUB = { x: 150, y: 122 };

const SOURCE_ROUTES = [
  {
    path: "M34 58 H84 L150 122",
    delay: "-0.2s",
    duration: "3.2s",
  },
  {
    path: "M34 122 H150",
    delay: "-1.2s",
    duration: "2.8s",
  },
  {
    path: "M34 186 H84 L150 122",
    delay: "-2.1s",
    duration: "3.2s",
  },
] as const;

const RETRIEVAL_ROUTES = [
  {
    path: `M${HUB.x} ${HUB.y} L${MEMORY_NODES[0].x} ${MEMORY_NODES[0].y}`,
    delay: "-0.5s",
    duration: "3.4s",
  },
  {
    path: `M${HUB.x} ${HUB.y} L${MEMORY_NODES[5].x} ${MEMORY_NODES[5].y}`,
    delay: "-1.6s",
    duration: "3s",
  },
  {
    path: `M${HUB.x} ${HUB.y} L${MEMORY_NODES[6].x} ${MEMORY_NODES[6].y}`,
    delay: "-2.5s",
    duration: "3.1s",
  },
] as const;

const GRAPH_ROUTES = [
  {
    path: `M${MEMORY_NODES[2].x} ${MEMORY_NODES[2].y} L${MEMORY_NODES[7].x} ${MEMORY_NODES[7].y}`,
    delay: "-0.9s",
    duration: "3.3s",
  },
  {
    path: `M${MEMORY_NODES[7].x} ${MEMORY_NODES[7].y} L${MEMORY_NODES[10].x} ${MEMORY_NODES[10].y}`,
    delay: "-1.9s",
    duration: "3.6s",
  },
] as const;

function MemoryLatticePlate() {
  return (
    <svg
      viewBox="0 0 440 240"
      role="presentation"
      focusable="false"
      className="work-plate-svg"
    >
      <defs>
        <pattern
          id="plate-grid-memory"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M22 0H0V22"
            fill="none"
            stroke="var(--line)"
            strokeWidth="0.7"
          />
        </pattern>
      </defs>

      <rect
        width="440"
        height="240"
        fill="url(#plate-grid-memory)"
        className="plate-grid"
      />

      {/* Source routes into the query router */}
      {SOURCE_ROUTES.map((route) => (
        <path key={route.path} d={route.path} className="plate-edge" />
      ))}
      {SOURCE_ROUTES.map((route) => (
        <path
          key={`flow-${route.path}`}
          d={route.path}
          pathLength={100}
          className="plate-flow"
          style={flowStyle(route.delay, route.duration)}
        />
      ))}

      {/* Router to retrieved memory */}
      {RETRIEVAL_ROUTES.map((route) => (
        <path key={route.path} d={route.path} className="plate-edge" />
      ))}

      {/* Memory graph edges */}
      {MEMORY_EDGES.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          className="plate-edge"
          x1={MEMORY_NODES[a].x}
          y1={MEMORY_NODES[a].y}
          x2={MEMORY_NODES[b].x}
          y2={MEMORY_NODES[b].y}
        />
      ))}

      {RETRIEVAL_ROUTES.map((route) => (
        <path
          key={`flow-${route.path}`}
          d={route.path}
          pathLength={100}
          className="plate-flow"
          style={flowStyle(route.delay, route.duration)}
        />
      ))}
      {GRAPH_ROUTES.map((route) => (
        <path
          key={`flow-${route.path}`}
          d={route.path}
          pathLength={100}
          className="plate-flow plate-flow--late"
          style={flowStyle(route.delay, route.duration)}
        />
      ))}

      {/* Source signal markers: vector, lexical, graph */}
      <rect x="23" y="53" width="10" height="10" className="plate-source" />
      <circle cx="28" cy="58" r="1.8" className="plate-source-dot" />
      <path d="M28 115 L35 122 L28 129 L21 122 Z" className="plate-source" />
      <circle cx="28" cy="122" r="1.8" className="plate-source-dot" />
      <circle cx="28" cy="186" r="5.2" className="plate-source" />
      <circle cx="28" cy="186" r="1.8" className="plate-source-dot" />

      {/* Query router hub */}
      <circle cx={HUB.x} cy={HUB.y} r="26" className="plate-hub-shell" />
      <circle cx={HUB.x} cy={HUB.y} r="24" className="plate-hub-pulse" />
      <circle
        cx={HUB.x}
        cy={HUB.y}
        r="24"
        className="plate-hub-pulse"
        style={pulseStyle("-1.7s")}
      />
      <circle
        cx={HUB.x}
        cy={HUB.y}
        r="15"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1"
        opacity="0.7"
      />
      <circle cx={HUB.x} cy={HUB.y} r="6.5" className="plate-hub-core" />
      <path
        className="plate-hub-ticks"
        d={`M${HUB.x} ${HUB.y - 34} V${HUB.y - 26} M${HUB.x} ${
          HUB.y + 26
        } V${HUB.y + 34} M${HUB.x - 34} ${HUB.y} H${HUB.x - 26} M${
          HUB.x + 26
        } ${HUB.y} H${HUB.x + 34}`}
        strokeWidth="1.3"
        fill="none"
      />

      {/* Memory graph nodes */}
      {MEMORY_NODES.map((node, index) => {
        if (MEMORY_SIGNALS.has(index)) {
          return (
            <g key={`${node.x}-${node.y}`}>
              <circle
                cx={node.x}
                cy={node.y}
                r="10.5"
                fill="none"
                stroke="var(--line-strong)"
                strokeWidth="1"
              />
              <circle
                cx={node.x}
                cy={node.y}
                r="10"
                className="plate-signal-ring"
                style={pulseStyle(`${-index * 0.6}s`)}
              />
              <circle
                cx={node.x}
                cy={node.y}
                r="4.5"
                className="plate-node-core"
              />
            </g>
          );
        }
        return (
          <circle
            key={`${node.x}-${node.y}`}
            cx={node.x}
            cy={node.y}
            r="4"
            className="plate-node"
          />
        );
      })}

      {/* Bounded forgetting budget — 20 slots, one decay pass */}
      <path
        className="plate-bracket"
        d="M30 213 H188 M30 209 V217 M188 209 V217"
      />
      {Array.from({ length: 20 }, (_, index) => (
        <rect
          key={index}
          x={30 + index * 8}
          y={221}
          width="6"
          height="5.5"
          className={
            index === 19 ? "plate-slot plate-slot--cap" : "plate-slot"
          }
          style={cssVar("--slot", index)}
        />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* CodeGuardian — verification & audit seal                            */
/* ------------------------------------------------------------------ */

const STAGE_X = Array.from({ length: 11 }, (_, index) => 28 + index * 38.4);

const EVIDENCE_ROWS = [
  {
    y: 96,
    path: "M30 96 H246 L312 134",
    delay: "-0.2s",
    duration: "3.5s",
  },
  {
    y: 134,
    path: "M30 134 H312",
    delay: "-1.35s",
    duration: "3.5s",
  },
  {
    y: 172,
    path: "M30 172 H246 L312 134",
    delay: "-2.5s",
    duration: "3.5s",
  },
] as const;

const STREAM_TICKS = [96, 150, 204] as const;

const SEAL = { x: 338, y: 134 };

const HASH_BLOCKS = Array.from(
  { length: 6 },
  (_, index) => 24 + index * 30,
);

const CARDINAL_MARKS = [
  { x: SEAL.x, y: SEAL.y - 60 },
  { x: SEAL.x, y: SEAL.y + 60 },
  { x: SEAL.x - 60, y: SEAL.y },
  { x: SEAL.x + 60, y: SEAL.y },
] as const;

function VerificationSealPlate() {
  return (
    <svg
      viewBox="0 0 440 240"
      role="presentation"
      focusable="false"
      className="work-plate-svg"
    >
      <defs>
        <pattern
          id="plate-grid-verify"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M22 0H0V22"
            fill="none"
            stroke="var(--line)"
            strokeWidth="0.7"
          />
        </pattern>
      </defs>

      <rect
        width="440"
        height="240"
        fill="url(#plate-grid-verify)"
        className="plate-grid"
      />

      {/* 11-stage verification rail */}
      <line x1="28" y1="38" x2="412" y2="38" className="plate-rail" />
      <line
        x1="28"
        y1="38"
        x2="412"
        y2="38"
        pathLength={100}
        className="plate-rail-packet"
      />
      {STAGE_X.map((x, index) => (
        <rect
          key={x}
          x={x - 4}
          y="34"
          width="8"
          height="8"
          className="plate-stage"
          style={cssVar("--stage", index)}
        />
      ))}

      {/* Independent evidence streams converging on the seal */}
      {EVIDENCE_ROWS.map((row) => (
        <path
          key={`base-${row.y}`}
          d={row.path}
          pathLength={100}
          className="plate-stream"
        />
      ))}
      {EVIDENCE_ROWS.map((row) => (
        <path
          key={`flow-${row.y}`}
          d={row.path}
          pathLength={100}
          className="plate-flow plate-flow--stream"
          style={flowStyle(row.delay, row.duration)}
        />
      ))}
      {EVIDENCE_ROWS.map((row) => (
        <g key={`row-${row.y}`}>
          <rect x="24" y={row.y - 4} width="8" height="8" className="plate-source" />
          <circle cx="28" cy={row.y} r="1.7" className="plate-source-dot" />
          {STREAM_TICKS.map((x) => (
            <circle
              key={`${row.y}-${x}`}
              cx={x}
              cy={row.y}
              r="3.2"
              className="plate-tick"
            />
          ))}
        </g>
      ))}

      {/* Seal */}
      <g>
        <g className="plate-seal-ring">
          <circle
            cx={SEAL.x}
            cy={SEAL.y}
            r="49"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeDasharray="2 7"
          />
        </g>
        <circle
          cx={SEAL.x}
          cy={SEAL.y}
          r="41"
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth="1"
        />
        <circle
          cx={SEAL.x}
          cy={SEAL.y}
          r="29"
          fill="var(--canvas)"
          stroke="var(--ink)"
          strokeWidth="1.3"
        />
        <circle
          cx={SEAL.x}
          cy={SEAL.y}
          r="22"
          fill="none"
          stroke="var(--line)"
          strokeWidth="1"
        />
        <path
          d={`M${SEAL.x - 14} ${SEAL.y} l10 11 l18 -21`}
          pathLength={100}
          className="plate-seal-check"
        />
        {CARDINAL_MARKS.map((mark) => (
          <rect
            key={`${mark.x}-${mark.y}`}
            x={mark.x - 2.5}
            y={mark.y - 2.5}
            width="5"
            height="5"
            fill="var(--accent)"
          />
        ))}
      </g>

      {/* Hash-chained audit trail */}
      {HASH_BLOCKS.map((x, index) => (
        <g key={x}>
          {index < HASH_BLOCKS.length - 1 ? (
            <line
              x1={x + 24}
              y1="208"
              x2={x + 30}
              y2="208"
              className="plate-hash-link"
            />
          ) : null}
          <rect
            x={x}
            y="204"
            width="24"
            height="8"
            className="plate-hash"
            style={cssVar("--hash", index)}
          />
        </g>
      ))}
    </svg>
  );
}

export function WorkPlate({ slug, index, caption }: WorkPlateProps) {
  const isMemory = slug === "contextos";

  return (
    <figure className="work-plate">
      <ViewTransition name={`project-plate-${slug}`} share="morph" default="none">
        <div className="work-plate-frame" aria-hidden="true">
          <div className="work-plate-meta">
            <span>{isMemory ? "3 signals" : "11-stage flow"}</span>
            <span>{isMemory ? "query router" : "audit chain"}</span>
          </div>
          <div className="work-plate-canvas">
            {isMemory ? <MemoryLatticePlate /> : <VerificationSealPlate />}
          </div>
          <div className="work-plate-legend">
            <span>{isMemory ? "memory graph" : "3 streams"}</span>
            <span>{isMemory ? "cap 20 / decay" : "sha-256 seal"}</span>
          </div>
        </div>
      </ViewTransition>
      <figcaption className="work-plate-caption">
        <span>Fig. {index}</span>
        <span>{caption}</span>
      </figcaption>
    </figure>
  );
}
