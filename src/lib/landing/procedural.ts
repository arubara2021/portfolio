export type RGB = [number, number, number];

export type CanvasPalette = {
  ink: RGB;
  accent: RGB;
  muted: RGB;
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge0 === edge1) return value < edge0 ? 0 : 1;
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const inverted = 1 - clamp(t, 0, 1);
  return 1 - inverted * inverted * inverted;
}

/** FNV-1a — stable across server and browser, so a serial always maps to the same field. */
export function hashSeed(seed: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function parseHexChannel(value: string): number {
  return Number.parseInt(value, 16);
}

export function parseColor(value: string, fallback: RGB): RGB {
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return fallback;

  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    if (hex.length === 3) {
      return [
        parseHexChannel(hex[0] + hex[0]),
        parseHexChannel(hex[1] + hex[1]),
        parseHexChannel(hex[2] + hex[2]),
      ];
    }
    if (hex.length === 6 || hex.length === 8) {
      return [
        parseHexChannel(hex.slice(0, 2)),
        parseHexChannel(hex.slice(2, 4)),
        parseHexChannel(hex.slice(4, 6)),
      ];
    }
    return fallback;
  }

  const match = trimmed.match(/^rgba?\(([^)]+)\)$/);
  if (match) {
    const parts = match[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length >= 3) {
      const channels = parts.slice(0, 3).map((part) => Number.parseFloat(part));
      if (channels.every((channel) => Number.isFinite(channel))) {
        return [
          clamp(Math.round(channels[0]), 0, 255),
          clamp(Math.round(channels[1]), 0, 255),
          clamp(Math.round(channels[2]), 0, 255),
        ];
      }
    }
  }

  return fallback;
}

export function rgba(color: RGB, alpha: number): string {
  const safeAlpha = clamp(alpha, 0, 1);
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${safeAlpha.toFixed(3)})`;
}

export function readCanvasPalette(): CanvasPalette {
  if (typeof window === "undefined") {
    return { ink: [242, 239, 234], accent: [211, 154, 106], muted: [165, 161, 154] };
  }
  const styles = getComputedStyle(document.documentElement);
  return {
    ink: parseColor(styles.getPropertyValue("--ink"), [242, 239, 234]),
    accent: parseColor(styles.getPropertyValue("--accent"), [211, 154, 106]),
    muted: parseColor(styles.getPropertyValue("--muted"), [165, 161, 154]),
  };
}
