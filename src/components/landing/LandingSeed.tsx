"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export const LANDING_SEED_FALLBACK = "7C3A";
const STORAGE_KEY = "arun-landing-seed";

type SeedContextValue = {
  seed: string | null;
  recalibrateSeed: () => void;
};

const SeedContext = createContext<SeedContextValue>({
  seed: null,
  recalibrateSeed: () => {},
});

const listeners = new Set<() => void>();

function createSeed(avoid?: string | null): string {
  try {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const bytes = new Uint8Array(2);
      if (window.crypto?.getRandomValues) {
        window.crypto.getRandomValues(bytes);
      } else {
        bytes[0] = Math.floor(Math.random() * 256);
        bytes[1] = Math.floor(Math.random() * 256);
      }
      const candidate = Array.from(bytes, (byte) =>
        byte.toString(16).padStart(2, "0"),
      )
        .join("")
        .toUpperCase();
      if (candidate !== avoid) return candidate;
    }
  } catch {
    return LANDING_SEED_FALLBACK;
  }
  return LANDING_SEED_FALLBACK;
}

let cachedSeed: string | null = null;

function readSeed(): string {
  if (cachedSeed) return cachedSeed;

  try {
    const existing = window.sessionStorage.getItem(STORAGE_KEY);
    if (existing && /^[0-9A-F]{4}$/.test(existing)) {
      cachedSeed = existing;
      return cachedSeed;
    }
  } catch {
    // Private mode can reject storage; the visit still gets a working seed.
  }

  const next = createSeed();
  cachedSeed = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Nothing to persist; the in-memory seed stays stable for this visit.
  }
  return next;
}

function writeNewSeed(): void {
  const next = createSeed(cachedSeed);
  cachedSeed = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Ignore storage errors in restricted environments.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getSnapshot = () => readSeed();
const getServerSnapshot = (): string | null => null;

/**
 * One short serial per browser session, with interactive recalibration.
 * Server render and hydration use the display fallback; after hydration
 * the visit seed takes over once.
 */
export function LandingSeedProvider({ children }: { children: ReactNode }) {
  const seed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const recalibrateSeed = useCallback(() => {
    writeNewSeed();
  }, []);

  return (
    <SeedContext.Provider value={{ seed, recalibrateSeed }}>
      {children}
    </SeedContext.Provider>
  );
}

export function useLandingSeed(): string | null {
  return useContext(SeedContext).seed;
}

export function useLandingSeedControls(): SeedContextValue {
  return useContext(SeedContext);
}

export function SeedLabel({ className }: { className?: string }) {
  const seed = useLandingSeed();
  return (
    <span className={className}>
      SEED <span className="seed-value">{seed ?? LANDING_SEED_FALLBACK}</span>
    </span>
  );
}
