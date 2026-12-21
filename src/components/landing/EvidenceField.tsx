"use client";

import { useEffect, useRef, useState } from "react";
import {
  LANDING_SEED_FALLBACK,
  useLandingSeed,
} from "@/components/landing/LandingSeed";
import {
  clamp,
  easeOutCubic,
  hashSeed,
  mulberry32,
  readCanvasPalette,
  rgba,
  smoothstep,
  type CanvasPalette,
} from "@/lib/landing/procedural";

type FieldNode = {
  x: number;
  y: number;
  driftX: number;
  driftY: number;
  speed: number;
  phase: number;
  depth: number;
  radius: number;
  alpha: number;
  signal: boolean;
  fade: number;
};

type ProjectedNode = {
  x: number;
  y: number;
  fade: number;
};

type Tracer = {
  from: number;
  to: number;
  progress: number;
  speed: number;
};

type ArrivalRipple = {
  nodeIndex: number;
  age: number;
  duration: number;
};

function buildNodes(seed: string, width: number, height: number) {
  const rng = mulberry32(hashSeed(`${seed}:field`));
  const compact = width < 720;
  const estimate = Math.round((width * height) / (compact ? 8600 : 11400));
  const count = clamp(estimate, compact ? 36 : 48, compact ? 70 : 128);

  const nodes: FieldNode[] = [];
  for (let index = 0; index < count; index += 1) {
    const x = 0.05 + 0.95 * Math.pow(rng(), 0.66);
    const y = rng();
    const fade = compact
      ? 0.34 + 0.66 * smoothstep(0.08, 0.72, x)
      : smoothstep(0.14, 0.62, x) * (0.8 + 0.2 * smoothstep(0.98, 0.5, y));
    const signal = rng() < 0.09;
    nodes.push({
      x,
      y,
      driftX: 0.008 + rng() * 0.017,
      driftY: 0.006 + rng() * 0.014,
      speed: 0.0001 + rng() * 0.00022,
      phase: rng() * Math.PI * 2,
      depth: 0.35 + rng() * 0.65,
      radius: 0.85 + rng() * 1.35 + (signal ? 0.85 : 0),
      alpha: 0.26 + rng() * 0.46,
      signal,
      fade,
    });
  }
  return { nodes, rng, compact };
}

/**
 * Procedural evidence field behind the cover sheet: a seeded constellation
 * drifting on slow wave motion with copper signal packets, arrival ripples,
 * pointer resonance, and recalibration shockwaves. Pauses offscreen/hidden;
 * renders a static completed frame under reduced motion.
 */
export function EvidenceField({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seed = useLandingSeed();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const activeSeed = seed ?? LANDING_SEED_FALLBACK;
    const canvas = canvasRef.current;
    if (!canvas) return;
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
    let compact = false;
    let palette: CanvasPalette = readCanvasPalette();

    let nodes: FieldNode[] = [];
    let tracers: Tracer[] = [];
    let ripples: ArrivalRipple[] = [];
    let rng: () => number = mulberry32(1);

    let raf = 0;
    let lastFrameTime = performance.now();
    let running = false;
    let visible = true;
    let disposed = false;
    let started = false;
    let startTime = performance.now();
    let pulseWaveStart = performance.now();

    const pointerTarget = { x: 0, y: 0, clientX: -9999, clientY: -9999, active: false };
    const pointerSmooth = { x: 0, y: 0, px: -9999, py: -9999, strength: 0 };

    const setupScene = () => {
      const built = buildNodes(activeSeed, Math.max(1, width), Math.max(1, height));
      nodes = built.nodes;
      rng = built.rng;
      compact = built.compact;
      ripples = [];
      tracers = [];
      const tracerCount = compact ? 4 : 7;
      for (let index = 0; index < tracerCount; index += 1) {
        const from = Math.floor(rng() * nodes.length);
        let to = from;
        for (let attempt = 0; attempt < 16 && to === from; attempt += 1) {
          const candidate = Math.floor(rng() * nodes.length);
          if (nodes[candidate].fade > 0.35) to = candidate;
        }
        if (to === from) to = (from + 7) % nodes.length;
        tracers.push({
          from,
          to,
          progress: rng(),
          speed: 0.00018 + rng() * 0.00022,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const nextWidth = rect.width;
      const nextHeight = rect.height;
      const nextDpr = Math.min(window.devicePixelRatio || 1, nextWidth < 720 ? 1.5 : 2);
      const majorChange =
        !started ||
        Math.abs(nextWidth - width) > 48 ||
        Math.abs(nextHeight - height) > 72;

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (majorChange) {
        setupScene();
        started = true;
      }
      if (!running) drawFrame(performance.now(), reduced);
    };

    const project = (elapsed: number): ProjectedNode[] => {
      const px = pointerSmooth.x;
      const py = pointerSmooth.y;
      const projected: ProjectedNode[] = new Array(nodes.length);
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        const drift =
          Math.sin(elapsed * node.speed + node.phase) * node.driftX +
          px * 0.014 * node.depth;
        const driftY =
          Math.cos(elapsed * node.speed * 0.84 + node.phase * 1.27) * node.driftY +
          py * 0.014 * node.depth;
        projected[index] = {
          x: (node.x + drift) * width,
          y: (node.y + driftY) * height,
          fade: node.fade,
        };
      }
      return projected;
    };

    const pickNeighbour = (
      from: number,
      projected: ProjectedNode[],
      linkDistance: number,
    ): number => {
      let best = -1;
      let bestScore = -Infinity;
      const origin = projected[from];
      if (!origin) return (from + 1) % nodes.length;
      for (let attempt = 0; attempt < 14; attempt += 1) {
        const candidate = Math.floor(rng() * nodes.length);
        if (candidate === from || nodes[candidate].fade < 0.4) continue;
        const target = projected[candidate];
        const dx = target.x - origin.x;
        const dy = target.y - origin.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 12 || distance > linkDistance * 2.4) continue;
        const score = rng() * 0.7 + (target.x - origin.x) / (linkDistance * 3);
        if (score > bestScore) {
          bestScore = score;
          best = candidate;
        }
      }
      if (best === -1) return (from + 3) % nodes.length;
      return best;
    };

    const drawFrame = (now: number, staticMode: boolean) => {
      if (width < 2 || height < 2) return;
      const dt = clamp(now - lastFrameTime, 1, 50);
      lastFrameTime = now;

      context.clearRect(0, 0, width, height);

      const elapsedSinceStart = staticMode ? 5000 : Math.max(0, now - startTime);
      const pulseElapsed = staticMode ? 9999 : Math.max(0, now - pulseWaveStart);
      const waveT = pulseElapsed < 1300 ? pulseElapsed / 1300 : -1;
      const waveOriginX = width * 0.76;
      const waveOriginY = height * 0.48;
      const waveRadius = waveT >= 0 ? easeOutCubic(waveT) * Math.hypot(width, height) * 0.95 : -1;

      if (!staticMode) {
        pointerSmooth.x += (pointerTarget.x - pointerSmooth.x) * 0.055;
        pointerSmooth.y += (pointerTarget.y - pointerSmooth.y) * 0.055;
        if (pointerTarget.active) {
          if (pointerSmooth.px < -900) {
            pointerSmooth.px = pointerTarget.clientX;
            pointerSmooth.py = pointerTarget.clientY;
          }
          pointerSmooth.px += (pointerTarget.clientX - pointerSmooth.px) * 0.12;
          pointerSmooth.py += (pointerTarget.clientY - pointerSmooth.py) * 0.12;
          pointerSmooth.strength += (1 - pointerSmooth.strength) * 0.08;
        } else {
          pointerSmooth.strength *= 0.92;
        }
      }

      const intro = staticMode ? 1 : easeOutCubic(clamp(elapsedSinceStart / 880, 0, 1));
      if (intro <= 0.001) return;

      const projected = project(staticMode ? 4200 : elapsedSinceStart);
      const linkDistance = clamp(
        Math.min(width, height) * (compact ? 0.26 : 0.25),
        92,
        164,
      );
      const intensity = (compact ? 0.8 : 1) * intro;
      const pointerRadius = 155;

      // Recalibration wavefront ring when a new seed is generated.
      if (!staticMode && waveT >= 0 && waveT < 1) {
        const ringAlpha = (1 - waveT) * 0.28 * intensity;
        context.beginPath();
        context.arc(waveOriginX, waveOriginY, waveRadius, 0, Math.PI * 2);
        context.strokeStyle = rgba(palette.accent, ringAlpha);
        context.lineWidth = 1.25;
        context.stroke();
      }

      // Hairline edges + pointer proximity illumination.
      for (let a = 0; a < nodes.length; a += 1) {
        const nodeA = nodes[a];
        const pointA = projected[a];
        if (nodeA.fade < 0.12) continue;

        let proximityA = 0;
        if (!staticMode && pointerSmooth.strength > 0.02) {
          const pd = Math.hypot(pointA.x - pointerSmooth.px, pointA.y - pointerSmooth.py);
          if (pd < pointerRadius) proximityA = (1 - pd / pointerRadius) * pointerSmooth.strength;
        }

        for (let b = a + 1; b < nodes.length; b += 1) {
          const nodeB = nodes[b];
          const pointB = projected[b];
          if (nodeB.fade < 0.12) continue;
          const dx = pointB.x - pointA.x;
          const dy = pointB.y - pointA.y;
          if (Math.abs(dx) > linkDistance || Math.abs(dy) > linkDistance) continue;
          const distance = Math.hypot(dx, dy);
          if (distance > linkDistance) continue;
          const closeness = 1 - distance / linkDistance;
          const fade = nodeA.fade * pointB.fade;
          const copper = (a * 7 + b * 13) % 29 === 0;
          const nearPointer = proximityA > 0.12;
          const baseAlpha = closeness * closeness * fade * intensity * (copper ? 0.36 : 0.125);
          const alpha = nearPointer ? Math.min(0.45, baseAlpha + proximityA * 0.16 * closeness) : baseAlpha;
          if (alpha < 0.008) continue;
          context.beginPath();
          context.moveTo(pointA.x, pointA.y);
          context.lineTo(pointB.x, pointB.y);
          context.strokeStyle =
            copper || nearPointer
              ? rgba(palette.accent, alpha)
              : rgba(palette.ink, alpha);
          context.lineWidth = copper || nearPointer ? 1.15 : 1;
          context.stroke();
        }
      }

      // Copper packets moving along the field.
      for (const tracer of tracers) {
        const from = projected[tracer.from];
        const to = projected[tracer.to];
        if (!from || !to) continue;
        if (!staticMode) {
          tracer.progress += tracer.speed * dt;
          if (tracer.progress >= 1) {
            if (nodes[tracer.to]?.fade > 0.25) {
              ripples.push({ nodeIndex: tracer.to, age: 0, duration: 920 });
              if (ripples.length > 14) ripples.shift();
            }
            tracer.progress = 0;
            tracer.from = tracer.to;
            tracer.to = pickNeighbour(tracer.from, projected, linkDistance);
          }
        }
        const progress = staticMode
          ? ((tracer.progress * 0.6) % 0.82) + 0.08
          : tracer.progress;
        const tail = Math.max(0, progress - 0.1);
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const distance = Math.hypot(dx, dy);
        if (distance > linkDistance * 3.2) continue;
        const headX = from.x + dx * progress;
        const headY = from.y + dy * progress;
        const tailX = from.x + dx * tail;
        const tailY = from.y + dy * tail;
        const fade = Math.min(from.fade, to.fade) * intensity;
        if (fade < 0.15) continue;

        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(headX, headY);
        context.strokeStyle = rgba(palette.accent, 0.45 * fade);
        context.lineWidth = 1.25;
        context.stroke();

        context.beginPath();
        context.arc(headX, headY, 2, 0, Math.PI * 2);
        context.fillStyle = rgba(palette.accent, 0.88 * fade);
        context.fill();
      }

      // Node arrival ripples.
      if (!staticMode && ripples.length > 0) {
        const nextRipples: ArrivalRipple[] = [];
        for (const ripple of ripples) {
          ripple.age += dt;
          if (ripple.age >= ripple.duration) continue;
          const target = projected[ripple.nodeIndex];
          if (!target) continue;
          const t = ripple.age / ripple.duration;
          const ringR = 3 + easeOutCubic(t) * 14;
          const ringAlpha = (1 - t) * 0.45 * target.fade * intensity;
          if (ringAlpha > 0.01) {
            context.beginPath();
            context.arc(target.x, target.y, ringR, 0, Math.PI * 2);
            context.strokeStyle = rgba(palette.accent, ringAlpha);
            context.lineWidth = 1;
            context.stroke();
          }
          nextRipples.push(ripple);
        }
        ripples = nextRipples;
      }

      // Nodes.
      for (let index = 0; index < nodes.length; index += 1) {
        const node = nodes[index];
        const point = projected[index];
        const fade = point.fade * intensity;
        if (fade < 0.08) continue;

        let waveBoost = 0;
        if (!staticMode && waveRadius > 0) {
          const distFromWave = Math.abs(
            Math.hypot(point.x - waveOriginX, point.y - waveOriginY) - waveRadius,
          );
          if (distFromWave < 56) {
            waveBoost = (1 - distFromWave / 56) * (1 - waveT) * 0.7;
          }
        }

        if (node.signal || waveBoost > 0.25) {
          context.beginPath();
          context.arc(point.x, point.y, node.radius + 2.6 + waveBoost * 2.5, 0, Math.PI * 2);
          context.strokeStyle = rgba(palette.accent, (0.38 + waveBoost * 0.45) * fade);
          context.lineWidth = 1;
          context.stroke();
          context.beginPath();
          context.arc(point.x, point.y, node.radius + waveBoost * 0.6, 0, Math.PI * 2);
          context.fillStyle = rgba(palette.accent, Math.min(1, 0.82 + waveBoost * 0.18) * fade);
          context.fill();
        } else {
          context.beginPath();
          context.arc(point.x, point.y, node.radius, 0, Math.PI * 2);
          context.fillStyle = rgba(palette.ink, node.alpha * fade);
          context.fill();
        }
      }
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
        lastFrameTime = performance.now();
        raf = window.requestAnimationFrame(frame);
      } else if (!shouldRun && running) {
        running = false;
        window.cancelAnimationFrame(raf);
        if (reduced) drawFrame(performance.now(), true);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced || !finePointerQuery.matches) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      pointerTarget.x = clamp((localX / rect.width) * 2 - 1, -1, 1);
      pointerTarget.y = clamp((localY / rect.height) * 2 - 1, -1, 1);
      pointerTarget.clientX = localX;
      pointerTarget.clientY = localY;
      pointerTarget.active =
        localX >= 0 && localX <= rect.width && localY >= 0 && localY <= rect.height;
    };

    const onVisibility = () => syncLoop();
    const onReducedChange = () => {
      reduced = reduceQuery.matches;
      syncLoop();
      if (reduced) drawFrame(performance.now(), true);
    };

    const paletteObserver = new MutationObserver(() => {
      palette = readCanvasPalette();
      if (reduced && !running) drawFrame(performance.now(), true);
    });

    const onResize = () => resize();
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(canvas);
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
      intersectionObserver.observe(canvas);
    }

    palette = readCanvasPalette();
    startTime = performance.now();
    pulseWaveStart = startTime;
    resize();
    setReady(true);
    drawFrame(performance.now(), reduced);
    syncLoop();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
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
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceQuery.removeEventListener("change", onReducedChange);
    };
  }, [seed]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      data-ready={ready ? "true" : "false"}
      aria-hidden="true"
    />
  );
}
