"use client";

import { useMemo, useState } from "react";
import { KINDS, type Coach, type KindKey } from "@/data/coaches";

const LINK_LABELS: Record<string, string> = {
  site: "Site",
  instagram: "Instagram",
  x: "X",
  youtube: "YouTube",
  tiktok: "TikTok",
};

export default function Directory({ coaches }: { coaches: Coach[] }) {
  const [kind, setKind] = useState<KindKey | "all">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return coaches.filter((c) => {
      if (kind !== "all" && c.kind !== kind) return false;
      if (
        q &&
        !`${c.name} ${c.city} ${c.description}`.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [coaches, kind, query]);

  return (
    <section aria-label="Annuaire des coachs et préparateurs">
      <div className="filters" role="group" aria-label="Filtrer par spécialité">
        <button
          className={`chip${kind === "all" ? " active" : ""}`}
          onClick={() => setKind("all")}
        >
          Tous
        </button>
        {(Object.keys(KINDS) as KindKey[]).map((key) => (
          <button
            key={key}
            className={`chip${kind === key ? " active" : ""}`}
            onClick={() => setKind(key)}
          >
            {KINDS[key].label}
          </button>
        ))}
      </div>

      <input
        className="search"
        type="search"
        placeholder="Ville, nom, spécialité…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Rechercher dans l'annuaire"
      />

      <p className="count">
        {filtered.length} profil{filtered.length > 1 ? "s" : ""}
        {kind !== "all" ? ` · ${KINDS[kind].plural}` : ""}
      </p>

      <div className="grid">
        {filtered.map((c) => (
          <article key={c.id} className={`card${c.example ? " example" : ""}`}>
            <div className="card-top">
              <span className="badge">
                <span className="dot" style={{ background: KINDS[c.kind].color }} />
                {KINDS[c.kind].label}
              </span>
              {c.example && <span className="example-tag">exemple</span>}
            </div>
            <div className="card-id">
              {c.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="card-logo" src={c.imageUrl} alt="" loading="lazy" />
              )}
              <h3>{c.name}</h3>
            </div>
            <p className="card-city">
              📍 {c.city}
              {c.remote ? " · à distance possible" : ""}
              {c.rate ? ` · ${c.rate}` : ""}
            </p>
            <div className="tags">
              {c.audiences.map((a) => (
                <span key={a} className="tag">
                  {a}
                </span>
              ))}
            </div>
            <p>{c.description}</p>
            <div className="links">
              {Object.entries(c.links).map(([key, url]) =>
                url ? (
                  <a
                    key={key}
                    className="link-btn"
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {LINK_LABELS[key] ?? key}
                  </a>
                ) : null
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
