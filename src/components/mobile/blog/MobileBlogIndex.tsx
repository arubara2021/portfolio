"use client";

import Link from "next/link";
import { useMemo, ViewTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import type { BlogPost } from "@/lib/blog/types";
import { useBlogTag } from "@/lib/blog/use-blog-tag";
import { estimateReadingTime, formatDate } from "@/lib/blog/utils";
import { siteConfig } from "@/content/site";
import { ArrowUpRightIcon } from "@/components/icons";
import {
  LinkSpinnerBadge,
  MobileCurtainReveal,
  MobileHeroEnter,
  MobileRollLink,
} from "@/components/mobile/motion/MobileMotion";
import { MOBILE_CURVES, MOBILE_SPRING_SNAPPY } from "@/lib/mobile/motionPresets";
import { AccessibleSplitHeading } from "@/components/mobile/motion/AccessibleSplitHeading";
import { pageEnter, pageExit } from "@/lib/view-transitions";

export function MobileBlogIndex({
  posts,
  tags,
  error,
}: {
  posts: readonly BlogPost[];
  tags: readonly string[];
  error: string | null;
}) {
  const reduce = useHydrationSafeReducedMotion();
  const { activeTag, selectTag } = useBlogTag(tags);

  const visiblePosts = useMemo(() => {
    if (!activeTag) return posts;
    return posts.filter((post) =>
      post.tags.some((tag) => tag.toLowerCase() === activeTag.toLowerCase()),
    );
  }, [activeTag, posts]);

  return (
    <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <div className="m-root">
        <header className="m-container m-page-hero">
          <MobileHeroEnter>
            <p className="m-eyebrow">
              <span className="m-eyebrow-mark" aria-hidden="true" />
              <span>Engineering notes</span>
            </p>
            <AccessibleSplitHeading
              as="h1"
              mode="mount"
              delay={0.04}
              text="Notes from building"
              ariaLabel="Notes from building AI systems."
              suffix={
                <span className="m-serif-italic text-accent"> AI systems.</span>
              }
              className="m-page-title"
            />
            <p className="m-page-lead">
              {posts.length} published {posts.length === 1 ? "note" : "notes"} on
              retrieval quality, agent verification, and deterministic boundaries.
            </p>
          </MobileHeroEnter>
        </header>

        {tags.length > 0 ? (
          <div className="m-sticky-filters">
            <nav className="m-chip-rail" aria-label="Filter notes by tag">
              <button
                type="button"
                onClick={() => selectTag("")}
                aria-pressed={!activeTag}
                className={`m-chip-btn ${!activeTag ? "is-active" : ""}`.trim()}
              >
                {!activeTag ? (
                  reduce ? (
                    <span className="m-chip-pill-bg" aria-hidden="true" />
                  ) : (
                    <motion.span
                      layoutId="m-blog-tag-pill"
                      transition={MOBILE_SPRING_SNAPPY}
                      className="m-chip-pill-bg"
                      aria-hidden="true"
                    />
                  )
                ) : null}
                <span className="m-chip-text">All</span>
              </button>

              {tags.map((tag) => {
                const active = activeTag.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => selectTag(active ? "" : tag)}
                    aria-pressed={active}
                    className={`m-chip-btn ${active ? "is-active" : ""}`.trim()}
                  >
                    {active ? (
                      reduce ? (
                        <span className="m-chip-pill-bg" aria-hidden="true" />
                      ) : (
                        <motion.span
                          layoutId="m-blog-tag-pill"
                          transition={MOBILE_SPRING_SNAPPY}
                          className="m-chip-pill-bg"
                          aria-hidden="true"
                        />
                      )
                    ) : null}
                    <span className="m-chip-text">{tag}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        ) : null}

        <section className="m-container py-5" aria-label="Published notes">
          <p
            className="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            Showing {visiblePosts.length} of {posts.length} notes
            {activeTag ? ` tagged ${activeTag}` : ""}.
          </p>
          {error ? (
            <MobileCurtainReveal variant="frame">
              <div className="rounded-xl border border-line bg-surface p-4">
                <p className="m-eyebrow">Notes unavailable</p>
                <p className="mt-2 text-sm text-muted">
                  Published notes could not be loaded right now.
                </p>
              </div>
            </MobileCurtainReveal>
          ) : visiblePosts.length > 0 ? (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {visiblePosts.map((post, idx) => {
                  const published = post.publishedAt ?? post.createdAt;
                  const readTime = estimateReadingTime(post.content);
                  return (
                    <motion.div
                      key={post.id}
                      layout={!reduce}
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: {
                          duration: reduce ? 0.12 : 0.22,
                          delay: reduce ? 0 : Math.min(idx, 4) * 0.02,
                          ease: MOBILE_CURVES.out,
                        },
                      }}
                      exit={{
                        opacity: 0,
                        scale: reduce ? 1 : 0.97,
                        transition: { duration: 0.12, delay: 0, ease: MOBILE_CURVES.out },
                      }}
                    >
                      <Link
                        href={`/blog/${post.slug}`}
                        transitionTypes={["nav-forward"]}
                        className="m-archive-card"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="m-eyebrow">
                            <span>{String(idx + 1).padStart(2, "0")}</span>
                            <span aria-hidden="true">/</span>
                            <time dateTime={published}>{formatDate(published)}</time>
                          </span>
                          <span className="m-mono-num text-[length:var(--text-micro,0.75rem)] font-medium text-accent">
                            {readTime} min read
                          </span>
                        </div>

                        <h2 className="font-display text-lg font-semibold leading-snug text-ink">
                          {post.title}
                        </h2>

                        <p className="text-sm leading-relaxed text-muted">
                          {post.excerpt}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap gap-1.5">
                            {post.tags.slice(0, 3).map((tag) => (
                              <span key={tag} className="m-fact-pill">
                                {tag}
                              </span>
                            ))}
                          </div>
                          <span className="inline-flex items-center gap-1.5 text-accent">
                            <LinkSpinnerBadge />
                            <ArrowUpRightIcon className="size-3.5" />
                          </span>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          ) : (
            <MobileCurtainReveal variant="frame" delay={0.04}>
              <div className="rounded-xl border border-line bg-surface p-4">
                <p className="m-eyebrow">
                  <span className="m-eyebrow-mark" aria-hidden="true" />
                  <span>{activeTag ? "No matching notes" : "No published notes yet"}</span>
                </p>
                <p className="mt-2 text-sm text-muted">
                  {activeTag
                    ? `No notes are tagged "${activeTag}".`
                    : `Written by ${siteConfig.name} — the first engineering note is in preparation.`}
                </p>
                <div className="mt-3">
                  <MobileRollLink
                    href={activeTag ? "/blog" : "/projects"}
                    label={activeTag ? "Clear filter" : "Explore the work instead"}
                    trailing={<ArrowUpRightIcon className="size-3.5" />}
                  />
                </div>
              </div>
            </MobileCurtainReveal>
          )}
        </section>
      </div>
    </ViewTransition>
  );
}
