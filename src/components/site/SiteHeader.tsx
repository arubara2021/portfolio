"use client";

import Link from "next/link";
import { useEffect, useOptimistic, useRef, useState, useTransition, ViewTransition } from "react";
import { usePathname } from "next/navigation";
import { navItems, siteConfig } from "@/content/site";
import {
  AboutIcon,
  AKMonogram,
  ArrowUpRightIcon,
  PortfolioIcon,
  WorkIcon,
  WritingIcon,
} from "@/components/icons";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { MobileNav } from "@/components/site/MobileNav";
import { cn } from "@/lib/cn";
import { isActiveRoute } from "@/lib/nav";

const navIconMap = {
  "/portfolio": PortfolioIcon,
  "/projects": WorkIcon,
  "/blog": WritingIcon,
  "/about": AboutIcon,
} as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [optimisticPath, setOptimisticPath] = useOptimistic(pathname);
  const [, startTransition] = useTransition();
  const sentinelRef = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { rootMargin: "-1px 0px 0px 0px", threshold: 0 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <span
        ref={sentinelRef}
        className="site-header-sentinel"
        aria-hidden="true"
      />
      <header className="site-header" data-scrolled={scrolled ? "true" : "false"}>
        <div className="container-site site-header-inner">
          <Link
            href="/"
            aria-label="Arun Kumar — cover sheet"
            transitionTypes={["nav-back"]}
            className="brand-lockup"
          >
            <span className="brand-monogram" aria-hidden="true">
              <AKMonogram />
            </span>
            <span className="brand-wordmark">{siteConfig.brand}</span>
          </Link>

          <div className="header-actions">
            <nav aria-label="Primary navigation" className="desktop-nav">
              <ul className="desktop-nav-list">
                {navItems.map((item) => {
                  const committedActive = isActiveRoute(pathname, item.href);
                  const optimisticActive = isActiveRoute(optimisticPath, item.href);
                  const Icon =
                    navIconMap[item.href as keyof typeof navIconMap];
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={optimisticActive ? "page" : undefined}
                        onNavigate={() =>
                          startTransition(() => setOptimisticPath(item.href))
                        }
                        className={cn("nav-link", optimisticActive && "is-active")}
                      >
                        {Icon ? <Icon aria-hidden="true" /> : null}
                        <span>{item.label}</span>
                        {committedActive ? (
                          <ViewTransition
                            name="primary-nav-rail"
                            share="tab-underline"
                            default="none"
                          >
                            <span className="nav-active-rail" aria-hidden="true" />
                          </ViewTransition>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <span className="header-divider" aria-hidden="true" />

            <ThemeToggle />

            <a href="#contact" className="header-contact">
              <span>Contact</span>
              <ArrowUpRightIcon className="size-3.5" />
            </a>

            <MobileNav />
          </div>
        </div>
        <span className="site-header-progress" aria-hidden="true" />
      </header>
    </>
  );
}
