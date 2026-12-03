import { pageMetadata } from "@/lib/page-metadata";
import { ExpertReview } from "@/components/expert-review";
import { LaunchVideo } from "@/components/launch-video";
import { NotesTeaser } from "@/components/notes-teaser";
import { ComparePlatforms } from "@/components/compare-platforms";
import { HomeFaq } from "@/components/home-faq";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HomeExamPreview } from "@/components/home-exam-preview";
import { exams } from "@/data/exams";
import { PAYMENTS_SOON, freeTestHref, paymentsEnabled, products } from "@/data/catalog";
import { PREDICTORS } from "@/data/tools";
import "./home.css";

export const dynamic = "force-static";
// The root layout's title template does not apply to the root page, so the brand is added explicitly.
export const metadata = {
  ...pageMetadata(
    "Exams After Class 12 Beyond JEE & NEET",
    "Free Test 1 mock tests for CUET UG 2027, IISER IAT 2027, NEST 2027 and COMEDK 2027 with time-per-question analysis, plus exam guides, eligibility and colleges.",
    "/",
  ),
  title: { absolute: "OurMocks: Exams After Class 12 Beyond JEE & NEET" },
};

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="home-hero page-shell">
        <div>
          <p className="eyebrow">Mock tests for Class 12 students</p>
          <h1>
            Full-length mock tests for the exams <em>beyond JEE and NEET.</em>
          </h1>
          <p className="hero-copy">
            Practise for CUET UG 2027, IISER IAT 2027, NISER NEST 2027 and COMEDK UGET 2027 on the official pattern and marking, with plain-English
            guides. Every test ends with a question-by-question look at where your time and marks went. Test 1 is free
            for every exam.
          </p>
          <div className="hero-actions">
            <Link href="/free-diagnostic" className="button-primary">
              Take free Test 1 <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/exams/after-class-12" className="text-link">
              Exams after Class 12 <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <HomeExamPreview />
      </section>

      {/* JEE and NEET students arrive in results season looking for these; it is also when backup exams matter most. */}
      <section className="page-shell home-predictors" aria-labelledby="home-predictors-title">
        <div className="home-predictors-copy">
          <p className="eyebrow">Free rank and college predictors</p>
          <h2 id="home-predictors-title">Got your JEE Main or NEET result?</h2>
          <p>
            See your estimated rank and the colleges that closed near it last year, worked out from official NTA, JoSAA
            and MCC data.
          </p>
          <Link href="/tools" className="text-link">
            All free tools <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ul className="home-predictor-list">
          {PREDICTORS.map((tool) => (
            <li key={tool.href}>
              <Link href={tool.href}>
                <strong>{tool.title}</strong>
                <span>{tool.subtitle}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="page-shell section-space home-exams" aria-labelledby="home-exams-title">
        <div className="section-heading">
          <h2 id="home-exams-title">Four exams, one place to practise</h2>
          <Link href="/exams" className="text-link">
            All exam guides <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <ul className="home-exam-grid">
          {exams.map((exam) => {
            const pack = products.find((p) => p.slug === exam.slug);
            return (
              <li key={exam.slug} className={`home-exam-card theme-${exam.slug}`}>
                <span className="card-category">{exam.category}</span>
                <h3>{exam.name}</h3>
                <p>{exam.summary}</p>
                {pack && <p className="home-exam-meta">{pack.mocks} full-length tests planned · Test 1 free</p>}
                <div className="home-exam-links">
                  <Link href={pack ? freeTestHref(pack) : "/free-diagnostic"} className="card-link">
                    Take free Test 1
                    <span className="sr-only"> for {exam.name}</span> <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link href={`/exams/${exam.slug}`} className="text-link">
                    {exam.name} guide
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="review-note">
          Packs and bundles, with planned prices, are on the{" "}
          <Link href="/test-series" className="text-link">
            test series page
          </Link>
          . {paymentsEnabled() ? "Enrolment is open" : PAYMENTS_SOON.short}; Free Test 1 needs only a free account.
        </p>
      </section>

      <section className="page-shell section-space" aria-labelledby="launch-video-title">
        <div className="launch-video-head">
          <p className="eyebrow">See it in action</p>
          <h2 id="launch-video-title">From first question to a full analysis — for every exam we cover</h2>
          <p className="section-copy">
            Attempt a full-length mock on an NTA-style test screen with a timer, question palette and mark for review.
            Submit, and your results show the time you spent on every question against the ideal pace, flagging
            rushed, slow and time-sink questions, with topic and section analysis and worked solutions. The video
            shows CUET UG; every exam uses the same screen and analysis.
          </p>
        </div>
        <LaunchVideo />
        <div className="launch-video-cta">
          <Link href="/free-diagnostic" className="button-primary">
            Try a real test free <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <NotesTeaser />
      <div className="page-shell">
        <ExpertReview />
      </div>
      <div className="page-shell section-space">
        <ComparePlatforms />
      </div>
      <div className="page-shell">
        <HomeFaq />
      </div>
      <section className="page-shell section-space">
        <div className="closing-panel">
          <div>
            <h2>
              Start with one full paper.
              <br />
              See where you stand.
            </h2>
            <p>Not sure which exam yet? Read the exams after Class 12 guide first.</p>
          </div>
          <div className="home-closing-actions">
            <Link className="button-primary" href="/free-diagnostic">
              Take free Test 1 <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link className="text-link" href="/exams/after-class-12">
              Exams after Class 12
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
