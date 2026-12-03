import { and, eq, inArray } from "drizzle-orm";
import { requireDb } from "@/db/client";
import { auditLogTable, studentProfilesTable } from "@/db/schema";
import type { StudentProfile } from "@/lib/student-profile";

type Db = ReturnType<typeof requireDb>;
type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/** Audit actions that carry a DPDP sign-up consent record (see /api/auth/register). */
const CONSENT_ACTIONS = ["student.registered", "student.guest_upgraded", "student.consent_recorded"];

export async function getProfile(userId: string): Promise<StudentProfile | null> {
  const [row] = await requireDb()
    .select({
      phone: studentProfilesTable.phone,
      state: studentProfilesTable.state,
      exams: studentProfilesTable.exams,
      cuetSubjects: studentProfilesTable.cuetSubjects,
      cuetOtherSubjects: studentProfilesTable.cuetOtherSubjects,
    })
    .from(studentProfilesTable)
    .where(eq(studentProfilesTable.userId, userId))
    .limit(1);
  return (row as StudentProfile | undefined) ?? null;
}

/** Insert or replace the student's profile inside the caller's transaction. */
export async function saveProfile(tx: Tx | Db, userId: string, profile: StudentProfile) {
  const values = {
    phone: profile.phone,
    state: profile.state,
    exams: profile.exams,
    cuetSubjects: profile.cuetSubjects,
    cuetOtherSubjects: profile.cuetOtherSubjects,
  };
  await tx
    .insert(studentProfilesTable)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: studentProfilesTable.userId, set: { ...values, updatedAt: new Date() } });
}

/**
 * Accounts made by Google sign-in never saw the sign-up consent questions, so they have no consent record
 * until they complete their profile.
 */
export async function hasConsentRecord(userId: string) {
  const [row] = await requireDb()
    .select({ id: auditLogTable.id })
    .from(auditLogTable)
    .where(and(eq(auditLogTable.actorId, userId), inArray(auditLogTable.action, CONSENT_ACTIONS)))
    .limit(1);
  return Boolean(row);
}
