import Link from "next/link";
import { navItems, siteConfig, socials } from "@/content/site";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { ArrowUpRightIcon, SocialIcon } from "@/components/icons";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" className="site-footer">
      <div className="container-site">
        <div className="footer-top">
          <div className="footer-contact">
            <p className="eyebrow">
              <span className="eyebrow-mark" aria-hidden="true" />
              Contact
            </p>
            <h2 className="footer-heading">
              Have a systems problem worth solving?
            </h2>
            <p className="footer-note">
              For conversations about retrieval, agent verification, memory, or
              production AI systems.
            </p>

            <div className="footer-email-row">
              <a href={`mailto:${siteConfig.email}`} className="footer-email">
                {siteConfig.email}
              </a>
              <CopyEmailButton email={siteConfig.email} compact />
            </div>
          </div>

          <div className="footer-profiles">
            <p className="eyebrow">
              <span className="eyebrow-mark" aria-hidden="true" />
              Elsewhere
            </p>
            <ul className="footer-social-list">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="footer-social-link"
                  >
                    <span className="footer-social-label">
                      <SocialIcon icon={social.icon} />
                      <span>{social.label}</span>
                    </span>
                    <span className="footer-social-meta">
                      <span>{social.handle}</span>
                      <ArrowUpRightIcon className="size-3.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <Link
            href="/"
            className="footer-brand"
            aria-label="Arun Kumar — home"
            transitionTypes={["nav-back"]}
          >
            <span className="footer-brand-dot" aria-hidden="true" />
            {siteConfig.brand}
          </Link>

          <nav aria-label="Footer navigation">
            <ul className="footer-nav-list">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="footer-nav-link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <p className="footer-copyright">
            © {year} {siteConfig.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
