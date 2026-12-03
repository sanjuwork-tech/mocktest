"use client";

import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { submitToolInputs, type SubmissionValue } from "@/lib/predictors/submissions";
import { PredictorContactFields, usePredictorContact } from "@/components/predictor-contact";

/**
 * A GET form that also records the inputs (no IP) before showing results. First-time visitors give their name
 * and mobile once (see usePredictorContact). Without JavaScript it still works as a plain GET form.
 */
export function PredictorForm({
  tool,
  action,
  recordKeys,
  submitLabel,
  children,
}: {
  tool: string;
  action: string;
  /** Field names to record; numeric-looking values are stored as numbers. */
  recordKeys: string[];
  submitLabel: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const contact = usePredictorContact();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const problem = contact.validate();
    if (problem) return setError(problem);
    setError("");
    const params = new URLSearchParams();
    const inputs: Record<string, SubmissionValue> = {};
    for (const [key, raw] of new FormData(form)) {
      const value = typeof raw === "string" ? raw.trim() : "";
      if (!value) continue;
      params.set(key, value);
      if (recordKeys.includes(key)) inputs[key] = /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value.slice(0, 120);
    }
    const go = () => startTransition(() => router.push(`${action}?${params.toString()}#results`));
    if (!contact.needed) {
      void submitToolInputs({ tool, inputs }, { keepalive: true });
      return go();
    }
    // The contact details must be saved before results show; inputs alone never block.
    setSaving(true);
    const result = await submitToolInputs({ tool, inputs, ...contact.fields() });
    setSaving(false);
    if (!result.ok) return setError(result.error);
    contact.saved();
    go();
  }

  return (
    <form className="jeep-form" method="get" action={action} onSubmit={onSubmit}>
      {children}
      <PredictorContactFields contact={contact} />
      {error && (
        <p className="jeep-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button-primary" disabled={pending || saving}>
        {pending || saving ? "Working it out…" : submitLabel}
      </button>
      <p className="jeep-small">We keep your inputs to improve these tools.</p>
    </form>
  );
}
