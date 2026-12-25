"use client";

import type { CSSProperties } from "react";

type SceneProps = {
  slug: string;
};

function d(delay: string, dur?: string): CSSProperties {
  return {
    "--pvs-delay": delay,
    ...(dur ? { "--pvs-dur": dur } : {}),
  } as CSSProperties;
}

/* 01 — ContextOS: Decaying Knowledge Constellation */
function ContextOsScene() {
  const nodes = [
    { x: 242, y: 54, r: 5, sig: true },
    { x: 300, y: 38, r: 4, sig: false },
    { x: 356, y: 66, r: 5.5, sig: true },
    { x: 276, y: 108, r: 4, sig: false },
    { x: 334, y: 122, r: 5, sig: true },
    { x: 392, y: 108, r: 3.5, sig: false },
    { x: 246, y: 158, r: 4, sig: false },
    { x: 312, y: 168, r: 4.5, sig: false },
    { x: 376, y: 160, r: 4, sig: false },
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [0, 3], [1, 4], [2, 5],
    [3, 4], [4, 5], [3, 6], [4, 7], [5, 8], [6, 7], [7, 8],
  ];

  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      {/* Three incoming retrieval signals */}
      <path d="M24 58 H96 L152 108" pathLength={100} className="pvs-line-dim" />
      <path d="M24 108 H152" pathLength={100} className="pvs-line-dim" />
      <path d="M24 158 H96 L152 108" pathLength={100} className="pvs-line-dim" />

      <path d="M24 58 H96 L152 108" pathLength={100} className="pvs-packet" style={d("0s", "2.6s")} />
      <path d="M24 108 H152" pathLength={100} className="pvs-packet" style={d("-0.9s", "2.4s")} />
      <path d="M24 158 H96 L152 108" pathLength={100} className="pvs-packet" style={d("-1.7s", "2.8s")} />

      <text x="24" y="48" className="pvs-label">VECTOR</text>
      <text x="24" y="98" className="pvs-label">LEXICAL</text>
      <text x="24" y="148" className="pvs-label">GRAPH</text>

      {/* Router core */}
      <circle cx="152" cy="108" r="24" className="pvs-ring-pulse" style={d("0s", "3s")} />
      <circle cx="152" cy="108" r="14" className="pvs-core" />
      <circle cx="152" cy="108" r="5" className="pvs-dot-accent" />

      {/* Bridge to knowledge graph */}
      <path d="M166 108 L242 54" pathLength={100} className="pvs-packet-soft" style={d("-0.4s", "3.1s")} />
      <path d="M166 108 L276 108" pathLength={100} className="pvs-packet-soft" style={d("-1.1s", "2.9s")} />
      <path d="M166 108 L246 158" pathLength={100} className="pvs-packet-soft" style={d("-2.0s", "3.3s")} />

      {/* Knowledge lattice */}
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a].x}
          y1={nodes[a].y}
          x2={nodes[b].x}
          y2={nodes[b].y}
          className="pvs-line-dim"
        />
      ))}
      {nodes.map((n, i) => (
        <g key={i}>
          {n.sig ? (
            <circle
              cx={n.x}
              cy={n.y}
              r={n.r + 7}
              className="pvs-ring-pulse"
              style={d(`${-i * 0.5}s`, "2.8s")}
            />
          ) : null}
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r}
            className={n.sig ? "pvs-dot-accent" : "pvs-node"}
          />
        </g>
      ))}

      {/* Bounded 20-slot forgetting budget bar */}
      <text x="24" y="196" className="pvs-label">DECAY PASS · CAP 20</text>
      {Array.from({ length: 20 }, (_, i) => (
        <rect
          key={i}
          x={24 + i * 19.6}
          y={204}
          width="14"
          height="6"
          rx="1.5"
          className="pvs-decay-slot"
          style={d(`${i * 0.08}s`, "3.2s")}
        />
      ))}
    </svg>
  );
}

/* 02 — CodeGuardian: Deterministic Sandbox & Audit Seal */
function CodeGuardianScene() {
  const stages = Array.from({ length: 11 }, (_, i) => 28 + i * 38.4);
  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      {/* 11-stage rail */}
      <line x1="28" y1="32" x2="412" y2="32" className="pvs-line-dim" />
      <line x1="28" y1="32" x2="412" y2="32" pathLength={100} className="pvs-packet" style={d("0s", "2.4s")} />
      {stages.map((x, i) => (
        <rect
          key={x}
          x={x - 3.5}
          y="28.5"
          width="7"
          height="7"
          rx="1.5"
          className="pvs-stage-box"
          style={d(`${i * 0.14}s`, "2.4s")}
        />
      ))}

      {/* Bubblewrap sandbox frame */}
      <rect x="34" y="62" width="166" height="106" rx="10" className="pvs-dashed-frame" />
      <text x="48" y="82" className="pvs-label">BUBBLEWRAP SANDBOX</text>
      <rect x="48" y="96" width="138" height="22" rx="4" className="pvs-pill-rect" />
      <text x="58" y="111" className="pvs-mono-sm">pytest · 2,081 pass</text>
      <rect x="48" y="128" width="138" height="22" rx="4" className="pvs-pill-rect" />
      <text x="58" y="143" className="pvs-mono-sm">mypy · strict clean</text>

      {/* Gate connector */}
      <path d="M200 115 H276" pathLength={100} className="pvs-line-dim" />
      <path d="M200 115 H276" pathLength={100} className="pvs-packet" style={d("-0.4s", "1.9s")} />

      {/* Counter-rotating SHA-256 verification seal */}
      <g className="pvs-spin-slow" style={{ transformOrigin: "334px 115px" }}>
        <circle cx="334" cy="115" r="52" className="pvs-seal-dash" />
      </g>
      <g className="pvs-spin-rev" style={{ transformOrigin: "334px 115px" }}>
        <circle cx="334" cy="115" r="41" className="pvs-seal-arc" />
      </g>
      <circle cx="334" cy="115" r="29" className="pvs-core" />
      <path d="M322 115 l9 10 l16 -19" pathLength={100} className="pvs-check-draw" />

      {/* Hash-chain footer */}
      <text x="34" y="196" className="pvs-label">SHA-256 AUDIT CHAIN</text>
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          {i < 5 ? (
            <line x1={34 + i * 64 + 48} y1="206" x2={34 + (i + 1) * 64} y2="206" className="pvs-line-dim" />
          ) : null}
          <rect
            x={34 + i * 64}
            y="200"
            width="48"
            height="12"
            rx="3"
            className="pvs-hash-block"
            style={d(`${i * 0.22}s`, "2.8s")}
          />
        </g>
      ))}
    </svg>
  );
}

/* 03 — Athena: TAOR Orbital Loop & 8-Signal Floor */
function AthenaScene() {
  const quads = [
    { label: "THINK", x: 146, y: 40 },
    { label: "ACT", x: 222, y: 108 },
    { label: "OBSERVE", x: 146, y: 176 },
    { label: "REFLECT", x: 70, y: 108 },
  ];
  const bars = [44, 62, 50, 74, 58, 82, 48, 66];

  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      {/* Orbital TAOR ring */}
      <circle cx="146" cy="108" r="56" className="pvs-line-dim-circle" />
      <g className="pvs-spin-slow" style={{ transformOrigin: "146px 108px" }}>
        <circle cx="146" cy="108" r="56" className="pvs-orbit-arc" />
        <circle cx="202" cy="108" r="5" className="pvs-dot-accent" />
      </g>
      <circle cx="146" cy="108" r="24" className="pvs-core" />
      <text x="146" y="112" textAnchor="middle" className="pvs-label-accent">TAOR</text>

      {quads.map((q) => (
        <text key={q.label} x={q.x} y={q.y} textAnchor="middle" className="pvs-label">
          {q.label}
        </text>
      ))}

      {/* Connecting beam to 8-signal heuristic floor */}
      <path d="M202 108 H258" pathLength={100} className="pvs-packet" style={d("-0.2s", "2.2s")} />

      {/* 8-signal heuristic floor */}
      <text x="266" y="48" className="pvs-label">08-SIGNAL FLOOR</text>
      <line x1="266" y1="158" x2="412" y2="158" className="pvs-line-dim" />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={268 + i * 18}
          y={158 - h}
          width="11"
          height={h}
          rx="2"
          className="pvs-eq-bar"
          style={d(`${i * 0.14}s`, "2s")}
        />
      ))}

      {/* Threshold floor line */}
      <line x1="266" y1="118" x2="412" y2="118" className="pvs-threshold" />
      <text x="266" y="182" className="pvs-mono-sm">SQLite FTS5 + Vector</text>
      <text x="266" y="198" className="pvs-label">EXPLICIT REFUSAL GATE</text>
    </svg>
  );
}

/* 04 — RAG Engineering Playbook: 3-Plane Retrieval Waterfall */
function RagPlaybookScene() {
  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      {/* Three vertical lanes */}
      <rect x="20" y="24" width="118" height="172" rx="8" className="pvs-lane" />
      <rect x="160" y="24" width="120" height="172" rx="8" className="pvs-lane" />
      <rect x="302" y="24" width="118" height="172" rx="8" className="pvs-lane" />

      <text x="79" y="44" textAnchor="middle" className="pvs-label">00–04 INGEST</text>
      <text x="220" y="44" textAnchor="middle" className="pvs-label">05–07 SERVE</text>
      <text x="361" y="44" textAnchor="middle" className="pvs-label">08 CONTROL</text>

      {/* Ingest stages: 00 Intake -> 04 Indexing */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x="36"
          y={58 + i * 24}
          width="86"
          height="14"
          rx="3"
          className="pvs-waterfall-bar"
          style={d(`${i * 0.14}s`, "2.2s")}
        />
      ))}

      {/* Serve funnel: BM25 + Dense -> RRF -> NLI */}
      <path d="M138 78 H172 L220 108" pathLength={100} className="pvs-packet" style={d("0s", "2.1s")} />
      <path d="M138 136 H172 L220 108" pathLength={100} className="pvs-packet" style={d("-0.8s", "2.1s")} />
      <rect x="176" y="90" width="88" height="26" rx="6" className="pvs-core-rect" />
      <text x="220" y="107" textAnchor="middle" className="pvs-label-accent">RRF + RERANK</text>
      <rect x="182" y="128" width="76" height="20" rx="4" className="pvs-pill-rect" />
      <text x="220" y="142" textAnchor="middle" className="pvs-mono-sm">NLI &gt; 98%</text>
      <text x="220" y="166" textAnchor="middle" className="pvs-mono-xs">TTFT &lt; 400 ms</text>

      {/* Control canary wave & rollback meter */}
      <path d="M280 104 H314" pathLength={100} className="pvs-packet" style={d("-0.5s", "1.9s")} />
      <path
        d="M318 122 C332 82, 348 82, 360 112 C372 142, 388 120, 404 94"
        pathLength={100}
        className="pvs-wave-path"
      />
      <text x="361" y="154" textAnchor="middle" className="pvs-mono-sm">&lt; 60 s rollback</text>
      <text x="361" y="174" textAnchor="middle" className="pvs-mono-sm">recall gate &gt; 5%</text>
    </svg>
  );
}

/* 05 — CivicResolve: 6-Link Forensic Passport Chain */
function CivicResolveScene() {
  const links = [
    { x: 46, y: 76, n: "01" },
    { x: 118, y: 76, n: "02" },
    { x: 190, y: 76, n: "03" },
    { x: 262, y: 76, n: "04" },
    { x: 334, y: 76, n: "05" },
    { x: 394, y: 146, n: "06" },
  ];

  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      <text x="24" y="34" className="pvs-label">FORENSIC EVIDENCE CHAIN · APPEND-ONLY</text>

      {/* Chain backbone */}
      <path
        d="M46 76 H334 L394 146 H118"
        pathLength={100}
        className="pvs-line-dim"
      />
      <path
        d="M46 76 H334 L394 146 H118"
        pathLength={100}
        className="pvs-packet"
        style={d("0s", "3s")}
      />

      {links.map((lk, i) => (
        <g key={lk.n}>
          <rect
            x={lk.x - 22}
            y={lk.y - 20}
            width="44"
            height="40"
            rx="8"
            className="pvs-chain-card"
            style={d(`${i * 0.25}s`, "3s")}
          />
          <text x={lk.x} y={lk.y + 4} textAnchor="middle" className="pvs-label-accent">
            {lk.n}
          </text>
        </g>
      ))}

      {/* Civic Asset Passport stamp */}
      <rect x="24" y="132" width="166" height="44" rx="8" className="pvs-core-rect" />
      <text x="38" y="151" className="pvs-label">CIVIC ASSET PASSPORT</text>
      <text x="38" y="166" className="pvs-mono-sm">0/5 false positives · 0.141s</text>

      {/* Vertical scanline */}
      <rect x="24" y="50" width="2" height="146" className="pvs-scanline" />
    </svg>
  );
}

/* 06 — Faultline: BFS Revenue Blast-Radius Ripple */
function FaultlineScene() {
  const ring1 = [
    { x: 158, y: 66 }, { x: 282, y: 66 },
    { x: 158, y: 154 }, { x: 282, y: 154 },
  ];
  const ring2 = [
    { x: 74, y: 48 }, { x: 74, y: 110 }, { x: 74, y: 172 },
    { x: 366, y: 48 }, { x: 366, y: 110 }, { x: 366, y: 172 },
  ];

  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      {/* Expanding BFS blast-radius ripples */}
      <circle cx="220" cy="110" r="34" className="pvs-ripple" style={d("0s", "2.6s")} />
      <circle cx="220" cy="110" r="34" className="pvs-ripple" style={d("-0.86s", "2.6s")} />
      <circle cx="220" cy="110" r="34" className="pvs-ripple" style={d("-1.72s", "2.6s")} />

      {/* Topology edges */}
      {ring1.map((n, i) => (
        <line key={`e1-${i}`} x1="220" y1="110" x2={n.x} y2={n.y} className="pvs-line-dim" />
      ))}
      <line x1={ring1[0].x} y1={ring1[0].y} x2={ring2[0].x} y2={ring2[0].y} className="pvs-line-dim" />
      <line x1={ring1[0].x} y1={ring1[0].y} x2={ring2[1].x} y2={ring2[1].y} className="pvs-line-dim" />
      <line x1={ring1[2].x} y1={ring1[2].y} x2={ring2[2].x} y2={ring2[2].y} className="pvs-line-dim" />
      <line x1={ring1[1].x} y1={ring1[1].y} x2={ring2[3].x} y2={ring2[3].y} className="pvs-line-dim" />
      <line x1={ring1[1].x} y1={ring1[1].y} x2={ring2[4].x} y2={ring2[4].y} className="pvs-line-dim" />
      <line x1={ring1[3].x} y1={ring1[3].y} x2={ring2[5].x} y2={ring2[5].y} className="pvs-line-dim" />

      {/* Hop 2 nodes */}
      {ring2.map((n, i) => (
        <circle
          key={`r2-${i}`}
          cx={n.x}
          cy={n.y}
          r="6"
          className="pvs-hop-node"
          style={d(`${0.8 + i * 0.12}s`, "2.6s")}
        />
      ))}

      {/* Hop 1 nodes */}
      {ring1.map((n, i) => (
        <circle
          key={`r1-${i}`}
          cx={n.x}
          cy={n.y}
          r="8.5"
          className="pvs-hop-node"
          style={d(`${0.3 + i * 0.1}s`, "2.6s")}
        />
      ))}

      {/* Origin failing node */}
      <circle cx="220" cy="110" r="18" className="pvs-core" />
      <text x="220" y="114" textAnchor="middle" className="pvs-label-accent">d=0</text>
      <text x="220" y="204" textAnchor="middle" className="pvs-label">BFS REVENUE BLAST RADIUS</text>
    </svg>
  );
}

/* 07 — Clarity: Local-First Document -> Concept Graph */
function ClarityScene() {
  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      {/* Browser local boundary */}
      <rect x="20" y="20" width="400" height="180" rx="10" className="pvs-dashed-frame" />
      <text x="34" y="38" className="pvs-label">LOCAL · PDF.JS + INDEXEDDB</text>

      {/* Source document page */}
      <rect x="38" y="54" width="96" height="126" rx="6" className="pvs-core-rect" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x="50"
          y={72 + i * 16}
          width={i % 2 === 0 ? 72 : 54}
          height="5"
          rx="2"
          className="pvs-doc-line"
          style={d(`${i * 0.18}s`, "2.4s")}
        />
      ))}

      {/* Streaming extraction paths */}
      <path d="M134 90 C168 90, 174 68, 212 68" pathLength={100} className="pvs-packet" style={d("0s", "2.2s")} />
      <path d="M134 118 H212" pathLength={100} className="pvs-packet" style={d("-0.7s", "2.2s")} />
      <path d="M134 146 C168 146, 174 166, 212 166" pathLength={100} className="pvs-packet" style={d("-1.4s", "2.2s")} />

      {/* Unfolded concept map tree */}
      <rect x="212" y="54" width="76" height="28" rx="6" className="pvs-chain-card" style={d("0s", "2.6s")} />
      <rect x="212" y="104" width="76" height="28" rx="6" className="pvs-chain-card" style={d("0.3s", "2.6s")} />
      <rect x="212" y="152" width="76" height="28" rx="6" className="pvs-chain-card" style={d("0.6s", "2.6s")} />

      <path d="M288 68 L322 92" className="pvs-line-dim" />
      <path d="M288 118 L322 92" className="pvs-line-dim" />
      <path d="M288 118 L322 146" className="pvs-line-dim" />
      <path d="M288 166 L322 146" className="pvs-line-dim" />

      <rect x="322" y="76" width="76" height="30" rx="6" className="pvs-core-rect" />
      <text x="360" y="95" textAnchor="middle" className="pvs-label-accent">NODE A</text>
      <rect x="322" y="130" width="76" height="30" rx="6" className="pvs-core-rect" />
      <text x="360" y="149" textAnchor="middle" className="pvs-label-accent">NODE B</text>
    </svg>
  );
}

/* 08 — tamil2braille: Unicode -> Embossed 6-Dot Braille Matrix */
function Tamil2BrailleScene() {
  const cells = [
    [1, 0, 1, 1, 0, 0],
    [1, 1, 0, 0, 1, 0],
    [0, 1, 1, 1, 0, 1],
    [1, 0, 0, 1, 1, 0],
    [1, 1, 1, 0, 0, 1],
  ];

  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      <text x="24" y="34" className="pvs-label">TAMIL UNICODE</text>
      <text x="308" y="34" className="pvs-label">BRF 6-DOT CELLS</text>

      {/* Tamil source stream */}
      <text x="36" y="102" className="pvs-tamil-glyph" style={d("0s", "2.6s")}>அ</text>
      <text x="72" y="102" className="pvs-tamil-glyph" style={d("0.3s", "2.6s")}>மி</text>
      <text x="110" y="102" className="pvs-tamil-glyph" style={d("0.6s", "2.6s")}>ழ்</text>

      {/* Stream prism */}
      <path d="M138 94 H194" pathLength={100} className="pvs-packet" style={d("0s", "1.8s")} />
      <rect x="194" y="64" width="60" height="60" rx="10" className="pvs-core-rect" />
      <text x="224" y="92" textAnchor="middle" className="pvs-label-accent">C</text>
      <text x="224" y="106" textAnchor="middle" className="pvs-mono-xs">liblouis</text>
      <path d="M254 94 H284" pathLength={100} className="pvs-packet" style={d("-0.6s", "1.8s")} />

      {/* Embossed 2x3 Braille matrices */}
      {cells.map((pattern, ci) => (
        <g key={ci} transform={`translate(${288 + ci * 28}, 70)`}>
          {pattern.map((on, di) => {
            const col = di % 2;
            const row = Math.floor(di / 2);
            return (
              <circle
                key={di}
                cx={col * 11 + 5}
                cy={row * 14 + 8}
                r={on ? 3.8 : 2.8}
                className={on ? "pvs-braille-on" : "pvs-braille-off"}
                style={on ? d(`${ci * 0.16 + di * 0.06}s`, "2.4s") : undefined}
              />
            );
          })}
        </g>
      ))}

      {/* Flat bounded RAM meter */}
      <text x="24" y="168" className="pvs-label">PEAK RAM BOUND · &lt; 200 MB</text>
      <line x1="24" y1="184" x2="416" y2="184" className="pvs-line-dim" />
      <path
        d="M24 194 L72 192 L120 190 L180 191 L240 189 L300 190 L360 188 L416 190"
        pathLength={100}
        className="pvs-wave-path"
      />
      <line x1="24" y1="178" x2="416" y2="178" className="pvs-threshold" />
      <text x="24" y="210" className="pvs-mono-sm">10,536 pages · 16.02 s streamed</text>
    </svg>
  );
}

/* 09 — Verity: Version-Checked Commit -> Outbox -> SHA-256 Ledger */
function VerityScene() {
  const ledger = [
    { id: "#01", hash: "a3f9" },
    { id: "#02", hash: "c71b" },
    { id: "#03", hash: "9e04" },
    { id: "#04", hash: "5d2a" },
    { id: "#05", hash: "f86c" },
  ];

  return (
    <svg viewBox="0 0 440 220" className="pvs-svg" aria-hidden="true">
      {/* Agent row */}
      <text x="24" y="40" className="pvs-label">AGENTS</text>
      {[
        { x: 34, y: 64, label: "A1" },
        { x: 34, y: 92, label: "A2" },
        { x: 34, y: 120, label: "A3" },
      ].map((a, i) => (
        <g key={a.label}>
          <circle cx={a.x} cy={a.y} r="7" className={i === 1 ? "pvs-dot-accent" : "pvs-node"} />
          {i === 1 ? (
            <circle cx={a.x} cy={a.y} r="12" className="pvs-ring-pulse" style={d("0s", "2.8s")} />
          ) : null}
          <text x={a.x + 13} y={a.y + 3} className="pvs-mono-xs">{a.label}</text>
          <path d={`M41 ${a.y} H104`} className="pvs-line-dim" />
          <path
            d={`M41 ${a.y} H104`}
            pathLength={100}
            className="pvs-packet"
            style={d(`${-i * 0.7}s`, "2.4s")}
          />
        </g>
      ))}

      {/* Read-set version check */}
      <rect x="104" y="44" width="110" height="88" rx="8" className="pvs-core-rect" />
      <text x="114" y="61" className="pvs-label-accent">READ-SET</text>
      <text x="114" y="80" className="pvs-mono-xs">user:42   v=7</text>
      <text x="114" y="96" className="pvs-mono-xs">order:9   v=3</text>
      <text x="114" y="112" className="pvs-mono-xs">lock:acct v=1</text>
      <text x="159" y="148" textAnchor="middle" className="pvs-mono-xs">
        mismatch → reject / reconcile
      </text>

      {/* Commit only when every observed key is unchanged */}
      <path d="M214 88 H230" pathLength={100} className="pvs-packet" style={d("-0.2s", "1.8s")} />
      <circle cx="258" cy="88" r="33" className="pvs-ring-pulse" style={d("0s", "3s")} />
      <circle cx="258" cy="88" r="25" className="pvs-core" />
      <text x="258" y="92" textAnchor="middle" className="pvs-label-accent">COMMIT</text>
      <text x="258" y="132" textAnchor="middle" className="pvs-mono-xs">
        all versions match
      </text>

      {/* Transactional outbox */}
      <path d="M283 88 H310" pathLength={100} className="pvs-packet" style={d("-0.8s", "1.9s")} />
      <rect x="310" y="44" width="110" height="88" rx="8" className="pvs-dashed-frame" />
      <text x="365" y="61" textAnchor="middle" className="pvs-label-accent">OUTBOX</text>
      {[
        { y: 82, label: "webhook · hmac" },
        { y: 98, label: "mcp · <up>__<tool>" },
        { y: 114, label: "log · noop" },
      ].map((row, i) => (
        <g key={row.label}>
          <circle
            cx="320"
            cy={row.y - 3}
            r="2.4"
            className="pvs-dot-accent"
            style={d(`${i * 0.2}s`, "2.4s")}
          />
          <text x="328" y={row.y} className="pvs-mono-xs">{row.label}</text>
        </g>
      ))}
      <text x="365" y="148" textAnchor="middle" className="pvs-mono-xs">
        lease · retry · DLQ
      </text>

      {/* Append-only SHA-256 hash chain */}
      <text x="24" y="170" className="pvs-label">SHA-256 LEDGER · APPEND-ONLY</text>
      <path d="M24 194 H410" pathLength={100} className="pvs-packet-soft" style={d("0s", "3s")} />
      {ledger.map((block, i) => (
        <g key={block.id} transform={`translate(${24 + i * 79}, 178)`}>
          <rect width="66" height="30" rx="4" className="pvs-chain-card" />
          <text x="8" y="13" className="pvs-mono-xs">{block.id}</text>
          <text x="8" y="24" className="pvs-mono-xs">{block.hash}</text>
          <circle
            cx="56"
            cy="9"
            r="2.4"
            className="pvs-dot-accent"
            style={d(`${i * 0.18}s`, "2.4s")}
          />
        </g>
      ))}
    </svg>
  );
}

export function ProjectVisualScene({ slug }: SceneProps) {
  switch (slug) {
    case "contextos":
      return <ContextOsScene />;
    case "codeguardian":
      return <CodeGuardianScene />;
    case "athena":
      return <AthenaScene />;
    case "rag-engineering-playbook":
      return <RagPlaybookScene />;
    case "civicresolve":
      return <CivicResolveScene />;
    case "faultline":
      return <FaultlineScene />;
    case "clarity":
      return <ClarityScene />;
    case "tamil2braille":
      return <Tamil2BrailleScene />;
    case "verity":
      return <VerityScene />;
    default:
      return <ContextOsScene />;
  }
}
