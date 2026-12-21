import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import {
  PostNotFoundError,
  SlugConflictError,
  StorageConfigurationError,
  type BlogPost,
  type BlogPostInput,
  type BlogStore,
  type BlogStoreKind,
  type StorageInfo,
} from "@/lib/blog/types";

const STORE_PATH = path.join(process.cwd(), "data", "posts.json");

const IS_PRODUCTION = process.env.NODE_ENV === "production";
const EXPLICIT_FILE_STORAGE = process.env.BLOG_STORAGE?.trim().toLowerCase() === "file";
const WRITABLE = !IS_PRODUCTION || EXPLICIT_FILE_STORAGE;

let writeQueue: Promise<unknown> = Promise.resolve();

function withWriteLock<T>(operation: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(operation, operation);
  writeQueue = next.catch(() => undefined);
  return next;
}

function isMissingFileError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "ENOENT"
  );
}

function parsePosts(raw: string): BlogPost[] {
  let value: unknown;

  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("The local blog store contains invalid JSON.");
  }

  if (!Array.isArray(value)) {
    throw new Error("The local blog store must contain a JSON array.");
  }

  return value.map((entry, index) => {
    if (typeof entry !== "object" || entry === null) {
      throw new Error(`The local blog store has an invalid entry at index ${index}.`);
    }

    const post = entry as Partial<BlogPost>;

    if (
      typeof post.id !== "string" ||
      typeof post.title !== "string" ||
      typeof post.slug !== "string" ||
      typeof post.excerpt !== "string" ||
      typeof post.content !== "string" ||
      !Array.isArray(post.tags) ||
      typeof post.published !== "boolean" ||
      typeof post.createdAt !== "string" ||
      typeof post.updatedAt !== "string"
    ) {
      throw new Error(`The local blog store has an invalid post at index ${index}.`);
    }

    return {
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      tags: post.tags.filter((tag): tag is string => typeof tag === "string"),
      published: post.published,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      publishedAt: typeof post.publishedAt === "string" ? post.publishedAt : null,
    };
  });
}

async function readPosts(): Promise<BlogPost[]> {
  let raw: string;

  try {
    raw = await readFile(STORE_PATH, "utf8");
  } catch (error) {
    if (isMissingFileError(error)) return [];
    throw error;
  }

  return parsePosts(raw);
}

async function writePosts(posts: BlogPost[]): Promise<void> {
  if (!WRITABLE) {
    throw new StorageConfigurationError(
      "Production blog writes to local files are disabled. Set BLOG_STORAGE=neon and DATABASE_URL, or explicitly set BLOG_STORAGE=file on a host with a persistent disk.",
    );
  }

  await mkdir(path.dirname(STORE_PATH), { recursive: true });

  const temporaryPath = `${STORE_PATH}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(posts, null, 2)}\n`, "utf8");
  await rename(temporaryPath, STORE_PATH);
}

function assertSlugAvailable(posts: BlogPost[], slug: string, exceptId?: string): void {
  const conflict = posts.find(
    (post) => post.slug.toLowerCase() === slug.toLowerCase() && post.id !== exceptId,
  );

  if (conflict) throw new SlugConflictError(slug);
}

function sortForAdmin(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function sortForPublic(posts: BlogPost[]): BlogPost[] {
  return [...posts]
    .filter((post) => post.published)
    .sort((a, b) => {
      const aDate = a.publishedAt ?? a.createdAt;
      const bDate = b.publishedAt ?? b.createdAt;
      return bDate.localeCompare(aDate);
    });
}

function createFileStore(): BlogStore {
  const info: StorageInfo = {
    kind: "file",
    label: "Local JSON file",
    writable: WRITABLE,
    durable: !IS_PRODUCTION,
    detail: "data/posts.json",
    warning: IS_PRODUCTION
      ? EXPLICIT_FILE_STORAGE
        ? "Local file storage is explicitly enabled in production. It is durable only when the host provides a persistent disk."
        : "Production is using read-only local storage. Set BLOG_STORAGE=neon and DATABASE_URL to publish from the admin."
      : "Development uses a local JSON file. Set BLOG_STORAGE=neon and DATABASE_URL before deploying to a serverless host.",
    error: null,
  };

  return {
    kind: "file",
    getInfo: () => info,

    async listAll() {
      return sortForAdmin(await readPosts());
    },

    async listPublished() {
      return sortForPublic(await readPosts());
    },

    async getById(id) {
      const posts = await readPosts();
      return posts.find((post) => post.id === id) ?? null;
    },

    async getBySlug(slug) {
      const posts = await readPosts();
      return posts.find((post) => post.slug.toLowerCase() === slug.toLowerCase()) ?? null;
    },

    async create(input) {
      return withWriteLock(async () => {
        const posts = await readPosts();
        assertSlugAvailable(posts, input.slug);

        const now = new Date().toISOString();
        const post: BlogPost = {
          id: randomUUID(),
          title: input.title,
          slug: input.slug,
          excerpt: input.excerpt,
          content: input.content,
          tags: input.tags,
          published: input.published,
          createdAt: now,
          updatedAt: now,
          publishedAt: input.published ? now : null,
        };

        await writePosts([post, ...posts]);
        return post;
      });
    },

    async update(id, input) {
      return withWriteLock(async () => {
        const posts = await readPosts();
        const index = posts.findIndex((post) => post.id === id);
        if (index === -1) throw new PostNotFoundError(id);

        assertSlugAvailable(posts, input.slug, id);

        const previous = posts[index];
        const now = new Date().toISOString();
        const publishedAt = input.published
          ? previous.published
            ? (previous.publishedAt ?? now)
            : now
          : null;

        const updated: BlogPost = {
          ...previous,
          title: input.title,
          slug: input.slug,
          excerpt: input.excerpt,
          content: input.content,
          tags: input.tags,
          published: input.published,
          updatedAt: now,
          publishedAt,
        };

        const next = [...posts];
        next[index] = updated;
        await writePosts(next);
        return updated;
      });
    },

    async setPublished(id, published) {
      return withWriteLock(async () => {
        const posts = await readPosts();
        const index = posts.findIndex((post) => post.id === id);
        if (index === -1) throw new PostNotFoundError(id);

        const previous = posts[index];
        const now = new Date().toISOString();
        const updated: BlogPost = {
          ...previous,
          published,
          updatedAt: now,
          publishedAt: published ? (previous.publishedAt ?? now) : null,
        };

        const next = [...posts];
        next[index] = updated;
        await writePosts(next);
        return updated;
      });
    },

    async remove(id) {
      await withWriteLock(async () => {
        const posts = await readPosts();
        const next = posts.filter((post) => post.id !== id);
        if (next.length === posts.length) throw new PostNotFoundError(id);
        await writePosts(next);
      });
    },
  };
}

function createUnavailableStore(
  kind: BlogStoreKind,
  error: string,
  label = kind === "neon" ? "Neon Postgres" : "Local JSON file",
): BlogStore {
  const info: StorageInfo = {
    kind,
    label,
    writable: false,
    durable: false,
    detail: "Storage is not configured.",
    warning: null,
    error,
  };

  async function fail(): Promise<never> {
    throw new StorageConfigurationError(error);
  }

  return {
    kind,
    getInfo: () => info,
    listAll: fail,
    listPublished: fail,
    getById: fail,
    getBySlug: fail,
    create: fail,
    update: fail,
    setPublished: fail,
    remove: fail,
  };
}

export function getBlogStore(): BlogStore {
  const requested = process.env.BLOG_STORAGE?.trim().toLowerCase();

  if (requested && requested !== "file" && requested !== "neon") {
    return createUnavailableStore(
      "file",
      `BLOG_STORAGE must be "file" or "neon". Received "${process.env.BLOG_STORAGE}".`,
      "Invalid blog storage",
    );
  }

  if (requested === "file") return createFileStore();

  if (requested === "neon" || process.env.DATABASE_URL) {
    if (!process.env.DATABASE_URL) {
      return createUnavailableStore(
        "neon",
        "BLOG_STORAGE=neon requires DATABASE_URL. Add a Neon Postgres connection string to the environment.",
      );
    }

    return createNeonStore(process.env.DATABASE_URL);
  }

  return createFileStore();
}

function createNeonStore(connectionString: string): BlogStore {
  const sql: NeonQueryFunction<false, false> = neon(connectionString);

  let schemaReady: Promise<void> | null = null;

  const info: StorageInfo = {
    kind: "neon",
    label: "Neon Postgres",
    writable: true,
    durable: true,
    detail: "blog_posts table",
    warning: null,
    error: null,
  };

  async function ensureSchema(): Promise<void> {
    if (!schemaReady) {
      schemaReady = (async () => {
        await sql`
          CREATE TABLE IF NOT EXISTS blog_posts (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            slug TEXT NOT NULL UNIQUE,
            excerpt TEXT NOT NULL,
            content TEXT NOT NULL,
            tags JSONB NOT NULL DEFAULT '[]'::jsonb,
            published BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            published_at TIMESTAMPTZ
          )
        `;
        await sql`
          CREATE INDEX IF NOT EXISTS blog_posts_published_idx
          ON blog_posts (published, published_at DESC)
        `;
      })().catch((error) => {
        schemaReady = null;
        throw error;
      });
    }

    return schemaReady;
  }

  function mapRow(row: Record<string, unknown>): BlogPost {
    const tags = Array.isArray(row.tags)
      ? row.tags.filter((tag): tag is string => typeof tag === "string")
      : typeof row.tags === "string"
        ? parseJsonTags(row.tags)
        : [];

    return {
      id: String(row.id),
      title: String(row.title),
      slug: String(row.slug),
      excerpt: String(row.excerpt),
      content: String(row.content),
      tags,
      published: Boolean(row.published),
      createdAt: toISOString(row.created_at),
      updatedAt: toISOString(row.updated_at),
      publishedAt: row.published_at ? toISOString(row.published_at) : null,
    };
  }

  async function queryPosts(statement: "all" | "published"): Promise<BlogPost[]> {
    await ensureSchema();
    const rows =
      statement === "published"
        ? await sql`
            SELECT id, title, slug, excerpt, content, tags, published, created_at, updated_at, published_at
            FROM blog_posts
            WHERE published = TRUE
            ORDER BY published_at DESC NULLS LAST, created_at DESC
          `
        : await sql`
            SELECT id, title, slug, excerpt, content, tags, published, created_at, updated_at, published_at
            FROM blog_posts
            ORDER BY created_at DESC
          `;

    return (rows as Record<string, unknown>[]).map(mapRow);
  }

  return {
    kind: "neon",
    getInfo: () => info,

    async listAll() {
      return queryPosts("all");
    },

    async listPublished() {
      return queryPosts("published");
    },

    async getById(id) {
      await ensureSchema();
      const rows = await sql`
        SELECT id, title, slug, excerpt, content, tags, published, created_at, updated_at, published_at
        FROM blog_posts
        WHERE id = ${id}
        LIMIT 1
      `;
      const row = (rows as Record<string, unknown>[])[0];
      return row ? mapRow(row) : null;
    },

    async getBySlug(slug) {
      await ensureSchema();
      const rows = await sql`
        SELECT id, title, slug, excerpt, content, tags, published, created_at, updated_at, published_at
        FROM blog_posts
        WHERE slug = ${slug}
        LIMIT 1
      `;
      const row = (rows as Record<string, unknown>[])[0];
      return row ? mapRow(row) : null;
    },

    async create(input) {
      await ensureSchema();
      const now = new Date().toISOString();
      const publishedAt = input.published ? now : null;

      try {
        const rows = await sql`
          INSERT INTO blog_posts
            (id, title, slug, excerpt, content, tags, published, created_at, updated_at, published_at)
          VALUES
            (${randomUUID()}, ${input.title}, ${input.slug}, ${input.excerpt}, ${input.content},
             ${JSON.stringify(input.tags)}::jsonb, ${input.published}, ${now}, ${now}, ${publishedAt})
          RETURNING id, title, slug, excerpt, content, tags, published, created_at, updated_at, published_at
        `;
        return mapRow((rows as Record<string, unknown>[])[0]);
      } catch (error) {
        rethrowSlugConflict(error, input.slug);
      }
    },

    async update(id, input) {
      await ensureSchema();

      try {
        const rows = await sql`
          UPDATE blog_posts
          SET title = ${input.title},
              slug = ${input.slug},
              excerpt = ${input.excerpt},
              content = ${input.content},
              tags = ${JSON.stringify(input.tags)}::jsonb,
              published = ${input.published},
              updated_at = NOW(),
              published_at = CASE
                WHEN ${input.published} = FALSE THEN NULL
                WHEN published = TRUE THEN published_at
                ELSE NOW()
              END
          WHERE id = ${id}
          RETURNING id, title, slug, excerpt, content, tags, published, created_at, updated_at, published_at
        `;
        const row = (rows as Record<string, unknown>[])[0];
        if (!row) throw new PostNotFoundError(id);
        return mapRow(row);
      } catch (error) {
        if (error instanceof PostNotFoundError) throw error;
        rethrowSlugConflict(error, input.slug);
      }
    },

    async setPublished(id, published) {
      await ensureSchema();
      const rows = await sql`
        UPDATE blog_posts
        SET published = ${published},
            updated_at = NOW(),
            published_at = CASE
              WHEN ${published} = FALSE THEN NULL
              WHEN published = TRUE THEN published_at
              ELSE NOW()
            END
        WHERE id = ${id}
        RETURNING id, title, slug, excerpt, content, tags, published, created_at, updated_at, published_at
      `;
      const row = (rows as Record<string, unknown>[])[0];
      if (!row) throw new PostNotFoundError(id);
      return mapRow(row);
    },

    async remove(id) {
      await ensureSchema();
      const rows = await sql`DELETE FROM blog_posts WHERE id = ${id} RETURNING id`;
      if ((rows as Record<string, unknown>[]).length === 0) throw new PostNotFoundError(id);
    },
  };
}

function rethrowSlugConflict(error: unknown, slug: string): never {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23505"
  ) {
    throw new SlugConflictError(slug);
  }
  throw error;
}

function parseJsonTags(value: string): string[] {
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((tag): tag is string => typeof tag === "string");
  } catch {
    return [];
  }
}

function toISOString(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date.toISOString();
  }
  return new Date(0).toISOString();
}
