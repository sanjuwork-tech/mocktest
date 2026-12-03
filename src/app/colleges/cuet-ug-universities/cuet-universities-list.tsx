"use client";

import { useMemo, useState } from "react";
import type { CuetUniversity, CuetUniversityType } from "@/data/cuet-universities";

const TYPES: CuetUniversityType[] = ["Central", "State", "Deemed", "Private", "Other Government"];

export function CuetUniversitiesList({ universities }: { universities: CuetUniversity[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<CuetUniversityType | "All">("All");

  const counts = useMemo(() => {
    const c = {} as Record<CuetUniversityType, number>;
    for (const t of TYPES) c[t] = universities.filter((u) => u.type === t).length;
    return c;
  }, [universities]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return universities.filter((u) => (type === "All" || u.type === type) && (!q || u.name.toLowerCase().includes(q)));
  }, [universities, query, type]);

  return (
    <div>
      <div className="cu-search">
        <label htmlFor="cu-q">Search by university name</label>
        <input
          id="cu-q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Delhi, Banaras, Amity"
          autoComplete="off"
        />
      </div>
      <div className="cu-chips" role="group" aria-label="Filter by type">
        <button type="button" aria-pressed={type === "All"} onClick={() => setType("All")}>
          All <span>{universities.length}</span>
        </button>
        {TYPES.map((t) => (
          <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)}>
            {t} <span>{counts[t]}</span>
          </button>
        ))}
      </div>
      <p className="cu-count" role="status" aria-live="polite">
        Showing {shown.length} of {universities.length} universities
      </p>
      {shown.length === 0 ? (
        <p className="cu-empty">No university matches that search. Try a shorter name.</p>
      ) : (
        <ul className="cu-list">
          {shown.map((u) => (
            <li key={`${u.type}-${u.name}`} className="cu-card">
              <h2 className="cu-name">{u.name}</h2>
              <span className="cu-type">{u.type}</span>
              <a href={u.programmesUrl} target="_blank" rel="noopener noreferrer">
                Courses and CUET subjects (NTA PDF)
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
