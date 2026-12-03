import type { ReactNode } from "react";

/** Shared shell: title, status line, intro, the diagram, then notes. */
export function DiagramFrame({
  id,
  title,
  status,
  intro,
  notes,
  children,
}: {
  id: string;
  title: string;
  status: string;
  intro: string;
  notes: string[];
  children: ReactNode;
}) {
  return (
    <section className="xd-frame" aria-labelledby={id}>
      <div className="xd-head">
        <p className="xd-status">{status}</p>
        <h3 id={id}>{title}</h3>
        <p className="xd-intro">{intro}</p>
      </div>
      {children}
      {notes.length > 0 && (
        <ul className="xd-notes">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export const fmt = (n: number) => n.toLocaleString("en-IN");
/** Signed number with a true minus sign, as the guide text uses. */
export const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
