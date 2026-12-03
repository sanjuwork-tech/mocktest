"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { StudentProfile } from "@/lib/student-profile";
import { MAX_CUET_SUBJECTS } from "@/lib/student-profile";
import { api, ApiFailure } from "./api";
import { ConsentFields, type AgeBasis } from "./consent-fields";
import { EMPTY_PROFILE, ProfileFields, type ProfileValue } from "./profile-fields";

type Loaded = { name: string; email: string; profile: StudentProfile | null; needsConsent: boolean };

/** Complete or edit the student's profile. Google sign-ups land here first and also give consent once. */
export function ProfileForm() {
  const router = useRouter();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [profile, setProfile] = useState<ProfileValue>(EMPTY_PROFILE);
  const [ageBasis, setAgeBasis] = useState<AgeBasis>("");
  const [guardianEmail, setGuardianEmail] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Loaded>("/api/student/profile")
      .then((data) => {
        setLoaded(data);
        if (data.profile) setProfile(data.profile as ProfileValue);
      })
      .catch((e) => {
        if (e instanceof ApiFailure && e.status === 401) router.replace("/student/login?next=/student/profile");
        else setError(e instanceof Error ? e.message : "Could not load your details.");
      });
  }, [router]);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (profile.exams.length === 0) return setError("Choose at least one exam you're preparing for.");
    if (profile.exams.includes("cuet-ug") && profile.cuetSubjects.length + profile.cuetOtherSubjects.length === 0)
      return setError(`Choose your CUET subjects (up to ${MAX_CUET_SUBJECTS}).`);
    if (profile.cuetSubjects.length + profile.cuetOtherSubjects.length > MAX_CUET_SUBJECTS)
      return setError(`CUET allows up to ${MAX_CUET_SUBJECTS} subjects in total.`);
    setBusy(true);
    setError("");
    try {
      await api("/api/student/profile", {
        method: "PUT",
        json: {
          profile,
          consent: loaded?.needsConsent
            ? { ageBasis, guardianEmail: ageBasis === "guardian" ? guardianEmail : undefined, acceptTerms }
            : undefined,
        },
      });
      router.replace("/student");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  };

  if (!loaded)
    return (
      <main id="main-content" className="page-shell student-main">
        <p role={error ? "alert" : "status"}>{error || "Loading your details…"}</p>
      </main>
    );

  const first = !loaded.profile;
  return (
    <main id="main-content" className="page-shell student-main">
      <section className="student-panel student-login-card profile-card" aria-labelledby="profile-title">
        <p className="eyebrow">{first ? "One last step" : "Your details"}</p>
        <h1 id="profile-title">{first ? `Welcome, ${loaded.name.split(" ")[0]}` : "Your exams and contact details"}</h1>
        <p className="student-muted">
          {first
            ? "Tell us what you're preparing for so we show the right tests first."
            : `Signed in as ${loaded.email}.`}
        </p>
        <form onSubmit={save} className="auth-form">
          <ProfileFields value={profile} onChange={setProfile} />
          {loaded.needsConsent && (
            <ConsentFields
              ageBasis={ageBasis}
              setAgeBasis={setAgeBasis}
              guardianEmail={guardianEmail}
              setGuardianEmail={setGuardianEmail}
              acceptTerms={acceptTerms}
              setAcceptTerms={setAcceptTerms}
            />
          )}
          {error && (
            <p className="student-warning" role="alert">
              {error}
            </p>
          )}
          <button className="button-primary" type="submit" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" size={18} /> : null}
            {first ? "Save and see my tests" : "Save changes"} {!busy && <ArrowRight size={18} />}
          </button>
        </form>
      </section>
    </main>
  );
}
