export function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const NAV_TRANSITION_ICONS = {
  "/portfolio": "portfolio",
  "/projects": "work",
  "/blog": "writing",
  "/about": "about",
} as const;
