"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, FileText, LoaderCircle, PenLine, Save, Wand2 } from "lucide-react";
import { savePostAction } from "@/app/admin/actions";
import { MarkdownContent } from "@/components/blog/MarkdownContent";
import {
  adminButtonClass,
  adminErrorClass,
  adminHintClass,
  adminInputClass,
  adminLabelClass,
  adminPrimaryButtonClass,
} from "@/components/admin/fieldStyles";
import type { BlogPost } from "@/lib/blog/types";
import { initialPostFormState } from "@/lib/admin/types";
import { slugify } from "@/lib/blog/utils";
import { cn } from "@/lib/cn";

export function PostEditor({ post }: { post?: BlogPost }) {
  const [state, formAction, pending] = useActionState(savePostAction, initialPostFormState);
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [published, setPublished] = useState(post?.published ?? false);
  const [previewing, setPreviewing] = useState(false);

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const errors = state.fieldErrors;

  function generateSlug() {
    setSlug(slugify(title));
  }

  return (
    <form action={formAction} aria-busy={pending}>
      {post ? <input type="hidden" name="id" value={post.id} /> : null}

      <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <p className="eyebrow">Note details</p>
          <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint">
            {post ? "Editing" : "New draft"}
          </span>
        </div>

        <div className="mt-5 grid gap-5">
          <div>
            <label htmlFor="post-title" className={adminLabelClass}>
              Title
            </label>
            <input
              id="post-title"
              name="title"
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="What did the system teach you?"
              className={adminInputClass}
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? "post-title-error" : undefined}
            />
            {errors.title ? (
              <p id="post-title-error" className={adminErrorClass}>
                {errors.title}
              </p>
            ) : (
              <p className={adminHintClass}>{title.length}/140 characters</p>
            )}
          </div>

          <div>
            <label htmlFor="post-slug" className={adminLabelClass}>
              Slug
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="post-slug"
                name="slug"
                type="text"
                maxLength={90}
                value={slug}
                onChange={(event) => setSlug(event.target.value)}
                placeholder="generated-from-the-title"
                className={cn(adminInputClass, "mt-0 flex-1 font-mono text-xs")}
                aria-invalid={errors.slug ? true : undefined}
                aria-describedby={errors.slug ? "post-slug-error" : "post-slug-hint"}
              />
              <button
                type="button"
                onClick={generateSlug}
                disabled={!title.trim()}
                className={cn(adminButtonClass, "min-h-[2.75rem] shrink-0 px-3 text-xs")}
              >
                <Wand2 aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
                From title
              </button>
            </div>
            {errors.slug ? (
              <p id="post-slug-error" className={adminErrorClass}>
                {errors.slug}
              </p>
            ) : (
              <p id="post-slug-hint" className={adminHintClass}>
                Public path: /blog/{slug || "your-slug"}. Letters, numbers, and single hyphens.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="post-excerpt" className={adminLabelClass}>
              Summary
            </label>
            <textarea
              id="post-excerpt"
              name="excerpt"
              required
              maxLength={320}
              rows={3}
              defaultValue={post?.excerpt ?? ""}
              placeholder="One or two sentences that explain the argument of the note."
              className={cn(adminInputClass, "resize-y")}
              aria-invalid={errors.excerpt ? true : undefined}
              aria-describedby={errors.excerpt ? "post-excerpt-error" : undefined}
            />
            {errors.excerpt ? (
              <p id="post-excerpt-error" className={adminErrorClass}>
                {errors.excerpt}
              </p>
            ) : (
              <p className={adminHintClass}>Used in the journal list and social metadata.</p>
            )}
          </div>

          <div>
            <label htmlFor="post-tags" className={adminLabelClass}>
              Tags
            </label>
            <input
              id="post-tags"
              name="tags"
              type="text"
              maxLength={400}
              defaultValue={post?.tags.join(", ") ?? ""}
              placeholder="retrieval, evals, architecture"
              className={adminInputClass}
              aria-invalid={errors.tags ? true : undefined}
              aria-describedby="post-tags-hint"
            />
            <p id="post-tags-hint" className={adminHintClass}>
              Comma-separated. Up to eight tags. Tags power the public filter.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-lg border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 sm:px-6">
          <div className="flex items-center gap-2" role="group" aria-label="Content mode">
            <button
              type="button"
              onClick={() => setPreviewing(false)}
              aria-pressed={!previewing}
              className={cn(
                "inline-flex min-h-9 items-center gap-2 rounded-sm border px-2.5 font-mono text-[0.625rem] uppercase tracking-[0.08em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                !previewing
                  ? "border-line-strong bg-raised text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              <PenLine aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
              Write
            </button>
            <button
              type="button"
              onClick={() => setPreviewing(true)}
              aria-pressed={previewing}
              className={cn(
                "inline-flex min-h-9 items-center gap-2 rounded-sm border px-2.5 font-mono text-[0.625rem] uppercase tracking-[0.08em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                previewing
                  ? "border-line-strong bg-raised text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              <Eye aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
              Preview
            </button>
          </div>

          <p className="font-mono text-[0.625rem] uppercase tracking-[0.08em] text-faint">
            {wordCount} {wordCount === 1 ? "word" : "words"} · Markdown + GFM
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <label htmlFor="post-content" className="sr-only">
            Note content in Markdown
          </label>
          <textarea
            id="post-content"
            name="content"
            required
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder={"## The problem\n\nWrite the note here. Fenced code blocks are syntax-highlighted."}
            className={cn(
              adminInputClass,
              "mt-0 min-h-[26rem] resize-y font-mono text-[0.8125rem] leading-6",
              previewing && "hidden",
            )}
            aria-invalid={errors.content ? true : undefined}
            aria-describedby={errors.content ? "post-content-error" : undefined}
          />

          {previewing ? (
            <div className="min-h-[26rem] max-w-none">
              <p className="mb-5 flex items-center gap-2 border-b border-line pb-3 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint">
                <FileText aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
                Live preview
              </p>
              {content.trim() ? (
                <MarkdownContent>{content}</MarkdownContent>
              ) : (
                <p className="text-sm leading-6 text-faint">
                  Start writing to see the rendered note here.
                </p>
              )}
            </div>
          ) : null}

          {errors.content ? (
            <p id="post-content-error" className={adminErrorClass}>
              {errors.content}
            </p>
          ) : null}
        </div>
      </div>

      {state.error ? (
        <div
          role="alert"
          className="mt-5 border border-accent/40 bg-accent/5 px-4 py-3 text-sm leading-6 text-muted"
        >
          {state.error}
        </div>
      ) : null}

      <div className="mt-5 flex flex-col gap-5 border border-line bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="published"
            checked={published}
            onChange={(event) => setPublished(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 rounded-sm border-line bg-canvas accent-[var(--accent)]"
          />
          <span>
            <span className="block text-sm font-medium text-ink">Publish this note</span>
            <span className="mt-0.5 block text-xs leading-5 text-muted">
              {published
                ? "Visible on the public journal and homepage now."
                : "Saved as a draft. Only visible in this admin."}
              {post?.publishedAt ? " First published previously." : ""}
            </span>
          </span>
        </label>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            href="/admin"
            className={cn(adminButtonClass, "min-h-10 justify-center text-xs")}
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={pending}
            className={cn(adminPrimaryButtonClass, "min-h-10")}
          >
            {pending ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
                strokeWidth={1.8}
              />
            ) : (
              <Save aria-hidden="true" className="size-4" strokeWidth={1.8} />
            )}
            {pending ? "Saving" : published ? "Save & publish" : "Save draft"}
          </button>
        </div>
      </div>
    </form>
  );
}
