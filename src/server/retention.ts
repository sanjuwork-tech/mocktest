import "server-only";
import { and, isNotNull, lt, or } from "drizzle-orm";
import { requireDb } from "@/db/client";
import { toolSubmissionsTable } from "@/db/schema";

/**
 * Privacy policy, "How long we keep it": a name, mobile or email saved with predictor inputs is removed within
 * 12 months. The inputs themselves stay (without identity) for the tools' statistics.
 */
export async function purgeExpiredToolContacts(now = new Date()) {
  const cutoff = new Date(now);
  cutoff.setMonth(cutoff.getMonth() - 12);
  const rows = await requireDb()
    .update(toolSubmissionsTable)
    .set({ email: null, name: null, phone: null })
    .where(
      and(
        lt(toolSubmissionsTable.createdAt, cutoff),
        or(isNotNull(toolSubmissionsTable.email), isNotNull(toolSubmissionsTable.phone), isNotNull(toolSubmissionsTable.name)),
      ),
    )
    .returning({ id: toolSubmissionsTable.id });
  return rows.length;
}
