import Link from "next/link";
import { focusAreas, siteConfig } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRightIcon } from "@/components/icons";

export function AboutPreview() {
  return (
    <section id="about" className="section-about">
      <div className="container-site">
        <div className="about-preview-grid">
          <Reveal className="about-preview-main" variant="evidence" y={14}>
            <SectionHeading
              eyebrow="About"
              title="Engineer first. Evidence always."
            />
            <p className="about-preview-copy">{siteConfig.about.short}</p>
            <p className="about-preview-copy">{siteConfig.about.supporting}</p>
            <Link
              href="/about"
              className="text-link about-preview-link"
              transitionTypes={["nav-forward"]}
            >
              <span>More about my approach</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </Reveal>

          <div className="focus-list-wrap">
            <Reveal variant="frame">
              <p className="eyebrow">
                <span className="eyebrow-mark" aria-hidden="true" />
                Technical focus
              </p>
            </Reveal>
            <ul className="focus-list">
              {focusAreas.map((area, index) => (
                <li key={area.number}>
                  <Reveal className="focus-item" variant="evidence" delay={0.05 + index * 0.05}>
                    <span className="focus-number">{area.number}</span>
                    <span className="focus-main">
                      <span className="focus-label">{area.label}</span>
                      <span className="focus-detail">{area.detail}</span>
                    </span>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
