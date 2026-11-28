import { Clock3 } from "lucide-react";

// Status of questions 1-20 on the sample palette, using the same states as the real test screen.
const PALETTE: ("answered" | "unanswered" | "marked" | "current" | "unseen")[] = [
  "answered", "answered", "unanswered", "answered", "answered",
  "answered", "marked", "answered", "unanswered", "answered",
  "answered", "answered", "answered", "current", "unseen",
  "unseen", "unseen", "unseen", "unseen", "unseen",
];

const OPTIONS = ["3 J", "6 J", "9 J", "12 J"];

/** A static picture of the real test screen, so the first thing a visitor sees is the product. */
export function HomeExamPreview() {
  return (
    <figure className="hp">
      <div className="hp-screen" aria-hidden="true">
        <div className="hp-bar">
          <span>CUET UG · Physics</span>
          <span className="hp-timer">
            <Clock3 size={16} />
            58:12
          </span>
        </div>
        <div className="hp-body">
          <div className="hp-question">
            <p className="hp-meta">
              <span>Question 14 of 50</span>
              <span>+5 / −1</span>
            </p>
            <p className="hp-stem">A body of mass 2 kg moves at 3 m/s. Its kinetic energy is</p>
            <ul className="hp-options">
              {OPTIONS.map((option, i) => (
                <li key={option} className={i === 2 ? "is-picked" : undefined}>
                  <span>{String.fromCharCode(65 + i)}</span>
                  {option}
                </li>
              ))}
            </ul>
            <div className="hp-actions">
              <span>Mark for review &amp; next</span>
              <span className="is-primary">Save &amp; next</span>
            </div>
          </div>
          <div className="hp-palette">
            <p>Question palette</p>
            <ol>
              {PALETTE.map((state, i) => (
                <li key={i} className={`hp-${state}`}>
                  {i + 1}
                </li>
              ))}
            </ol>
            <ul className="hp-legend">
              <li className="hp-answered">Answered</li>
              <li className="hp-unanswered">Not answered</li>
              <li className="hp-marked">Marked for review</li>
              <li className="hp-unseen">Not visited</li>
            </ul>
          </div>
        </div>
      </div>
      <figcaption>The real test screen: timer, question palette and +5 / −1 marking, as in the exam.</figcaption>
    </figure>
  );
}
