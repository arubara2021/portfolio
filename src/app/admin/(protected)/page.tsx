import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText, Plus, TriangleAlert } from "lucide-react";
import { setPublishedAction } from "@/app/admin/actions";
import { getBlogStore } from "@/lib/blog/storage";
import type { BlogPost } from "@/lib/blog/types";
import { formatDate } from "@/lib/blog/utils";
import { describeStorageError } from "@/lib/blog/query";
import { Tag } from "@/components/ui/Tag";
import { adminButtonClass, adminPrimaryButtonClass } from "@/components/admin/fieldStyles";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
};

const noticeMessages: Record<string, string> = {
  created: "Note created.",
  updated: "Note updated.",
  deleted: "Note deleted.",
  published: "Note published.",
  unpublished: "Note unpublished.",
};

type AdminDashboardProps = {
  searchParams: Promise<{ notice?: string | string[]; error?: string | string[] }>;
};

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AdminDashboardPage({ searchParams }: AdminDashboardProps) {
  const params = await searchParams;
  const notice = firstValue(params.notice);
  const feedbackError = firstValue(params.error);
  const store = getBlogStore();
  const storage = store.getInfo();

  let posts: BlogPost[] = [];
  let postsError: string | null = null;

  try {
    posts = await store.listAll();
  } catch (error) {
    postsError = describeStorageError(error);
  }

  const published = posts.filter((post) => post.published).length;
  const drafts = posts.length - published;
  const noticeText = noticeMessages[notice];

  return (
    <div className="container-site py-10 sm:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Admin / Journal</p>
          <h1 className="mt-4 font-display text-4xl font-medium tracking-[-0.045em] text-ink sm:text-5xl">
            The desk.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
            Write, review, publish, and remove engineering notes. Changes go live on the public
            journal immediately.
          </p>
        </div>
        <Link href="/admin/posts/new" className={cn(adminPrimaryButtonClass, "self-start sm:self-auto")}>
          <Plus aria-hidden="true" className="size-4" strokeWidth={1.8} />
          New note
        </Link>
      </div>

      {noticeText ? (
        <div
          role="status"
          className="mt-7 border border-signal/30 bg-signal/5 px-4 py-3 text-sm text-muted"
        >
          {noticeText}
        </div>
      ) : null}

      {feedbackError ? (
        <div
          role="alert"
          className="mt-7 flex items-start gap-3 border border-accent/40 bg-accent/5 px-4 py-3 text-sm leading-6 text-muted"
        >
          <TriangleAlert
            aria-hidden="true"
            className="mt-1 size-4 shrink-0 text-accent"
            strokeWidth={1.8}
          />
          {feedbackError}
        </div>
      ) : null}

      <div className="mt-9 grid gap-4 sm:grid-cols-3">
        {[
          { label: "All notes", value: posts.length },
          { label: "Published", value: published, signal: true },
          { label: "Drafts", value: drafts },
        ].map((stat) => (
          <div key={stat.label} className="border border-line bg-surface p-4 sm:p-5">
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint">
              {stat.label}
            </p>
            <p className="mt-3 flex items-baseline gap-2 font-display text-3xl font-medium tracking-[-0.04em] text-ink">
              {stat.value}
              {stat.signal ? (
                <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
              ) : null}
            </p>
          </div>
        ))}
      </div>

      <section aria-labelledby="storage-heading" className="mt-6 border border-line bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2
              id="storage-heading"
              className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint"
            >
              Storage
            </h2>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink">
              {storage.label}
              <Tag variant={storage.kind === "neon" ? "signal" : "outline"}>
                {storage.detail}
              </Tag>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Tag variant={storage.writable ? "signal" : "accent"}>
              {storage.writable ? "Writable" : "Read-only"}
            </Tag>
            <Tag variant={storage.durable ? "signal" : "outline"}>
              {storage.durable ? "Deploy-durable" : "Not deploy-durable"}
            </Tag>
          </div>
        </div>

        {storage.error ? (
          <p className="mt-4 flex items-start gap-2.5 border-t border-line pt-4 text-xs leading-5 text-accent">
            <TriangleAlert
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0"
              strokeWidth={1.8}
            />
            {storage.error}
          </p>
        ) : storage.warning ? (
          <p className="mt-4 border-t border-line pt-4 text-xs leading-5 text-faint">
            {storage.warning}
          </p>
        ) : null}
      </section>

      {postsError ? (
        <div role="alert" className="mt-8 border border-accent/40 bg-accent/5 p-5">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <TriangleAlert aria-hidden="true" className="size-4 text-accent" strokeWidth={1.8} />
            Notes could not be loaded
          </p>
          <p className="mt-2 text-sm leading-6 text-muted">{postsError}</p>
        </div>
      ) : posts.length > 0 ? (
        <section className="mt-10" aria-labelledby="notes-heading">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <h2 id="notes-heading" className="eyebrow">
              All notes
            </h2>
            <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint">
              Newest first
            </span>
          </div>

          <ul>
            {posts.map((post) => {
              const publicHref = `/blog/${post.slug}`;
              return (
                <li
                  key={post.id}
                  className="grid gap-4 border-b border-line py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Tag variant={post.published ? "signal" : "outline"}>
                        {post.published ? "Published" : "Draft"}
                      </Tag>
                      <span className="font-mono text-[0.625rem] uppercase tracking-[0.08em] text-faint">
                        Updated {formatDate(post.updatedAt)}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-medium leading-6 tracking-[-0.02em] text-ink">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="rounded-sm transition-colors duration-150 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-1 truncate font-mono text-[0.6875rem] text-faint">
                      /blog/{post.slug}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className={cn(adminButtonClass, "min-h-9 px-3 text-xs")}
                    >
                      Edit
                    </Link>

                    {post.published ? (
                      <a
                        href={publicHref}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-line px-3 text-xs text-muted transition-colors duration-150 hover:border-line-strong hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        View
                        <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                      </a>
                    ) : null}

                    <form action={setPublishedAction}>
                      <input type="hidden" name="id" value={post.id} />
                      <input type="hidden" name="published" value={post.published ? "false" : "true"} />
                      <button
                        type="submit"
                        className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-xs text-muted transition-colors duration-150 hover:border-line-strong hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {post.published ? "Unpublish" : "Publish"}
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <div className="mt-10 border border-dashed border-line-strong p-8 text-center">
          <FileText aria-hidden="true" className="mx-auto size-6 text-faint" strokeWidth={1.6} />
          <p className="mt-4 font-display text-xl font-medium tracking-[-0.02em] text-ink">
            No notes yet.
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            Create the first engineering note. It can stay a draft until you are ready to publish
            it to the journal.
          </p>
          <Link
            href="/admin/posts/new"
            className={cn(adminPrimaryButtonClass, "mt-5")}
          >
            <Plus aria-hidden="true" className="size-4" strokeWidth={1.8} />
            New note
          </Link>
        </div>
      )}
    </div>
  );
}
