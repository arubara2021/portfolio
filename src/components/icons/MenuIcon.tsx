"use client";

import { motion, useReducedMotion } from "motion/react";
import type { SVGProps } from "react";

export function MenuIcon({
  open,
  ...props
}: { open: boolean } & SVGProps<SVGSVGElement>) {
  const reduce = useReducedMotion();

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <motion.path
        initial={false}
        animate={{ d: open ? "M5.25 5.25 18.75 18.75" : "M3.75 8.25h16.5" }}
        transition={reduce ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <motion.path
        initial={false}
        animate={{ d: open ? "M18.75 5.25 5.25 18.75" : "M3.75 15.75h16.5" }}
        transition={reduce ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
