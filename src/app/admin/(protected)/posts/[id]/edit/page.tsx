import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Trash2, TriangleAlert } from "lucide-react";
import { deletePostAction } from "@/app/admin/actions";
import { HoldToDeleteButton } from "@/components/admin/HoldToDeleteButton";
import { PostEditor } from "@/components/admin/PostEditor";
import { Tag } from "@/components/ui/Tag";
import { formatDate } from "@/lib/blog/utils";
import type { BlogPost } from "@/lib/blog/types";
import { getBlogStore } from "@/lib/blog/storage";
import { describeStorageError } from "@/lib/blog/query";

export const metadata: Metadata = {
  title: "Edit note",
};

type EditPostPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;
  const store = getBlogStore();

  let post: BlogPost | null = null;
  let storageError: string | null = null;

  try {
    post = await store.getById(id);
  } catch (error) {
    storageError = describeStorageError(error);
  }

  if (!post) {
    if (storageError) {
      return (
        <div className="container-site max-w-3xl py-16">
          <div className="border border-accent/40 bg-accent/5 p-6">
            <p className="flex items-center gap-2 text-sm font-medium text-ink">
              <TriangleAlert
                aria-hidden="true"
                className="size-4 text-accent"
                strokeWidth={1.8}
              />
              The note could not be loaded
            </p>
            <p className="mt-3 text-sm leading-6 text-muted">{storageError}</p>
            <Link
              href="/admin"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md border border-line-strong px-3.5 text-xs text-muted transition-colors duration-150 hover:border-ink/50 hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <ArrowLeft aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
              Back to the desk
            </Link>
          </div>
        </div>
      );
    }

    notFound();
  }

  return (
    <div className="container-site max-w-6xl py-10 sm:py-14">
      <Link
        href="/admin"
        className="group inline-flex min-h-9 items-center gap-2 rounded-sm text-xs text-muted transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <ArrowLeft
          aria-hidden="true"
          className="size-3.5 transition-transform duration-150 group-hover:-translate-x-0.5"
          strokeWidth={1.8}
        />
        Back to the desk
      </Link>

      <div className="mt-7 flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Tag variant={post.published ? "signal" : "outline"}>
              {post.published ? "Published" : "Draft"}
            </Tag>
            <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint">
              Updated {formatDate(post.updatedAt)}
            </span>
          </div>
          <h1 className="mt-4 max-w-3xl text-balance font-display text-3xl font-medium leading-[1.08] tracking-[-0.045em] text-ink sm:text-4xl">
            {post.title}
          </h1>
        </div>

        {post.published ? (
          <a
            href={`/blog/${post.slug}`}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md border border-line-strong px-3.5 text-xs text-muted transition-colors duration-150 hover:border-ink/50 hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            View live
            <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
          </a>
        ) : null}
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:items-start">
        <div className="min-w-0">
          <PostEditor post={post} />
        </div>

        <aside className="grid gap-5 lg:sticky lg:top-6">
          <section className="border border-line bg-surface p-5">
            <h2 className="eyebrow">Publication</h2>
            <dl className="mt-4 grid gap-4">
              <div className="border-t border-line pt-3">
                <dt className="font-mono text-[0.625rem] uppercase tracking-[0.08em] text-faint">
                  Status
                </dt>
                <dd className="mt-1 text-sm text-ink">
                  {post.published ? "Live on the journal" : "Private draft"}
                </dd>
              </div>
              <div className="border-t border-line pt-3">
                <dt className="font-mono text-[0.625rem] uppercase tracking-[0.08em] text-faint">
                  Created
                </dt>
                <dd className="mt-1 text-sm text-muted">{formatDate(post.createdAt)}</dd>
              </div>
              <div className="border-t border-line pt-3">
                <dt className="font-mono text-[0.625rem] uppercase tracking-[0.08em] text-faint">
                  Last updated
                </dt>
                <dd className="mt-1 text-sm text-muted">{formatDate(post.updatedAt)}</dd>
              </div>
              <div className="border-t border-line pt-3">
                <dt className="font-mono text-[0.625rem] uppercase tracking-[0.08em] text-faint">
                  Public path
                </dt>
                <dd className="mt-1 break-all font-mono text-[0.6875rem] leading-5 text-muted">
                  /blog/{post.slug}
                </dd>
              </div>
            </dl>
          </section>

          <section className="border border-accent/30 bg-accent/5 p-5">
            <h2 className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-accent">
              Danger zone
            </h2>
            <p className="mt-3 text-xs leading-5 text-muted">
              Deleting removes this note permanently. This cannot be undone.
            </p>
            <details className="group mt-4">
              <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-2 rounded-md border border-line px-3 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-muted transition-colors duration-150 hover:border-accent/50 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                Delete note
                <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
              </summary>
              <form action={deletePostAction} className="mt-3">
                <input type="hidden" name="id" value={post.id} />
                <p className="text-xs leading-5 text-muted">
                  Hold the button below to confirm permanent deletion of this note.
                </p>
                <HoldToDeleteButton />
              </form>
            </details>
          </section>
        </aside>
      </div>
    </div>
  );
}
