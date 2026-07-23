import type { Metadata } from "next";
import AuthNav from "@/components/AuthNav";

export const metadata: Metadata = {
  title: "Fiche enregistrée — EBOK Workout",
  robots: { index: false, follow: false },
};

type Etat = "cree" | "attente" | "enligne";

const MESSAGES: Record<Etat, { title: string; body: string }> = {
  cree: {
    title: "Ta fiche coach est créée 🎉",
    body: "Elle a bien été enregistrée. Un administrateur la relit avant sa mise en ligne (en général sous 24 à 48 h). Tu peux suivre son statut depuis ton espace coach.",
  },
  attente: {
    title: "Modifications enregistrées ✅",
    body: "Tes changements sont bien pris en compte. Ta fiche sera visible dans l'annuaire après validation par un administrateur.",
  },
  enligne: {
    title: "Fiche mise à jour ✅",
    body: "Ta fiche est en ligne : tes modifications sont déjà visibles dans l'annuaire des coachs.",
  },
};

export default async function MerciPage({
  searchParams,
}: {
  searchParams: Promise<{ etat?: string }>;
}) {
  const { etat } = await searchParams;
  const key: Etat = etat === "cree" || etat === "enligne" ? etat : "attente";
  const msg = MESSAGES[key];

  return (
    <>
      <header className="site-header">
        <div className="wrap header-row">
          <a className="brand" href="/">
            <span className="brand-name">
              EBOK <em>WORKOUT</em>
            </span>
            <span className="brand-tag">trouve ton coach, progresse en individuel</span>
          </a>
          <AuthNav />
        </div>
      </header>

      <main className="wrap form-wrap">
        <section className="hero hero-compact">
          <span className="eyebrow">Espace coach</span>
          <h1>
            <span className="hl">{msg.title}</span>
          </h1>
          <p className="lede">{msg.body}</p>
        </section>

        <div className="merci-actions">
          <a className="submit-btn" href="/mon-espace">
            Voir ma fiche
          </a>
          <a className="btn-ghost-link" href="/">
            Retour à l&apos;annuaire
          </a>
        </div>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          EBOK Workout — un outil de la galaxie{" "}
          <a href="https://ebok-basketball.vercel.app">EBOK Basketball</a> · © 2026
        </div>
      </footer>
    </>
  );
}
