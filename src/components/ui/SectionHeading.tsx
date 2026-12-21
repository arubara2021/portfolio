import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  className,
  titleClassName,
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  titleClassName?: string;
}) {
  return (
    <div className={cn("section-heading", className)}>
      <div className="section-kicker">
        {index ? <span className="section-index">{index}</span> : <span className="eyebrow-mark" aria-hidden="true" />}
        <span className="section-rule" aria-hidden="true" />
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <h2 className={cn("section-title", titleClassName)}>{title}</h2>
      {description ? <p className="section-description">{description}</p> : null}
    </div>
  );
}
