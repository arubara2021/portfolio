import type { Metadata } from "next";
import { ViewTransition } from "react";
import { Hero } from "@/components/sections/Hero";
import { ProofStrip } from "@/components/sections/ProofStrip";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { WritingPreview } from "@/components/sections/WritingPreview";
import { AboutPreview } from "@/components/sections/AboutPreview";
import { AdaptiveView } from "@/components/adaptive/AdaptiveView";
import { MobilePortfolio } from "@/components/mobile/portfolio/MobilePortfolio";
import { loadPublishedPosts } from "@/lib/blog/query";
import { siteConfig } from "@/content/site";
import { pageEnter, pageExit } from "@/lib/view-transitions";

// Content is stored in the blog store; admin mutations call revalidatePath(),
// so this page stays statically rendered and refreshes in the background.
export const revalidate = 300;

const description =
  "The full portfolio of Arun Kumar — AI systems engineer building verifiable multi-agent loops, persistent memory layers, and production-grade RAG pipelines.";

export const metadata: Metadata = {
  title: "Portfolio",
  description,
  alternates: { canonical: "/portfolio" },
  openGraph: {
    type: "website",
    url: "/portfolio",
    siteName: siteConfig.name,
    title: "Portfolio — Arun Kumar",
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: `${siteConfig.name} — ${siteConfig.role}`,
      },
    ],
  },
};

export default async function PortfolioPage() {
  const { posts } = await loadPublishedPosts();

  return (
    <AdaptiveView
      desktop={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
          <Hero />
          <ProofStrip />
          <SelectedWork />
          <WritingPreview />
          <AboutPreview />
        </ViewTransition>
      }
      mobile={
        <ViewTransition enter={pageEnter} exit={pageExit} default="none">
          <MobilePortfolio latestPosts={posts.slice(0, 3)} />
        </ViewTransition>
      }
    />
  );
}
