import type { ReactNode } from "react";
import { AdaptiveSiteChrome } from "@/components/adaptive/AdaptiveSiteChrome";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <AdaptiveSiteChrome>{children}</AdaptiveSiteChrome>;
}
