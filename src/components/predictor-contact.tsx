"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { normalizeIndianMobile } from "@/lib/phone";
import type { ToolSubmission } from "@/lib/predictors/submissions";
import "./predictor-contact.css";

const SAVED_KEY = "ourmocks.predictorContact.v1";

type Basis = "" | "adult" | "guardian";

/**
 * Name and mobile, asked once before a predictor shows results. Skipped for signed-in students with a profile
 * (they gave both at sign-up) and on this browser once given. The fields have no `name` attribute, so they
 * never end up in the GET query string or the address bar.
 */
export function usePredictorContact() {
  const [needed, setNeeded] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [basis, setBasis] = useState<Basis>("");
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    let saved = false;
    try {
      saved = window.localStorage.getItem(SAVED_KEY) === "1";
    } catch {
      // Storage blocked (private mode): ask, and the server still accepts the result.
    }
    if (saved) return;
    let live = true;
    fetch("/api/tools/contact", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ known?: boolean }>) : { known: false }))
      .then((d) => live && !d.known && setNeeded(true))
      .catch(() => live && setNeeded(true));
    return () => {
      live = false;
    };
  }, []);

  /** An error message for the first missing piece, or "" when the form may continue. */
  function validate() {
    if (!needed) return "";
    if (name.trim().length < 2) return "Please enter your name.";
    if (!normalizeIndianMobile(phone)) return "Enter a 10-digit Indian mobile number.";
    if (!basis) return "Please tell us whether you are 18 or older, or your parent or guardian agrees.";
    if (!agree) return "Please agree that we may contact you on this number.";
    return "";
  }

  /** Extra fields for the submission when the contact step is showing. */
  function fields(): Pick<ToolSubmission, "name" | "phone" | "consentBasis" | "contactConsent"> {
    if (!needed || !basis) return {};
    return { name: name.trim(), phone: normalizeIndianMobile(phone) ?? "", consentBasis: basis, contactConsent: true };
  }

  function saved() {
    try {
      window.localStorage.setItem(SAVED_KEY, "1");
    } catch {
      // Not fatal: we may ask again next time.
    }
    setNeeded(false);
  }

  return { needed, name, setName, phone, setPhone, basis, setBasis, agree, setAgree, validate, fields, saved };
}

export type PredictorContact = ReturnType<typeof usePredictorContact>;

export function PredictorContactFields({ contact }: { contact: PredictorContact }) {
  const id = useId();
  if (!contact.needed) return null;
  return (
    <fieldset className="pc-box">
      <legend>Your details, to see your result</legend>
      <div className="pc-row">
        <label className="pc-field">
          <span>Your name</span>
          <input
            type="text"
            autoComplete="name"
            maxLength={80}
            value={contact.name}
            onChange={(e) => contact.setName(e.target.value)}
            required
          />
        </label>
        <label className="pc-field">
          <span>Mobile number</span>
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={16}
            placeholder="98765 43210"
            value={contact.phone}
            onChange={(e) => contact.setPhone(e.target.value)}
            required
          />
        </label>
      </div>
      <div className="pc-choices" role="radiogroup" aria-label="Your age">
        <label>
          <input type="radio" name={`${id}-basis`} form={`${id}-none`} checked={contact.basis === "adult"} onChange={() => contact.setBasis("adult")} />
          <span>I am 18 or older</span>
        </label>
        <label>
          <input
            type="radio"
            name={`${id}-basis`}
            form={`${id}-none`}
            checked={contact.basis === "guardian"}
            onChange={() => contact.setBasis("guardian")}
          />
          <span>I am under 18 and my parent or guardian agrees</span>
        </label>
      </div>
      <label className="pc-agree">
        <input type="checkbox" form={`${id}-none`} checked={contact.agree} onChange={(e) => contact.setAgree(e.target.checked)} />
        <span>
          OurMocks may call, SMS or WhatsApp me on this number about my result and its mock tests. Never shared or sold;
          ask us to delete it any time. <Link href="/privacy#tools-data">Privacy Policy</Link>
        </span>
      </label>
      <small>We ask once on this device. Signed-in students skip this step.</small>
    </fieldset>
  );
}
