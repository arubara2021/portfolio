/**
 * Directional page view transitions. Forward moves content left, back moves it
 * right, and untyped (lateral) navigation gets a quiet vertical fade.
 */
export const pageEnter = {
  "nav-forward": "page-from-right",
  "nav-back": "page-from-left",
  default: "page-in",
} as const;

export const pageExit = {
  "nav-forward": "page-to-left",
  "nav-back": "page-to-right",
  default: "page-out",
} as const;
