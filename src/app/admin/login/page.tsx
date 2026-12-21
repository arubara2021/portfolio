import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole, ShieldCheck, TriangleAlert } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAuthConfigurationError, isAdminAuthenticated } from "@/lib/auth";
import { siteConfig } from "@/content/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  const configurationError = getAuthConfigurationError();

  return (
    <main id="main" className="flex min-h-screen flex-col bg-canvas">
      <div className="container-site flex min-h-16 items-center justify-between border-b border-line">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-display text-[0.8125rem] font-semibold tracking-[0.18em] text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <span className="size-1.5 rounded-[1px] bg-accent" aria-hidden="true" />
          {siteConfig.brand}
        </Link>
        <Link
          href="/"
          className="group inline-flex min-h-9 items-center gap-2 text-xs text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
            strokeWidth={1.8}
          />
          Back to site
        </Link>
      </div>

      <div className="container-site grid flex-1 items-center gap-12 py-12 lg:grid-cols-[0.88fr_1.12fr] lg:gap-24 lg:py-20">
        <div>
          <p className="eyebrow flex items-center gap-2.5">
            <span className="text-accent">/</span>
            Protected access
          </p>
          <h1 className="mt-6 max-w-lg font-display text-4xl font-medium leading-[1.02] tracking-[-0.05em] text-ink sm:text-5xl lg:text-[3.5rem]">
            The systems desk is private.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-muted">
            This area controls the engineering journal. Sign in to write, preview, publish, or
            remove notes from the public site.
          </p>

          <ul className="mt-8 grid max-w-sm gap-3 border-t border-line pt-6">
            <li className="flex items-start gap-3 text-sm leading-6 text-muted">
              <ShieldCheck
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-signal"
                strokeWidth={1.7}
              />
              Server-guarded mutations. Every write action checks the session again.
            </li>
            <li className="flex items-start gap-3 text-sm leading-6 text-muted">
              <LockKeyhole
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-signal"
                strokeWidth={1.7}
              />
              HMAC-signed, HttpOnly cookie with a strict same-site policy.
            </li>
          </ul>
        </div>

        <div className="w-full max-w-md lg:justify-self-end">
          <div className="border border-line bg-surface p-6 sm:p-8">
            <p className="eyebrow">Admin sign in</p>
            <h2 className="mt-4 font-display text-2xl font-medium tracking-[-0.03em] text-ink">
              Continue to the journal desk.
            </h2>

            {configurationError ? (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 border border-accent/40 bg-accent/5 p-3.5"
              >
                <TriangleAlert
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-accent"
                  strokeWidth={1.8}
                />
                <div>
                  <p className="text-xs font-medium text-ink">Authentication is not ready</p>
                  <p className="mt-1 text-xs leading-5 text-muted">{configurationError}</p>
                </div>
              </div>
            ) : null}

            <LoginForm disabled={Boolean(configurationError)} />
          </div>

          <p className="mt-4 text-center font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint">
            {siteConfig.role}
          </p>
        </div>
      </div>
    </main>
  );
}
