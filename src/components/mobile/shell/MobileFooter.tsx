"use client";

import Link from "next/link";
import { siteConfig, socials } from "@/content/site";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { ArrowUpRightIcon, SocialIcon } from "@/components/icons";

export function MobileFooter() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="m-footer">
      <div className="m-container">
        <p className="m-eyebrow">
          <span className="m-eyebrow-mark" aria-hidden="true" />
          <span>Contact</span>
        </p>
        <h2 className="m-footer-title">Have a systems problem worth solving?</h2>
        <p className="m-footer-copy">
          Open to international AI systems engineering roles and research collaborations.
        </p>

        <div className="m-footer-actions">
          <a
            href={`mailto:${siteConfig.email}`}
            className="m-btn-fill m-btn-fill--primary"
          >
            <span>Email Arun</span>
            <ArrowUpRightIcon className="size-3.5" />
          </a>
          <CopyEmailButton email={siteConfig.email} compact />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${social.label} — ${social.handle}`}
              className="m-social-chip"
            >
              <SocialIcon icon={social.icon} />
              <span>{social.label}</span>
            </a>
          ))}
        </div>

        <div className="m-footer-meta">
          <span>
            © {year} {siteConfig.name}
          </span>
          <Link href="/about" className="m-footer-link text-ink">
            Principles &amp; Stack
          </Link>
        </div>
      </div>
    </footer>
  );
}
