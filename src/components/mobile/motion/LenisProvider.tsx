"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MOBILE_CINEMATIC_QUERY,
  REDUCED_MOTION_QUERY,
  registerMotionTokens,
} from "@/lib/motion/tokens";

export interface LenisContextType {
  lenis: Lenis | null;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: {
      offset?: number;
      duration?: number;
      immediate?: boolean;
      onComplete?: () => void;
    },
  ) => void;
  lockScroll: () => void;
  unlockScroll: () => void;
  isLocked: boolean;
}

const DEFAULT_CONTEXT: LenisContextType = {
  lenis: null,
  scrollTo: (target, options) => {
    if (typeof window === "undefined") return;
    if (typeof target === "number") {
      window.scrollTo({
        top: target,
        behavior: options?.immediate ? "instant" : "smooth",
      });
      options?.onComplete?.();
    }
  },
  lockScroll: () => {},
  unlockScroll: () => {},
  isLocked: false,
};

const LenisContext = createContext<LenisContextType | null>(null);

// True singleton ownership preventing competing Lenis controllers across roots
let globalActiveLenisController: Lenis | null = null;

function InnerLenisProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);
  const [isLocked, setIsLocked] = useState(false);

  const lockCountRef = useRef(0);
  const isLockedRef = useRef(false);
  const previousOverflowRef = useRef("");
  const previousPaddingRightRef = useRef("");
  const lenisRef = useRef<Lenis | null>(null);
  const tickerCbRef = useRef<((time: number) => void) | null>(null);
  const changedLagSmoothingRef = useRef(false);
  const prevPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    isLockedRef.current = isLocked;
  }, [isLocked]);

  // Symmetric lifecycle: active ONLY on <= 768px with prefers-reduced-motion: no-preference
  useEffect(() => {
    registerMotionTokens();

    const mobileMq = window.matchMedia(MOBILE_CINEMATIC_QUERY);
    const reducedMq = window.matchMedia(REDUCED_MOTION_QUERY);

    const teardownInstance = () => {
      if (tickerCbRef.current) {
        gsap.ticker.remove(tickerCbRef.current);
        tickerCbRef.current = null;
      }

      if (changedLagSmoothingRef.current) {
        // Restore GSAP's standard default lag-smoothing on teardown
        gsap.ticker.lagSmoothing(500, 33);
        changedLagSmoothingRef.current = false;
      }

      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
        globalActiveLenisController = null;
        setLenisInstance(null);
      }
    };

    const setupLenis = () => {
      teardownInstance();

      // Strictly mobile <= 768px and motion allowed; desktop/tablet stay 100% native
      if (!mobileMq.matches || reducedMq.matches) {
        return;
      }

      if (globalActiveLenisController) {
        return;
      }

      const instance = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        syncTouch: false, // Preserve native touch momentum & stability on iOS/Android
        wheelMultiplier: 1.0,
        touchMultiplier: 1.0,
        autoRaf: false, // Driven exclusively by GSAP ticker
      });

      lenisRef.current = instance;
      globalActiveLenisController = instance;
      setLenisInstance(instance);

      // Preserve lock state across reinitializations (e.g. reduced-motion toggles)
      if (lockCountRef.current > 0 || isLockedRef.current) {
        instance.stop();
      }

      instance.on("scroll", ScrollTrigger.update);

      const tickerCb = (time: number) => {
        instance.raf(time * 1000);
      };
      tickerCbRef.current = tickerCb;
      gsap.ticker.add(tickerCb);
      gsap.ticker.lagSmoothing(0);
      changedLagSmoothingRef.current = true;
    };

    setupLenis();

    const handleChange = () => {
      setupLenis();
    };
    mobileMq.addEventListener("change", handleChange);
    reducedMq.addEventListener("change", handleChange);

    return () => {
      mobileMq.removeEventListener("change", handleChange);
      reducedMq.removeEventListener("change", handleChange);
      teardownInstance();

      if (lockCountRef.current > 0) {
        document.body.style.overflow = previousOverflowRef.current;
        document.body.style.paddingRight = previousPaddingRightRef.current;
        lockCountRef.current = 0;
      }
    };
  }, []);

  // Re-sync ScrollTrigger cleanly on route changes when mobile Lenis is mounted
  useEffect(() => {
    if (prevPathnameRef.current === null) {
      prevPathnameRef.current = pathname;
      return;
    }
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (window.matchMedia(MOBILE_CINEMATIC_QUERY).matches) {
        const raf = requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
        return () => cancelAnimationFrame(raf);
      }
    }
  }, [pathname]);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: {
        offset?: number;
        duration?: number;
        immediate?: boolean;
        onComplete?: () => void;
      },
    ) => {
      const isReduced =
        typeof window !== "undefined" &&
        window.matchMedia(REDUCED_MOTION_QUERY).matches;
      const active = lenisRef.current;

      if (active && !isReduced) {
        active.scrollTo(target, {
          offset: options?.offset ?? 0,
          duration: options?.duration ?? 1.05,
          immediate: options?.immediate ?? false,
          onComplete: options?.onComplete,
        });
        return;
      }

      if (typeof target === "number") {
        window.scrollTo({
          top: target,
          behavior:
            isReduced || options?.immediate || options?.onComplete
              ? "instant"
              : "smooth",
        });
        if (options?.onComplete) {
          requestAnimationFrame(() => options.onComplete?.());
        }
        return;
      }

      let element: HTMLElement | null = null;
      if (typeof target === "string") {
        try {
          element = document.querySelector<HTMLElement>(target);
        } catch {
          if (target.startsWith("#")) {
            element = document.getElementById(target.substring(1));
          }
        }
      } else {
        element = target;
      }

      if (element) {
        const top =
          element.getBoundingClientRect().top +
          window.scrollY +
          (options?.offset ?? 0);
        window.scrollTo({
          top,
          behavior:
            isReduced || options?.immediate || options?.onComplete
              ? "instant"
              : "smooth",
        });
        if (options?.onComplete) {
          requestAnimationFrame(() => options.onComplete?.());
        }
      }
    },
    [],
  );

  const lockScroll = useCallback(() => {
    if (lockCountRef.current === 0) {
      previousOverflowRef.current = document.body.style.overflow;
      previousPaddingRightRef.current = document.body.style.paddingRight;

      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;
      const computedPaddingRight =
        parseFloat(window.getComputedStyle(document.body).paddingRight) || 0;

      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${computedPaddingRight + scrollbarWidth}px`;
      }

      document.body.style.overflow = "hidden";
      lenisRef.current?.stop();
      setIsLocked(true);
    }
    lockCountRef.current += 1;
  }, []);

  const unlockScroll = useCallback(() => {
    if (lockCountRef.current === 0) return;
    lockCountRef.current -= 1;

    if (lockCountRef.current === 0) {
      document.body.style.overflow = previousOverflowRef.current;
      document.body.style.paddingRight = previousPaddingRightRef.current;
      lenisRef.current?.start();
      setIsLocked(false);
    }
  }, []);

  return (
    <LenisContext.Provider
      value={{
        lenis: lenisInstance,
        scrollTo,
        lockScroll,
        unlockScroll,
        isLocked,
      }}
    >
      {children}
    </LenisContext.Provider>
  );
}

/**
 * Rules-of-Hooks-compliant LenisProvider wrapper:
 * Reuses any parent LenisContext without conditionally calling hooks.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const existing = useContext(LenisContext);
  if (existing) {
    return <>{children}</>;
  }
  return <InnerLenisProvider>{children}</InnerLenisProvider>;
}

export function useLenisContext(): LenisContextType {
  return useContext(LenisContext) ?? DEFAULT_CONTEXT;
}
