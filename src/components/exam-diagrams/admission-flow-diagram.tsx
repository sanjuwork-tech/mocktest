import { DiagramFrame } from "./diagram-frame";
import type { AdmissionFlowConfig, FlowActor } from "./types";

const ACTOR_LABEL: Record<FlowActor, string> = {
  you: "You",
  university: "University",
  nta: "NTA",
};
const ACTORS: FlowActor[] = ["you", "university", "nta"];

/**
 * Swimlane flow: one row per step, placed in the lane of whoever acts.
 * Desktop shows three lane columns; phones stack it into one column with the actor printed on each step.
 */
export function AdmissionFlowDiagram({
  id,
  status,
  config,
}: {
  id: string;
  status: string;
  config: AdmissionFlowConfig;
}) {
  const { steps, sideCheck } = config;
  return (
    <DiagramFrame id={id} title={config.title} status={status} intro={config.intro} notes={config.notes}>
      <div className="xd-flow">
        <div className="xd-lanes" aria-hidden="true">
          {ACTORS.map((a) => (
            <span key={a} className={`xd-lane-head xd-a-${a}`}>{ACTOR_LABEL[a]}</span>
          ))}
        </div>
        <ol className="xd-flow-steps">
          {steps.map((step, i) => (
            <li key={step.title} className={`xd-flow-step xd-a-${step.actor}`} style={{ gridRow: i + 1 }}>
              <div className="xd-flow-card">
                <span className="xd-flow-meta">
                  <span className="xd-num">{i + 1}</span>
                  <span className="xd-actor">{ACTOR_LABEL[step.actor]}</span>
                </span>
                <strong>{step.title}</strong>
                <span className="xd-flow-detail">{step.detail}</span>
              </div>
              {sideCheck && sideCheck.afterStep === i + 1 && (
                <aside className="xd-side">
                  <strong>{sideCheck.title}</strong>
                  <span>{sideCheck.detail}</span>
                </aside>
              )}
            </li>
          ))}
        </ol>
      </div>
    </DiagramFrame>
  );
}
