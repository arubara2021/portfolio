"use client";

import Link from "next/link";
import { useMemo, useState, ViewTransition } from "react";
import { Search, Rss } from "lucide-react";
import type { BlogPost } from "@/lib/blog/types";
import { useBlogTag } from "@/lib/blog/use-blog-tag";
import { estimateReadingTime, formatDate } from "@/lib/blog/utils";
import { ArrowUpRightIcon } from "@/components/icons";

export function BlogSearchIndex({
  posts,
  tags,
}: {
  posts: readonly BlogPost[];
  tags: readonly string[];
}) {
  const [query, setQuery] = useState("");
  const { activeTag, selectTag } = useBlogTag(tags);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTag =
        !activeTag ||
        post.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase());
      if (!matchesTag) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeTag, posts, query]);

  return (
    <div>
      <div className="blog-index-top mb-6">
        <div className="relative flex-1 max-w-[20rem]">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search essays..."
            aria-label="Search blog posts"
            className="blog-search-input"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => selectTag("")}
            aria-pressed={!activeTag}
            className={`blog-tag-link ${!activeTag ? "is-active" : ""}`.trim()}
          >
            All
          </button>
          {tags.map((tag) => {
            const active = activeTag.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => selectTag(active ? "" : tag)}
                aria-pressed={active}
                className={`blog-tag-link ${active ? "is-active" : ""}`.trim()}
              >
                {tag}
              </button>
            );
          })}
          <a href="/blog/rss.xml" className="blog-rss-link" aria-label="RSS feed">
            <Rss className="size-3.5 text-accent" aria-hidden="true" />
            <span>RSS</span>
          </a>
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="post-list">
          {visible.map((post, index) => {
            const published = post.publishedAt ?? post.createdAt;
            const readingTime = estimateReadingTime(post.content);
            return (
              <ViewTransition key={post.id}>
                <article className="post-row">
                  <p className="post-row-number">{String(index + 1).padStart(2, "0")}</p>
                  <div className="post-row-main">
                    <div className="post-row-meta">
                      <time dateTime={published}>{formatDate(published)}</time>
                      <span aria-hidden="true">·</span>
                      <span>{readingTime} min read</span>
                    </div>
                    <h2 className="post-row-title">
                      <Link href={`/blog/${post.slug}`} transitionTypes={["nav-forward"]}>
                        {post.title}
                      </Link>
                    </h2>
                    <p className="post-row-excerpt">{post.excerpt}</p>
                    {post.tags.length > 0 ? (
                      <ul className="post-row-tags" aria-label="Topics">
                        {post.tags.map((tag) => {
                          const isSelected = activeTag.toLowerCase() === tag.toLowerCase();
                          return (
                            <li key={tag}>
                              <button
                                type="button"
                                onClick={() => selectTag(isSelected ? "" : tag)}
                                aria-pressed={isSelected}
                                className={`post-row-tag-btn ${isSelected ? "is-active" : ""}`.trim()}
                              >
                                {tag}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    ) : null}
                  </div>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="post-row-arrow"
                    aria-label={`Read ${post.title}`}
                    transitionTypes={["nav-forward"]}
                  >
                    <ArrowUpRightIcon className="size-4" />
                  </Link>
                </article>
              </ViewTransition>
            );
          })}
        </div>
      ) : (
        <div className="blog-empty">
          <p className="eyebrow">
            <span className="eyebrow-mark" aria-hidden="true" />
            <span>{query || activeTag ? "No matching notes" : "No published notes yet"}</span>
          </p>
          <h3>
            {query || activeTag
              ? "Nothing matches that filter."
              : "Engineering notes are in draft review."}
          </h3>
          <p>
            {query || activeTag
              ? "Clear your search or select All to view every published post."
              : "Once drafts are reviewed and published from the admin desk, they appear here with reading time, table of contents, and RSS."}
          </p>
          {query || activeTag ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                selectTag("");
              }}
              className="text-link mt-4"
            >
              <span>Clear filters</span>
            </button>
          ) : (
            <Link href="/projects" className="text-link" transitionTypes={["nav-forward"]}>
              <span>Explore the work instead</span>
              <ArrowUpRightIcon className="size-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
