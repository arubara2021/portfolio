"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { navItems, siteConfig, socials } from "@/content/site";
import {
  AboutIcon,
  ArrowUpRightIcon,
  MenuIcon,
  PortfolioIcon,
  SocialIcon,
  WorkIcon,
  WritingIcon,
} from "@/components/icons";
import { EASE_DRAWER } from "@/lib/motion";
import { isActiveRoute } from "@/lib/nav";

const iconMap = {
  "/portfolio": PortfolioIcon,
  "/projects": WorkIcon,
  "/blog": WritingIcon,
  "/about": AboutIcon,
} as const;

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = () =>
      Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    const frame = window.requestAnimationFrame(() => {
      focusables()[0]?.focus();
    });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        window.requestAnimationFrame(() => buttonRef.current?.focus());
        return;
      }

      if (event.key !== "Tab") return;

      const items = focusables();
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="mobile-nav-root">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
        className="mobile-menu-button"
      >
        <MenuIcon open={open} />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{
              clipPath: reduce ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
            }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{
              clipPath: reduce ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
              transition: { duration: reduce ? 0 : 0.22, ease: EASE_DRAWER },
            }}
            transition={{ duration: reduce ? 0 : 0.28, ease: EASE_DRAWER }}
            className="mobile-nav-panel"
          >
            <div className="container-site mobile-nav-inner">
              <div className="mobile-nav-meta">
                <p className="eyebrow">
                  <span className="eyebrow-mark" aria-hidden="true" />
                  Navigation
                </p>
                <p className="mobile-nav-hint">Escape to close</p>
              </div>

              <nav aria-label="Mobile navigation">
                <ul className="mobile-nav-list">
                  {navItems.map((item, index) => {
                    const active = isActiveRoute(pathname, item.href);
                    const Icon = iconMap[item.href as keyof typeof iconMap];
                    return (
                      <li key={item.href} className="mobile-nav-item">
                        <Link
                          href={item.href}
                          onClick={close}
                          aria-current={active ? "page" : undefined}
                          className="mobile-nav-link"
                        >
                          <span className="mobile-nav-index">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span>{item.label}</span>
                          {Icon ? (
                            <Icon
                              aria-hidden="true"
                              className="mobile-nav-arrow size-[1.15rem]"
                            />
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                  <li className="mobile-nav-item">
                    <a
                      href="#contact"
                      onClick={close}
                      className="mobile-nav-link mobile-nav-contact"
                    >
                      <span className="mobile-nav-index">
                        {String(navItems.length + 1).padStart(2, "0")}
                      </span>
                      <span>Contact</span>
                      <ArrowUpRightIcon
                        aria-hidden="true"
                        className="mobile-nav-arrow size-[1.05rem]"
                      />
                    </a>
                  </li>
                </ul>
              </nav>

              <div className="mobile-nav-footer">
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="mobile-nav-email"
                >
                  {siteConfig.email}
                </a>
                <ul className="mobile-nav-socials" aria-label="Profile links">
                  {socials.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={`${social.label} — ${social.handle} (opens in a new tab)`}
                        className="mobile-social-link"
                      >
                        <SocialIcon icon={social.icon} />
                        <span>{social.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
