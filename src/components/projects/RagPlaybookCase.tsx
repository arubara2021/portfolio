import { ragPlaybook } from "@/content/rag";
import { Reveal } from "@/components/motion/Reveal";
import { RagPlanes } from "@/components/sections/RagPlanes";
import { ArrowUpRightIcon } from "@/components/icons";

function PlaybookLabel({ number, label }: { number: string; label: string }) {
  return (
    <div className="case-section-label">
      <span>{number}</span>
      <span className="case-section-rule" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function RagPlaybookCase() {
  return (
    <div className="playbook-case">
      <Reveal className="case-section">
        <PlaybookLabel number="03" label="Planes" />
        <div className="case-section-body">
          <h2 className="case-section-title">
            Ingestion, serving, and a control loop that can roll back.
          </h2>
          <p className="case-lead">
            Each plane owns a different failure mode. The diagrams are stage-level
            maps, not decoration: every stage below is part of the release boundary.
          </p>
          <RagPlanes />
        </div>
      </Reveal>

      <Reveal className="case-section">
        <PlaybookLabel number="04" label="Guardrails" />
        <div className="case-section-body">
          <h2 className="case-section-title">Targets that are enforced, not aspirational.</h2>
          <dl className="evidence-grid">
            {ragPlaybook.guardrails.map((guardrail) => (
              <div key={guardrail.label} className="evidence-item">
                <dt>{guardrail.value}</dt>
                <dd>{guardrail.label}</dd>
              </div>
            ))}
          </dl>
          <p className="case-note">
            Published target guardrails from the playbook. Ingestion and serving own
            the lookup, routing, retrieval, and claim-verification budgets; the
            control loop owns rollback time and the golden-set release gate.
          </p>
        </div>
      </Reveal>

      <Reveal className="case-section">
        <PlaybookLabel number="05" label="Decisions" />
        <div className="case-section-body">
          <h2 className="case-section-title">Three architecture decisions.</h2>
          <div className="adr-list">
            {ragPlaybook.adrs.map((adr) => (
              <article key={adr.number} className="adr-item">
                <p className="adr-number">{adr.number}</p>
                <h3>{adr.title}</h3>
                <p>{adr.decision}</p>
              </article>
            ))}
          </div>
          <a
            href={ragPlaybook.github}
            target="_blank"
            rel="noreferrer noopener"
            className="text-link playbook-link"
          >
            <span>Open the playbook on GitHub</span>
            <ArrowUpRightIcon className="size-3.5" />
          </a>
        </div>
      </Reveal>
    </div>
  );
}
