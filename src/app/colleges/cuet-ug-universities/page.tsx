import Link from "next/link";
import { pageMetadata } from "@/lib/page-metadata";
import { CUET_UNIVERSITIES, CUET_UNIVERSITIES_SOURCE } from "@/data/cuet-universities";
import { CuetUniversitiesList } from "./cuet-universities-list";
import "@/components/guide-page.css";
import "./cuet-universities.css";

export const metadata = pageMetadata(
  "CUET UG 2027 participating universities",
  "Search all 244 universities on NTA's official CUET UG participating-universities list: central, state, deemed, private and other government institutions.",
  "/colleges/cuet-ug-universities",
);

export default function CuetUgUniversitiesPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="guide-hero page-shell">
        <nav aria-label="Breadcrumb" className="exam-breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/colleges">Colleges</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">CUET UG universities</span>
        </nav>
        <h1>CUET UG 2027 participating universities</h1>
        <p className="cu-note">
          Based on NTA&apos;s official CUET UG 2026 list. The 2027 list isn&apos;t published yet; we&apos;ll update it
          when NTA releases it.{" "}
          <a href={CUET_UNIVERSITIES_SOURCE.url} target="_blank" rel="noopener noreferrer">
            Source: NTA participating universities
          </a>{" "}
          (checked {CUET_UNIVERSITIES_SOURCE.checkedOn}).
        </p>
      </section>
      <div className="page-shell cu-body">
        <CuetUniversitiesList universities={CUET_UNIVERSITIES} />
      </div>
    </main>
  );
}
