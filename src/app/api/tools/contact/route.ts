import { currentStudent } from "@/server/auth";
import { apiError, json } from "@/server/http";
import { isGuestEmail } from "@/lib/guest";
import { getProfile } from "@/server/student-profile";

export const runtime = "nodejs";

/**
 * GET /api/tools/contact: whether the predictors already know how to reach this visitor. Signed-in students
 * with a saved profile gave their name and mobile at sign-up, so the predictor forms don't ask again.
 */
export async function GET() {
  try {
    const student = await currentStudent();
    if (!student || isGuestEmail(student.email)) return json({ known: false });
    return json({ known: Boolean(await getProfile(student.userId)) });
  } catch (e) {
    return apiError(e);
  }
}
