"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
import { useLandingSeed } from "@/components/landing/LandingSeed";
import {
  clamp,
  easeOutCubic,
  hashSeed,
  mulberry32,
  readCanvasPalette,
  rgba,
} from "@/lib/landing/procedural";

type NodePoint = {
  xRatio: number;
  yRatio: number;
  radius: number;
  phase: number;
  speed: number;
  accented: boolean;
};

type Ripple = {
  x: number;
  y: number;
  startTime: number;
};

/**
 * DPR-tuned procedural constellation + interactive touch ripple wavefront
 * synced to LandingSeedProvider and reading finger-scrub coordinates from a
 * mutable ref with zero React re-renders.
 */
export function MobileEvidenceCanvas({
  pulseSignal,
  focusRef,
}: {
  pulseSignal: number;
  focusRef: RefObject<{ x: number; y: number } | null>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seed = useLandingSeed();
  const reduce = useHydrationSafeReducedMotion();
  const ripplesRef = useRef<Ripple[]>([]);
  const drawOnceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const focus = focusRef.current;
    ripplesRef.current.push({
      x: focus ? focus.x * rect.width : rect.width * 0.5,
      y: focus ? focus.y * rect.height : rect.height * 0.44,
      startTime: performance.now(),
    });
    if (ripplesRef.current.length > 4) {
      ripplesRef.current.shift();
    }
    drawOnceRef.current?.();
  }, [focusRef, pulseSignal, seed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let palette = readCanvasPalette();
    const numericSeed = hashSeed(seed ?? "7C3A");
    const rand = mulberry32(numericSeed);

    const nodes: NodePoint[] = Array.from({ length: 18 }, (_, i) => ({
      xRatio: 0.08 + rand() * 0.84,
      yRatio: 0.08 + rand() * 0.84,
      radius: 1.25 + rand() * 1.65,
      phase: rand() * Math.PI * 2,
      speed: 0.45 + rand() * 0.6,
      accented: i % 4 === 0,
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let running = false;
    let inView = true;
    let cachedScrollY = window.scrollY;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    const render = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const t = reduce ? 0 : now * 0.001;
      const scrollParallax = reduce ? 0 : cachedScrollY * 0.12;
      const activeFocus = focusRef.current;

      const pts = nodes.map((node) => {
        const driftX = Math.sin(t * node.speed + node.phase) * 6;
        const driftY = Math.cos(t * node.speed * 0.9 + node.phase) * 5;
        let px = node.xRatio * width + driftX;
        const py =
          ((node.yRatio * height + driftY - scrollParallax) % height + height) %
          height;

        if (activeFocus) {
          const fx = activeFocus.x * width;
          const fy = activeFocus.y * height;
          const dx = fx - px;
          const dy = fy - py;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            const pull = (1 - dist / 140) * 10;
            px += (dx / dist) * pull;
          }
        }

        return {
          x: px,
          y: py,
          radius: node.radius,
          accented: node.accented,
        };
      });

      // Sparse subtle links
      ctx.lineWidth = 0.85;
      const maxDist = Math.min(130, width * 0.36);
      for (let i = 0; i < pts.length; i += 1) {
        for (let j = i + 1; j < pts.length; j += 1) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          if (Math.abs(dx) > maxDist || Math.abs(dy) > maxDist) continue;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const strength = 1 - dist / maxDist;
            ctx.strokeStyle =
              pts[i].accented || pts[j].accented
                ? rgba(palette.accent, strength * 0.24)
                : rgba(palette.muted, strength * 0.11);
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const p of pts) {
        ctx.fillStyle = p.accented
          ? rgba(palette.accent, 0.78)
          : rgba(palette.ink, 0.36);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Finger-scrub attraction crosshair halo
      if (activeFocus) {
        const fx = activeFocus.x * width;
        const fy = activeFocus.y * height;
        ctx.strokeStyle = rgba(palette.accent, 0.34);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(fx, fy, 44, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Procedural recalibration ripples
      if (!reduce) {
        const alive: Ripple[] = [];
        for (const r of ripplesRef.current) {
          const age = (now - r.startTime) / 960;
          if (age < 1) {
            alive.push(r);
            const radius =
              12 + easeOutCubic(age) * Math.max(width, height) * 0.65;
            ctx.strokeStyle = rgba(
              palette.accent,
              clamp(1 - age, 0, 1) * 0.44,
            );
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ripplesRef.current = alive;
      }
    };

    const shouldAnimate = () =>
      !reduce && inView && !document.hidden && !canvas.hidden;

    const loop = (now: number) => {
      render(now);
      if (shouldAnimate()) {
        rafId = window.requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    const start = () => {
      if (!shouldAnimate() || running) return;
      running = true;
      rafId = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
      running = false;
    };

    const drawStatic = () => {
      if (running) return;
      render(performance.now());
    };
    drawOnceRef.current = drawStatic;

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      drawStatic();
    });
    ro.observe(canvas);

    const mo = new MutationObserver(() => {
      palette = readCanvasPalette();
      drawStatic();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const onScroll = () => {
      cachedScrollY = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? false;
              if (inView) {
                start();
              } else {
                stop();
              }
            },
            { rootMargin: "80px 0px", threshold: 0 },
          )
        : null;

    io?.observe(canvas);
    if (shouldAnimate()) {
      start();
    } else {
      drawStatic();
    }

    return () => {
      stop();
      drawOnceRef.current = null;
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      ro.disconnect();
      mo.disconnect();
      io?.disconnect();
    };
  }, [focusRef, reduce, seed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="m-evidence-canvas"
    />
  );
}
