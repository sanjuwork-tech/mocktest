"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Clock3, Pause, Play } from "lucide-react";
import { PREVIEW_SLIDES } from "./home-exam-preview-slides";

const INTERVAL_MS = 5000;
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** A picture of the real test screen that cycles through the four exams. */
export function HomeExamPreview() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );

  const running = !reduced && !paused && !hold;
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % PREVIEW_SLIDES.length), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [running, index]);

  const active = PREVIEW_SLIDES[index];

  return (
    <figure
      className={`hp theme-${active.slug}`}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHold(false);
      }}
    >
      <div className="hp-screen" aria-hidden="true">
        <div className="hp-stack">
          {PREVIEW_SLIDES.map((slide, s) => (
            <div key={slide.slug} className={`hp-slide theme-${slide.slug}${s === index ? " is-active" : ""}`}>
              <div className="hp-bar">
                <span>
                  {slide.exam} · {slide.subject}
                </span>
                <span className="hp-timer">
                  <Clock3 size={16} />
                  {slide.timer}
                </span>
              </div>
              <div className="hp-body">
                <div className="hp-question">
                  <p className="hp-meta">
                    <span>
                      Question {slide.current} of {slide.total}
                    </span>
                    <span>{slide.marking}</span>
                  </p>
                  <p className="hp-stem">{slide.stem}</p>
                  <ul className="hp-options">
                    {slide.options.map((option, i) => (
                      <li key={option} className={i === slide.picked ? "is-picked" : undefined}>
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
                    {slide.palette.map((state, i) => (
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
          ))}
        </div>
      </div>
      <div className="hp-controls">
        {!reduced && (
          <button
            type="button"
            className="hp-pause"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play the exam preview slideshow" : "Pause the exam preview slideshow"}
          >
            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        )}
        <div className="hp-dots" role="group" aria-label="Choose an exam preview">
          {PREVIEW_SLIDES.map((slide, s) => (
            <button
              key={slide.slug}
              type="button"
              className={`hp-dot theme-${slide.slug}`}
              aria-label={slide.exam}
              aria-pressed={s === index}
              onClick={() => setIndex(s)}
            />
          ))}
        </div>
        <Link href={`/free-diagnostic?exam=${active.slug}`} className="hp-cta">
          Try {active.exam} Test 1 free →
        </Link>
      </div>
      <figcaption>The real test screen: timer, question palette and marking, as in each exam.</figcaption>
    </figure>
  );
}
