import type { SVGProps } from "react";

const base = {
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

/** Work — two offset evidence sheets. */
export function WorkIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <rect x="2.75" y="2.75" width="9.5" height="9.5" rx="0.75" />
      <path d="M7.75 17.25h9.5v-9.5" />
      <path d="M5.5 6.25h4.25M5.5 8.75h2.75" />
    </svg>
  );
}

/** Writing — pen rule. */
export function WritingIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M3.25 16.75h13.5" />
      <path d="M4.75 12.75 11.4 6.1l2.75 2.75-6.65 6.65H4.75v-2.75Z" />
      <path d="m10 7.5 2.5 2.5" />
    </svg>
  );
}

/** About — operator profile. */
export function AboutIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="10" cy="6.5" r="2.75" />
      <path d="M3.75 17c.55-3.25 3-5.25 6.25-5.25s5.7 2 6.25 5.25" />
    </svg>
  );
}

/** Home — the cover sheet. */
export function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M3 9.6 10 3.75l7 5.85v6.4H3V9.6Z" />
      <path d="M8 16v-4.25h4V16" />
    </svg>
  );
}

/** Portfolio — structured system grid. */
export function PortfolioIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="3" width="5.5" height="5.5" rx="0.75" />
      <rect x="11.5" y="3" width="5.5" height="5.5" rx="0.75" />
      <rect x="3" y="11.5" width="5.5" height="5.5" rx="0.75" />
      <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="0.75" />
    </svg>
  );
}

/** Contact — a sealed envelope. */
export function ContactIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <rect x="2.75" y="4.75" width="14.5" height="10.5" rx="0.75" />
      <path d="m3.5 6 6.5 4.75L16.5 6" />
    </svg>
  );
}

/** Scroll cue — a fine downward trace. */
export function TraceDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M10 3.5v13M5.5 12l4.5 4.5 4.5-4.5" />
    </svg>
  );
}
