"use client";

import { useEffect, useState } from "react";

/**
 * First-visit cinematic aperture. Server-rendered so the boot frame exists
 * before first paint; `themeScript` sets `html[data-aperture="skip"]` before
 * paint on repeat visits, reduced motion, and admin routes. CSS also disables
 * it for no-script clients. The overlay is pointer-events: none so the page
 * beneath stays usable while the panels open.
 */
export function CinematicAperture({ index }: { index: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (document.documentElement.getAttribute("data-aperture") === "skip") {
      // CSS already hides the overlay from first paint; drop the node after
      // hydration without a synchronous cascading render.
      const skipTimer = window.setTimeout(() => setVisible(false), 0);
      return () => window.clearTimeout(skipTimer);
    }

    try {
      window.sessionStorage.setItem("arun-aperture-seen", "1");
    } catch {
      // Storage can be unavailable in private or locked-down contexts.
    }

    const timer = window.setTimeout(() => setVisible(false), 700);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="cinematic-aperture" aria-hidden="true">
      <div className="cinematic-aperture-panel cinematic-aperture-panel--top" />
      <div className="cinematic-aperture-panel cinematic-aperture-panel--bottom" />
      <div className="cinematic-aperture-beam" />
      <div className="cinematic-aperture-hud">
        <span className="cinematic-aperture-mark" />
        <span className="cinematic-aperture-code">AK—{index}</span>
        <span className="cinematic-aperture-sep" />
        <span className="cinematic-aperture-status">Evidence online</span>
      </div>
      <span className="cinematic-aperture-corner cinematic-aperture-corner--tl" />
      <span className="cinematic-aperture-corner cinematic-aperture-corner--tr" />
      <span className="cinematic-aperture-corner cinematic-aperture-corner--bl" />
      <span className="cinematic-aperture-corner cinematic-aperture-corner--br" />
    </div>
  );
}
