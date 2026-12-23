"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type gsap from "gsap";

interface MotionPauseContextType {
  isPaused: boolean;
  togglePause: () => void;
  registerDecorativeTween: (
    tween: gsap.core.Tween | gsap.core.Timeline,
  ) => () => void;
  registerVideo: (video: HTMLVideoElement) => () => void;
  registerAudioContext: (ctx: AudioContext) => () => void;
}

const MotionPauseContext = createContext<MotionPauseContextType>({
  isPaused: false,
  togglePause: () => {},
  registerDecorativeTween: () => () => {},
  registerVideo: () => () => {},
  registerAudioContext: () => () => {},
});

/**
 * Decoupled WCAG 2.2.2 decorative motion pause controller.
 * Never pauses `gsap.globalTimeline` — essential navigation/sheet transitions
 * always stay responsive while ambient loops & CSS decorative motion pause.
 */
export function MotionPauseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isPaused, setIsPaused] = useState(false);
  const isPausedRef = useRef(false);
  const tweensRef = useRef<Set<gsap.core.Tween | gsap.core.Timeline>>(
    new Set(),
  );
  const videosRef = useRef<Set<HTMLVideoElement>>(new Set());
  const audioContextsRef = useRef<Set<AudioContext>>(new Set());

  // Pure state updater — side effects run strictly in useEffect
  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  useEffect(() => {
    isPausedRef.current = isPaused;

    tweensRef.current.forEach((t) => {
      if (isPaused) t.pause();
      else t.play();
    });

    videosRef.current.forEach((v) => {
      if (isPaused && !v.paused) {
        v.pause();
      }
    });

    audioContextsRef.current.forEach((ctx) => {
      if (isPaused && ctx.state === "running") {
        ctx.suspend().catch(() => {});
      }
    });

    if (typeof document !== "undefined") {
      document.documentElement.dataset.motionPaused = isPaused
        ? "true"
        : "false";
    }
  }, [isPaused]);

  const registerDecorativeTween = useCallback(
    (tween: gsap.core.Tween | gsap.core.Timeline) => {
      tweensRef.current.add(tween);
      if (isPausedRef.current) tween.pause();
      return () => {
        tweensRef.current.delete(tween);
      };
    },
    [],
  );

  const registerVideo = useCallback((video: HTMLVideoElement) => {
    videosRef.current.add(video);
    if (isPausedRef.current && !video.paused) video.pause();
    return () => {
      videosRef.current.delete(video);
    };
  }, []);

  const registerAudioContext = useCallback((ctx: AudioContext) => {
    audioContextsRef.current.add(ctx);
    if (isPausedRef.current && ctx.state === "running") {
      ctx.suspend().catch(() => {});
    }
    return () => {
      audioContextsRef.current.delete(ctx);
    };
  }, []);

  return (
    <MotionPauseContext.Provider
      value={{
        isPaused,
        togglePause,
        registerDecorativeTween,
        registerVideo,
        registerAudioContext,
      }}
    >
      {children}
    </MotionPauseContext.Provider>
  );
}

export function useDecorativeMotionPause(): MotionPauseContextType {
  return useContext(MotionPauseContext);
}
