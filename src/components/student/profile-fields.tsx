"use client";

import { useState } from "react";
import { EXAMS, EXAM_SLUGS, SUBJECT_IDS, SUBJECT_NAMES, type ExamSlug, type SubjectId } from "@/lib/exams/catalog";
import { MAX_CUET_SUBJECTS, PROFILE_STATES, parseOtherSubjects } from "@/lib/student-profile";

export type ProfileValue = {
  phone: string;
  state: string;
  exams: ExamSlug[];
  cuetSubjects: SubjectId[];
  cuetOtherSubjects: string[];
};
export const EMPTY_PROFILE: ProfileValue = { phone: "", state: "", exams: [], cuetSubjects: [], cuetOtherSubjects: [] };

const toggle = <T,>(list: T[], item: T, on: boolean) => (on ? [...list, item] : list.filter((x) => x !== item));

/** Exams, CUET subjects (when CUET is chosen), phone and state. The server checks everything again. */
export function ProfileFields({ value, onChange }: { value: ProfileValue; onChange: (next: ProfileValue) => void }) {
  const set = (patch: Partial<ProfileValue>) => onChange({ ...value, ...patch });
  const cuet = value.exams.includes("cuet-ug");
  // "Other" keeps the raw text so commas survive typing; the parsed list is what gets saved and counted.
  const [otherOpen, setOtherOpen] = useState(value.cuetOtherSubjects.length > 0);
  const [otherText, setOtherText] = useState(value.cuetOtherSubjects.join(", "));
  const chosen = value.cuetSubjects.length + value.cuetOtherSubjects.length;
  const full = chosen >= MAX_CUET_SUBJECTS;

  return (
    <>
      <fieldset className="profile-fieldset">
        <legend>Which exams are you preparing for?</legend>
        <div className="profile-choices">
          {EXAM_SLUGS.map((slug) => (
            <label key={slug} className="profile-chip">
              <input
                type="checkbox"
                name="exams"
                checked={value.exams.includes(slug)}
                onChange={(e) =>
                  set({
                    exams: toggle(value.exams, slug, e.target.checked),
                    cuetSubjects: slug === "cuet-ug" && !e.target.checked ? [] : value.cuetSubjects,
                    cuetOtherSubjects: slug === "cuet-ug" && !e.target.checked ? [] : value.cuetOtherSubjects,
                  })
                }
              />
              <span>{EXAMS[slug].name}</span>
            </label>
          ))}
        </div>
        <small>Choose all that apply.</small>
      </fieldset>

      {cuet && (
        <fieldset className="profile-fieldset" aria-describedby="cuet-subjects-count">
          <legend>Your CUET UG subjects</legend>
          <div className="profile-choices">
            {SUBJECT_IDS.map((id) => {
              const checked = value.cuetSubjects.includes(id);
              return (
                <label key={id} className="profile-chip">
                  <input
                    type="checkbox"
                    name="cuetSubjects"
                    checked={checked}
                    disabled={!checked && full}
                    onChange={(e) => set({ cuetSubjects: toggle(value.cuetSubjects, id, e.target.checked) })}
                  />
                  <span>{SUBJECT_NAMES[id]}</span>
                </label>
              );
            })}
            <label className="profile-chip">
              <input
                type="checkbox"
                name="cuetOther"
                checked={otherOpen}
                disabled={!otherOpen && full}
                onChange={(e) => {
                  setOtherOpen(e.target.checked);
                  if (!e.target.checked) {
                    setOtherText("");
                    set({ cuetOtherSubjects: [] });
                  }
                }}
              />
              <span>Other</span>
            </label>
          </div>
          {otherOpen && (
            <label className="profile-other">
              Other CUET subjects
              <input
                type="text"
                value={otherText}
                maxLength={200}
                placeholder="e.g. Psychology, Sanskrit"
                aria-describedby="cuet-other-help"
                onChange={(e) => {
                  setOtherText(e.target.value);
                  set({ cuetOtherSubjects: parseOtherSubjects(e.target.value) });
                }}
              />
              <small id="cuet-other-help">Separate subjects with commas. Each one counts toward the {MAX_CUET_SUBJECTS}.</small>
            </label>
          )}
          <small id="cuet-subjects-count" aria-live="polite" className={chosen > MAX_CUET_SUBJECTS ? "profile-over" : undefined}>
            {chosen > MAX_CUET_SUBJECTS
              ? `${chosen} chosen. CUET allows up to ${MAX_CUET_SUBJECTS}: remove ${chosen - MAX_CUET_SUBJECTS}.`
              : `${chosen} of up to ${MAX_CUET_SUBJECTS} chosen. You can change these later.`}
          </small>
        </fieldset>
      )}

      <label>
        Mobile number
        <input
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98765 43210"
          value={value.phone}
          onChange={(e) => set({ phone: e.target.value })}
          required
          maxLength={16}
          aria-describedby="phone-help"
        />
        <small id="phone-help">10-digit Indian mobile. Used only for your account and enrolment updates, never shared.</small>
      </label>

      <label>
        State
        <select value={value.state} onChange={(e) => set({ state: e.target.value })} required autoComplete="address-level1">
          <option value="" disabled>
            Choose your state
          </option>
          {PROFILE_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
