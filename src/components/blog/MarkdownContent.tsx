import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { isValidElement, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { slugify } from "@/lib/blog/utils";
import { CodeBlock } from "@/components/blog/CodeBlock";

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

const components: Components = {
  a({ href, children, ...props }) {
    const external = typeof href === "string" && /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
        {...props}
      >
        {children}
      </a>
    );
  },
  h2({ children, ...props }) {
    const id = slugify(textOf(children));
    return (
      <h2 id={id || undefined} {...props}>
        {children}
      </h2>
    );
  },
  h3({ children, ...props }) {
    const id = slugify(textOf(children));
    return (
      <h3 id={id || undefined} {...props}>
        {children}
      </h3>
    );
  },
  pre({ children }) {
    let language: string | undefined;
    let raw = "";
    if (isValidElement<{ className?: string; children?: ReactNode }>(children)) {
      const match = /language-([\w-]+)/.exec(children.props.className || "");
      language = match?.[1];
      raw = textOf(children.props.children).replace(/\n$/, "");
    } else {
      raw = textOf(children).replace(/\n$/, "");
    }
    return (
      <CodeBlock language={language} raw={raw}>
        {children}
      </CodeBlock>
    );
  },
  table({ children, ...props }) {
    return (
      <div className="w-full overflow-x-auto">
        <table {...props}>{children}</table>
      </div>
    );
  },
};

export function MarkdownContent({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div className={cn("prose-blog", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { detect: false }]]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
