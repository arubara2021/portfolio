import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ArrowLeftIcon, ArrowUpRightIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="container-site not-found">
          <p className="eyebrow">
            <span className="not-found-code">404</span>
            <span className="case-section-rule" aria-hidden="true" />
            Route not resolved
          </p>
          <h1 className="page-title">This path does not map to a system.</h1>
          <p className="not-found-copy">
            The page may have moved, the note may be unpublished, or the URL may be
            incomplete.
          </p>

          <div className="not-found-links">
            <Link href="/" className="text-link">
              <ArrowLeftIcon className="size-3.5" />
              <span>Return home</span>
            </Link>
            <Link href="/projects" className="text-link">
              <span>Browse the work</span>
              <ArrowUpRightIcon className="size-3.5" />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
