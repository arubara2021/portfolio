"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useOptimistic, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import {
  AboutIcon,
  ArrowUpRightIcon,
  ContactIcon,
  HomeIcon,
  MenuIcon,
  PortfolioIcon,
  SocialIcon,
  WorkIcon,
  WritingIcon,
} from "@/components/icons";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { LiquidGlassFilter } from "@/components/site/LiquidGlassFilter";
import { isActiveRoute } from "@/lib/nav";
import { siteConfig, socials } from "@/content/site";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { MobileSheet } from "@/components/mobile/shell/MobileSheet";
import { LinkSpinnerBadge } from "@/components/mobile/motion/MobileMotion";
import { MOBILE_SPRING_SNAPPY } from "@/lib/mobile/motionPresets";
import { useLiquidSheen } from "@/lib/useLiquidSheen";
import { useLenisContext } from "@/components/mobile/motion/LenisProvider";
import { useDecorativeMotionPause } from "@/components/mobile/motion/DecorativePauseContext";
import { MotionTokens } from "@/lib/motion/tokens";

const TABLET_QUERY = "(min-width: 769px)";

function subscribeTabletQuery(callback: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia(TABLET_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getTabletSnapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(TABLET_QUERY).matches;
}

const getTabletServerSnapshot = () => false;

const PILL_ITEMS = [
  { href: "/", label: "Cover", Icon: HomeIcon },
  { href: "/portfolio", label: "Brief", Icon: PortfolioIcon },
  { href: "/projects", label: "Work", Icon: WorkIcon },
  { href: "/blog", label: "Blog", Icon: WritingIcon },
] as const;

const SHEET_ITEMS = [
  {
    href: "/",
    title: "Cover Sheet",
    sub: "00 · Procedural Field Instrument",
    Icon: HomeIcon,
  },
  {
    href: "/portfolio",
    title: "Full Portfolio",
    sub: "01 · System Briefing & Metrics",
    Icon: PortfolioIcon,
  },
  {
    href: "/projects",
    title: "Work Archive",
    sub: "02 · Eight AI & Software Systems",
    Icon: WorkIcon,
  },
  {
    href: "/blog",
    title: "Engineering Notes",
    sub: "03 · RAG, Memory & Verification",
    Icon: WritingIcon,
  },
  {
    href: "/about",
    title: "About & Stack",
    sub: "04 · Principles & Technical Stack",
    Icon: AboutIcon,
  },
] as const;

export function MobileCommandPill() {
  const pathname = usePathname() || "/";
  const [optimisticPath, setOptimisticPath] = useOptimistic(pathname);
  const [, startTransition] = useTransition();
  const reduce = useHydrationSafeReducedMotion();
  const { scrollTo } = useLenisContext();
  const { isPaused, togglePause } = useDecorativeMotionPause();
  const isTablet = useSyncExternalStore(
    subscribeTabletQuery,
    getTabletSnapshot,
    getTabletServerSnapshot,
  );
  const { sheenStyle, sheenHandlers } = useLiquidSheen(98);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setCompact(false);
    setSheetOpen(false);
  }
  const contactPendingRef = useRef(false);
  const lastScrollYRef = useRef(0);
  const pillRef = useRef<HTMLElement | null>(null);

  // rAF-throttled scroll-adaptive dock (pure translateY, zero backdrop blur scale thrash)
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const delta = y - lastScrollYRef.current;
        const atEdge = y < 90 || y + window.innerHeight > document.documentElement.scrollHeight - 100;
        if (atEdge) {
          setCompact((prev) => (prev ? false : prev));
        } else if (delta > 12 && y > 140) {
          setCompact((prev) => (prev ? prev : true));
        } else if (delta < -10) {
          setCompact((prev) => (prev ? false : prev));
        }
        lastScrollYRef.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Reset scroll baseline cleanly on every route change
  useEffect(() => {
    lastScrollYRef.current = 0;
  }, [pathname]);

  const tapHaptic = () => {
    try {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(6);
      }
    } catch {
      // Ignore unsupported haptic calls
    }
  };

  const handleSheetClosed = () => {
    if (!contactPendingRef.current) return;
    contactPendingRef.current = false;

    window.requestAnimationFrame(() => {
      const target = document.getElementById("contact");
      if (!target) return;
      scrollTo(target, {
        offset: -64,
        duration: MotionTokens.duration.long,
        immediate: reduce,
      });
      window.history.replaceState(null, "", "#contact");
    });
  };

  return (
    <>
      {isTablet ? (
        <LiquidGlassFilter
          id="lg-dock-mobile"
          targetRef={pillRef}
          bezel={15}
          scale={-22}
          chroma={0.01}
          minWidth={220}
          minHeight={46}
        />
      ) : null}
      <div className="m-command-scrim" aria-hidden="true" />
      <div className="m-command-pill-wrap">
        <motion.nav
          className={`m-command-pill ${compact && !sheetOpen && !reduce ? "is-compact" : ""}`.trim()}
          aria-label="Mobile quick navigation"
          initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
          animate={{
            opacity: 1,
            y: compact && !sheetOpen && !reduce ? 6 : 0,
          }}
          transition={
            reduce
              ? { duration: 0.1 }
              : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
          }
          {...(isTablet ? sheenHandlers : {})}
        >
          {/* Childless optical surface so backdrop refraction never samples the pill's own tabs. */}
          <span
            ref={pillRef}
            className="m-command-pill-glass"
            aria-hidden="true"
          />
          {isTablet && !reduce ? (
            <motion.span
              className="lg-sheen"
              aria-hidden="true"
              style={sheenStyle}
            />
          ) : null}
          {PILL_ITEMS.map(({ href, label, Icon }) => {
            const active = isActiveRoute(optimisticPath, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                aria-label={label}
                onClick={tapHaptic}
                onNavigate={() =>
                  startTransition(() => setOptimisticPath(href))
                }
                transitionTypes={href === "/" ? ["nav-back"] : ["nav-forward"]}
                className={`m-pill-tab ${active ? "is-active" : ""}`.trim()}
              >
                {active ? (
                  reduce ? (
                    <span className="m-pill-active-bg" aria-hidden="true" />
                  ) : (
                    <motion.span
                      layoutId="m-pill-active-indicator"
                      transition={MOBILE_SPRING_SNAPPY}
                      className="m-pill-active-bg"
                      aria-hidden="true"
                    />
                  )
                ) : null}
                <Icon className="m-pill-icon size-[1.05rem]" />
                <span className="m-pill-label">{label}</span>
                <LinkSpinnerBadge />
              </Link>
            );
          })}

          {pathname === "/" ? (
            <>
              <span className="m-pill-divider" aria-hidden="true" />
              <ThemeToggle />
            </>
          ) : null}

          <button
            type="button"
            onClick={() => {
              tapHaptic();
              setSheetOpen(true);
            }}
            aria-expanded={sheetOpen}
            aria-label="Open full navigation sheet"
            className="m-pill-menu-btn"
          >
            <MenuIcon open={sheetOpen} className="size-4" />
            <span className="sr-only sm:not-sr-only">Index</span>
          </button>
        </motion.nav>
      </div>

      <MobileSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onClosed={handleSheetClosed}
        eyebrow="Navigation"
        title={siteConfig.name}
      >
        <div className="m-sheet-nav-list">
          {SHEET_ITEMS.map(({ href, title, sub, Icon }) => {
            const active = isActiveRoute(pathname, href);
            return (
              <div key={href} className="m-sheet-nav-item">
                <Link
                  href={href}
                  onClick={() => setSheetOpen(false)}
                  className={`m-sheet-nav-link ${active ? "is-active" : ""}`.trim()}
                  transitionTypes={href === "/" ? ["nav-back"] : ["nav-forward"]}
                >
                  <span className="m-sheet-nav-main">
                    <span className="m-sheet-nav-icon-tile" aria-hidden="true">
                      <Icon className="size-[1.05rem]" />
                    </span>
                    <span className="min-w-0">
                      <span className="m-sheet-nav-title">{title}</span>
                      <span className="m-sheet-nav-sub">{sub}</span>
                    </span>
                  </span>
                  <span className="m-sheet-nav-arrow" aria-hidden="true">
                    <ArrowUpRightIcon className="size-3.5" />
                  </span>
                </Link>
              </div>
            );
          })}

          <div className="m-sheet-nav-item">
            <a
              href="#contact"
              onClick={(event) => {
                event.preventDefault();
                contactPendingRef.current = true;
                setSheetOpen(false);
              }}
              className="m-sheet-nav-link"
            >
              <span className="m-sheet-nav-main">
                <span className="m-sheet-nav-icon-tile" aria-hidden="true">
                  <ContactIcon className="size-[1.05rem]" />
                </span>
                <span className="min-w-0">
                  <span className="m-sheet-nav-title">Contact</span>
                  <span className="m-sheet-nav-sub">
                    05 · Direct channel &amp; socials
                  </span>
                </span>
              </span>
              <span className="m-sheet-nav-arrow" aria-hidden="true">
                <ArrowUpRightIcon className="size-3.5" />
              </span>
            </a>
          </div>
        </div>

        <div className="m-sheet-footer-block">
          <div className="m-sheet-direct-bar">
            <a
              href={`mailto:${siteConfig.email}`}
              className="m-sheet-direct-email"
            >
              <span className="m-sheet-direct-label">Direct channel</span>
              <span className="m-sheet-direct-addr">{siteConfig.email}</span>
            </a>
            <CopyEmailButton email={siteConfig.email} compact />
          </div>

          <div className="m-sheet-social-row">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                className="m-sheet-social-chip"
              >
                <span className="inline-flex items-center gap-2">
                  <SocialIcon icon={social.icon} />
                  <span>{social.label}</span>
                </span>
                <ArrowUpRightIcon className="size-3 text-muted" />
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={togglePause}
            role="switch"
            aria-checked={!isPaused}
            aria-label={
              isPaused ? "Resume decorative motion" : "Pause decorative motion"
            }
            className="m-sheet-switch-row"
          >
            <span className="m-sheet-switch-text">
              <span className="m-sheet-switch-title">Decorative motion</span>
              <span className="m-sheet-switch-sub">
                {isPaused ? "Ambient effects paused" : "Ambient effects active"}
              </span>
            </span>
            <span
              className={`m-sheet-switch-track ${!isPaused ? "is-on" : ""}`.trim()}
              aria-hidden="true"
            >
              <span className="m-sheet-switch-thumb" />
            </span>
          </button>
        </div>
      </MobileSheet>
    </>
  );
}
