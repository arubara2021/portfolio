import type { CSSProperties } from "react";

function delay(value: string): CSSProperties {
  return { "--d": value } as CSSProperties;
}

/**
 * A compact, one-shot evidence trace. Every stroke is a plain SVG path —
 * the draw-in is pure CSS, so this stays a server component with no client
 * JavaScript and no looping motion.
 */
export function SystemsMotif() {
  return (
    <figure className="systems-motif">
      <svg
        viewBox="0 0 340 210"
        role="img"
        aria-label="An evidence trace from signal in through retrieve, a bounded memory loop, a deterministic gate, independent verification, and a sealed audit branch."
        className="systems-motif-svg"
      >
        {/* Base architecture — hairlines. */}
        <g className="motif-base">
          <path d="M24 96H106L138 58H214L246 96H300" pathLength="1" />
          <path d="M106 96V150H196V96" pathLength="1" />
          <path d="M196 96V44H300V96" pathLength="1" />
          <path d="M24 96H300" className="motif-axis" />
          <path d="M24 110v-8M106 110v-8M196 110v-8M300 110v-8" className="motif-ticks" />
        </g>

        {/* The verified segment — the only copper trace. */}
        <path
          d="M196 96H300"
          pathLength="1"
          className="motif-trace-accent"
          style={delay("760ms")}
        />

        {/* Continuous signal packet traveling signal.in -> verify -> sealed. */}
        <path
          d="M24 96H106L138 58H214L246 96H300"
          pathLength="100"
          className="motif-signal-packet"
        />

        {/* Drawn-in structural routes. */}
        <path
          d="M24 96H106L138 58H214L246 96H300"
          pathLength="1"
          className="motif-trace"
          style={delay("120ms")}
        />
        <path
          d="M106 96V150H196V96"
          pathLength="1"
          className="motif-trace motif-trace-quiet"
          style={delay("320ms")}
        />
        <path
          d="M196 96V44H300V96"
          pathLength="1"
          className="motif-trace motif-trace-quiet"
          style={delay("460ms")}
        />

        {/* Nodes. */}
        <g className="motif-node" style={delay("60ms")}>
          <circle cx="24" cy="96" r="4.6" />
          <circle cx="24" cy="96" r="1.7" className="motif-fill-accent" />
        </g>
        <g className="motif-node" style={delay("260ms")}>
          <circle cx="106" cy="96" r="3.6" />
        </g>
        <g className="motif-node" style={delay("520ms")}>
          <rect x="144" y="90" width="12" height="12" />
        </g>
        <g className="motif-node" style={delay("680ms")}>
          <circle cx="196" cy="96" r="4.2" />
          <circle cx="196" cy="96" r="1.5" className="motif-fill-accent" />
        </g>
        <g className="motif-node motif-node-sealed" style={delay("900ms")}>
          <circle cx="300" cy="96" r="9.4" className="motif-seal-pulse" />
          <circle cx="300" cy="96" r="9.4" className="motif-seal-ring" />
          <circle cx="300" cy="96" r="4.6" />
          <circle cx="300" cy="96" r="1.8" className="motif-fill-accent" />
        </g>
        <g className="motif-node motif-node-quiet" style={delay("400ms")}>
          <circle cx="150" cy="150" r="2.4" />
          <circle cx="196" cy="44" r="2.4" />
        </g>

        {/* Labels. */}
        <text x="24" y="79" className="motif-label">
          signal.in
        </text>
        <text x="106" y="79" className="motif-label">
          retrieve
        </text>
        <text x="196" y="79" className="motif-label">
          verify
        </text>
        <text x="300" y="79" textAnchor="end" className="motif-label motif-label-accent">
          sealed
        </text>
        <text x="118" y="166" className="motif-label motif-label-quiet">
          memory · bounded
        </text>
        <text x="214" y="32" className="motif-label motif-label-quiet">
          audit · sha256
        </text>
        <text x="150" y="117" textAnchor="middle" className="motif-label motif-label-quiet">
          gate
        </text>
      </svg>
    </figure>
  );
}
