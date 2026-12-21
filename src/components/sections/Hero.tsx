import Link from "next/link";
import type { CSSProperties } from "react";
import { siteConfig } from "@/content/site";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { SystemsMotif } from "@/components/sections/SystemsMotif";

function heroDelay(delay: string): CSSProperties {
  return { "--hero-delay": delay } as CSSProperties;
}

export function Hero() {
  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="container-site hero-layout">
        <div className="hero-copy">
          <div className="hero-eyebrow" data-hero style={heroDelay("0ms")}>
            <span className="hero-eyebrow-dot" aria-hidden="true" />
            <span>{siteConfig.hero.eyebrow}</span>
            <span className="hero-eyebrow-sep" aria-hidden="true">
              /
            </span>
            <span className="hero-availability">{siteConfig.availability}</span>
          </div>

          <h1
            id="hero-title"
            className="hero-title"
            data-hero
            style={heroDelay("60ms")}
          >
            I build AI systems you can{" "}
            <span className="hero-title-accent">reason about.</span>
          </h1>

          <p className="hero-support" data-hero style={heroDelay("130ms")}>
            {siteConfig.hero.supporting}
          </p>

          <div className="hero-links" data-hero style={heroDelay("190ms")}>
            <Link
              href={siteConfig.hero.primary.href}
              className="action-primary"
              transitionTypes={["nav-forward"]}
            >
              <span>{siteConfig.hero.primary.label}</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
            <Link
              href={siteConfig.hero.secondary.href}
              className="action-text"
              transitionTypes={["nav-forward"]}
            >
              <span>{siteConfig.hero.secondary.label}</span>
              <ArrowUpRightIcon className="size-3.5" />
            </Link>
          </div>
        </div>

        <div className="hero-motif" data-hero style={heroDelay("160ms")}>
          <SystemsMotif />
        </div>
      </div>
    </section>
  );
}
