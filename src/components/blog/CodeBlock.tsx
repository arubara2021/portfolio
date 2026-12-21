"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

export function CodeBlock({
  language,
  raw,
  children,
}: {
  language?: string;
  raw: string;
  children: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(raw);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="code-block-wrap">
      <div className="code-block-bar">
        <span className="code-block-lang">{language || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          data-copied={copied ? "true" : "false"}
          className="code-block-copy"
          aria-label={copied ? "Copied code" : "Copy code"}
        >
          <span className="code-block-copy-icon" aria-hidden="true">
            {copied ? (
              <Check className="size-3 text-accent" />
            ) : (
              <Copy className="size-3" />
            )}
          </span>
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre>{children}</pre>
    </div>
  );
}
