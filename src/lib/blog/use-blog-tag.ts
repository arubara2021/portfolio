"use client";

import { useCallback, useSyncExternalStore } from "react";

const TAG_CHANGE_EVENT = "arun:blog-tag-change";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(TAG_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(TAG_CHANGE_EVENT, onChange);
  };
}

function getSnapshot() {
  return typeof window === "undefined" ? "" : window.location.search;
}

function getServerSnapshot() {
  return "";
}

function resolveTag(search: string, tags: readonly string[]): string {
  const requested = new URLSearchParams(search).get("tag")?.trim();
  if (!requested) return "";
  return (
    tags.find((tag) => tag.toLowerCase() === requested.toLowerCase()) ?? ""
  );
}

/**
 * Tag filter for the statically rendered blog index. The URL is the source of
 * truth (?tag=...), so deep links and back/forward stay in sync without
 * forcing the page to render dynamically.
 */
export function useBlogTag(tags: readonly string[]) {
  const search = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const activeTag = resolveTag(search, tags);

  const selectTag = useCallback((tag: string) => {
    const url = tag ? `/blog?tag=${encodeURIComponent(tag)}` : "/blog";
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event(TAG_CHANGE_EVENT));
  }, []);

  return { activeTag, selectTag };
}
