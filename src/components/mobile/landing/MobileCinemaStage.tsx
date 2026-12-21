"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import { Pause, Play, RotateCw } from "lucide-react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";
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
import { MOBILE_CURVES, MOBILE_SPRING_DETENT, MOBILE_SPRING_SNAPPY } from "@/lib/mobile/motionPresets";

export type CinemaMode = "portrait" | "memory" | "verify";

const MODES: ReadonlyArray<{ id: CinemaMode; label: string; tag: string }> = [
  { id: "portrait", label: "Portrait", tag: "OSC · SCAN" },
  { id: "memory", label: "Memory", tag: "VEC · 1024" },
  { id: "verify", label: "Verify", tag: "SHA · 256" },
];

const CHAPTER_DURATION_MS = 6400;
const HEX_CHARS = "0123456789ABCDEF";

function triggerHaptic(ms = 8) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported or blocked haptic calls
  }
}

function silhouetteHalfWidth(y: number): number {
  let halfWidth = 0;

  // Head ellipse
  const headCenter = 0.345;
  const headRadiusY = 0.195;
  const headRadiusX = 0.155;
  const dy = (y - headCenter) / headRadiusY;
  if (Math.abs(dy) < 1) {
    const jaw = 0.93 + 0.07 * smoothstep(0.32, 1, Math.abs(dy));
    halfWidth = Math.max(halfWidth, headRadiusX * Math.sqrt(1 - dy * dy) * jaw);
  }

  // Ears hint near eye line
  const earDy = (y - 0.36) / 0.055;
  if (Math.abs(earDy) < 1) {
    halfWidth = Math.max(halfWidth, 0.168 * Math.sqrt(1 - earDy * earDy * 0.72));
  }

  // Neck
  if (y > 0.435 && y < 0.61) {
    const neck = smoothstep(0.435, 0.51, y) * (1 - smoothstep(0.555, 0.61, y));
    halfWidth = Math.max(halfWidth, 0.058 * neck);
  }

  // Shoulders
  if (y > 0.545) {
    const shoulderT = clamp((y - 0.545) / 0.34, 0, 1);
    const shoulders = 0.06 + 0.25 * Math.pow(shoulderT, 0.56);
    halfWidth = Math.max(halfWidth, shoulders);
  }

  return halfWidth;
}

type MemoryNode = {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
  lifeOffset: number;
  tier: number;
};

type VerifyPacket = {
  lane: number;
  offset: number;
  speed: number;
  valid: boolean;
};

function drawGridAndRulers(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: CanvasPalette,
) {
  const isLight = palette.ink[0] < 80;
  const gridAlpha = isLight ? 0.06 : 0.048;
  const stepX = Math.max(26, width / 12);
  const stepY = Math.max(24, height / 10);

  ctx.lineWidth = 1;
  ctx.strokeStyle = rgba(palette.ink, gridAlpha);
  ctx.beginPath();
  for (let x = stepX; x < width - 1; x += stepX) {
    const rx = Math.round(x) + 0.5;
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx, height);
  }
  for (let y = stepY; y < height - 1; y += stepY) {
    const ry = Math.round(y) + 0.5;
    ctx.moveTo(0, ry);
    ctx.lineTo(width, ry);
  }
  ctx.stroke();

  // Subtle architectural ruler ticks along top and left
  ctx.strokeStyle = rgba(palette.ink, isLight ? 0.16 : 0.14);
  ctx.beginPath();
  for (let x = 8; x < width - 8; x += 8) {
    const major = Math.round(x / 8) % 4 === 0;
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, major ? 7 : 3.5);
  }
  for (let y = 8; y < height - 8; y += 8) {
    const major = Math.round(y / 8) % 4 === 0;
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(major ? 7 : 3.5, y + 0.5);
  }
  ctx.stroke();

  // Corner optical crop marks
  const crop = 12;
  const inset = 6.5;
  ctx.strokeStyle = rgba(palette.accent, isLight ? 0.5 : 0.42);
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  // TL
  ctx.moveTo(inset, inset + crop);
  ctx.lineTo(inset, inset);
  ctx.lineTo(inset + crop, inset);
  // TR
  ctx.moveTo(width - inset - crop, inset);
  ctx.lineTo(width - inset, inset);
  ctx.lineTo(width - inset, inset + crop);
  // BL
  ctx.moveTo(inset, height - inset - crop);
  ctx.lineTo(inset, height - inset);
  ctx.lineTo(inset + crop, height - inset);
  // BR
  ctx.moveTo(width - inset - crop, height - inset);
  ctx.lineTo(width - inset, height - inset);
  ctx.lineTo(width - inset, height - inset - crop);
  ctx.stroke();
}

function drawPortraitMode(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: CanvasPalette,
  t: number,
  modeElapsed: number,
  pointer: { x: number; y: number; active: boolean },
  harmonicJitter: number,
  accentInterval: number,
  dust: Array<{ x: number; y: number; r: number; p: number; s: number; a: boolean }>,
  staticMode: boolean,
) {
  const isLight = palette.ink[0] < 80;
  const reveal = staticMode ? 1 : easeOutCubic(clamp(modeElapsed / 780, 0, 1));
  const revealY = 0.08 + reveal * 0.94;
  const cx = width * 0.5 + (pointer.x - 0.5) * width * 0.04;
  const eyeY = height * (0.345 + (pointer.y - 0.5) * 0.024);

  // Soft radial backlight glow behind silhouette
  const glow = ctx.createRadialGradient(cx, height * 0.42, 8, cx, height * 0.44, Math.min(width, height) * 0.56);
  glow.addColorStop(0, rgba(palette.accent, isLight ? 0.14 : 0.16));
  glow.addColorStop(0.55, rgba(palette.accent, isLight ? 0.04 : 0.05));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Axis + eye registration hairlines
  ctx.save();
  ctx.setLineDash([2, 5]);
  ctx.strokeStyle = rgba(palette.ink, isLight ? 0.14 : 0.13);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, height * 0.1);
  ctx.lineTo(cx, height * 0.9);
  ctx.moveTo(width * 0.1, eyeY);
  ctx.lineTo(width * 0.9, eyeY);
  ctx.stroke();
  ctx.restore();

  // Continuous phosphor laser scan beam
  const scanPeriod = 3.8;
  const scanCycle = staticMode ? 0.48 : (t % scanPeriod) / scanPeriod;
  const scanYNorm = lerp(0.11, 0.9, 0.5 - 0.5 * Math.cos(scanCycle * Math.PI * 2));
  const fingerBias = pointer.active ? clamp(pointer.y, 0.12, 0.9) : scanYNorm;
  const activeScanY = staticMode ? 0.49 : fingerBias;
  const scanPx = activeScanY * height;

  // Woven oscilloscope silhouette rows
  const rows = clamp(Math.round(height / 6.3), 40, 56);
  const baseAmp = Math.min(7.5, width * 0.02);
  const top = 0.14;
  const span = 0.74;

  for (let row = 0; row < rows; row += 1) {
    const yNorm = top + (row / (rows - 1)) * span;
    if (!staticMode && yNorm > revealY) break;

    const halfWidth = silhouetteHalfWidth(yNorm);
    const halfPx = halfWidth * Math.min(width, height * 1.18);
    if (halfPx < 2) continue;

    const yPx = yNorm * height;
    const accentRow = row % accentInterval === 1;
    const distScan = Math.abs(yNorm - activeScanY);
    const scanGlow = clamp(1 - distScan / 0.09, 0, 1);

    const widthRatio = clamp(halfWidth / 0.31, 0.18, 1);
    const rowPhase = t * (1.2 + (row % 5) * 0.08) + row * 0.55 + harmonicJitter;
    const pointerWarp = pointer.active
      ? Math.exp(-Math.pow((yNorm - pointer.y) * 5.5, 2)) * 3.8
      : 0;
    const amp =
      baseAmp * (0.48 + 0.52 * widthRatio) * (0.86 + 0.14 * Math.sin(t * 1.1 + row * 0.25)) +
      scanGlow * 2.2 +
      pointerWarp;

    const segments = Math.max(22, Math.round((halfPx * 2) / 4.2));
    ctx.beginPath();
    for (let s = 0; s <= segments; s += 1) {
      const u = s / segments;
      const x = cx - halfPx + u * halfPx * 2;
      const env = Math.pow(Math.sin(Math.PI * u), 0.78);
      const localShift = pointer.active ? (pointer.x - 0.5) * 3.2 : 0;
      const wave =
        Math.sin((u - 0.5) * 11.4 + rowPhase + localShift) +
        0.4 * Math.sin((u - 0.5) * 23 - rowPhase * 1.3 + row * 0.35);
      const y = yPx + env * amp * wave;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }

    const highlighted = accentRow || scanGlow > 0.25;
    ctx.strokeStyle = highlighted
      ? rgba(palette.accent, isLight ? 0.62 + scanGlow * 0.3 : 0.52 + scanGlow * 0.44)
      : rgba(palette.ink, isLight ? 0.54 + scanGlow * 0.2 : 0.48 + scanGlow * 0.28);
    ctx.lineWidth = scanGlow > 0.45 ? 1.35 : accentRow ? 1.05 : 0.88;
    ctx.stroke();

    // Fine registration ticks framing each row
    if (row % 2 === 0) {
      ctx.fillStyle = rgba(highlighted ? palette.accent : palette.ink, highlighted ? 0.78 : 0.26);
      ctx.fillRect(cx - halfPx - 5, yPx - 0.8, 2, 1.6);
      ctx.fillRect(cx + halfPx + 3, yPx - 0.8, 2, 1.6);
    }
  }

  // Luminous horizontal scanline + soft halo
  const band = ctx.createLinearGradient(0, scanPx - 20, 0, scanPx + 20);
  band.addColorStop(0, "rgba(0,0,0,0)");
  band.addColorStop(0.5, rgba(palette.accent, isLight ? 0.2 : 0.28));
  band.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = band;
  ctx.fillRect(width * 0.05, scanPx - 20, width * 0.9, 40);

  ctx.strokeStyle = rgba(palette.accent, isLight ? 0.85 : 0.92);
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(width * 0.04, Math.round(scanPx) + 0.5);
  ctx.lineTo(width * 0.96, Math.round(scanPx) + 0.5);
  ctx.stroke();

  // Ambient floating optical dust around silhouette
  for (const d of dust) {
    const px = d.x * width + Math.sin(t * d.s + d.p) * 8;
    const py = d.y * height + Math.cos(t * d.s * 0.85 + d.p) * 7;
    const pulse = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 1.8 + d.p));
    ctx.fillStyle = d.a
      ? rgba(palette.accent, 0.72 * pulse)
      : rgba(palette.ink, 0.4 * pulse);
    ctx.beginPath();
    ctx.arc(px, py, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMemoryMode(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: CanvasPalette,
  t: number,
  pointer: { x: number; y: number; active: boolean },
  nodes: MemoryNode[],
  staticMode: boolean,
) {
  const isLight = palette.ink[0] < 80;
  const queryX = pointer.active ? pointer.x * width : width * (0.5 + Math.sin(t * 0.65) * 0.26);
  const queryY = pointer.active ? pointer.y * height : height * (0.48 + Math.cos(t * 0.52) * 0.2);

  // Subtle concentric vector space rings
  ctx.strokeStyle = rgba(palette.ink, isLight ? 0.08 : 0.065);
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.48, Math.min(width, height) * 0.14 * i, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Compute node positions + decay values
  const projected = nodes.map((n, idx) => {
    const px = n.x * width + Math.sin(t * n.speed + n.phase) * 10;
    const py = n.y * height + Math.cos(t * n.speed * 0.8 + n.phase) * 8;
    const life = staticMode ? 0.45 + (idx % 5) * 0.12 : (Math.sin(t * 0.6 + n.lifeOffset) + 1) * 0.5;
    const dist = Math.hypot(px - queryX, py - queryY);
    return { x: px, y: py, r: n.radius, life, dist, tier: n.tier };
  });

  // Connect nearby nodes (sparse lattice)
  const maxLink = Math.min(width, height) * 0.34;
  ctx.lineWidth = 0.85;
  for (let i = 0; i < projected.length; i += 1) {
    for (let j = i + 1; j < projected.length; j += 1) {
      const a = projected[i];
      const b = projected[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < maxLink) {
        const s = (1 - d / maxLink) * Math.min(a.life, b.life);
        ctx.strokeStyle = rgba(palette.ink, s * (isLight ? 0.18 : 0.14));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  // Query pulse ring
  const pulseR = staticMode ? 74 : 26 + ((t * 58) % (Math.min(width, height) * 0.48));
  const pulseAlpha = staticMode ? 0.32 : clamp(1 - pulseR / (Math.min(width, height) * 0.48), 0, 1) * 0.5;
  ctx.strokeStyle = rgba(palette.accent, pulseAlpha);
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(queryX, queryY, pulseR, 0, Math.PI * 2);
  ctx.stroke();

  // Top-5 retrieved nodes glow copper with curved arcs back to query origin
  const ranked = [...projected].sort((a, b) => a.dist - b.dist).slice(0, 5);
  const rankedSet = new Set(ranked);

  for (const rNode of ranked) {
    const midX = (queryX + rNode.x) * 0.5;
    const midY = (queryY + rNode.y) * 0.5 - 16;
    ctx.strokeStyle = rgba(palette.accent, isLight ? 0.58 : 0.62);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(queryX, queryY);
    ctx.quadraticCurveTo(midX, midY, rNode.x, rNode.y);
    ctx.stroke();
  }

  // Draw all nodes with decaying alpha halo
  for (const p of projected) {
    const retrieved = rankedSet.has(p);
    if (retrieved) {
      ctx.strokeStyle = rgba(palette.accent, 0.52);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = retrieved
      ? rgba(palette.accent, 0.96)
      : rgba(palette.ink, 0.16 + p.life * 0.55);
    ctx.beginPath();
    ctx.arc(p.x, p.y, retrieved ? p.r + 1.4 : p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Query origin crosshair dot
  ctx.fillStyle = rgba(palette.accent, 1);
  ctx.beginPath();
  ctx.arc(queryX, queryY, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(palette.ink, 0.65);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(queryX, queryY, 9.5, 0, Math.PI * 2);
  ctx.stroke();

  // Live ContextOS forgetting-cap telemetry stamp
  const capCount = staticMode ? 14 : 12 + Math.floor(((Math.sin(t * 0.9) + 1) * 0.5) * 8);
  ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = rgba(palette.muted, 0.92);
  ctx.fillText(`CONTEXTOS · VECTOR(1024) · CAP ${String(capCount).padStart(2, "0")}/20`, 16, height - 16);
}

function drawVerifyMode(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: CanvasPalette,
  t: number,
  pointer: { x: number; y: number; active: boolean },
  packets: VerifyPacket[],
  staticMode: boolean,
) {
  const isLight = palette.ink[0] < 80;
  const gateXs = [width * 0.3, width * 0.54, width * 0.78];
  const gateLabels = ["AST", "TEST", "SEAL"];
  const trackTop = height * 0.36;
  const trackMid = height * 0.54;
  const trackBot = height * 0.72;
  const lanes = [trackTop, trackMid, trackBot];

  // Horizontal verification rails
  ctx.strokeStyle = rgba(palette.ink, isLight ? 0.14 : 0.12);
  ctx.lineWidth = 1;
  for (const ly of lanes) {
    ctx.beginPath();
    ctx.moveTo(width * 0.06, ly);
    ctx.lineTo(width * 0.92, ly);
    ctx.stroke();
  }

  // Gate columns (kept cleanly below top HUD safe zone)
  gateXs.forEach((gx, idx) => {
    const activePulse = pointer.active
      ? clamp(1 - Math.abs(pointer.x * width - gx) / 70, 0, 1)
      : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.2 - idx * 1.1));
    ctx.strokeStyle = rgba(palette.accent, isLight ? 0.38 + activePulse * 0.4 : 0.28 + activePulse * 0.5);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(gx, height * 0.285);
    ctx.lineTo(gx, height * 0.8);
    ctx.stroke();

    // Gate node pips on rails
    for (const ly of lanes) {
      ctx.fillStyle = rgba(palette.accent, 0.32 + activePulse * 0.5);
      ctx.beginPath();
      ctx.arc(gx, ly, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = "center";
    ctx.fillStyle = rgba(palette.accent, 0.95);
    ctx.fillText(gateLabels[idx], gx, height * 0.25);
  });
  ctx.textAlign = "left";

  // Flowing packets: valid packets sail across & turn copper-sealed; invalid packets deflect down at TEST gate
  const rejectColor: [number, number, number] = isLight ? [168, 52, 46] : [224, 108, 96];
  for (const pkt of packets) {
    const p = staticMode ? (pkt.offset % 0.86) + 0.06 : (pkt.offset + t * pkt.speed) % 1;
    let x = lerp(width * 0.06, width * 0.92, p);
    let y = lanes[pkt.lane];
    let alpha = 1;
    let rejected = false;
    const gate2Ratio = (gateXs[1] - width * 0.06) / (width * 0.86);
    const gate3Ratio = (gateXs[2] - width * 0.06) / (width * 0.86);

    if (!pkt.valid && p > gate2Ratio) {
      rejected = true;
      const drop = clamp((p - gate2Ratio) / 0.35, 0, 1);
      y += drop * drop * 54;
      x -= drop * 12;
      alpha = 1 - drop * 0.85;
    }

    const sealed = pkt.valid && p >= gate3Ratio;
    const color = rejected ? rejectColor : sealed ? palette.accent : palette.ink;

    // Motion tail
    ctx.strokeStyle = rgba(color, alpha * 0.38);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.max(width * 0.06, x - 20), y);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Packet head
    ctx.fillStyle = rgba(color, alpha * 0.96);
    if (sealed) {
      ctx.beginPath();
      ctx.arc(x, y, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba(palette.accent, alpha * 0.48);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
  }

  // Right-side sealed ring badge
  const sealX = width * 0.895;
  const sealY = trackMid;
  ctx.strokeStyle = rgba(palette.accent, 0.72);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sealX - 4.5, sealY + 0.5);
  ctx.lineTo(sealX - 1.2, sealY + 4);
  ctx.lineTo(sealX + 5, sealY - 3.5);
  ctx.stroke();

  ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = rgba(palette.muted, 0.92);
  ctx.fillText("CODEGUARDIAN · 2,081+ TESTS · SHA-256 SEALED", 16, height - 16);
}

/**
 * Full-width cinema-grade mobile hero centerpiece:
 * - Real-time 60/120fps procedural canvas with 3 auto-cycling engineering demo modes
 * - 3D spring-damped perspective tilt + finger-scrubbed wave/query ripples
 * - Video-style copper scrubber timeline, Play/Pause, Apple Liquid Glass HUD pills
 * - Optical Reseed recalibration wipe + odometer hex scramble + hero shockwave
 */
export function MobileCinemaStage({
  focusRef,
  onPulseShockwave,
  autoPlayDefault = false,
  variant = "mobile",
  className,
}: {
  focusRef?: RefObject<{ x: number; y: number } | null>;
  onPulseShockwave?: () => void;
  autoPlayDefault?: boolean;
  variant?: "desktop" | "mobile";
  className?: string;
}) {
  const { seed, recalibrateSeed } = useLandingSeedControls();
  const reduce = useHydrationSafeReducedMotion();
  const activeSeed = seed ?? LANDING_SEED_FALLBACK;

  const [mode, setMode] = useState<CinemaMode>("portrait");
  const [playing, setPlaying] = useState(autoPlayDefault);
  const [displaySeed, setDisplaySeed] = useState(activeSeed);
  const [flashNonce, setFlashNonce] = useState(0);
  const [canvasReady, setCanvasReady] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.48, active: false });
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const modeRef = useRef<CinemaMode>(mode);
  const playingRef = useRef(playing);
  const chapterElapsedRef = useRef(0);
  const modeStartRef = useRef(0);
  const scrambleTimerRef = useRef<number>(0);

  // Sync refs without restarting canvas loop unnecessarily
  useEffect(() => {
    modeRef.current = mode;
    modeStartRef.current = performance.now();
    chapterElapsedRef.current = 0;
  }, [mode]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  // Odometer hex scramble whenever seed updates
  useEffect(() => {
    if (reduce) return;
    window.clearInterval(scrambleTimerRef.current);
    let ticks = 0;
    scrambleTimerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= 10) {
        window.clearInterval(scrambleTimerRef.current);
        setDisplaySeed(activeSeed);
        return;
      }
      const next = activeSeed
        .split("")
        .map((ch, idx) =>
          idx < Math.floor((ticks / 10) * activeSeed.length)
            ? ch
            : HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)],
        )
        .join("");
      setDisplaySeed(next);
    }, 36);

    return () => window.clearInterval(scrambleTimerRef.current);
  }, [activeSeed, reduce]);

  const shownSeed = reduce ? activeSeed : displaySeed;

  // Spring-damped subtle 3D perspective tilt on thumb drag
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const rotateY = useSpring(useTransform(rawTiltX, [-1, 1], [-5, 5]), {
    stiffness: 240,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(rawTiltY, [-1, 1], [4.5, -4.5]), {
    stiffness: 240,
    damping: 22,
  });

  const handleModeSelect = useCallback((next: CinemaMode) => {
    triggerHaptic(6);
    setMode(next);
    chapterElapsedRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(0)";
    }
  }, []);

  const handleReseed = useCallback(() => {
    triggerHaptic(10);
    recalibrateSeed();
    onPulseShockwave?.();
    setFlashNonce((n) => n + 1);
    chapterElapsedRef.current = 0;
  }, [onPulseShockwave, recalibrateSeed]);

  // Main real-time procedural canvas engine
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rng = mulberry32(hashSeed(`${activeSeed}:cinema`));
    const harmonicJitter = rng() * 2.2;
    const accentInterval = 4 + Math.floor(rng() * 3);
    const dust = Array.from({ length: 16 }, (_, i) => ({
      x: 0.1 + rng() * 0.8,
      y: 0.12 + rng() * 0.76,
      r: 1.1 + rng() * 1.5,
      p: rng() * Math.PI * 2,
      s: 0.45 + rng() * 0.75,
      a: i % 3 === 0,
    }));
    const memoryNodes: MemoryNode[] = Array.from({ length: 24 }, (_, i) => ({
      x: 0.12 + rng() * 0.76,
      y: 0.18 + rng() * 0.64,
      radius: 2 + rng() * 2.2,
      phase: rng() * Math.PI * 2,
      speed: 0.35 + rng() * 0.5,
      lifeOffset: rng() * Math.PI * 2,
      tier: i % 3,
    }));
    const verifyPackets: VerifyPacket[] = Array.from({ length: 11 }, (_, i) => ({
      lane: i % 3,
      offset: (i / 11 + rng() * 0.08) % 1,
      speed: 0.18 + rng() * 0.14,
      valid: i % 4 !== 1,
    }));

    let palette = readCanvasPalette();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let inView = true;
    let lastNow = performance.now();
    modeStartRef.current = lastNow;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      width = Math.floor(rect.width);
      height = Math.floor(rect.height);
      const isInApp = document.documentElement.classList.contains("is-inapp");
      dpr = Math.min(window.devicePixelRatio || 1, isInApp ? 1.25 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    const draw = (now: number) => {
      if (width < 4 || height < 4) return;
      const dt = Math.min(50, Math.max(0, now - lastNow));
      lastNow = now;

      if (!reduce && playingRef.current && !pointerRef.current.active) {
        chapterElapsedRef.current += dt;
        const progress = clamp(chapterElapsedRef.current / CHAPTER_DURATION_MS, 0, 1);
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        }
        if (chapterElapsedRef.current >= CHAPTER_DURATION_MS) {
          chapterElapsedRef.current = 0;
          const curIdx = MODES.findIndex((m) => m.id === modeRef.current);
          const nextMode = MODES[(curIdx + 1) % MODES.length].id;
          modeRef.current = nextMode;
          modeStartRef.current = now;
          setMode(nextMode);
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawGridAndRulers(ctx, width, height, palette);

      const t = reduce ? 0.5 : now * 0.001;
      const modeElapsed = now - modeStartRef.current;
      const currentMode = modeRef.current;

      if (currentMode === "portrait") {
        drawPortraitMode(
          ctx,
          width,
          height,
          palette,
          t,
          modeElapsed,
          pointerRef.current,
          harmonicJitter,
          accentInterval,
          dust,
          reduce,
        );
      } else if (currentMode === "memory") {
        drawMemoryMode(ctx, width, height, palette, t, pointerRef.current, memoryNodes, reduce);
      } else {
        drawVerifyMode(ctx, width, height, palette, t, pointerRef.current, verifyPackets, reduce);
      }
    };

    const shouldRun = () => !reduce && inView && !document.hidden;

    const loop = (now: number) => {
      if (!running) return;
      draw(now);
      if (shouldRun()) {
        raf = window.requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    const start = () => {
      if (!shouldRun() || running) return;
      running = true;
      lastNow = performance.now();
      raf = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      running = false;
    };

    resize();
    draw(performance.now());
    setCanvasReady(true);
    start();

    const ro = new ResizeObserver(() => {
      resize();
      if (!running) draw(performance.now());
    });
    ro.observe(canvas);

    const mo = new MutationObserver(() => {
      palette = readCanvasPalette();
      if (!running) draw(performance.now());
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
              if (inView) start();
              else stop();
            },
            { threshold: 0.05 },
          )
        : null;
    io?.observe(stage);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      ro.disconnect();
      mo.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [activeSeed, reduce]);

  // Redraw single static frame when reduced-motion user switches tabs
  useEffect(() => {
    if (!reduce) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.floor(rect.width);
    const height = Math.floor(rect.height);
    const palette = readCanvasPalette();
    const rng = mulberry32(hashSeed(`${activeSeed}:cinema`));
    const dust = Array.from({ length: 16 }, (_, i) => ({
      x: 0.1 + rng() * 0.8,
      y: 0.12 + rng() * 0.76,
      r: 1.1 + rng() * 1.5,
      p: rng() * Math.PI * 2,
      s: 0.45 + rng() * 0.75,
      a: i % 3 === 0,
    }));
    const memoryNodes: MemoryNode[] = Array.from({ length: 24 }, (_, i) => ({
      x: 0.12 + rng() * 0.76,
      y: 0.18 + rng() * 0.64,
      radius: 2 + rng() * 2.2,
      phase: rng() * Math.PI * 2,
      speed: 0.35 + rng() * 0.5,
      lifeOffset: rng() * Math.PI * 2,
      tier: i % 3,
    }));
    const verifyPackets: VerifyPacket[] = Array.from({ length: 11 }, (_, i) => ({
      lane: i % 3,
      offset: (i / 11 + rng() * 0.08) % 1,
      speed: 0.18 + rng() * 0.14,
      valid: i % 4 !== 1,
    }));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawGridAndRulers(ctx, width, height, palette);
    if (mode === "portrait") {
      drawPortraitMode(ctx, width, height, palette, 0.5, 2000, { x: 0.5, y: 0.48, active: false }, rng() * 2, 5, dust, true);
    } else if (mode === "memory") {
      drawMemoryMode(ctx, width, height, palette, 0.5, { x: 0.5, y: 0.48, active: false }, memoryNodes, true);
    } else {
      drawVerifyMode(ctx, width, height, palette, 0.5, { x: 0.5, y: 0.48, active: false }, verifyPackets, true);
    }
  }, [activeSeed, mode, reduce]);

  const updatePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
    pointerRef.current = { x, y, active: true };
    if (focusRef) focusRef.current = { x, y };
    if (!reduce) {
      rawTiltX.set(x * 2 - 1);
      rawTiltY.set(y * 2 - 1);
    }
  };

  const resetPointer = () => {
    pointerRef.current = { x: 0.5, y: 0.48, active: false };
    if (focusRef) focusRef.current = null;
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  const activeMeta = MODES.find((m) => m.id === mode) ?? MODES[0];
  const isDesktop = variant === "desktop";

  const handleViewportPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button > 0) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
    updatePointer(e);
  };

  const handleViewportPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (start) {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        const idx = MODES.findIndex((m) => m.id === mode);
        const nextIdx =
          dx < 0 ? (idx + 1) % MODES.length : (idx - 1 + MODES.length) % MODES.length;
        handleModeSelect(MODES[nextIdx].id);
        resetPointer();
        return;
      }
    }
    onPulseShockwave?.();
    resetPointer();
  };

  return (
    <div style={{ perspective: isDesktop ? 1100 : undefined }} className={className}>
      <motion.div
        ref={stageRef}
        className={`m-cinema-card ${isDesktop ? "m-cinema-card--desktop" : "m-cinema-card--mobile"}`}
        style={reduce || !isDesktop ? undefined : { rotateX, rotateY }}
        initial={reduce || !isDesktop ? false : { opacity: 0, scale: 1.02 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduce ? 0.14 : 0.56, delay: reduce ? 0 : 0.08, ease: [0.16, 1, 0.3, 1] }}
        role="region"
        aria-label="Interactive AI systems visual stage"
      >
        {/* Clean Unobstructed Canvas Viewport (no heavy top bar; swipe left/right on mobile) */}
        <div
          className="m-cinema-viewport"
          onPointerDown={handleViewportPointerDown}
          onPointerMove={(e) => {
            if (!pointerRef.current.active && e.pointerType !== "mouse") return;
            updatePointer(e);
          }}
          onPointerUp={handleViewportPointerUp}
          onPointerCancel={() => {
            swipeStartRef.current = null;
            resetPointer();
          }}
          onPointerLeave={() => {
            swipeStartRef.current = null;
            resetPointer();
          }}
        >
          {/* Quiet inline seed & status readout — zero boxes or heavy pills */}
          <div className="m-cinema-meta" aria-hidden="true">
            <span className="m-mono-num">AK / {shownSeed}</span>
            <span className="m-cinema-meta-right">
              <span className="m-seed-pulse" />
              <span className="m-mono-num">
                {playing && !reduce ? "Auto" : activeMeta.tag}
              </span>
            </span>
          </div>

          {/* Instant SSR optical glow backdrop */}
          <svg
            viewBox="0 0 360 300"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="m-cinema-ssr-frame"
            data-ready={canvasReady ? "true" : "false"}
          >
            <defs>
              <radialGradient id="cinema-ssr-glow" cx="50%" cy="46%" r="58%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.14" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="360" height="300" fill="url(#cinema-ssr-glow)" />
            <circle cx="180" cy="140" r="64" fill="none" stroke="var(--line-strong)" strokeWidth="0.7" opacity="0.32" />
          </svg>

          <canvas
            ref={canvasRef}
            className="m-cinema-canvas"
            aria-hidden="true"
          />

          {/* Optical Reseed Flash Wipe */}
          <AnimatePresence>
            {flashNonce > 0 && !reduce ? (
              <motion.span
                key={flashNonce}
                aria-hidden="true"
                className="m-cinema-reseed-flash"
                initial={{ opacity: 0.9, y: "-105%" }}
                animate={{ opacity: 0, y: "105%" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.58, ease: MOBILE_CURVES.out }}
              />
            ) : null}
          </AnimatePresence>
        </div>

        {/* Hairline Progress Scrubber */}
        <div className="m-cinema-scrubber" aria-hidden="true">
          <span
            ref={progressBarRef}
            className="m-cinema-scrubber-fill"
            style={{ transform: reduce ? "scaleX(1)" : "scaleX(0)" }}
          />
        </div>

        {/* Single Tight Native Pill Row — matches site buttons exactly */}
        <div className="m-cinema-bar">
          <div className="m-cinema-tabs" role="tablist" aria-label="Visual simulation mode">
            {MODES.map((item) => {
              const active = item.id === mode;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleModeSelect(item.id)}
                  className={`m-cinema-tab ${active ? "is-active" : ""}`.trim()}
                >
                  {active ? (
                    reduce ? (
                      <span className="m-cinema-tab-pill" aria-hidden="true" />
                    ) : (
                      <motion.span
                        layoutId={isDesktop ? "d-cinema-tab-pill" : "m-cinema-tab-pill"}
                        transition={MOBILE_SPRING_SNAPPY}
                        className="m-cinema-tab-pill"
                        aria-hidden="true"
                      />
                    )
                  ) : null}
                  <span className="m-cinema-tab-label">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="m-cinema-actions">
            {!reduce ? (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(6);
                  setPlaying((p) => !p);
                }}
                aria-label={playing ? "Pause auto-cycle" : "Auto-cycle modes"}
                aria-pressed={playing}
                title={playing ? "Pause auto-cycle" : "Play auto-cycle"}
                className="m-cinema-pill-btn m-cinema-pill-btn--icon"
              >
                {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              </button>
            ) : null}

            <motion.button
              type="button"
              onClick={handleReseed}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={MOBILE_SPRING_DETENT}
              aria-label="Recalibrate procedural seed"
              title="Reseed"
              className="m-cinema-pill-btn"
            >
              <motion.span
                key={flashNonce}
                initial={reduce ? false : { rotate: 0 }}
                animate={reduce ? undefined : { rotate: 180 }}
                transition={{ duration: 0.42, ease: MOBILE_CURVES.out }}
                className="inline-flex text-accent"
              >
                <RotateCw className="size-3.5" />
              </motion.span>
              <span className="m-cinema-reseed-label">Reseed</span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
