import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PostEditor } from "@/components/admin/PostEditor";
import { Tag } from "@/components/ui/Tag";

export const metadata: Metadata = {
  title: "New note",
};

export default function NewPostPage() {
  return (
    <div className="container-site max-w-5xl py-10 sm:py-14">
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

      <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Tag variant="outline">Draft</Tag>
            <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint">
              New note
            </span>
          </div>
          <h1 className="mt-4 font-display text-4xl font-medium tracking-[-0.045em] text-ink sm:text-5xl">
            Write a new note.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
            Drafts stay private. Publishing writes the note to the journal and adds it to the
            homepage preview.
          </p>
        </div>
      </div>

      <div className="mt-9">
        <PostEditor />
      </div>
    </div>
  );
}
