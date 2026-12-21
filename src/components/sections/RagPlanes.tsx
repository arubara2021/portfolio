"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ragPlaybook } from "@/content/rag";
import { cn } from "@/lib/cn";
import { EASE } from "@/lib/motion";
import { PlaneStageDiagram } from "@/components/sections/PlaneStageDiagram";

export function RagPlanes() {
  const [openPlane, setOpenPlane] = useState<string | null>("ingestion");
  const reduce = useReducedMotion();

  return (
    <div className="rag-planes">
      <div className="rag-planes-meta">
        <p className="eyebrow">Plane index</p>
        <p>Select a plane to inspect the stages.</p>
      </div>

      {ragPlaybook.planes.map((plane) => {
        const isOpen = openPlane === plane.id;
        const triggerId = `rag-trigger-${plane.id}`;
        const regionId = `rag-panel-${plane.id}`;

        return (
          <div key={plane.id} className="rag-plane">
            <h3 className="rag-plane-heading">
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={regionId}
                onClick={() => setOpenPlane(isOpen ? null : plane.id)}
                className={cn("rag-plane-trigger", isOpen && "is-open")}
              >
                <span className="rag-plane-number">{plane.number}</span>
                <span className="rag-plane-main">
                  <span className="rag-plane-titleline">
                    <span className="rag-plane-title">{plane.title}</span>
                    <span className="rag-plane-range">stages {plane.range}</span>
                  </span>
                  <span className="rag-plane-summary">{plane.summary}</span>
                </span>
                <span className="rag-toggle" aria-hidden="true" />
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  key={plane.id}
                  id={regionId}
                  role="region"
                  aria-labelledby={triggerId}
                  initial={reduce ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={reduce ? undefined : { height: 0, opacity: 0 }}
                  transition={{
                    duration: reduce ? 0.14 : 0.24,
                    ease: EASE,
                  }}
                  className="rag-plane-panel"
                >
                  <div className="rag-plane-panel-inner">
                    <div className="rag-plane-diagram">
                      <PlaneStageDiagram
                        id={plane.id}
                        label={plane.title}
                        stages={plane.stages}
                      />
                    </div>

                    <ol className="rag-stage-list">
                      {plane.stages.map((stage) => (
                        <li key={stage.number} className="rag-stage">
                          <span className="rag-stage-number">{stage.number}</span>
                          <div>
                            <h4>{stage.title}</h4>
                            <p>{stage.detail}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
