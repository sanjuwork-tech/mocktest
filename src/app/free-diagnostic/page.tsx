import { pageMetadata } from "@/lib/page-metadata";
import { liveStatus } from "@/lib/exams/catalog";
import { databaseConfigured } from "@/db/client";
import { publishedTests } from "@/server/student-tests";
import { FreeDiagnosticClient } from "./client";

export const metadata = pageMetadata(
  "Free Test 1: CUET UG 2027, IISER IAT 2027, NEST 2027, COMEDK 2027 Mocks",
  `Test 1 is free for every exam we cover. ${liveStatus()}`,
  "/free-diagnostic",
  [
    "free full length mock test",
    "free CUET UG 2027 mock test",
    "CUET UG full test free",
    "free IISER IAT 2027 mock test",
    "free NEST 2027 mock test",
    "free COMEDK 2027 mock test",
  ],
);

/** "exam:subject" for every published free Test 1, or null when the database can't be read. */
async function liveFreeTests() {
  if (!databaseConfigured) return null;
  try {
    const tests = await publishedTests();
    return tests.filter((t) => t.isFree && t.testNumber === 1).map((t) => `${t.exam}:${t.subject ?? ""}`);
  } catch (error) {
    console.error("free_tests_unavailable", error instanceof Error ? error.message : error);
    return null;
  }
}

// ?exam= opens that exam's tab, so "Notify me" links from IAT, NEST and COMEDK pages land on the right waitlist.
export default async function FreeDiagnosticPage({ searchParams }: { searchParams: Promise<{ exam?: string }> }) {
  const [{ exam }, live] = await Promise.all([searchParams, liveFreeTests()]);
  return <FreeDiagnosticClient initialExam={exam} live={live} />;
}
