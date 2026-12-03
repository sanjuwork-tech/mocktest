import { Suspense } from "react";
import { StudentAuthForm } from "@/components/student/auth-form";
import { guestLoginEnabled } from "@/server/guest";
import { googleLoginEnabled } from "@/server/student-auth";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <Suspense>
      <StudentAuthForm guestEnabled={guestLoginEnabled()} googleEnabled={googleLoginEnabled()} />
    </Suspense>
  );
}
