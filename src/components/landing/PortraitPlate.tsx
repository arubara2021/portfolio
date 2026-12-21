"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { AKMonogram } from "@/components/icons";
import {
  LANDING_SEED_FALLBACK,
  useLandingSeedControls,
} from "@/components/landing/LandingSeed";
import {
  clamp,
  easeOutCubic,
  hashSeed,
  lerp,
  mulberry32,
  readCanvasPalette,
  rgba,
  smoothstep,
  type CanvasPalette,
} from "@/lib/landing/procedural";

function silhouetteHalfWidth(y: number): number {
  let halfWidth = 0;

  // Head — soft ellipse around y = 0.355.
  const headCenter = 0.355;
  const headRadiusY = 0.19;
  const headRadiusX = 0.168;
  const dy = (y - headCenter) / headRadiusY;
  if (Math.abs(dy) < 1) {
    const jaw = 0.94 + 0.06 * smoothstep(0.3, 1, Math.abs(dy));
    halfWidth = Math.max(
      halfWidth,
      headRadiusX * Math.sqrt(1 - dy * dy) * jaw,
    );
  }

  // Neck.
  if (y > 0.43 && y < 0.6) {
    const neck =
      smoothstep(0.43, 0.5, y) * (1 - smoothstep(0.55, 0.6, y));
    halfWidth = Math.max(halfWidth, 0.056 * neck);
  }

  // Shoulders — bounded and steady.
  if (y > 0.545) {
    const shoulderT = clamp((y - 0.545) / 0.36, 0, 1);
    const shoulders = 0.058 + 0.275 * Math.pow(shoulderT, 0.58);
    halfWidth = Math.max(halfWidth, shoulders);
  }

  return halfWidth;
}

/**
 * Identity plate: a procedural scan portrait rendered as woven oscilloscope
 * rows tied to the visit seed, with spring-damped pointer responsiveness and
 * interactive seed recalibration. Static completed frame under reduced motion.
 */
export function PortraitPlate() {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanStartRef = useRef<number>(0);
  const [ready, setReady] = useState(false);
  const { seed, recalibrateSeed } = useLandingSeedControls();
  const reduce = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 110, damping: 16, mass: 0.6 });
  const springY = useSpring(pointerY, { stiffness: 110, damping: 16, mass: 0.6 });
  const sealRotate = useTransform(springX, [-1, 1], [-12, 12]);
  const sealShiftX = useTransform(springX, [-1, 1], [-3, 3]);
  const sealShiftY = useTransform(springY, [-1, 1], [-2, 2]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frameEl = frameRef.current;
    if (!canvas || !frameEl) return;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );
    let reduced = reduceQuery.matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let palette: CanvasPalette = readCanvasPalette();

    const activeSeed = seed ?? LANDING_SEED_FALLBACK;
    const rng = mulberry32(hashSeed(`${activeSeed}:portrait`));
    const harmonicJitter = rng() * 1.8;
    const accentInterval = 5 + Math.floor(rng() * 3);

    let raf = 0;
    let running = false;
    let visible = true;
    let disposed = false;
    scanStartRef.current = performance.now() + (seed ? 40 : 120);
    const pointerTarget = { x: 0, y: 0 };
    const pointerSmooth = { x: 0, y: 0 };

    const resize = () => {
      const rect = frameEl.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, width < 360 ? 1.75 : 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!running) drawFrame(performance.now(), reduced);
    };

    const drawFrame = (now: number, staticMode: boolean) => {
      if (width < 2 || height < 2) return;
      context.clearRect(0, 0, width, height);

      const elapsed = staticMode
        ? 4000
        : Math.max(0, now - scanStartRef.current);
      const revealProgress = staticMode
        ? 1
        : easeOutCubic(clamp(elapsed / 1080, 0, 1));
      const revealY = 0.1 + revealProgress * 0.95;
      const phase = staticMode ? 0.4 : elapsed * 0.00056;

      if (!staticMode) {
        pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * 0.075;
        pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * 0.075;
      }

      const ink = palette.ink;
      const accent = palette.accent;

      // Quiet measurement grid.
      const gridX = Math.max(26, width / 11);
      const gridY = Math.max(26, height / 14);
      context.lineWidth = 1;
      for (let x = gridX; x < width - 1; x += gridX) {
        context.beginPath();
        context.moveTo(Math.round(x) + 0.5, 0);
        context.lineTo(Math.round(x) + 0.5, height);
        context.strokeStyle = rgba(ink, 0.045);
        context.stroke();
      }
      for (let y = gridY; y < height - 1; y += gridY) {
        context.beginPath();
        context.moveTo(0, Math.round(y) + 0.5);
        context.lineTo(width, Math.round(y) + 0.5);
        context.strokeStyle = rgba(ink, 0.045);
        context.stroke();
      }

      // Ruler ticks along the top and left edges.
      context.strokeStyle = rgba(ink, 0.17);
      context.beginPath();
      for (let x = 0; x <= width; x += 9) {
        const long = Math.round(x / 9) % 4 === 0;
        const length = long ? 7 : 4;
        context.moveTo(x + 0.5, 0);
        context.lineTo(x + 0.5, length);
      }
      for (let y = 0; y <= height; y += 9) {
        const long = Math.round(y / 9) % 4 === 0;
        const length = long ? 7 : 4;
        context.moveTo(0, y + 0.5);
        context.lineTo(length, y + 0.5);
      }
      context.stroke();

      // Axis + eye-level registration rule.
      const cx = width * 0.5 + pointerSmooth.x * width * 0.018;
      const eyeY = height * (0.355 + pointerSmooth.y * 0.01);
      context.setLineDash([2, 5]);
      context.strokeStyle = rgba(ink, 0.15);
      context.beginPath();
      context.moveTo(cx, height * 0.085);
      context.lineTo(cx, height * 0.925);
      context.moveTo(width * 0.1, eyeY);
      context.lineTo(width * 0.9, eyeY);
      context.stroke();
      context.setLineDash([]);

      // Periodic verification sweep position.
      const sweepCycle =
        !staticMode && revealProgress >= 1
          ? (elapsed % 8600) / 2200
          : -1;
      const sweepYNorm =
        sweepCycle > 0 && sweepCycle < 1
          ? lerp(0.11, 0.92, sweepCycle)
          : -1;

      // Woven scan portrait.
      const rows = clamp(Math.round(height / 7.8), 36, 62);
      const baseAmplitude = Math.min(9.5, width * 0.027);
      const top = 0.14;
      const span = 0.76;

      for (let row = 0; row < rows; row += 1) {
        const yNorm = top + (row / (rows - 1)) * span;
        if (!staticMode && yNorm > revealY) break;

        const halfWidth = silhouetteHalfWidth(yNorm);
        const halfPixels = halfWidth * width;
        if (halfPixels < 2) continue;

        const yPixels = yNorm * height;
        const accentRow = row % accentInterval === 2;
        const sweepProximity =
          sweepYNorm > 0
            ? clamp(1 - Math.abs(yNorm - sweepYNorm) / 0.075, 0, 1)
            : 0;

        const widthRatio = clamp(halfWidth / 0.32, 0.15, 1);
        const rowPhase =
          phase * (0.86 + (row % 5) * 0.028) + row * 0.59 + harmonicJitter;
        const breath =
          0.86 +
          0.14 * Math.sin(phase * 0.8 + row * 0.2) +
          sweepProximity * 0.16;
        const amplitude =
          baseAmplitude * (0.5 + 0.5 * widthRatio) * breath;

        const segments = Math.max(18, Math.round((halfPixels * 2) / 4.8));
        context.beginPath();
        for (let segment = 0; segment <= segments; segment += 1) {
          const u = segment / segments;
          const x = cx - halfPixels + u * halfPixels * 2;
          const envelope = Math.pow(Math.sin(Math.PI * u), 0.82);
          const wave =
            Math.sin((u - 0.5) * 10.6 + rowPhase) +
            0.42 *
              Math.sin(
                (u - 0.5) * 21.4 - rowPhase * 1.35 + row * 0.37,
              );
          const y = yPixels + envelope * amplitude * wave;
          if (segment === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }

        const isHighlighted = accentRow || sweepProximity > 0.35;
        context.strokeStyle = isHighlighted
          ? rgba(accent, accentRow ? 0.65 : 0.4 + sweepProximity * 0.38)
          : rgba(ink, 0.52);
        context.lineWidth = isHighlighted ? 1.05 : 0.9;
        context.stroke();

        // Edge registration ticks.
        context.fillStyle = isHighlighted
          ? rgba(accent, 0.78)
          : rgba(ink, 0.34);
        context.fillRect(cx - halfPixels - 4.2, yPixels - 1, 2.1, 2.1);
        context.fillRect(cx + halfPixels + 2.1, yPixels - 1, 2.1, 2.1);
      }

      // Scan frontier while the portrait draws in.
      if (!staticMode && revealProgress < 1) {
        const frontier = clamp(revealY, 0.11, 0.93) * height;
        context.strokeStyle = rgba(accent, 0.62);
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(12, Math.round(frontier) + 0.5);
        context.lineTo(width - 12, Math.round(frontier) + 0.5);
        context.stroke();
        context.fillStyle = rgba(accent, 0.92);
        context.fillRect(width - 19, Math.round(frontier) - 2.5, 4, 4);
      }

      // Verification sweep line.
      if (!staticMode && sweepYNorm > 0) {
        const sweepY = sweepYNorm * height;
        const alpha = Math.sin(Math.PI * sweepCycle) * 0.28;
        context.strokeStyle = rgba(accent, alpha);
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(10, Math.round(sweepY) + 0.5);
        context.lineTo(width - 10, Math.round(sweepY) + 0.5);
        context.stroke();
      }

      // Corner crop marks.
      context.strokeStyle = rgba(ink, 0.32);
      context.lineWidth = 1;
      const crop = 10;
      context.beginPath();
      context.moveTo(0.5, crop + 0.5);
      context.lineTo(0.5, 0.5);
      context.lineTo(crop + 0.5, 0.5);
      context.moveTo(width - crop - 0.5, 0.5);
      context.lineTo(width - 0.5, 0.5);
      context.lineTo(width - 0.5, crop + 0.5);
      context.moveTo(0.5, height - crop - 0.5);
      context.lineTo(0.5, height - 0.5);
      context.lineTo(crop + 0.5, height - 0.5);
      context.moveTo(width - crop - 0.5, height - 0.5);
      context.lineTo(width - 0.5, height - 0.5);
      context.lineTo(width - 0.5, height - crop - 0.5);
      context.stroke();
    };

    const frame = (now: number) => {
      if (!running || disposed) return;
      drawFrame(now, false);
      raf = window.requestAnimationFrame(frame);
    };

    const syncLoop = () => {
      const shouldRun = visible && !document.hidden && !reduced;
      if (shouldRun && !running) {
        running = true;
        raf = window.requestAnimationFrame(frame);
      } else if (!shouldRun && running) {
        running = false;
        window.cancelAnimationFrame(raf);
        if (reduced) drawFrame(performance.now(), true);
      } else if (reduced && !running) {
        drawFrame(performance.now(), true);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || !finePointerQuery.matches) return;
      const rect = frameEl.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const nx = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      pointerTarget.x = nx;
      pointerTarget.y = ny;
      pointerX.set(nx);
      pointerY.set(ny);
    };
    const onPointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
      pointerX.set(0);
      pointerY.set(0);
    };
    const onVisibility = () => syncLoop();
    const onReducedChange = () => {
      reduced = reduceQuery.matches;
      syncLoop();
    };

    const paletteObserver = new MutationObserver(() => {
      palette = readCanvasPalette();
      if (reduced && !running) drawFrame(performance.now(), true);
    });

    const onResize = () => resize();
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(frameEl);
    } else {
      window.addEventListener("resize", onResize);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          visible = entry ? entry.isIntersecting : true;
          syncLoop();
        },
        { threshold: 0.02 },
      );
      intersectionObserver.observe(frameEl);
    }

    palette = readCanvasPalette();
    resize();
    setReady(true);
    drawFrame(performance.now(), reduced);
    syncLoop();

    frameEl.addEventListener("pointermove", onPointerMove, { passive: true });
    frameEl.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    reduceQuery.addEventListener("change", onReducedChange);
    paletteObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      disposed = true;
      running = false;
      window.cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      paletteObserver.disconnect();
      frameEl.removeEventListener("pointermove", onPointerMove);
      frameEl.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQuery.removeEventListener("change", onReducedChange);
    };
  }, [seed, pointerX, pointerY]);

  return (
    <figure className="portrait-plate">
      <div className="portrait-plate-top" aria-hidden="true">
        <span>Identity plate</span>
        <span>PL. 00</span>
      </div>

      <div
        className="portrait-plate-frame"
        ref={frameRef}
        data-ready={ready ? "true" : "false"}
      >
        <svg
          className="portrait-plate-fallback"
          viewBox="0 0 320 400"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <pattern
              id="portrait-fallback-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M32 0H0V32"
                fill="none"
                stroke="var(--line)"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="320" height="400" fill="url(#portrait-fallback-grid)" />
          <circle
            cx="160"
            cy="178"
            r="96"
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="1"
          />
          <circle
            cx="160"
            cy="178"
            r="118"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1"
            strokeDasharray="2 7"
          />
          <path
            d="M160 64v228M64 178h192"
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
          <AKMonogram
            x="132"
            y="150"
            width="56"
            height="56"
            className="portrait-fallback-monogram"
          />
        </svg>

        <canvas
          ref={canvasRef}
          className="portrait-plate-canvas"
          data-ready={ready ? "true" : "false"}
          aria-hidden="true"
        />

        <span className="portrait-corner portrait-corner-tl" aria-hidden="true" />
        <span className="portrait-corner portrait-corner-tr" aria-hidden="true" />
        <span className="portrait-corner portrait-corner-bl" aria-hidden="true" />
        <span className="portrait-corner portrait-corner-br" aria-hidden="true" />

        <span className="portrait-tag portrait-tag-tl" aria-hidden="true">
          Scan / live
        </span>

        <button
          type="button"
          onClick={recalibrateSeed}
          className="portrait-tag portrait-tag-tr portrait-seed-btn"
          aria-label={`Recalibrate procedural seed (current ${seed ?? LANDING_SEED_FALLBACK})`}
          title="Recalibrate procedural seed"
        >
          <span>
            SEED{" "}
            <span className="seed-value">{seed ?? LANDING_SEED_FALLBACK}</span>
          </span>
        </button>

        <motion.div
          className="portrait-seal"
          aria-hidden="true"
          style={
            reduce
              ? undefined
              : { x: sealShiftX, y: sealShiftY, rotate: sealRotate }
          }
        >
          <svg viewBox="0 0 64 64" focusable="false">
            <circle
              cx="32"
              cy="32"
              r="27"
              fill="none"
              stroke="var(--line-strong)"
              strokeWidth="1"
            />
            <g className="portrait-seal-ticks">
              <circle
                cx="32"
                cy="32"
                r="24"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.2"
                strokeDasharray="1.4 8.1"
                strokeLinecap="butt"
              />
            </g>
            <circle
              cx="32"
              cy="32"
              r="18"
              fill="none"
              stroke="var(--line)"
              strokeWidth="1"
            />
          </svg>
          <span className="portrait-seal-mark">AK</span>
        </motion.div>

        <span className="portrait-tag portrait-tag-bl" aria-hidden="true">
          Scale 1:1
        </span>
        <span className="portrait-tag portrait-tag-br" aria-hidden="true">
          Sealed
        </span>

        <span className="sr-only">
          Generative identity plate: a procedural scan portrait with a sealed AK
          monogram.
        </span>
      </div>

      <figcaption className="portrait-plate-bottom">
        <span>Arun Kumar</span>
        <span>AI Systems Engineer</span>
      </figcaption>
    </figure>
  );
}
