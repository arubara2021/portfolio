"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminSession, destroyAdminSession, isAdminAuthenticated, verifyAdminPassword } from "@/lib/auth";
import { getBlogStore } from "@/lib/blog/storage";
import {
  PostNotFoundError,
  SlugConflictError,
  StorageConfigurationError,
} from "@/lib/blog/types";
import { parseTagsInput, isValidSlug, slugify } from "@/lib/blog/utils";
import type { LoginState, PostFormState } from "@/lib/admin/types";

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function revalidatePost(slug?: string): void {
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/blog");
  if (slug) revalidatePath(`/blog/${slug}`);
  revalidatePath("/admin");
}

function storageErrorMessage(error: unknown): string {
  if (error instanceof StorageConfigurationError) return error.message;
  return "The change could not be saved. Check the storage configuration and try again.";
}

export async function loginAction(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const password = readText(formData, "password");

  if (password.length > 1_024) {
    await wait(500);
    return { error: "Incorrect password." };
  }

  if (!verifyAdminPassword(password)) {
    await wait(500);
    return { error: "Incorrect password." };
  }

  try {
    await createAdminSession();
  } catch {
    return {
      error: "Admin access is not configured. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET.",
    };
  }

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

export async function savePostAction(
  _previousState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const id = readText(formData, "id").trim();
  const title = readText(formData, "title").trim();
  const rawSlug = readText(formData, "slug").trim();
  const excerpt = readText(formData, "excerpt").trim();
  const content = readText(formData, "content").trim();
  const tags = parseTagsInput(readText(formData, "tags"));
  const published = formData.get("published") === "on" || formData.get("published") === "true";

  const slug = rawSlug ? rawSlug.toLowerCase() : slugify(title);
  const fieldErrors: PostFormState["fieldErrors"] = {};

  if (title.length < 2) {
    fieldErrors.title = "Add a title with at least 2 characters.";
  } else if (title.length > 140) {
    fieldErrors.title = "Keep the title under 140 characters.";
  }

  if (!slug) {
    fieldErrors.slug = "Add a slug or use the generate button next to the field.";
  } else if (!isValidSlug(slug)) {
    fieldErrors.slug =
      "Use lowercase letters, numbers, and single hyphens only (maximum 90 characters).";
  }

  if (excerpt.length < 10) {
    fieldErrors.excerpt = "Write a short summary of at least 10 characters.";
  } else if (excerpt.length > 320) {
    fieldErrors.excerpt = "Keep the summary under 320 characters.";
  }

  if (content.length < 10) {
    fieldErrors.content = "Add the note content before saving.";
  } else if (content.length > 200_000) {
    fieldErrors.content = "The note is too large. Keep it under 200,000 characters.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Check the highlighted fields and try again.", fieldErrors };
  }

  const store = getBlogStore();
  const input = { title, slug, excerpt, content, tags, published };

  try {
    let previousSlug: string | null = null;

    if (id) {
      const previous = await store.getById(id);
      if (!previous) {
        return {
          error: "This note no longer exists. Return to the admin dashboard.",
          fieldErrors: {},
        };
      }
      previousSlug = previous.slug;
      await store.update(id, input);
    } else {
      await store.create(input);
    }

    if (previousSlug && previousSlug !== slug) {
      revalidatePath(`/blog/${previousSlug}`);
    }
    revalidatePost(slug);
  } catch (error) {
    if (error instanceof SlugConflictError) {
      return {
        error: "That slug is already in use.",
        fieldErrors: { slug: "Choose a different slug." },
      };
    }

    if (error instanceof PostNotFoundError) {
      return {
        error: "This note no longer exists. Return to the admin dashboard.",
        fieldErrors: {},
      };
    }

    console.error("Failed to save blog post", error);
    return {
      error: storageErrorMessage(error),
      fieldErrors: {},
    };
  }

  redirect(`/admin?notice=${id ? "updated" : "created"}`);
}

export async function setPublishedAction(formData: FormData): Promise<void> {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const id = readText(formData, "id").trim();
  const published = readText(formData, "published") === "true";

  if (!id) {
    redirect(`/admin?error=${encodeURIComponent("The note identifier is missing.")}`);
  }

  const store = getBlogStore();

  try {
    const post = await store.setPublished(id, published);
    revalidatePost(post.slug);
  } catch (error) {
    console.error("Failed to change blog post publication", error);
    redirect(`/admin?error=${encodeURIComponent(storageErrorMessage(error))}`);
  }

  redirect(`/admin?notice=${published ? "published" : "unpublished"}`);
}

export async function deletePostAction(formData: FormData): Promise<void> {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const id = readText(formData, "id").trim();
  if (!id) {
    redirect(`/admin?error=${encodeURIComponent("The note identifier is missing.")}`);
  }

  const store = getBlogStore();

  try {
    const post = await store.getById(id);
    if (post) {
      await store.remove(id);
      revalidatePath(`/blog/${post.slug}`);
    }
    revalidatePost();
  } catch (error) {
    console.error("Failed to delete blog post", error);
    redirect(`/admin?error=${encodeURIComponent(storageErrorMessage(error))}`);
  }

  redirect("/admin?notice=deleted");
}
