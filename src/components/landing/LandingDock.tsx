"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import {
  AboutIcon,
  ContactIcon,
  HomeIcon,
  WorkIcon,
  WritingIcon,
} from "@/components/icons";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { LiquidGlassFilter } from "@/components/site/LiquidGlassFilter";
import { useLiquidSheen } from "@/lib/useLiquidSheen";

type DockSection = "home" | "contact";

const ROUTE_LINKS = [
  { href: "/portfolio", label: "Portfolio", Icon: WorkIcon },
  { href: "/blog", label: "Blog", Icon: WritingIcon },
  { href: "/about", label: "About", Icon: AboutIcon },
] as const;

const DOCK_SPRING = {
  type: "spring",
  stiffness: 480,
  damping: 36,
  mass: 0.6,
} as const;

export function LandingDock() {
  const reduce = useHydrationSafeReducedMotion();
  const { sheenStyle, sheenHandlers } = useLiquidSheen(112);
  const [section, setSection] = useState<DockSection>("home");
  const dockRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const contact = document.getElementById("contact");
    if (!contact || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setSection(entry.isIntersecting ? "contact" : "home");
      },
      // Highlight Contact once the closing sheet enters the lower quarter of
      // the viewport. A centre band would never fire at maximum scroll because
      // the closing section is shorter than half a desktop viewport.
      { rootMargin: "0px 0px -24% 0px", threshold: 0 },
    );

    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  const indicator = reduce ? (
    <span className="landing-dock-active" aria-hidden="true" />
  ) : (
    <motion.span
      layoutId="landing-dock-active"
      className="landing-dock-active"
      transition={DOCK_SPRING}
    />
  );

  return (
    <>
      <LiquidGlassFilter
        id="lg-dock-desktop"
        targetRef={dockRef}
        bezel={17}
        scale={-24}
        chroma={0.01}
        minWidth={240}
        minHeight={48}
      />
      <motion.div
        className="landing-dock"
        {...sheenHandlers}
        initial={reduce ? false : { opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        reduce
          ? { duration: 0.16 }
          : {
              type: "spring",
              stiffness: 340,
              damping: 30,
              mass: 0.75,
              delay: 0.26,
            }
      }
    >
      {/*
       * Dedicated empty glass body. Chromium's SVG backdrop-filter samples
       * the element's own painted descendants into the backdrop; keeping the
       * optical surface childless (with the nav as a sibling above it) keeps
       * the refraction strictly on the page behind the dock.
       */}
      <div ref={dockRef} className="landing-dock-glass" aria-hidden="true" />
      {!reduce ? (
        <motion.span
          className="lg-sheen"
          aria-hidden="true"
          style={sheenStyle}
        />
      ) : null}
      <nav aria-label="Quick navigation">
        <ul className="landing-dock-list">
          <li>
            <a
              href="#main"
              className="landing-dock-item"
              data-active={section === "home" ? "true" : "false"}
              aria-current={section === "home" ? "location" : undefined}
              aria-label="Home — back to top"
            >
              {section === "home" ? indicator : null}
              <HomeIcon className="landing-dock-icon" />
              <span className="landing-dock-label">Home</span>
            </a>
          </li>

          {ROUTE_LINKS.map(({ href, label, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="landing-dock-item"
                aria-label={label}
                transitionTypes={["nav-forward"]}
              >
                <Icon className="landing-dock-icon" />
                <span className="landing-dock-label">{label}</span>
              </Link>
            </li>
          ))}

          <li>
            <a
              href="#contact"
              className="landing-dock-item"
              data-active={section === "contact" ? "true" : "false"}
              aria-current={section === "contact" ? "location" : undefined}
              aria-label="Contact"
            >
              {section === "contact" ? indicator : null}
              <ContactIcon className="landing-dock-icon" />
              <span className="landing-dock-label">Contact</span>
            </a>
          </li>
        </ul>
      </nav>

      <span className="landing-dock-divider" aria-hidden="true" />
      <ThemeToggle className="landing-dock-toggle" />
      </motion.div>
    </>
  );
}
