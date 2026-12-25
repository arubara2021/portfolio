"use client";

const TELEMETRY_ITEMS: ReadonlyArray<{ label: string; value: string }> = [
  { label: "ContextOS", value: "Decaying Memory Layer" },
  { label: "CodeGuardian", value: "2,081+ Verified Tests" },
  { label: "Athena", value: "Hybrid FTS5 + Vector" },
  { label: "RAG Playbook", value: "9-Stage Pipeline" },
  { label: "CivicResolve", value: "Auditable Evidence" },
  { label: "Faultline", value: "SRE Diagnostics" },
  { label: "Clarity", value: "Local-First Tools" },
  { label: "tamil2braille", value: "Deterministic Mapping" },
  { label: "Verity", value: "Transactional Agent Runtime" },
];

/**
 * Infinite GPU-only marquee ribbon showcasing verified system capabilities.
 * Pauses gently on fine-pointer hover; renders a calm static row under
 * prefers-reduced-motion.
 */
export function SystemTelemetryStrip({
  className = "",
}: {
  className?: string;
}) {
  const track = [...TELEMETRY_ITEMS, ...TELEMETRY_ITEMS];

  return (
    <div
      className={`telemetry-strip ${className}`.trim()}
      aria-label="Documented systems overview"
    >
      <div className="telemetry-track">
        {track.map((item, idx) => (
          <span
            key={`${item.label}-${idx}`}
            className="telemetry-item"
            aria-hidden={idx >= TELEMETRY_ITEMS.length}
          >
            <span className="telemetry-dot" aria-hidden="true" />
            <span className="telemetry-label">{item.label}</span>
            <span className="telemetry-value">{item.value}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
