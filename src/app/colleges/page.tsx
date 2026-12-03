import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMetadata } from "@/lib/page-metadata";
import { CollegesShowcase } from "@/components/colleges-showcase";
import { JsonLd } from "@/components/json-ld";
import { collegesData, COLLEGES_CHECKED_ON } from "@/data/colleges";
import { siteConfig } from "@/data/catalog";
import "@/components/guide-page.css";

export const metadata = pageMetadata(
  "Colleges via CUET UG, IAT, NEST & COMEDK 2027",
  "Which institutes admit through CUET UG 2027, IISER IAT 2027, NEST 2027 and COMEDK 2027 — with official NIRF 2025 ranks, admission routes, programmes and seats.",
  "/colleges",
);

export default function CollegesPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
                { "@type": "ListItem", position: 2, name: "Colleges", item: `${siteConfig.url}/colleges` },
              ],
            },
            {
              "@type": "ItemList",
              name: "Institutes admitting through CUET UG 2027, IISER IAT 2027, NISER NEST 2027 and COMEDK UGET 2027",
              url: `${siteConfig.url}/colleges`,
              dateModified: COLLEGES_CHECKED_ON,
              numberOfItems: collegesData.length,
              itemListElement: collegesData.map((college, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "CollegeOrUniversity",
                  name: college.name,
                  url: college.officialUrl,
                  foundingDate: String(college.established),
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: college.location,
                    addressRegion: college.state,
                    addressCountry: "IN",
                  },
                },
              })),
            },
          ],
        }}
      />
      <section className="guide-hero page-shell">
        <nav aria-label="Breadcrumb" className="exam-breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Colleges</span>
        </nav>
        <h1>
          Where each exam
          <br />
          <em>can take you.</em>
        </h1>
        <p className="hero-copy">
          Central universities through CUET, IISERs, IISc and IIT Madras&apos;s BS through IAT, NISER and CEBS through
          NEST, and Karnataka&apos;s private engineering colleges through COMEDK — with how admission actually works at
          each.
        </p>
        <div className="hero-actions">
          <Link href="/exams" className="button-primary">
            Read the exam guides <ArrowRight size={16} />
          </Link>
          <Link href="/exams/compare" className="text-link">
            Compare the four exams <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <div className="page-shell">
        <section className="exam-cta-band" aria-labelledby="cuet-unis-link-title">
          <div>
            <span className="badge-lime">CUET UG</span>
            <h2 id="cuet-unis-link-title">Every university that accepts CUET UG 2027</h2>
            <p>All 244 participating universities from NTA&apos;s official list. Search by name and filter by type.</p>
          </div>
          <Link href="/colleges/cuet-ug-universities" className="button-light">
            Browse the full list <ArrowRight size={16} />
          </Link>
        </section>
        <CollegesShowcase />
        <section className="exam-cta-band">
          <div>
            <span className="badge-lime">Free</span>
            <h2>Know where you stand before the real exam</h2>
            <p>Take a full CUET paper on the official pattern and get a section and topic breakdown.</p>
          </div>
          <Link href="/free-diagnostic" className="button-light">
            Take a free mock <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </main>
  );
}
