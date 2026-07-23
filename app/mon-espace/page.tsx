import type { Metadata } from "next";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import AuthNav from "@/components/AuthNav";
import { AUDIENCES, KINDS, type KindKey } from "@/data/coaches";
import { LINK_KEYS } from "@/lib/parse";
import { getApplicationByOwner, type Application } from "@/lib/db";
import { uploadsEnabled } from "@/lib/images";
import { getUserId } from "@/lib/admin";
import { editOwn } from "./actions";

export const metadata: Metadata = {
  title: "Mon espace coach — EBOK Workout",
  robots: { index: false, follow: false },
};

const LINK_LABELS: Record<string, string> = {
  site: "Site web",
  instagram: "Instagram",
  x: "X (Twitter)",
  youtube: "YouTube",
  tiktok: "TikTok",
};

const STATUS: Record<Application["status"], { label: string; cls: string; help: string }> = {
  pending: {
    label: "En attente de validation",
    cls: "status-pending",
    help: "Un administrateur relit ta fiche avant sa mise en ligne.",
  },
  approved: {
    label: "En ligne",
    cls: "status-approved",
    help: "Ta fiche est publiée. Tes modifications sont mises en ligne directement.",
  },
  rejected: {
    label: "Non retenue pour l'instant",
    cls: "status-rejected",
    help: "Corrige ta fiche et enregistre : elle repartira en validation.",
  },
};

function Header() {
  return (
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
  );
}

function EditForm({ fiche }: { fiche: Application }) {
  return (
    <form className="proposal-form" action={editOwn}>
      <label>
        Nom ou nom d&apos;activité *
        <input name="name" type="text" required maxLength={80} defaultValue={fiche.name} />
      </label>
      <label>
        Spécialité *
        <select name="kind" required defaultValue={fiche.kind}>
          {(Object.keys(KINDS) as KindKey[]).map((key) => (
            <option key={key} value={key}>
              {KINDS[key].label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Ville principale *
        <input name="city" type="text" required maxLength={60} defaultValue={fiche.city} />
      </label>
      <label className="checkline">
        <input name="remote" type="checkbox" defaultChecked={fiche.remote} />
        Je propose aussi du suivi à distance
      </label>
      <fieldset>
        <legend>Publics accueillis (au moins un) *</legend>
        {AUDIENCES.map((a) => (
          <label key={a} className="checkline">
            <input
              type="checkbox"
              name="audience"
              value={a}
              defaultChecked={fiche.audiences.includes(a)}
            />
            {a}
          </label>
        ))}
      </fieldset>
      <label>
        Présentation : parcours, diplômes, méthode *
        <textarea name="description" required maxLength={600} rows={4} defaultValue={fiche.description} />
      </label>
      <label>
        Tarif indicatif (optionnel)
        <input name="rate" type="text" maxLength={60} defaultValue={fiche.rate ?? ""} />
      </label>
      <fieldset>
        <legend>Tes liens (optionnel)</legend>
        {LINK_KEYS.map((key) => (
          <label key={key}>
            {LINK_LABELS[key]}
            <input name={key} type="text" defaultValue={fiche.links[key] ?? ""} placeholder="https://…" />
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Photo de profil</legend>
        {fiche.image_url && (
          <div className="photo-current">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fiche.image_url} alt="Photo actuelle" className="photo-preview" />
            <label className="checkline">
              <input type="checkbox" name="remove_photo" />
              Retirer la photo
            </label>
          </div>
        )}
        {uploadsEnabled() ? (
          <label>
            {fiche.image_url ? "Remplacer par une nouvelle photo" : "Ajouter une photo"}{" "}
            (image 2 Mo max)
            <input name="image" type="file" accept="image/*" />
          </label>
        ) : (
          <p className="form-note">
            📷 L&apos;envoi de photos n&apos;est pas encore activé (stockage Vercel
            Blob à connecter — voir README). Ta fiche fonctionne sans photo en
            attendant.
          </p>
        )}
      </fieldset>
      <button className="submit-btn" type="submit">
        Enregistrer ma fiche
      </button>
    </form>
  );
}

export default async function MonEspacePage() {
  const userId = await getUserId();

  return (
    <>
      <Header />
      <main className="wrap form-wrap">
        <section className="hero hero-compact">
          <span className="eyebrow">Espace coach</span>
          <h1>
            Ma <span className="hl">fiche coach</span>
          </h1>
        </section>

        {!userId ? (
          <div className="proposal-form login-form">
            <p className="form-note">
              Connecte-toi (ou crée ton compte EBOK) pour gérer ta fiche.
            </p>
            <div className="auth-nav">
              <SignInButton mode="modal">
                <button className="auth-link" type="button">Se connecter</button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="auth-cta" type="button">Créer un compte</button>
              </SignUpButton>
            </div>
          </div>
        ) : (
          <CoachArea userId={userId} />
        )}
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

async function CoachArea({ userId }: { userId: string }) {
  const fiche = await getApplicationByOwner(userId);

  if (!fiche) {
    return (
      <div className="form-fallback">
        <p>Tu n&apos;as pas encore de fiche coach.</p>
        <a className="submit-btn" href="/candidater">
          Créer ma fiche
        </a>
      </div>
    );
  }

  const st = STATUS[fiche.status];
  return (
    <>
      <div className="admin-bar">
        <p>
          Statut : <span className={`status-dot ${st.cls}`}>{st.label}</span>
        </p>
      </div>
      <p className="form-note">{st.help}</p>
      <EditForm fiche={fiche} />
    </>
  );
}
