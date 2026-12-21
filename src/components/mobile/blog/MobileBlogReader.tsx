"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode, ViewTransition } from "react";
import { Share2 } from "lucide-react";
import type { BlogPost } from "@/lib/blog/types";
import { formatDate } from "@/lib/blog/utils";
import { siteConfig } from "@/content/site";
import { ArrowLeftIcon } from "@/components/icons";
import {
  MobileHairlineDraw,
  MobileHeroEnter,
  MobileHeroLineReveal,
  MobileRollLink,
} from "@/components/mobile/motion/MobileMotion";
import { pageEnter, pageExit } from "@/lib/view-transitions";

export function MobileBlogReader({
  post,
  published,
  readingTime,
  children,
}: {
  post: BlogPost;
  published: string;
  readingTime: number;
  children: ReactNode;
}) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [readPct, setReadPct] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, Math.round((window.scrollY / scrollable) * 100)));
      setReadPct(pct);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  async function shareOrCopy() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: post.title, text: post.excerpt, url: window.location.href });
        return;
      } catch {
        // Fallback to clipboard copy if dismissed/unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  }

  const minsLeft = Math.max(1, Math.ceil(((100 - readPct) / 100) * readingTime));

  return (
    <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <article className="m-root">
        {/* Live Apple Glass Reading-Time Progress Pill */}
        {readPct > 6 && readPct < 98 ? (
          <div className="m-reader-progress-wrap" aria-hidden="true">
            <span className="m-reader-progress-pill m-mono-num">
              <span className="m-seed-pulse" />
              <span>{minsLeft} min left · {readPct}%</span>
            </span>
          </div>
        ) : null}

        <header className="m-container m-page-hero">
          <div className="mb-3 flex items-center justify-between gap-2">
            <MobileRollLink
              href="/blog"
              label="All notes"
              transitionTypes={["nav-back"]}
              trailing={<ArrowLeftIcon className="size-3.5" />}
            />
            <button
              type="button"
              onClick={shareOrCopy}
              className="m-copy-link gap-1.5"
              aria-live="polite"
            >
              <Share2 className="size-3.5 text-accent" />
              <span>{copiedLink ? "Link copied" : "Share"}</span>
            </button>
          </div>

          <MobileHeroEnter>
            <div className="m-eyebrow">
              <time dateTime={published}>{formatDate(published)}</time>
              <span aria-hidden="true">/</span>
              <span>{readingTime} min read</span>
            </div>

            <MobileHeroLineReveal delay={0.03}>
              <h1 className="m-page-title">{post.title}</h1>
            </MobileHeroLineReveal>
            <p className="m-page-lead">{post.excerpt}</p>

            {post.tags.length > 0 ? (
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                    className="m-fact-pill m-fact-link text-ink"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            ) : null}
          </MobileHeroEnter>
        </header>

        <div className="m-container m-article-body py-6">{children}</div>

        <footer className="m-container pb-6">
          <MobileHairlineDraw className="mb-4" />
          <p className="m-eyebrow">
            <span className="m-eyebrow-mark" aria-hidden="true" />
            <span>End of note · {siteConfig.name}</span>
          </p>
          <p className="mt-2 text-sm text-muted">
            Working on retrieval, verification, or AI memory?{" "}
            <a
              href={`mailto:${siteConfig.email}`}
              className="inline-flex min-h-11 items-center text-ink underline decoration-accent/50 underline-offset-4"
            >
              Send a note
            </a>
            .
          </p>
        </footer>
      </article>
    </ViewTransition>
  );
}
