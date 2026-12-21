import { metrics } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";

const CELL_DELAYS = [0, 0.055, 0.095, 0.125] as const;

export function ProofStrip() {
  return (
    <section className="proof-strip" aria-label="Evidence at a glance">
      <div className="container-site proof-strip-inner">
        <Reveal className="proof-intro" variant="evidence" y={12}>
          <p className="eyebrow">
            <span className="eyebrow-mark" aria-hidden="true" />
            Evidence
          </p>
          <p className="proof-intro-copy">
            Measured in the work, not asserted on top of it.
          </p>
        </Reveal>

        <dl className="proof-grid">
          {metrics.map((metric, index) => (
            <Reveal
              key={metric.label}
              delay={CELL_DELAYS[index] ?? 0.125}
              variant="settle"
              className="proof-cell-wrap"
            >
              <div
                className="proof-cell"
                data-signal={"signal" in metric && metric.signal ? "true" : undefined}
              >
                <dt className="proof-value">{metric.value}</dt>
                <dd className="proof-label">{metric.label}</dd>
                <dd className="proof-context">{metric.context}</dd>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
