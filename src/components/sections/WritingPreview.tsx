import Link from "next/link";
import { loadPublishedPosts } from "@/lib/blog/query";
import { estimateReadingTime, formatDate } from "@/lib/blog/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";

export async function WritingPreview() {
  const { posts } = await loadPublishedPosts();
  const latest = posts.slice(0, 3);

  return (
    <section id="writing" className="section-writing">
      <div className="container-site">
        <Reveal variant="subject">
          <div className="section-heading-row">
            <SectionHeading
              eyebrow="Engineering notes"
              title="Thinking in public, with the details intact."
              description="Working notes on retrieval quality, agent verification, memory design, and the places where deterministic guarantees have to hold."
            />
            <Link
              href="/blog"
              className="text-link section-heading-link"
              transitionTypes={["nav-forward"]}
            >
              <span>All notes</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        </Reveal>

        {latest.length > 0 ? (
          <div className="note-list">
            {latest.map((post, index) => {
              const published = post.publishedAt ?? post.createdAt;
              const readingTime = estimateReadingTime(post.content);

              return (
                <Reveal key={post.id} variant="evidence" delay={index * 0.06}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="note-row"
                    transitionTypes={["nav-forward"]}
                  >
                    <span className="note-row-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="note-row-main">
                      <span className="note-row-meta">
                        <time dateTime={published}>{formatDate(published)}</time>
                        <span aria-hidden="true">/</span>
                        <span>{readingTime} min read</span>
                      </span>
                      <span className="note-row-title">{post.title}</span>
                    </span>
                    <ArrowUpRightIcon className="note-row-arrow size-4" />
                  </Link>
                </Reveal>
              );
            })}
          </div>
        ) : (
          <Reveal className="writing-empty" variant="settle" delay={0.06}>
            <p className="writing-empty-label">
              <span className="eyebrow-mark" aria-hidden="true" />
              Notes in preparation
            </p>
            <p className="writing-empty-copy">
              The first engineering notes are being written. Published work will
              appear here with its real date and reading time.
            </p>
            <Link
              href="/blog"
              className="text-link writing-empty-link"
              transitionTypes={["nav-forward"]}
            >
              <span>Visit engineering notes</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}
