import { DiagramFrame, signed } from "./diagram-frame";
import type { MarkingConfig, MarkingRule } from "./types";

type Kind = "right" | "wrong" | "blank";
const GLYPH: Record<Kind, string> = { right: "✓", wrong: "✕", blank: "–" };

/** Rule tiles, a one-cell-per-question strip, and the worked sum as real text. */
export function MarkingDiagram({
  id,
  status,
  rule,
  config,
}: {
  id: string;
  status: string;
  rule: MarkingRule;
  config: MarkingConfig;
}) {
  const { right, wrong, blank } = config.example;
  const max = rule.questions * rule.correct;
  const counted = right + wrong + blank;
  const rows: { kind: Kind; label: string; n: number; per: number }[] = [
    { kind: "right", label: "Correct", n: right, per: rule.correct },
    { kind: "wrong", label: "Wrong", n: wrong, per: rule.wrong },
    { kind: "blank", label: "Unanswered", n: blank, per: rule.unanswered },
  ];
  const total = rows.reduce((sum, r) => sum + r.n * r.per, 0);
  const cells: Kind[] = rows.flatMap((r) => Array<Kind>(r.n).fill(r.kind));

  return (
    <DiagramFrame id={id} title={config.title} status={status} intro={config.intro} notes={config.notes}>
      <div className="xd-marks">
        <ul className="xd-mark-tiles">
          {rows.map((r) => (
            <li key={r.kind} className={`xd-mark-tile xd-k-${r.kind}`}>
              <span className="xd-glyph" aria-hidden="true">{GLYPH[r.kind]}</span>
              <span className="xd-mark-label">{r.label}</span>
              <strong>{signed(r.per)}</strong>
            </li>
          ))}
        </ul>

        {counted !== rule.questions ? (
          <p className="xd-error" role="alert">
            Example counts {counted} questions; the paper has {rule.questions}.
          </p>
        ) : (
          <div className="xd-mark-example">
            <p className="xd-step-label">
              Example paper: {right} right, {wrong} wrong, {blank} left blank
            </p>
            <div className="xd-cells" aria-hidden="true">
              {cells.map((kind, i) => (
                <span key={i} className={`xd-cell xd-k-${kind}`}>{GLYPH[kind]}</span>
              ))}
            </div>
            <table className="xd-sum">
              <caption className="sr-only">Marks for the example paper</caption>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.kind}>
                    <th scope="row">
                      <span className={`xd-dot xd-k-${r.kind}`} aria-hidden="true">{GLYPH[r.kind]}</span>
                      {r.n} {r.label.toLowerCase()}
                    </th>
                    <td>{r.n} × {signed(r.per)}</td>
                    <td className="xd-sum-val">{signed(r.n * r.per)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Score</th>
                  <td />
                  <td className="xd-sum-val"><strong>{total}</strong> / {max}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </DiagramFrame>
  );
}
