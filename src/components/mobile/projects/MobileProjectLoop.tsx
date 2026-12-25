"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useHydrationSafeReducedMotion } from "@/lib/mobile/useHydrationSafeReducedMotion";

type Palette = {
  isLight: boolean;
  canvas: string;
  surface: string;
  ink: string;
  muted: string;
  faint: string;
  line: string;
  lineStrong: string;
  accent: string;
  accentBright: string;
  mono: string;
  sans: string;
};

type LoopVariant = "deck" | "compact" | "hero";

const LOOP_META: Record<string, { label: string; cycle: string; durationMs: number }> = {
  contextos: { label: "Memory decay · 3 signals", cycle: "Vector · Lexical · Graph", durationMs: 5200 },
  codeguardian: { label: "Deterministic gate scan", cycle: "AST · Sandbox · SHA-256", durationMs: 5400 },
  athena: { label: "Goal → sourced curriculum", cycle: "Query · Retrieve · Cite", durationMs: 5000 },
  "rag-engineering-playbook": { label: "9-stage retrieval rail", cycle: "00 Intake → 08 Control", durationMs: 5600 },
  civicresolve: { label: "Hash-chained closure", cycle: "Report · Inspect · Seal", durationMs: 5200 },
  faultline: { label: "Dependency blast radius", cycle: "Origin · Propagate · Impact", durationMs: 4800 },
  clarity: { label: "Concept decoding lens", cycle: "Raw · Extract · Structure", durationMs: 5000 },
  tamil2braille: { label: "Bounded BRF stream", cycle: "Unicode → 6-dot cells", durationMs: 5400 },
  verity: { label: "Version-checked commit", cycle: "Read-set → Commit → Seal", durationMs: 5200 },
};

function hexToRgba(color: string, alpha: number): string {
  const c = color.trim();
  if (c.startsWith("rgb")) {
    const nums = c.match(/[\d.]+/g);
    if (nums && nums.length >= 3) {
      return `rgba(${nums[0]}, ${nums[1]}, ${nums[2]}, ${alpha})`;
    }
  }
  const hex = c.replace("#", "");
  if (hex.length === 3) {
    const r = parseInt(hex[0] + hex[0], 16);
    const g = parseInt(hex[1] + hex[1], 16);
    const b = parseInt(hex[2] + hex[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (hex.length >= 6) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(211, 154, 106, ${alpha})`;
}

function readPalette(): Palette {
  const root = document.documentElement;
  const cs = getComputedStyle(root);
  const isLight = root.classList.contains("light");
  const get = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
  return {
    isLight,
    canvas: get("--canvas", isLight ? "#faf9f7" : "#08080a"),
    surface: get("--surface", isLight ? "#f2f0eb" : "#0d0d10"),
    ink: get("--ink", isLight ? "#161513" : "#f2efea"),
    muted: get("--muted", isLight ? "#524e48" : "#b5b0a8"),
    faint: get("--faint", isLight ? "#6c675f" : "#8c877f"),
    line: get("--line", isLight ? "rgba(22,21,19,0.12)" : "rgba(242,239,234,0.10)"),
    lineStrong: get("--line-strong", isLight ? "rgba(22,21,19,0.26)" : "rgba(242,239,234,0.24)"),
    accent: get("--accent", isLight ? "#a35d2c" : "#d39a6a"),
    accentBright: get("--accent-bright", isLight ? "#83461c" : "#e7b58a"),
    mono: get("--font-jetbrains-mono", "ui-monospace, Menlo, monospace"),
    sans: get("--font-geist", "ui-sans-serif, system-ui, sans-serif"),
  };
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, p: Palette) {
  const step = Math.max(18, Math.min(28, w / 16));
  ctx.strokeStyle = hexToRgba(p.ink, p.isLight ? 0.045 : 0.04);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = step; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function drawContextOS(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const cx = w * 0.48;
  const cy = h * (hero ? 0.46 : 0.5);
  const sources = [
    { x: w * (hero ? 0.19 : 0.14), y: cy - h * 0.25, label: "Vector" },
    { x: w * (hero ? 0.175 : 0.11), y: cy, label: "Lexical" },
    { x: w * (hero ? 0.19 : 0.14), y: cy + h * 0.25, label: "Graph" },
  ];
  const nodes = [
    { x: w * 0.72, y: cy - h * 0.24, stale: false, ph: 0.0 },
    { x: w * 0.84, y: cy - h * 0.1, stale: true, ph: 0.35 },
    { x: w * 0.76, y: cy + h * 0.14, stale: false, ph: 0.18 },
    { x: w * 0.87, y: cy + h * 0.26, stale: true, ph: 0.62 },
  ];

  // Radial core glow
  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.min(w, h) * 0.34);
  g.addColorStop(0, hexToRgba(p.accent, 0.22));
  g.addColorStop(1, hexToRgba(p.accent, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Incoming beams + traveling packets
  sources.forEach((s, i) => {
    ctx.strokeStyle = hexToRgba(p.ink, 0.18);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.quadraticCurveTo(w * 0.31, s.y * 0.85 + cy * 0.15, cx, cy);
    ctx.stroke();

    const u = (t * 1.15 + i * 0.33) % 1;
    const bx = (1 - u) * (1 - u) * s.x + 2 * (1 - u) * u * (w * 0.31) + u * u * cx;
    const by = (1 - u) * (1 - u) * s.y + 2 * (1 - u) * u * (s.y * 0.85 + cy * 0.15) + u * u * cy;
    ctx.fillStyle = p.accentBright;
    ctx.beginPath();
    ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hexToRgba(p.ink, 0.85);
    ctx.beginPath();
    ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2);
    ctx.fill();

    if (hero) {
      ctx.font = `500 10px ${p.sans}`;
      ctx.fillStyle = p.muted;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(s.label, s.x - 8, s.y);
    }
  });

  // Outgoing graph edges + decay fade
  nodes.forEach((n) => {
    const wave = (t + n.ph) % 1;
    const alpha = n.stale ? 0.25 + 0.6 * (1 - easeInOut(wave)) : 0.65 + 0.3 * Math.sin(wave * Math.PI * 2);
    ctx.strokeStyle = hexToRgba(n.stale ? p.faint : p.accent, alpha * 0.65);
    ctx.lineWidth = n.stale ? 1 : 1.25;
    if (n.stale) ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(n.x, n.y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = hexToRgba(n.stale ? p.muted : p.accent, alpha);
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.stale ? 3.2 : 4.2, 0, Math.PI * 2);
    ctx.fill();

    if (!n.stale) {
      const ringR = 5 + ((t * 1.4 + n.ph) % 1) * 9;
      ctx.strokeStyle = hexToRgba(p.accent, (1 - ((t * 1.4 + n.ph) % 1)) * 0.45);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  // Core ring
  const pulse = 1 + Math.sin(t * Math.PI * 2) * 0.08;
  const rCore = (hero ? 18 : 13) * pulse;
  ctx.fillStyle = p.canvas;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, rCore, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = p.ink;
  ctx.font = `600 ${hero ? 10 : 8.5}px ${p.mono}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DB", cx, cy + 0.5);

  // Decay budget bar
  const barW = Math.min(180, w * 0.44);
  const barX = (w - barW) / 2;
  const barY = h - (hero ? 20 : 12);
  ctx.fillStyle = hexToRgba(p.ink, 0.12);
  roundRectPath(ctx, barX, barY, barW, 3, 2);
  ctx.fill();
  const fill = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2));
  ctx.fillStyle = p.accent;
  roundRectPath(ctx, barX, barY, barW * fill, 3, 2);
  ctx.fill();
}

function drawCodeGuardian(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const padX = w * 0.08;
  const midY = h * (hero ? 0.48 : 0.5);

  // Patch lines block on left
  const bx = padX;
  const bw = w * 0.34;
  const bh = Math.min(hero ? 84 : 52, h * 0.62);
  const by = midY - bh / 2;
  ctx.fillStyle = hexToRgba(p.canvas, 0.72);
  ctx.strokeStyle = p.lineStrong;
  ctx.lineWidth = 1;
  roundRectPath(ctx, bx, by, bw, bh, 6);
  ctx.fill();
  ctx.stroke();

  const lines = 5;
  const lineGap = bh / (lines + 1);
  for (let i = 0; i < lines; i++) {
    const ly = by + lineGap * (i + 1);
    const lw = bw * (i === 1 ? 0.68 : i === 3 ? 0.74 : 0.5);
    const scanX = bx + t * bw;
    const hit = Math.abs(scanX - (bx + 10 + lw * 0.5)) < bw * 0.22;
    ctx.fillStyle = hit || i === 2 ? hexToRgba(p.accent, hit ? 0.9 : 0.55) : hexToRgba(p.ink, 0.22);
    roundRectPath(ctx, bx + 10, ly - 1.5, lw, 3, 1.5);
    ctx.fill();
  }

  // Sweeping scan beam inside patch block
  const beamX = bx + ((t * 1.15) % 1) * bw;
  const beamGrad = ctx.createLinearGradient(beamX - 18, 0, beamX + 6, 0);
  beamGrad.addColorStop(0, hexToRgba(p.accent, 0));
  beamGrad.addColorStop(0.85, hexToRgba(p.accentBright, 0.42));
  beamGrad.addColorStop(1, hexToRgba(p.accentBright, 0));
  ctx.fillStyle = beamGrad;
  ctx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
  ctx.strokeStyle = p.accentBright;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(beamX, by + 2);
  ctx.lineTo(beamX, by + bh - 2);
  ctx.stroke();

  // Middle gates: AST -> mypy -> pytest
  const gates = ["AST", "mypy", "test"];
  const gxStart = w * 0.5;
  const gxEnd = w * 0.74;
  gates.forEach((label, i) => {
    const gy = midY + (i - 1) * (hero ? 26 : 18);
    const active = t > 0.2 + i * 0.16 && t < 0.94;
    ctx.strokeStyle = hexToRgba(active ? p.accent : p.ink, active ? 0.7 : 0.16);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx + bw, midY);
    ctx.lineTo(gxStart, gy);
    ctx.lineTo(gxEnd, midY);
    ctx.stroke();

    ctx.fillStyle = active ? hexToRgba(p.accent, 0.16) : p.canvas;
    ctx.strokeStyle = active ? p.accent : p.lineStrong;
    roundRectPath(ctx, gxStart - 1, gy - 8, 36, 16, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? p.accentBright : p.muted;
    ctx.font = `500 8.5px ${p.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, gxStart + 17, gy + 0.5);
  });

  // Sealed badge right
  const sx = w * 0.85;
  const sealed = t > 0.68 && t < 0.96;
  const sRad = hero ? 20 : 15;
  if (sealed) {
    const ring = sRad + ((t - 0.68) / 0.28) * 14;
    ctx.strokeStyle = hexToRgba(p.accent, Math.max(0, 0.65 - (t - 0.68) * 2.2));
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(sx, midY, ring, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = sealed ? hexToRgba(p.accent, 0.18) : p.canvas;
  ctx.strokeStyle = sealed ? p.accent : p.lineStrong;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(sx, midY, sRad, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Checkmark inside seal
  ctx.strokeStyle = sealed ? p.accentBright : p.muted;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(sx - 5.5, midY + 0.5);
  ctx.lineTo(sx - 1.5, midY + 4.5);
  ctx.lineTo(sx + 6, midY - 4);
  ctx.stroke();
}

function drawAthena(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const gx = w * 0.16;
  const gy = h * 0.5;
  const modules = [0.22, 0.4, 0.6, 0.78].map((yf, idx) => ({
    x: w * 0.56,
    y: h * yf,
    citeX: w * 0.84,
    label: `Unit ${idx + 1}`,
  }));

  // Goal hub
  ctx.fillStyle = p.canvas;
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(gx, gy, hero ? 16 : 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = p.accentBright;
  ctx.beginPath();
  ctx.arc(gx, gy, 3.5, 0, Math.PI * 2);
  ctx.fill();

  if (hero) {
    ctx.font = `500 9.5px ${p.sans}`;
    ctx.fillStyle = p.muted;
    ctx.textAlign = "center";
    ctx.fillText("Goal", gx, gy + 28);
  }

  modules.forEach((m, i) => {
    const start = i * 0.18;
    const progress = clamp01((t - start) / 0.35);
    const active = progress > 0 && progress < 1;

    ctx.strokeStyle = hexToRgba(progress > 0.1 ? p.accent : p.ink, progress > 0.1 ? 0.65 : 0.14);
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(gx + (hero ? 16 : 12), gy);
    ctx.quadraticCurveTo(w * 0.36, m.y, m.x - 24, m.y);
    ctx.stroke();

    if (active) {
      const px = (1 - progress) * (1 - progress) * (gx + 12) + 2 * (1 - progress) * progress * (w * 0.36) + progress * progress * (m.x - 24);
      const py = (1 - progress) * (1 - progress) * gy + 2 * (1 - progress) * progress * m.y + progress * progress * m.y;
      ctx.fillStyle = p.accentBright;
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Module bar
    const mw = hero ? 82 : 56;
    const mh = hero ? 16 : 11;
    ctx.fillStyle = progress > 0.7 ? hexToRgba(p.accent, 0.16) : p.canvas;
    ctx.strokeStyle = progress > 0.7 ? p.accent : p.lineStrong;
    roundRectPath(ctx, m.x - mw / 2, m.y - mh / 2, mw, mh, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = progress > 0.7 ? p.accent : hexToRgba(p.ink, 0.28);
    roundRectPath(ctx, m.x - mw / 2 + 5, m.y - 1.5, (mw - 10) * Math.max(0.25, progress), 3, 1.5);
    ctx.fill();

    // Citation thread
    const cited = progress > 0.85;
    ctx.strokeStyle = hexToRgba(cited ? p.accentBright : p.ink, cited ? 0.8 : 0.12);
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(m.x + mw / 2, m.y);
    ctx.lineTo(m.citeX, m.y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = cited ? p.accentBright : hexToRgba(p.ink, 0.25);
    ctx.beginPath();
    ctx.arc(m.citeX, m.y, cited ? 3.5 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawPlaybook(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const count = 9;
  const padX = w * 0.08;
  const span = w - padX * 2;
  const step = span / (count - 1);
  const y = h * 0.5;
  const head = t * (count - 1);

  // Base rail
  ctx.strokeStyle = hexToRgba(p.ink, 0.16);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(w - padX, y);
  ctx.stroke();

  // Active copper rail trail
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(padX + head * step, y);
  ctx.stroke();

  // Traveling glowing packet
  const px = padX + head * step;
  const pg = ctx.createRadialGradient(px, y, 1, px, y, 16);
  pg.addColorStop(0, hexToRgba(p.accentBright, 0.55));
  pg.addColorStop(1, hexToRgba(p.accent, 0));
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(px, y, 16, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < count; i++) {
    const x = padX + i * step;
    const dist = Math.abs(head - i);
    const active = dist < 0.45;
    const passed = i <= head;

    if (active && (i === 4 || i === 7)) {
      ctx.strokeStyle = hexToRgba(p.accent, 0.5 * (1 - dist * 1.8));
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x, y, 10 + (1 - dist) * 9, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = passed ? p.accent : p.canvas;
    ctx.strokeStyle = passed ? p.accentBright : p.lineStrong;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(x, y, active ? 6.5 : 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (hero || i % 2 === 0) {
      ctx.font = `500 ${hero ? 9.5 : 8}px ${p.mono}`;
      ctx.fillStyle = active ? p.accentBright : p.faint;
      ctx.textAlign = "center";
      ctx.fillText(String(i).padStart(2, "0"), x, y + (hero ? 22 : 16));
    }
  }
}

function drawCivicResolve(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const labels = ["Report", "Inspect", "Proof", "Close"];
  const bw = Math.min(hero ? 68 : 50, (w - 40) / 4.8);
  const bh = hero ? 38 : 28;
  const gap = (w - w * 0.14 - bw * 4) / 3;
  const startX = w * 0.07;
  const cy = h * 0.5;

  labels.forEach((label, i) => {
    const x = startX + i * (bw + gap);
    const active = t >= i * 0.22;
    const sealing = t >= i * 0.22 && t < i * 0.22 + 0.16;

    if (i > 0) {
      const lx1 = x - gap;
      const lx2 = x;
      ctx.strokeStyle = hexToRgba(active ? p.accent : p.ink, active ? 0.85 : 0.18);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lx1, cy);
      ctx.lineTo(lx2, cy);
      ctx.stroke();

      if (active) {
        ctx.fillStyle = p.accentBright;
        ctx.beginPath();
        ctx.arc((lx1 + lx2) / 2, cy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const lift = sealing ? -3 * Math.sin(((t - i * 0.22) / 0.16) * Math.PI) : 0;
    ctx.fillStyle = active ? hexToRgba(p.accent, 0.14) : p.canvas;
    ctx.strokeStyle = active ? p.accent : p.lineStrong;
    ctx.lineWidth = active ? 1.4 : 1;
    roundRectPath(ctx, x, cy - bh / 2 + lift, bw, bh, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? p.ink : p.muted;
    ctx.font = `500 ${hero ? 9.5 : 8}px ${p.sans}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + bw / 2, cy + lift);
  });
}

function drawFaultline(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const root = { x: w * 0.16, y: h * 0.5 };
  const tier1 = [
    { x: w * 0.48, y: h * 0.24 },
    { x: w * 0.48, y: h * 0.5 },
    { x: w * 0.48, y: h * 0.76 },
  ];
  const tier2 = [
    { x: w * 0.82, y: h * 0.34 },
    { x: w * 0.82, y: h * 0.66 },
  ];

  // Expanding blast-radius wave from origin
  const waveR = t * w * 0.92;
  ctx.strokeStyle = hexToRgba(p.accent, Math.max(0, 0.42 * (1 - t)));
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(root.x, root.y, waveR, 0, Math.PI * 2);
  ctx.stroke();

  const hitAt = (nx: number, ny: number) => {
    const dist = Math.hypot(nx - root.x, ny - root.y);
    const diff = waveR - dist;
    return diff >= 0 && diff < w * 0.32 ? 1 - diff / (w * 0.32) : 0;
  };

  tier1.forEach((n1) => {
    const imp = hitAt(n1.x, n1.y);
    ctx.strokeStyle = hexToRgba(imp > 0 ? p.accent : p.ink, imp > 0 ? 0.35 + imp * 0.6 : 0.16);
    ctx.lineWidth = imp > 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(root.x, root.y);
    ctx.lineTo(n1.x, n1.y);
    ctx.stroke();

    tier2.forEach((n2, idx) => {
      if ((n1.y < h * 0.4 && idx === 1) || (n1.y > h * 0.6 && idx === 0)) return;
      const imp2 = hitAt(n2.x, n2.y);
      ctx.strokeStyle = hexToRgba(imp2 > 0 ? p.accentBright : p.ink, imp2 > 0 ? 0.35 + imp2 * 0.55 : 0.14);
      ctx.lineWidth = imp2 > 0 ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(n1.x, n1.y);
      ctx.lineTo(n2.x, n2.y);
      ctx.stroke();
    });
  });

  [...tier1, ...tier2].forEach((n) => {
    const imp = hitAt(n.x, n.y);
    ctx.fillStyle = imp > 0 ? hexToRgba(p.accent, 0.25 + imp * 0.55) : p.canvas;
    ctx.strokeStyle = imp > 0 ? p.accentBright : p.lineStrong;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(n.x, n.y, (hero ? 7 : 5) + imp * 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = p.accent;
  ctx.beginPath();
  ctx.arc(root.x, root.y, hero ? 9 : 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(p.accentBright, 0.7);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(root.x, root.y, (hero ? 14 : 11) + Math.sin(t * Math.PI * 4) * 2, 0, Math.PI * 2);
  ctx.stroke();
}

function drawClarity(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const lensX = w * (0.24 + 0.52 * (0.5 + 0.5 * Math.sin((t - 0.25) * Math.PI * 2)));
  const rows = 5;
  const rowGap = (h * 0.64) / (rows - 1);
  const topY = h * 0.18;

  for (let r = 0; r < rows; r++) {
    const y = topY + r * rowGap;
    const isDecodedLeft = lensX > w * 0.5;
    // Left dense noisy dashes
    ctx.strokeStyle = hexToRgba(p.ink, 0.18);
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4, 8, 3]);
    ctx.beginPath();
    ctx.moveTo(w * 0.08, y);
    ctx.lineTo(Math.max(w * 0.08, lensX - 10), y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Right decoded crisp copper-tipped concept bars
    ctx.strokeStyle = hexToRgba(p.accent, isDecodedLeft ? 0.8 : 0.55);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(Math.min(w * 0.92, lensX + 10), y);
    ctx.lineTo(w * (0.8 + (r % 2) * 0.1), y);
    ctx.stroke();

    ctx.fillStyle = p.accentBright;
    ctx.beginPath();
    ctx.arc(w * (0.8 + (r % 2) * 0.1), y, hero ? 3.5 : 2.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moving decoding lens band
  const bandW = hero ? 26 : 18;
  const lg = ctx.createLinearGradient(lensX - bandW, 0, lensX + bandW, 0);
  lg.addColorStop(0, hexToRgba(p.accent, 0));
  lg.addColorStop(0.5, hexToRgba(p.accent, 0.2));
  lg.addColorStop(1, hexToRgba(p.accent, 0));
  ctx.fillStyle = lg;
  ctx.fillRect(lensX - bandW, 0, bandW * 2, h);

  ctx.strokeStyle = p.accentBright;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(lensX, h * 0.1);
  ctx.lineTo(lensX, h * 0.9);
  ctx.stroke();
}

const BRAILLE_PATTERNS: ReadonlyArray<readonly number[]> = [
  [1, 0, 0, 0, 0, 0], // அ
  [1, 1, 0, 1, 0, 0], // க
  [1, 0, 1, 1, 0, 0], // த
  [1, 0, 1, 0, 1, 0], // ம
];

function drawTamil2Braille(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const cy = h * 0.5;
  const winX = w * 0.48;
  const winW = hero ? 48 : 36;
  const winH = hero ? 48 : 36;

  // Bounded memory window center
  ctx.fillStyle = hexToRgba(p.accent, 0.09);
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 1.3;
  roundRectPath(ctx, winX - winW / 2, cy - winH / 2, winW, winH, 8);
  ctx.fill();
  ctx.stroke();

  const phase = Math.floor(t * 4) % BRAILLE_PATTERNS.length;
  const sub = (t * 4) % 1;

  // Input code-point blocks gliding left -> window (fade cleanly before border)
  const stopX = winX - winW / 2 - 14;
  for (let i = 0; i < 3; i++) {
    const u = (sub + i) / 3;
    const px = w * 0.08 + u * (stopX - w * 0.08);
    const alpha = Math.sin(clamp01(u) * Math.PI);
    ctx.strokeStyle = hexToRgba(p.ink, alpha * 0.42);
    ctx.fillStyle = hexToRgba(p.canvas, alpha * 0.9);
    roundRectPath(ctx, px - 10, cy - 10, 20, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hexToRgba(p.ink, alpha * 0.8);
    ctx.font = `600 9px ${p.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`0B`, px, cy + 0.5);
  }

  // Output 6-dot Braille cells on right
  const cellStartX = winX + winW / 2 + (hero ? 24 : 16);
  const cellSpacing = hero ? 34 : 24;
  for (let c = 0; c < 3; c++) {
    const pat = BRAILLE_PATTERNS[(phase + c) % BRAILLE_PATTERNS.length];
    const cx = cellStartX + c * cellSpacing;
    if (cx > w - 12) continue;
    const bright = c === 0 ? 1 : c === 1 ? 0.65 : 0.35;
    for (let dot = 0; dot < 6; dot++) {
      const col = dot % 2;
      const row = Math.floor(dot / 2);
      const dx = cx + (col - 0.5) * (hero ? 9 : 7);
      const dy = cy + (row - 1) * (hero ? 9 : 7);
      const lit = pat[dot] === 1;
      ctx.fillStyle = lit ? hexToRgba(p.accentBright, bright) : hexToRgba(p.ink, 0.14);
      ctx.beginPath();
      ctx.arc(dx, dy, lit ? (hero ? 3 : 2.3) : (hero ? 2 : 1.6), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Center indicator glyph inside bounded window
  ctx.fillStyle = p.accentBright;
  ctx.font = `600 ${hero ? 11 : 9}px ${p.mono}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BRF", winX, cy + 0.5);
}

function drawVerity(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, p: Palette, hero: boolean) {
  const labels = ["READ-SET", "COMMIT", "OUTBOX", "LEDGER"];
  const bw = Math.min(hero ? 64 : 50, (w * 0.88 - 24) / 4);
  const gap = (w * 0.88 - bw * 4) / 3;
  const startX = w * 0.06;
  const cy = h * (hero ? 0.4 : 0.44);
  const bh = hero ? 30 : 24;

  // Version-checked pipeline: read-set -> commit -> outbox -> ledger
  for (let i = 0; i < 4; i++) {
    const x = startX + i * (bw + gap);
    const active = t >= i * 0.2;
    const committing = t >= i * 0.2 && t < i * 0.2 + 0.16;
    const lift = committing ? -2.5 * Math.sin(((t - i * 0.2) / 0.16) * Math.PI) : 0;

    if (i > 0) {
      const lx1 = x - gap;
      const lx2 = x;
      ctx.strokeStyle = hexToRgba(active ? p.accent : p.ink, active ? 0.85 : 0.18);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lx1, cy);
      ctx.lineTo(lx2, cy);
      ctx.stroke();

      if (active) {
        const u = (t * 1.6 + i * 0.25) % 1;
        ctx.fillStyle = p.accentBright;
        ctx.beginPath();
        ctx.arc(lx1 + (lx2 - lx1) * u, cy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = active ? hexToRgba(p.accent, 0.14) : p.canvas;
    ctx.strokeStyle = active ? p.accent : p.lineStrong;
    ctx.lineWidth = active ? 1.4 : 1;
    roundRectPath(ctx, x, cy - bh / 2 + lift, bw, bh, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? p.ink : p.muted;
    ctx.font = `600 ${hero ? 8.5 : 7.5}px ${p.mono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(labels[i], x + bw / 2, cy + lift);
  }

  // Commit halo pulse on the second stage
  const commitX = startX + (bw + gap) + bw / 2;
  const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
  ctx.strokeStyle = hexToRgba(p.accentBright, 0.25 + pulse * 0.3);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(commitX, cy, (hero ? 23 : 17) + pulse * 3, 0, Math.PI * 2);
  ctx.stroke();

  // Append-only SHA-256 hash chain
  const chainY = h * (hero ? 0.78 : 0.8);
  const blocks = 5;
  const chainW = w * 0.86;
  const chainX = w * 0.07;
  const blockW = (chainW - (blocks - 1) * 5) / blocks;
  const blockH = hero ? 13 : 10;

  ctx.strokeStyle = hexToRgba(p.ink, 0.16);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(chainX, chainY);
  ctx.lineTo(chainX + chainW, chainY);
  ctx.stroke();

  for (let i = 0; i < blocks; i++) {
    const bx = chainX + i * (blockW + 5);
    const sealed = t * 1.15 > i * 0.16;
    const isNew = sealed && t * 1.15 < i * 0.16 + 0.12;
    ctx.fillStyle = isNew ? hexToRgba(p.accent, 0.55) : sealed ? hexToRgba(p.accent, 0.28) : p.canvas;
    ctx.strokeStyle = sealed ? p.accentBright : p.lineStrong;
    ctx.lineWidth = 1;
    roundRectPath(ctx, bx, chainY - blockH / 2, blockW, blockH, 2);
    ctx.fill();
    ctx.stroke();
  }

  if (hero) {
    ctx.fillStyle = p.faint;
    ctx.font = `500 8px ${p.mono}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("SHA-256 HASH CHAIN · APPEND-ONLY", chainX, chainY - blockH / 2 - 8);
  }
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  slug: string,
  t: number,
  p: Palette,
  variant: LoopVariant,
) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = p.surface;
  ctx.fillRect(0, 0, w, h);
  drawGrid(ctx, w, h, p);

  const hero = variant === "hero";
  switch (slug) {
    case "contextos":
      drawContextOS(ctx, w, h, t, p, hero);
      break;
    case "codeguardian":
      drawCodeGuardian(ctx, w, h, t, p, hero);
      break;
    case "athena":
      drawAthena(ctx, w, h, t, p, hero);
      break;
    case "rag-engineering-playbook":
      drawPlaybook(ctx, w, h, t, p, hero);
      break;
    case "civicresolve":
      drawCivicResolve(ctx, w, h, t, p, hero);
      break;
    case "faultline":
      drawFaultline(ctx, w, h, t, p, hero);
      break;
    case "clarity":
      drawClarity(ctx, w, h, t, p, hero);
      break;
    case "tamil2braille":
      drawTamil2Braille(ctx, w, h, t, p, hero);
      break;
    case "verity":
      drawVerity(ctx, w, h, t, p, hero);
      break;
    default:
      drawContextOS(ctx, w, h, t, p, hero);
  }
}

export function MobileProjectLoop({
  slug,
  variant = "deck",
  active = true,
  className = "",
}: {
  slug: string;
  variant?: LoopVariant;
  active?: boolean;
  className?: string;
}) {
  const reduce = useHydrationSafeReducedMotion();
  const [paused, setPaused] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meta = LOOP_META[slug] ?? LOOP_META.contextos;
  const playing = active && !paused && !reduce;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let palette = readPalette();
    let width = 300;
    let height = variant === "hero" ? 180 : variant === "compact" ? 84 : 108;
    let inView = true;
    let rafId = 0;
    let startTime = performance.now();
    const staticPhase = 0.42;
    let lastPhase = staticPhase;

    const currentPhase = (now: number) =>
      playing ? ((now - startTime) % meta.durationMs) / meta.durationMs : lastPhase;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(120, Math.round(rect.width));
      height = Math.max(60, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(ctx, width, height, slug, currentPhase(performance.now()), palette, variant);
    };

    const tick = (now: number) => {
      if (!playing || !inView || document.hidden) {
        rafId = 0;
        return;
      }
      lastPhase = ((now - startTime) % meta.durationMs) / meta.durationMs;
      drawFrame(ctx, width, height, slug, lastPhase, palette, variant);
      rafId = requestAnimationFrame(tick);
    };

    const syncPlayback = () => {
      if (playing && inView && !document.hidden) {
        if (!rafId) {
          startTime = performance.now() - lastPhase * meta.durationMs;
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    resize();
    syncPlayback();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
              syncPlayback();
            },
            { threshold: 0.12 },
          )
        : null;
    io?.observe(wrap);

    const mo = new MutationObserver(() => {
      palette = readPalette();
      drawFrame(ctx, width, height, slug, currentPhase(performance.now()), palette, variant);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onVis = () => syncPlayback();
    document.addEventListener("visibilitychange", onVis);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [meta.durationMs, playing, slug, variant]);

  return (
    <div
      className={`m-loop-shell m-loop-shell--${variant} ${className}`.trim()}
      aria-label={`${meta.label} animation`}
    >
      <div ref={wrapRef} className="m-loop-viewport">
        <canvas ref={canvasRef} className="m-loop-canvas" />
      </div>

      {variant === "hero" ? (
        <div className="m-loop-bar">
          <div className="min-w-0">
            <p className="truncate font-sans text-xs font-medium text-ink">
              {meta.label}
            </p>
            <p className="truncate font-mono text-[length:var(--text-micro,0.75rem)] text-muted">
              {meta.cycle}
            </p>
          </div>
          {!reduce ? (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="m-loop-toggle"
              aria-pressed={paused}
              aria-label={paused ? "Play system loop" : "Pause system loop"}
            >
              {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
              <span>{paused ? "Play" : "Pause"}</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
