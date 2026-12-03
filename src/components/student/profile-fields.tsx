"use client";

import { EXAMS, EXAM_SLUGS, SUBJECT_IDS, SUBJECT_NAMES, type ExamSlug, type SubjectId } from "@/lib/exams/catalog";
import { MAX_CUET_SUBJECTS, PROFILE_STATES } from "@/lib/student-profile";

export type ProfileValue = { phone: string; state: string; exams: ExamSlug[]; cuetSubjects: SubjectId[] };
export const EMPTY_PROFILE: ProfileValue = { phone: "", state: "", exams: [], cuetSubjects: [] };

const toggle = <T,>(list: T[], item: T, on: boolean) => (on ? [...list, item] : list.filter((x) => x !== item));

/** Exams, CUET subjects (when CUET is chosen), phone and state. The server checks everything again. */
export function ProfileFields({ value, onChange }: { value: ProfileValue; onChange: (next: ProfileValue) => void }) {
  const set = (patch: Partial<ProfileValue>) => onChange({ ...value, ...patch });
  const cuet = value.exams.includes("cuet-ug");
  const full = value.cuetSubjects.length >= MAX_CUET_SUBJECTS;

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
          </div>
          <small id="cuet-subjects-count" aria-live="polite">
            {value.cuetSubjects.length} of up to {MAX_CUET_SUBJECTS} chosen. You can change these later.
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
