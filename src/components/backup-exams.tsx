import Link from "next/link";
import { ArrowRight } from "lucide-react";
import "./backup-exams.css";

type Option = { slug: "cuet-ug" | "iiser-iat" | "niser-nest" | "comedk"; name: string; line: string };

// Shown straight after a predictor result: the moment a JEE or NEET student is weighing other routes.
const OPTIONS: Record<"jee" | "neet", { title: string; intro: string; options: Option[] }> = {
  jee: {
    title: "Not the rank you hoped for? Keep other doors open.",
    intro: "Many good engineering and science seats sit outside JoSAA. Test 1 of each is free, full length, on the official pattern.",
    options: [
      { slug: "comedk", name: "COMEDK UGET", line: "Engineering at Karnataka's private colleges. 180 PCM questions, no negative marking." },
      { slug: "iiser-iat", name: "IISER IAT", line: "Five-year BS-MS at the IISERs, plus the IISc and IIT Madras BS routes." },
      { slug: "niser-nest", name: "NISER NEST", line: "Integrated MSc at NISER Bhubaneswar and UM-DAE CEBS Mumbai." },
    ],
  },
  neet: {
    title: "Your Biology counts in other exams too.",
    intro: "If MBBS looks out of reach, these routes test Biology and lead to research and science degrees. Test 1 of each is free.",
    options: [
      { slug: "iiser-iat", name: "IISER IAT", line: "Five-year BS-MS at the IISERs. Biology is one of the four sections." },
      { slug: "niser-nest", name: "NISER NEST", line: "Integrated MSc at NISER and UM-DAE CEBS. Your best three sections count." },
      { slug: "cuet-ug", name: "CUET UG", line: "B.Sc. at Delhi University, BHU and other central universities." },
    ],
  },
};

export function BackupExams({ from }: { from: "jee" | "neet" }) {
  const { title, intro, options } = OPTIONS[from];
  return (
    <section className="backup-exams" aria-labelledby={`backup-${from}`}>
      <h2 id={`backup-${from}`}>{title}</h2>
      <p>{intro}</p>
      <ul>
        {options.map((o) => (
          <li key={o.slug} className={`theme-${o.slug}`}>
            <strong>{o.name}</strong>
            <span>{o.line}</span>
            <span className="backup-links">
              <Link href={`/free-diagnostic?exam=${o.slug}`} className="card-link">
                Take free Test 1<span className="sr-only"> for {o.name}</span> <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href={`/exams/${o.slug}`} className="text-link">
                Guide<span className="sr-only"> to {o.name}</span>
              </Link>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
