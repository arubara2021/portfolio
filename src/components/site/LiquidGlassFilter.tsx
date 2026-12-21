"use client";

import { useEffect, useState, type RefObject } from "react";

interface LiquidGlassFilterProps {
  /** Stable unique SVG filter id referenced via CSS `backdrop-filter: url(#id)`. */
  id: string;
  /** Element whose rendered width/height define the capsule refraction map. */
  targetRef: RefObject<HTMLElement | null>;
  /** Rim bevel width in px where convex lensing occurs. */
  bezel?: number;
  /** Optional corner radius in px (defaults to capsule `height / 2`). */
  borderRadius?: number;
  /** Negative displacement pulls pixels outward/magnified like a convex glass lens. */
  scale?: number;
  /** Subtle RGB prism spread fraction around the curved lip (0 disables dispersion). */
  chroma?: number;
  /** Fixed fallback dimensions when the target ref may remount or change during motion. */
  minWidth?: number;
  minHeight?: number;
  /** Changing value that triggers re-observation when a ref re-attaches (e.g. active tab). */
  refreshKey?: string | number;
}

const REDUCED_TRANSPARENCY_QUERY = "(prefers-reduced-transparency: reduce)";
const MAX_CACHED_MAPS = 6;
const mapCache = new Map<string, string>();

function isChromiumEngine(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  // Only Chromium reliably runs SVG filter graphs inside backdrop-filter.
  const ua = navigator.userAgent;
  return /Chrome|Chromium|Edg\//.test(ua) && !/Firefox/.test(ua);
}

function isReducedTransparency(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_TRANSPARENCY_QUERY).matches;
}

/**
 * Generates a precise rounded-capsule normal map as a PNG data URI.
 *
 * The optical profile is intentionally flat through the centre so text and
 * content behind the glass stay clean. Bending only begins inside the outer
 * bezel, then accelerates toward the rim like a real convex lens. That keeps
 * the glass clear instead of turning the whole bar into a frosted blur.
 */
function buildCapsuleMapPng(
  width: number,
  height: number,
  bezel: number,
  borderRadius?: number,
): string {
  const w = Math.max(2, Math.round(width));
  const h = Math.max(2, Math.round(height));
  const cacheKey = `${w}x${h}:${Math.round(bezel * 10)}:${borderRadius ?? "pill"}`;
  const cached = mapCache.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(w, h);
  const d = img.data;
  const maxR = Math.min(w, h) / 2;
  const r =
    borderRadius !== undefined
      ? Math.min(Math.max(0, borderRadius), maxR)
      : maxR;
  const cx = w / 2;
  const cy = h / 2;
  const bx = Math.max(0, cx - r);
  const by = Math.max(0, cy - r);
  // Leave a healthy crystal-clear interior even on compact bars.
  const safeBezel = Math.min(Math.max(2, bezel), maxR * 0.86);

  for (let y = 0; y < h; y++) {
    const dySigned = y + 0.5 - cy;
    const qy = Math.abs(dySigned) - by;
    const sy = dySigned < 0 ? -1 : 1;

    for (let x = 0; x < w; x++) {
      const dxSigned = x + 0.5 - cx;
      const qx = Math.abs(dxSigned) - bx;
      const sx = dxSigned < 0 ? -1 : 1;

      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);

      let inside: number;
      let nx = 0;
      let ny = 0;

      if (ox > 0 || oy > 0) {
        const cornerDist = Math.hypot(ox, oy);
        inside = r - cornerDist;
        if (cornerDist > 0.0001) {
          nx = (sx * ox) / cornerDist;
          ny = (sy * oy) / cornerDist;
        }
      } else {
        inside = r - Math.max(qx, qy);
        if (qx > qy) {
          nx = sx;
        } else {
          ny = sy;
        }
      }

      let vx = 0;
      let vy = 0;
      if (inside >= 0 && inside < safeBezel && safeBezel > 0) {
        // 0 at the inner edge of the bezel, 1 at the rim.
        const u = 1 - inside / safeBezel;
        // C1-smooth start, then most of the optical power lives near the rim.
        const smooth = u * u * (3 - 2 * u);
        const lens = Math.pow(smooth, 1.18);
        // Ease the very last pixel so the silhouette does not pinch.
        const lipEase = 1 - 0.1 * Math.pow(u, 8);
        const mag = lens * lipEase;
        vx = nx * mag;
        vy = ny * mag;
      }

      const i = (y * w + x) * 4;
      d[i] = Math.round(128 + vx * 127);
      d[i + 1] = Math.round(128 + vy * 127);
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const href = canvas.toDataURL("image/png");

  if (href) {
    if (mapCache.size >= MAX_CACHED_MAPS) {
      const oldest = mapCache.keys().next().value;
      if (oldest) mapCache.delete(oldest);
    }
    mapCache.set(cacheKey, href);
  }

  return href;
}

export function LiquidGlassFilter({
  id,
  targetRef,
  bezel = 18,
  borderRadius,
  scale = -30,
  chroma = 0.018,
  minWidth = 80,
  minHeight = 40,
  refreshKey,
}: LiquidGlassFilterProps) {
  const [mapState, setMapState] = useState<{
    w: number;
    h: number;
    href: string;
  } | null>(null);

  useEffect(() => {
    const el = targetRef.current;
    if (!el || !isChromiumEngine()) {
      setMapState(null);
      return;
    }

    let rafId = 0;
    let lastW = 0;
    let lastH = 0;
    let disposed = false;

    const clearRefraction = () => {
      cancelAnimationFrame(rafId);
      lastW = 0;
      lastH = 0;
      if (!disposed) setMapState(null);
    };

    const rebuild = () => {
      if (disposed) return;
      if (isReducedTransparency()) {
        clearRefraction();
        return;
      }

      // Measure layout dimensions (not transformed bounds) so compacting the
      // pill with scale() never desynchronises the SVG filter coordinate space.
      const w = Math.max(minWidth, Math.round(el.offsetWidth));
      const h = Math.max(minHeight, Math.round(el.offsetHeight));
      if (
        lastW > 0 &&
        lastH > 0 &&
        Math.abs(w - lastW) < 2 &&
        Math.abs(h - lastH) < 2
      ) {
        return;
      }
      lastW = w;
      lastH = h;

      const href = buildCapsuleMapPng(w, h, bezel, borderRadius);
      if (!href) return;
      setMapState((previous) =>
        previous && previous.href === href ? previous : { w, h, href },
      );
    };

    const schedule = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(rebuild);
    };

    const rtMedia =
      typeof window.matchMedia === "function"
        ? window.matchMedia(REDUCED_TRANSPARENCY_QUERY)
        : null;

    const handleTransparencyChange = () => {
      if (rtMedia?.matches) {
        clearRefraction();
      } else {
        schedule();
      }
    };

    if (rtMedia?.matches) {
      clearRefraction();
    } else {
      schedule();
    }

    rtMedia?.addEventListener("change", handleTransparencyChange);

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : null;
    ro?.observe(el);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      rtMedia?.removeEventListener("change", handleTransparencyChange);
    };
  }, [bezel, borderRadius, minHeight, minWidth, refreshKey, targetRef]);

  // Switch CSS refraction on only once the matching SVG filter has rendered.
  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    if (mapState) {
      el.setAttribute("data-lg-refract", "true");
    } else {
      el.removeAttribute("data-lg-refract");
    }
    return () => {
      el.removeAttribute("data-lg-refract");
    };
  }, [mapState, targetRef]);

  if (!mapState) return null;

  const { w, h, href } = mapState;

  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: "fixed", pointerEvents: "none", left: 0, top: 0 }}
    >
      <defs>
        <filter
          id={id}
          x="0"
          y="0"
          width={w}
          height={h}
          filterUnits="userSpaceOnUse"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={href}
            x="0"
            y="0"
            width={w}
            height={h}
            preserveAspectRatio="none"
            result="map"
          />
          {chroma > 0 ? (
            <>
              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={scale * (1 + chroma)}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispR"
              />
              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="rOnly"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={scale}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispG"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="gOnly"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                scale={scale * (1 - chroma)}
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispB"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="bOnly"
              />
              <feBlend in="rOnly" in2="gOnly" mode="screen" result="rg" />
              <feBlend in="rg" in2="bOnly" mode="screen" />
            </>
          ) : (
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={scale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          )}
        </filter>
      </defs>
    </svg>
  );
}
