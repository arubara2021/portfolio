import Link from "next/link";
import { ExternalLink, LayoutDashboard, LogOut, Plus, ShieldCheck } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { siteConfig } from "@/content/site";

export function AdminHeader() {
  return (
    <header className="border-b border-line bg-canvas">
      <div className="container-site flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3">
        <div className="flex items-center gap-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2.5 font-display text-[0.8125rem] font-semibold tracking-[0.18em] text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <span className="size-1.5 rounded-[1px] bg-accent" aria-hidden="true" />
            {siteConfig.brand}
          </Link>
          <span className="hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
          <span className="hidden items-center gap-1.5 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-faint sm:inline-flex">
            <ShieldCheck aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
            Admin
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label="Admin navigation">
            <ul className="flex flex-wrap items-center gap-1">
              <li>
                <Link
                  href="/admin"
                  className="inline-flex min-h-9 items-center gap-2 rounded-sm px-2.5 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <LayoutDashboard aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/posts/new"
                  className="inline-flex min-h-9 items-center gap-2 rounded-sm px-2.5 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Plus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                  New note
                </Link>
              </li>
              <li>
                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex min-h-9 items-center gap-2 rounded-sm px-2.5 text-xs text-muted transition-colors duration-150 hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <ExternalLink aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
                  View site
                </a>
              </li>
            </ul>
          </nav>

          <span className="mx-0.5 hidden h-4 w-px bg-line sm:block" aria-hidden="true" />
          <ThemeToggle />

          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md border border-line px-2.5 text-xs text-muted transition-colors duration-150 hover:border-line-strong hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <LogOut aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
