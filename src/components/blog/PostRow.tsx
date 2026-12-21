import Link from "next/link";
import type { BlogPost } from "@/lib/blog/types";
import { estimateReadingTime, formatDate } from "@/lib/blog/utils";
import { ArrowUpRightIcon } from "@/components/icons";

export function PostRow({ post, index }: { post: BlogPost; index: number }) {
  const published = post.publishedAt ?? post.createdAt;
  const readingTime = estimateReadingTime(post.content);

  return (
    <article className="post-row">
      <p className="post-row-number">{String(index + 1).padStart(2, "0")}</p>

      <div className="post-row-main">
        <div className="post-row-meta">
          <time dateTime={published}>{formatDate(published)}</time>
          <span aria-hidden="true">/</span>
          <span>{readingTime} min read</span>
        </div>

        <h2 className="post-row-title">
          <Link
            href={`/blog/${post.slug}`}
            transitionTypes={["nav-forward"]}
          >
            {post.title}
          </Link>
        </h2>

        <p className="post-row-excerpt">{post.excerpt}</p>

        {post.tags.length > 0 ? (
          <ul className="post-row-tags" aria-label="Note tags">
            {post.tags.map((tag) => (
              <li key={tag}>
                <Link href={`/blog?tag=${encodeURIComponent(tag)}`}>{tag}</Link>
              </li>
            ))}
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
  );
}
