import "server-only";

import { getBlogStore } from "@/lib/blog/storage";
import type { BlogPost, StorageInfo } from "@/lib/blog/types";

export type PublishedPostsResult = {
  posts: BlogPost[];
  storage: StorageInfo;
  error: string | null;
};

export function describeStorageError(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Blog storage is temporarily unavailable.";
}

export async function loadPublishedPosts(): Promise<PublishedPostsResult> {
  const store = getBlogStore();
  const storage = store.getInfo();

  try {
    return {
      posts: await store.listPublished(),
      storage,
      error: storage.error,
    };
  } catch (error) {
    return {
      posts: [],
      storage,
      error: describeStorageError(error),
    };
  }
}

export async function loadPublishedPost(slug: string): Promise<{
  post: BlogPost | null;
  storage: StorageInfo;
  error: string | null;
}> {
  const store = getBlogStore();
  const storage = store.getInfo();

  try {
    const post = await store.getBySlug(slug);
    return {
      post: post?.published ? post : null,
      storage,
      error: null,
    };
  } catch (error) {
    return {
      post: null,
      storage,
      error: describeStorageError(error),
    };
  }
}
