"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition, ViewTransition } from "react";
import { cn } from "@/lib/cn";

export function BlogTagFilter({
  tags,
  activeTag,
}: {
  tags: string[];
  activeTag: string;
}) {
  const router = useRouter();
  const [optimisticTag, setOptimisticTag] = useOptimistic(activeTag);
  const [, startTransition] = useTransition();

  function selectTag(nextTag: string, event: React.MouseEvent<HTMLAnchorElement>) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    const href = nextTag ? `/blog?tag=${encodeURIComponent(nextTag)}` : "/blog";
    startTransition(() => {
      setOptimisticTag(nextTag);
      router.replace(href, { scroll: false });
    });
  }

  return (
    <nav aria-label="Filter notes by tag">
      <ul className="blog-tag-filter">
        <li>
          <Link
            href="/blog"
            scroll={false}
            onClick={(event) => selectTag("", event)}
            className={cn("blog-tag-link", optimisticTag === "" && "is-active")}
            aria-current={optimisticTag === "" ? "page" : undefined}
          >
            <span>All</span>
            {activeTag === "" ? (
              <ViewTransition
                name="blog-tag-underline"
                share="tab-underline"
                default="none"
              >
                <span className="blog-tag-underline" aria-hidden="true" />
              </ViewTransition>
            ) : null}
          </Link>
        </li>
        {tags.map((tag) => {
          const committedActive =
            tag.toLowerCase() === activeTag.toLowerCase();
          const optimisticActive =
            tag.toLowerCase() === optimisticTag.toLowerCase();

          return (
            <li key={tag}>
              <Link
                href={`/blog?tag=${encodeURIComponent(tag)}`}
                scroll={false}
                onClick={(event) => selectTag(tag, event)}
                className={cn("blog-tag-link", optimisticActive && "is-active")}
                aria-current={optimisticActive ? "page" : undefined}
              >
                <span>{tag}</span>
                {committedActive ? (
                  <ViewTransition
                    name="blog-tag-underline"
                    share="tab-underline"
                    default="none"
                  >
                    <span className="blog-tag-underline" aria-hidden="true" />
                  </ViewTransition>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
