import { stackDomains } from "@/content/stack";
import { cn } from "@/lib/cn";

export function TechnicalStackGroups({ className }: { className?: string }) {
  return (
    <div className={cn("stack-groups", className)}>
      {stackDomains.map((domain) => (
        <section key={domain.number} className="stack-group" aria-labelledby={`stack-${domain.number}`}>
          <div className="stack-group-kicker">
            <span>{domain.number}</span>
            <span className="stack-group-rule" aria-hidden="true" />
          </div>
          <h3 id={`stack-${domain.number}`} className="stack-group-title">
            {domain.title}
          </h3>
          <p className="stack-group-description">{domain.descriptor}</p>
          <ul className="stack-inline-list">
            {domain.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
