"use client";

import Link from "next/link";
import "./auth-consent.css";

export type AgeBasis = "" | "adult" | "guardian";

/** Sign-up consent (DPDP Act 2023 s.6 and s.9): age basis, a parent's email for under-18s, and agreement. */
export function ConsentFields({
  ageBasis,
  setAgeBasis,
  guardianEmail,
  setGuardianEmail,
  acceptTerms,
  setAcceptTerms,
}: {
  ageBasis: AgeBasis;
  setAgeBasis: (v: "adult" | "guardian") => void;
  guardianEmail: string;
  setGuardianEmail: (v: string) => void;
  acceptTerms: boolean;
  setAcceptTerms: (v: boolean) => void;
}) {
  return (
    <>
      <fieldset className="consent-fieldset">
        <legend>Your age</legend>
        <label className="consent-choice">
          <input type="radio" name="ageBasis" value="adult" checked={ageBasis === "adult"} onChange={() => setAgeBasis("adult")} required />
          <span>I am 18 or older.</span>
        </label>
        <label className="consent-choice">
          <input type="radio" name="ageBasis" value="guardian" checked={ageBasis === "guardian"} onChange={() => setAgeBasis("guardian")} />
          <span>I am under 18, and my parent or guardian agrees to this account.</span>
        </label>
        {ageBasis === "guardian" && (
          <label className="consent-guardian">
            Parent or guardian&apos;s email
            <input
              type="email"
              value={guardianEmail}
              onChange={(e) => setGuardianEmail(e.target.value)}
              autoComplete="off"
              required
              maxLength={200}
              aria-describedby="guardian-email-help"
            />
            <small id="guardian-email-help">
              We keep this with your consent record so we can confirm with them. Please show them our{" "}
              <Link href="/privacy#children">Privacy Policy</Link>.
            </small>
          </label>
        )}
      </fieldset>
      <label className="consent-choice consent-terms">
        <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} required />
        <span>
          I agree to the <Link href="/terms">Terms</Link> and have read the <Link href="/privacy">Privacy Policy</Link>,
          including how my test answers and contact details are used.
        </span>
      </label>
    </>
  );
}
