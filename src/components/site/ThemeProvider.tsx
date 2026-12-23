"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

type Theme = "dark" | "light";

type ThemeContextValue = {
  theme: Theme;
  mounted: boolean;
  toggleTheme: (origin?: Element | null) => void;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    finished: Promise<void>;
    skipTransition?: () => void;
  };
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "arun-theme";
const themeListeners = new Set<() => void>();

function isAdminPath(pathname: string | null): boolean {
  return Boolean(pathname && (pathname === "/admin" || pathname.startsWith("/admin/")));
}

function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return null;
  }
}

function persistTheme(theme: Theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable in private mode; the toggle still works.
  }
}

function readTheme(): Theme {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function subscribeToTheme(listener: () => void): () => void {
  themeListeners.add(listener);
  return () => {
    themeListeners.delete(listener);
  };
}

function emitThemeChange() {
  for (const listener of themeListeners) listener();
}

const getServerTheme = (): Theme => "dark";
const subscribeToMount = () => () => {};
const getMounted = () => true;
const getServerMounted = () => false;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(subscribeToMount, getMounted, getServerMounted);
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, getServerTheme);
  const transitionRef = useRef<ReturnType<
    NonNullable<DocumentWithViewTransition["startViewTransition"]>
  > | null>(null);

  // Client-side navigation across the admin boundary should still land on the
  // route's default theme when the visitor has never picked one.
  useLayoutEffect(() => {
    if (readStoredTheme()) return;
    const isMobileCinematic =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 768px)").matches;
    const next: Theme =
      isAdminPath(pathname) || isMobileCinematic ? "dark" : "light";
    if (readTheme() === next) return;
    const root = document.documentElement;
    root.classList.toggle("light", next === "light");
    root.style.colorScheme = next;
    emitThemeChange();
  }, [pathname]);

  const toggleTheme = useCallback((origin?: Element | null) => {
    const root = document.documentElement;
    const current = readTheme();
    const next: Theme = current === "light" ? "dark" : "light";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const apply = () => {
      root.classList.toggle("light", next === "light");
      root.style.colorScheme = next;
      persistTheme(next);
      emitThemeChange();
    };

    const viewDocument = document as DocumentWithViewTransition;
    const canAnimate =
      typeof viewDocument.startViewTransition === "function" &&
      !reduceMotion;

    if (canAnimate) {
      if (transitionRef.current) {
        transitionRef.current.skipTransition?.();
        transitionRef.current = null;
      }

      const rect = origin?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
      const y = rect ? rect.top + rect.height / 2 : 40;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      root.style.setProperty("--theme-x", `${x}px`);
      root.style.setProperty("--theme-y", `${y}px`);
      root.style.setProperty("--theme-r", `${radius + 24}px`);
      root.classList.add("theme-vt");

      const transition = viewDocument.startViewTransition?.(apply) ?? null;
      transitionRef.current = transition;
      const clear = () => {
        if (transitionRef.current === transition) {
          transitionRef.current = null;
          root.classList.remove("theme-vt");
        }
      };
      transition?.finished.then(clear, clear);
      return;
    }

    root.classList.add("theme-transitioning");
    apply();
    window.setTimeout(
      () => {
        root.classList.remove("theme-transitioning");
      },
      reduceMotion ? 0 : 460,
    );
  }, []);

  const value = useMemo(
    () => ({ theme, mounted, toggleTheme }),
    [theme, mounted, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("useTheme must be used inside ThemeProvider.");
  }
  return value;
}
