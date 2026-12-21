import type { SVGProps } from "react";

/** A restrained local Devpost mark: a bounded "D" for developer projects. */
export function DevpostIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect
        x="2.75"
        y="2.75"
        width="18.5"
        height="18.5"
        rx="4.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 7.25h3.65a4.75 4.75 0 0 1 0 9.5H8v-9.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M11.05 10.2v3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
