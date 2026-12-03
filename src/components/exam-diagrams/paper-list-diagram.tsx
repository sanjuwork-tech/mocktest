import { DiagramFrame, fmt, signed } from "./diagram-frame";
import type { MarkingRule, PaperListConfig } from "./types";

/** Groups → capped list of slots → worked example totals. */
export function PaperListDiagram({
  id,
  status,
  rule,
  config,
}: {
  id: string;
  status: string;
  rule: MarkingRule;
  config: PaperListConfig;
}) {
  const { cap, groups, example } = config;
  const perPaperMax = rule.questions * rule.correct;
  const picked = example.papers.length;
  const overCap = picked > cap;
  const groupOf = (gid: string) => groups.find((g) => g.id === gid);
  const slots = Array.from({ length: cap }, (_, i) => example.papers[i]);

  return (
    <DiagramFrame id={id} title={config.title} status={status} intro={config.intro} notes={config.notes}>
      <div className="xd-paper">
        <p className="xd-rule" aria-label={`Every paper: ${rule.questions} questions, ${rule.minutes} minutes, ${perPaperMax} marks, ${signed(rule.correct)} correct, ${signed(rule.wrong)} wrong`}>
          <span className="xd-rule-label">Every paper</span>
          <span><b>{rule.questions}</b> questions</span>
          <span><b>{rule.minutes}</b> min</span>
          <span><b>{perPaperMax}</b> marks</span>
          <span><b>{signed(rule.correct)}</b> / <b>{signed(rule.wrong)}</b></span>
        </p>

        <div className="xd-step-label"><span className="xd-num">1</span> Three groups to choose from</div>
        <ul className="xd-groups">
          {groups.map((g) => (
            <li key={g.id} className={`xd-group xd-g-${g.id}`}>
              <span className="xd-tag">{g.tag}</span>
              <strong>{g.name}</strong>
              <span className="xd-count">{g.count}</span>
              <span className="xd-group-detail">{g.detail}</span>
            </li>
          ))}
        </ul>

        <div className="xd-connector" aria-hidden="true">
          <span>any mix, up to {cap}</span>
        </div>

        <div className="xd-step-label"><span className="xd-num">2</span> {example.who}</div>
        {overCap ? (
          <p className="xd-error" role="alert">
            Example lists {picked} papers but the cap is {cap}. Update the example in the exam&apos;s diagram data.
          </p>
        ) : (
          <ol className="xd-slots" aria-label={`Paper list with ${cap} slots`}>
            {slots.map((paper, i) => {
              const g = paper ? groupOf(paper.group) : undefined;
              return (
                <li key={i} className={`xd-slot ${g ? `xd-g-${g.id}` : "xd-slot-empty"}`}>
                  <span className="xd-slot-n">Slot {i + 1}</span>
                  {paper ? (
                    <>
                      <strong>{paper.name}</strong>
                      {g && <span className="xd-tag">{g.tag}</span>}
                    </>
                  ) : (
                    <strong>Empty</strong>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        <p className="xd-caveat">{example.caveat}</p>

        {!overCap && (
          <>
            <div className="xd-step-label"><span className="xd-num">3</span> What {picked} papers add up to</div>
            <dl className="xd-totals">
              <div>
                <dt>Separate tests</dt>
                <dd>{picked}</dd>
              </div>
              <div>
                <dt>Questions</dt>
                <dd>{picked} × {rule.questions} = {fmt(picked * rule.questions)}</dd>
              </div>
              <div>
                <dt>Test time</dt>
                <dd>{picked} × {rule.minutes} min = {fmt(picked * rule.minutes)} min</dd>
              </div>
              <div>
                <dt>Sum of paper maximums</dt>
                <dd>{picked} × {perPaperMax} = {fmt(picked * perPaperMax)}</dd>
              </div>
            </dl>
            <p className="xd-caveat">
              Each paper gets its own score out of {perPaperMax}; the sum above is only the ceiling, not a CUET score.
            </p>
          </>
        )}
      </div>
    </DiagramFrame>
  );
}
