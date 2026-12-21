import type { Metadata } from "next";
import { ViewTransition } from "react";
import { BlogSearchIndex } from "@/components/blog/BlogSearchIndex";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { siteConfig } from "@/content/site";
import { loadPublishedPosts } from "@/lib/blog/query";
import { collectTags } from "@/lib/blog/utils";
import { AdaptiveView } from "@/components/adaptive/AdaptiveView";
import { MobileBlogIndex } from "@/components/mobile/blog/MobileBlogIndex";
import { pageEnter, pageExit } from "@/lib/view-transitions";

// Tag filtering happens client-side; the index itself is statically rendered
// and refreshed on demand when posts are published or edited in admin.
export const revalidate = 300;

const journalDescription =
  "Engineering notes by Arun Kumar on retrieval quality, agent verification, AI memory, and production RAG systems.";

export const metadata: Metadata = {
  title: "Engineering Notes",
  description: journalDescription,
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "Engineering Notes — Arun Kumar",
    description: journalDescription,
    siteName: siteConfig.name,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.role}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Engineering Notes — Arun Kumar",
    description: journalDescription,
    creator: "@AruBaraa",
    images: ["/og.png"],
  },
};

export default async function BlogIndexPage() {
  const { posts, error } = await loadPublishedPosts();
  const tags = collectTags(posts);

  return (
    <AdaptiveView
      desktop={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
      <div className="container-site">
      <header className="page-hero">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Writing" }]} />
        <div className="page-hero-grid">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-mark" aria-hidden="true" />
              Engineering notes
            </p>
            <h1 className="page-title">Notes from building AI systems.</h1>
          </div>
          <div className="page-hero-copy">
            <p>
              Working notes on retrieval quality, agent verification, persistent
              memory, and the places where deterministic guarantees have to hold.
            </p>
            <p className="page-hero-meta">
              {posts.length} published {posts.length === 1 ? "note" : "notes"}{" "}
              <span aria-hidden="true">/</span> written by {siteConfig.name}
            </p>
          </div>
        </div>
      </header>

      <section className="blog-index" aria-labelledby="notes-heading">
        <h2 id="notes-heading" className="sr-only">
          Blog essays
        </h2>

        {error ? (
          <div className="blog-empty">
            <p className="eyebrow">
              <span className="eyebrow-mark" aria-hidden="true" />
              Notes unavailable
            </p>
            <h3>Published notes could not be loaded right now.</h3>
            <p>Please try again shortly.</p>
          </div>
        ) : (
          <BlogSearchIndex posts={posts} tags={tags} />
        )}
      </section>
      </div>
    </ViewTransition>
      }
      mobile={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
          <MobileBlogIndex posts={posts} tags={tags} error={error} />
        </ViewTransition>
      }
    />
  );
}
