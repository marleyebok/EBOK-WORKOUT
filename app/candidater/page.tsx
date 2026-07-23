import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import AuthNav from "@/components/AuthNav";
import { AUDIENCES, KINDS, type KindKey } from "@/data/coaches";
import { getApplicationByOwner, hasDb } from "@/lib/db";
import { uploadsEnabled } from "@/lib/images";
import { getUserId } from "@/lib/admin";
import { submitApplication } from "./actions";

export const metadata: Metadata = {
  title: "Devenir coach partenaire — EBOK Workout",
  description:
    "Coach individuel, préparateur physique, shooting coach ou préparateur mental : crée ton profil sur EBOK Workout et sois trouvé par les joueurs de ta région.",
};

const ERRORS: Record<string, string> = {
  champs: "Le nom, la spécialité, la ville et la présentation sont obligatoires.",
  publics: "Coche au moins un public accueilli.",
  indisponible:
    "Le formulaire n'est pas disponible pour le moment (base non configurée).",
};

export default async function CandidaterPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const { erreur } = await searchParams;
  const userId = await getUserId();
  // Un coach qui a déjà une fiche gère tout depuis son espace.
  if (userId && (await getApplicationByOwner(userId))) redirect("/mon-espace");
  const formEnabled = hasDb();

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
          <span className="eyebrow">Rejoindre l&apos;annuaire</span>
          <h1>
            Devenir <span className="hl">coach partenaire</span>
          </h1>
          <p className="lede">
            Remplis ton profil : un administrateur le relit avant publication.
            C&apos;est gratuit — l&apos;objectif est que les joueurs de ta région te
            trouvent.
          </p>
        </section>

        {erreur && ERRORS[erreur] && <p className="form-error">{ERRORS[erreur]}</p>}

        {!userId ? (
          <div className="proposal-form login-form">
            <p className="form-note">
              Pour proposer ta fiche, connecte-toi ou crée ton compte EBOK — le
              compte unique de toute la galaxie (une seule inscription pour Event,
              Mercato, Workout…).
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
        ) : !formEnabled ? (
          <p className="form-error">
            Le formulaire est momentanément indisponible (base de données non
            configurée).
          </p>
        ) : (
          <form className="proposal-form" action={submitApplication}>
            <label>
              Nom ou nom d&apos;activité *
              <input name="name" type="text" required maxLength={80} placeholder="Ex. : Coach Sarah B. / SB Training" />
            </label>

            <label>
              Spécialité *
              <select name="kind" required defaultValue="">
                <option value="" disabled>
                  Choisir…
                </option>
                {(Object.keys(KINDS) as KindKey[]).map((key) => (
                  <option key={key} value={key}>
                    {KINDS[key].label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Ville principale *
              <input name="city" type="text" required maxLength={60} placeholder="Ex. : Toulouse" />
            </label>

            <label className="checkline">
              <input name="remote" type="checkbox" />
              Je propose aussi du suivi à distance
            </label>

            <fieldset>
              <legend>Publics accueillis (au moins un) *</legend>
              {AUDIENCES.map((a) => (
                <label key={a} className="checkline">
                  <input type="checkbox" name="audience" value={a} />
                  {a}
                </label>
              ))}
            </fieldset>

            <label>
              Présentation : parcours, diplômes, méthode *
              <textarea
                name="description"
                required
                maxLength={600}
                rows={4}
                placeholder="Qui es-tu, quels diplômes, comment travailles-tu, avec qui ?"
              />
            </label>

            <label>
              Tarif indicatif (optionnel)
              <input name="rate" type="text" maxLength={60} placeholder="Ex. : 40 €/séance, pack 10 séances 350 €" />
            </label>

            <fieldset>
              <legend>Tes liens (optionnel mais recommandé)</legend>
              <label>
                Site web
                <input name="site" type="text" placeholder="https://…" />
              </label>
              <label>
                Instagram
                <input name="instagram" type="text" placeholder="https://instagram.com/…" />
              </label>
              <label>
                X (Twitter)
                <input name="x" type="text" placeholder="https://x.com/…" />
              </label>
              <label>
                YouTube
                <input name="youtube" type="text" placeholder="https://youtube.com/…" />
              </label>
              <label>
                TikTok
                <input name="tiktok" type="text" placeholder="https://tiktok.com/@…" />
              </label>
            </fieldset>

            {uploadsEnabled() ? (
              <label>
                Photo de profil (optionnel, image de 2 Mo max)
                <input name="image" type="file" accept="image/*" />
              </label>
            ) : (
              <p className="form-note">
                📷 L&apos;envoi de photos n&apos;est pas encore activé — tu pourras
                ajouter ta photo plus tard depuis ton espace coach.
              </p>
            )}

            <label>
              E-mail de contact (optionnel — sinon celui de ton compte ; jamais publié)
              <input name="email" type="email" maxLength={120} placeholder="toi@exemple.fr" />
            </label>

            {/* Champ-piège anti-spam, invisible pour les humains. */}
            <input
              className="trap"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />

            <button className="submit-btn" type="submit">
              Envoyer ma candidature
            </button>
            <p className="form-note">
              * champs obligatoires. Les profils sont validés manuellement avant
              publication.
            </p>
          </form>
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
