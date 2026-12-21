export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  published: boolean;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
};

export type BlogPostInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  published: boolean;
};

export type BlogStoreKind = "file" | "neon";

export type StorageInfo = {
  kind: BlogStoreKind;
  label: string;
  writable: boolean;
  durable: boolean;
  detail: string;
  warning: string | null;
  error: string | null;
};

export interface BlogStore {
  readonly kind: BlogStoreKind;
  getInfo(): StorageInfo;
  listAll(): Promise<BlogPost[]>;
  listPublished(): Promise<BlogPost[]>;
  getById(id: string): Promise<BlogPost | null>;
  getBySlug(slug: string): Promise<BlogPost | null>;
  create(input: BlogPostInput): Promise<BlogPost>;
  update(id: string, input: BlogPostInput): Promise<BlogPost>;
  setPublished(id: string, published: boolean): Promise<BlogPost>;
  remove(id: string): Promise<void>;
}

export class SlugConflictError extends Error {
  constructor(slug: string) {
    super(`The slug "${slug}" is already in use.`);
    this.name = "SlugConflictError";
  }
}

export class PostNotFoundError extends Error {
  constructor(id: string) {
    super(`Post "${id}" was not found.`);
    this.name = "PostNotFoundError";
  }
}

export class StorageConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageConfigurationError";
  }
}
