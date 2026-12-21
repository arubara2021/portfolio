import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { MarkdownContent } from "@/components/blog/MarkdownContent";
import { BlogToc, type TocHeading } from "@/components/blog/BlogToc";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { siteConfig } from "@/content/site";
import { loadPublishedPost, loadPublishedPosts } from "@/lib/blog/query";
import { estimateReadingTime, formatDate, slugify } from "@/lib/blog/utils";

function extractTocHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  let inFence = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.trim().startsWith("```")) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const level = match[1].length === 2 ? 2 : 3;
    const text = match[2].replace(/[`*_~]/g, "").trim();
    const id = slugify(text);
    if (id) headings.push({ id, text, level });
  }
  return headings;
}
import { ArrowLeftIcon, ArrowUpRightIcon } from "@/components/icons";
import { AdaptiveView } from "@/components/adaptive/AdaptiveView";
import { MobileBlogReader } from "@/components/mobile/blog/MobileBlogReader";
import { pageEnter, pageExit } from "@/lib/view-transitions";

// Statically rendered and purged on demand by admin mutations (revalidatePath).
export const revalidate = 300;

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const { posts } = await loadPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

const defaultOgImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name} — ${siteConfig.role}`,
};

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await loadPublishedPost(slug);

  if (!post) {
    return {
      title: "Note not found",
      robots: { index: false, follow: false },
    };
  }

  const url = `/blog/${post.slug}`;
  const published = post.publishedAt ?? post.createdAt;
  const description = post.excerpt || siteConfig.description;

  return {
    title: post.title,
    description,
    keywords: post.tags,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description,
      siteName: siteConfig.name,
      publishedTime: published,
      modifiedTime: post.updatedAt,
      authors: [siteConfig.name],
      tags: post.tags,
      images: [defaultOgImage],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      creator: "@AruBaraa",
      images: [defaultOgImage],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const [{ post }, { posts: allPublished }] = await Promise.all([
    loadPublishedPost(slug),
    loadPublishedPosts(),
  ]);

  if (!post) notFound();

  const currentIdx = allPublished.findIndex((item) => item.slug === post.slug);
  const prevPost = currentIdx > 0 ? allPublished[currentIdx - 1] : null;
  const nextPost = currentIdx >= 0 && currentIdx < allPublished.length - 1 ? allPublished[currentIdx + 1] : null;
  const tocHeadings = extractTocHeadings(post.content);

  const published = post.publishedAt ?? post.createdAt;
  const readingTime = estimateReadingTime(post.content);
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: published,
    dateModified: post.updatedAt,
    author: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
    keywords: post.tags.join(", "),
    articleSection: "Engineering Notes",
  };

  const renderedContent = (
    <MarkdownContent className="article-content">{post.content}</MarkdownContent>
  );

  return (
    <>
      <AdaptiveView
        desktop={
          <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <div className="container-site">
        <div className="article-layout">
        <article className="article-shell">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Writing", href: "/blog" },
            { label: post.title },
          ]}
        />

        <header className="article-header">
          <div className="article-meta">
            <time dateTime={published}>{formatDate(published)}</time>
            <span aria-hidden="true">/</span>
            <span>{readingTime} min read</span>
            <span aria-hidden="true">/</span>
            <span>{siteConfig.role}</span>
          </div>

          <h1 className="article-title">{post.title}</h1>
          <p className="article-excerpt">{post.excerpt}</p>

          <div className="article-byline">
            <p>
              By {siteConfig.name}
              {post.tags.length > 0 ? <span>, filed under</span> : null}
            </p>
            {post.tags.length > 0 ? (
              <ul className="article-tags" aria-label="Note tags">
                {post.tags.map((tag) => (
                  <li key={tag}>
                    <Link href={`/blog?tag=${encodeURIComponent(tag)}`}>{tag}</Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </header>

        {renderedContent}

        {prevPost || nextPost ? (
          <nav className="article-siblings" aria-label="Adjacent notes">
            {prevPost ? (
              <Link
                href={`/blog/${prevPost.slug}`}
                className="article-sibling-card"
                transitionTypes={["nav-back"]}
              >
                <span className="article-sibling-label">Previous note</span>
                <span className="article-sibling-title">{prevPost.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {nextPost ? (
              <Link
                href={`/blog/${nextPost.slug}`}
                className="article-sibling-card article-sibling-card--next"
                transitionTypes={["nav-forward"]}
              >
                <span className="article-sibling-label">Next note</span>
                <span className="article-sibling-title">{nextPost.title}</span>
              </Link>
            ) : null}
          </nav>
        ) : null}

        <footer className="article-footer">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-mark" aria-hidden="true" />
              End of note
            </p>
            <p className="article-footer-copy">
              Working on retrieval, agent verification, or AI memory?{" "}
              <a href={`mailto:${siteConfig.email}`}>Send a note</a>.
            </p>
            <a href={`mailto:${siteConfig.email}`} className="text-link">
              <span>{siteConfig.email}</span>
              <ArrowUpRightIcon className="size-3.5" />
            </a>
          </div>
          <Link
            href="/blog"
            className="text-link article-back"
            transitionTypes={["nav-back"]}
          >
            <ArrowLeftIcon className="size-3.5" />
            <span>All notes</span>
          </Link>
        </footer>
      </article>
      <BlogToc headings={tocHeadings} />
      </div>
      </div>
    </ViewTransition>
        }
        mobile={
          <ViewTransition enter={pageEnter} exit={pageExit} default="none">
            <MobileBlogReader
              post={post}
              published={published}
              readingTime={readingTime}
            >
              {renderedContent}
            </MobileBlogReader>
          </ViewTransition>
        }
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
