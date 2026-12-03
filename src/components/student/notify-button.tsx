"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { isGuestEmail } from "@/lib/guest";
import { api } from "./api";

// One request per page for "which exams am I already on the list for", shared by every button on it.
let subscribed: Promise<string[]> | null = null;
const loadSubscribed = () =>
  (subscribed ??= api<{ exams: string[] }>("/api/student/notify")
    .then((r) => r.exams)
    .catch(() => {
      subscribed = null;
      return [];
    }));

/**
 * While payments are off, locked tests can't be bought, so the next step is a one-tap waitlist
 * signup for the student's own account email. Guests (no real email) go to the series page form.
 */
export function NotifyButton({
  exam,
  email,
  label,
  source,
  className = "button-primary",
}: {
  exam: string;
  email: string;
  label: string;
  source: "result" | "dashboard";
  className?: string;
}) {
  const guest = isGuestEmail(email);
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (guest) return;
    let live = true;
    loadSubscribed().then((exams) => live && exams.includes(exam) && setState("done"));
    return () => {
      live = false;
    };
  }, [exam, guest]);

  if (guest) {
    return (
      <Link className={className} href={`/test-series/${exam}#waitlist`}>
        <Bell size={17} aria-hidden="true" /> {label}
      </Link>
    );
  }

  if (state === "done") {
    return (
      <p className="notify-done" role="status">
        <Check size={17} aria-hidden="true" /> We&apos;ll email {email} when enrolment opens.
      </p>
    );
  }

  const join = async () => {
    setState("saving");
    setError("");
    try {
      await api("/api/student/notify", { method: "POST", json: { exam, source } });
      subscribed = null;
      setState("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  };

  return (
    <>
      <button type="button" className={className} onClick={join} disabled={state === "saving"} aria-busy={state === "saving"}>
        <Bell size={17} aria-hidden="true" /> {state === "saving" ? "Saving…" : label}
      </button>
      {error && (
        <p className="notify-error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
