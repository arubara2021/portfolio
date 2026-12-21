import type { WorkProject } from "@/content/work";

/**
 * Compact architecture glyphs for the home spec-sheet cards. These are
 * static SVGs; the draw-in is a scroll-driven CSS animation with a
 * fully-drawn fallback, so there is no client JavaScript involved.
 */
export function ProjectGlyph({ slug }: { slug: WorkProject["slug"] }) {
  if (slug === "contextos") return <ContextOsGlyph />;
  if (slug === "codeguardian") return <CodeGuardianGlyph />;
  if (slug === "athena") return <AthenaGlyph />;
  return null;
}

function ContextOsGlyph() {
  return (
    <svg
      viewBox="0 0 240 160"
      className="project-glyph"
      aria-hidden="true"
      focusable="false"
    >
      {/* Documents */}
      <g className="glyph-line">
        <rect x="12" y="34" width="14" height="17" rx="1" />
        <rect x="12" y="58" width="14" height="17" rx="1" />
        <rect x="12" y="82" width="14" height="17" rx="1" />
      </g>
      <g className="glyph-line glyph-line-quiet">
        <path pathLength="1" d="M15.5 39.5h7M15.5 43h4.5M15.5 63.5h7M15.5 67h4.5M15.5 87.5h7M15.5 91h4.5" />
      </g>

      {/* Trust boundary + bus */}
      <path pathLength="1" d="M26 67.5h20" className="glyph-line" />
      <g className="glyph-draw glyph-d1">
        <path pathLength="1" d="M46 45v45" className="glyph-line" />
      </g>
      <g className="glyph-node glyph-node-accent">
        <rect x="41" y="60" width="10" height="10" rx="1" />
      </g>

      {/* Memory core */}
      <g className="glyph-draw glyph-d2">
        <path pathLength="1" d="M51 67.5h22" className="glyph-line glyph-line-accent" />
      </g>
      <g className="glyph-node">
        <rect x="73" y="42" width="64" height="51" rx="2" />
      </g>
      <g className="glyph-line glyph-line-quiet">
        <path pathLength="1" d="M73 58h64M73 74h64M94 42v51M115 42v51" />
        <path pathLength="1" d="M79 49h9M100 49h9M79 65h9M100 65h9M79 81h9M100 81h9" />
      </g>

      {/* Retrieval output */}
      <g className="glyph-draw glyph-d3">
        <path pathLength="1" d="M137 67.5h40" className="glyph-line glyph-line-accent" />
      </g>
      <path pathLength="100" d="M51 67.5h126" className="glyph-flow" />
      <g className="glyph-node">
        <rect x="177" y="54" width="27" height="27" rx="2" />
        <circle cx="190.5" cy="67.5" r="2.4" className="glyph-fill-accent" />
      </g>

      {/* Bounded forgetting */}
      <g className="glyph-draw glyph-d2">
        <path pathLength="1" d="M105 93v29h52" className="glyph-line glyph-line-quiet" />
      </g>
      <g className="glyph-node glyph-node-quiet">
        <circle cx="162" cy="122" r="2.6" />
      </g>
      <g className="glyph-draw glyph-d1">
        <path pathLength="1" d="M138 122h21" className="glyph-line glyph-line-quiet" />
      </g>

      {/* Labels */}
      <text x="12" y="24" className="glyph-label">docs</text>
      <text x="73" y="110" className="glyph-label">memory core</text>
      <text x="177" y="47" className="glyph-label glyph-label-accent">assistant</text>
      <text x="183" y="132" className="glyph-label glyph-label-quiet">decay · cap 20</text>
      <text x="41" y="150" className="glyph-label glyph-label-quiet">gate</text>
    </svg>
  );
}

function CodeGuardianGlyph() {
  return (
    <svg
      viewBox="0 0 240 160"
      className="project-glyph"
      aria-hidden="true"
      focusable="false"
    >
      {/* Candidate patch */}
      <g className="glyph-node">
        <rect x="12" y="58" width="28" height="28" rx="2" />
      </g>
      <g className="glyph-line glyph-line-quiet">
        <path pathLength="1" d="M18 65h16M18 70h12M18 75h14" />
      </g>
      <text x="12" y="50" className="glyph-label">patch</text>

      {/* Gate wall */}
      <path pathLength="1" d="M40 72h18" className="glyph-line" />
      <g className="glyph-node glyph-node-accent">
        <rect x="58" y="38" width="56" height="15" rx="1" />
      </g>
      <g className="glyph-node">
        <rect x="58" y="64" width="56" height="15" rx="1" />
        <rect x="58" y="90" width="56" height="15" rx="1" />
      </g>
      <g className="glyph-line glyph-line-quiet">
        <path pathLength="1" d="M64 45.5h28M64 71.5h36M64 97.5h30" />
      </g>
      <g className="glyph-draw glyph-d1">
        <path pathLength="1" d="M114 72h18" className="glyph-line glyph-line-accent" />
      </g>
      <path pathLength="100" d="M40 72h133" className="glyph-flow" />

      {/* Independent verifiers */}
      <g className="glyph-node glyph-node-quiet">
        <circle cx="146" cy="46" r="4" />
        <circle cx="146" cy="72" r="4" />
        <circle cx="146" cy="98" r="4" />
      </g>
      <g className="glyph-draw glyph-d2">
        <path pathLength="1" d="M150 46l18 26M150 72h18M150 98l18-26" className="glyph-line glyph-line-quiet" />
      </g>

      {/* Seal */}
      <g className="glyph-node glyph-node-sealed">
        <circle cx="186" cy="72" r="13" />
        <circle cx="186" cy="72" r="7" />
        <circle cx="186" cy="72" r="2.2" className="glyph-fill-accent" />
      </g>
      <text x="165" y="106" className="glyph-label glyph-label-accent">sha256 seal</text>

      {/* Labels */}
      <text x="58" y="30" className="glyph-label">pre-scan</text>
      <text x="58" y="124" className="glyph-label">sandbox · tests</text>
      <text x="128" y="132" className="glyph-label glyph-label-quiet">3 verifiers</text>
    </svg>
  );
}

function AthenaGlyph() {
  return (
    <svg
      viewBox="0 0 240 160"
      className="project-glyph"
      aria-hidden="true"
      focusable="false"
    >
      {/* Goal */}
      <g className="glyph-node">
        <rect x="12" y="58" width="28" height="28" rx="2" />
      </g>
      <g className="glyph-line glyph-line-quiet">
        <path pathLength="1" d="M18 64h16M18 70h10M18 76h14" />
      </g>
      <text x="12" y="50" className="glyph-label">goal</text>
      <g className="glyph-draw glyph-d1">
        <path pathLength="1" d="M40 72h18" className="glyph-line" />
      </g>

      {/* Lower pipeline */}
      <g className="glyph-node">
        <rect x="56" y="58" width="22" height="28" rx="1" />
        <rect x="86" y="58" width="22" height="28" rx="1" />
      </g>
      <g className="glyph-node glyph-node-accent">
        <rect x="120" y="58" width="26" height="28" rx="1" />
      </g>
      <text x="53" y="101" className="glyph-label">ingest</text>
      <text x="86" y="101" className="glyph-label">rag</text>
      <text x="116" y="101" className="glyph-label glyph-label-accent">floor ×8</text>

      {/* TAOR loop */}
      <g className="glyph-draw glyph-d2">
        <path pathLength="1" d="M144 58V34h58v24" className="glyph-line glyph-line-quiet" />
      </g>
      <g className="glyph-node glyph-node-quiet">
        <circle cx="162" cy="34" r="2.2" />
        <circle cx="182" cy="34" r="2.2" />
        <circle cx="202" cy="34" r="2.2" />
      </g>
      <text x="156" y="23" className="glyph-label glyph-label-quiet">TAOR</text>

      {/* Consensus */}
      <g className="glyph-draw glyph-d3">
        <path pathLength="1" d="M144 72h20" className="glyph-line glyph-line-accent" />
      </g>
      <path pathLength="100" d="M40 72h152" className="glyph-flow" />
      <g className="glyph-node glyph-node-quiet">
        <circle cx="172" cy="58" r="3.4" />
        <circle cx="172" cy="72" r="3.4" />
        <circle cx="172" cy="86" r="3.4" />
      </g>
      <g className="glyph-draw glyph-d3">
        <path pathLength="1" d="M176 58l14 14M176 72h14M176 86l14-14" className="glyph-line glyph-line-quiet" />
      </g>
      <g className="glyph-node">
        <circle cx="198" cy="72" r="6" />
        <circle cx="198" cy="72" r="1.8" className="glyph-fill-accent" />
      </g>

      {/* Sourced output / refusal */}
      <g className="glyph-draw glyph-d2">
        <path pathLength="1" d="M204 72h12l8-14h4" className="glyph-line" />
        <path pathLength="1" d="M204 72h12l8 14h4" className="glyph-line glyph-line-accent" />
      </g>
      <text x="206" y="44" className="glyph-label">sources</text>
      <text x="206" y="112" className="glyph-label glyph-label-accent">refuse</text>
    </svg>
  );
}
