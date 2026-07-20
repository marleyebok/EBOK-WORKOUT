import type { Metadata } from "next";
import { AUDIENCES, KINDS, type KindKey } from "@/data/coaches";
import { hasDb, listApplications, type Application } from "@/lib/db";
import { LINK_KEYS } from "@/lib/parse";
import { adminConfigured, isAdmin } from "@/lib/admin-session";
import { decide, edit, login, logout } from "./actions";

export const metadata: Metadata = {
  title: "Administration — EBOK Workout",
  robots: { index: false, follow: false },
};

const LINK_LABELS: Record<string, string> = {
  site: "Site web",
  instagram: "Instagram",
  x: "X (Twitter)",
  youtube: "YouTube",
  tiktok: "TikTok",
};

/** Formulaire de modification, replié sous chaque profil. */
function EditForm({ app }: { app: Application }) {
  return (
    <details className="edit-details">
      <summary>✎ Modifier le profil</summary>
      <form className="proposal-form edit-form" action={edit}>
        <input type="hidden" name="id" value={app.id} />
        <label>
          Nom
          <input name="name" type="text" required maxLength={80} defaultValue={app.name} />
        </label>
        <label>
          Spécialité
          <select name="kind" required defaultValue={app.kind}>
            {(Object.keys(KINDS) as KindKey[]).map((key) => (
              <option key={key} value={key}>
                {KINDS[key].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ville
          <input name="city" type="text" required maxLength={60} defaultValue={app.city} />
        </label>
        <label className="checkline">
          <input name="remote" type="checkbox" defaultChecked={app.remote} />
          Suivi à distance possible
        </label>
        <fieldset>
          <legend>Publics</legend>
          {AUDIENCES.map((a) => (
            <label key={a} className="checkline">
              <input
                type="checkbox"
                name="audience"
                value={a}
                defaultChecked={app.audiences.includes(a)}
              />
              {a}
            </label>
          ))}
        </fieldset>
        <label>
          Présentation
          <textarea name="description" required maxLength={600} rows={4} defaultValue={app.description} />
        </label>
        <label>
          Tarif indicatif
          <input name="rate" type="text" maxLength={60} defaultValue={app.rate ?? ""} />
        </label>
        {LINK_KEYS.map((key) => (
          <label key={key}>
            {LINK_LABELS[key]}
            <input name={key} type="text" defaultValue={app.links[key] ?? ""} />
          </label>
        ))}
        <label>
          URL de la photo (vider pour retirer)
          <input name="image_url" type="text" defaultValue={app.image_url ?? ""} />
        </label>
        <button className="submit-btn" type="submit">
          Enregistrer les modifications
        </button>
      </form>
    </details>
  );
}

function ApplicationCard({ app }: { app: Application }) {
  const kind = KINDS[app.kind];
  const isPending = app.status === "pending";
  return (
    <article className="card admin-card">
      <div className="card-top">
        <span className="badge">
          <span className="dot" style={{ background: kind?.color ?? "#999" }} />
          {kind?.label ?? app.kind}
        </span>
        <span className="badge">{new Date(app.created_at).toLocaleDateString("fr-FR")}</span>
      </div>
      <div className="card-id">
        {app.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="card-logo" src={app.image_url} alt="" loading="lazy" />
        )}
        <h3>{app.name}</h3>
      </div>
      <p className="card-city">
        📍 {app.city}
        {app.remote ? " · à distance possible" : ""}
        {app.rate ? ` · ${app.rate}` : ""}
      </p>
      <div className="tags">
        {app.audiences.map((a) => (
          <span key={a} className="tag">
            {a}
          </span>
        ))}
      </div>
      <p>{app.description}</p>
      <div className="links">
        {Object.entries(app.links).map(([key, url]) => (
          <a key={key} className="link-btn" href={url} target="_blank" rel="noopener noreferrer">
            {key}
          </a>
        ))}
      </div>
      {app.contact_email && <p className="form-note">Contact : {app.contact_email}</p>}
      <div className="admin-actions">
        {isPending ? (
          <>
            <form action={decide}>
              <input type="hidden" name="id" value={app.id} />
              <input type="hidden" name="decision" value="approved" />
              <button className="submit-btn" type="submit">
                ✓ Publier
              </button>
            </form>
            <form action={decide}>
              <input type="hidden" name="id" value={app.id} />
              <input type="hidden" name="decision" value="rejected" />
              <button className="reject-btn" type="submit">
                ✗ Refuser
              </button>
            </form>
          </>
        ) : (
          <form action={decide}>
            <input type="hidden" name="id" value={app.id} />
            <input type="hidden" name="decision" value="rejected" />
            <button className="reject-btn" type="submit">
              Retirer de l&apos;annuaire
            </button>
          </form>
        )}
      </div>
      <EditForm app={app} />
    </article>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const { erreur } = await searchParams;
  const authed = await isAdmin();

  let pending: Application[] = [];
  let approved: Application[] = [];
  let dbError = false;
  if (authed && hasDb()) {
    try {
      [pending, approved] = await Promise.all([
        listApplications("pending"),
        listApplications("approved"),
      ]);
    } catch {
      dbError = true;
    }
  }

  return (
    <main className="wrap form-wrap admin-wrap">
      <section className="hero hero-compact">
        <span className="eyebrow">EBOK Workout</span>
        <h1>
          Administration <span className="hl">des profils</span>
        </h1>
      </section>

      {!adminConfigured() ? (
        <p className="form-error">
          L&apos;administration n&apos;est pas encore activée : ajoutez la variable
          d&apos;environnement <code>ADMIN_PASSWORD</code> (voir README).
        </p>
      ) : !authed ? (
        <form className="proposal-form login-form" action={login}>
          {erreur === "mdp" && <p className="form-error">Mot de passe incorrect.</p>}
          <label>
            Mot de passe administrateur
            <input name="password" type="password" required autoFocus />
          </label>
          <button className="submit-btn" type="submit">
            Se connecter
          </button>
        </form>
      ) : (
        <>
          <div className="admin-bar">
            <p>
              <strong>{pending.length}</strong> candidature{pending.length > 1 ? "s" : ""} en
              attente · <strong>{approved.length}</strong> profil
              {approved.length > 1 ? "s" : ""} publié{approved.length > 1 ? "s" : ""}
            </p>
            <form action={logout}>
              <button className="reject-btn" type="submit">
                Se déconnecter
              </button>
            </form>
          </div>

          {!hasDb() && (
            <p className="form-error">
              Base de données non configurée (<code>DATABASE_URL</code> manquante).
            </p>
          )}
          {dbError && (
            <p className="form-error">
              Base de données injoignable — vérifiez <code>DATABASE_URL</code> et
              réessayez.
            </p>
          )}

          <h2 className="admin-h2">Candidatures en attente</h2>
          {pending.length === 0 ? (
            <p className="form-note">Aucune candidature en attente. 🏖️</p>
          ) : (
            <div className="grid">
              {pending.map((app) => (
                <ApplicationCard key={app.id} app={app} />
              ))}
            </div>
          )}

          <h2 className="admin-h2">Profils publiés</h2>
          <p className="form-note">
            Les profils d&apos;exemple vivent dans <code>data/coaches.ts</code> et se
            modifient dans le code.
          </p>
          {approved.length === 0 ? (
            <p className="form-note">Aucun profil publié via le formulaire pour l&apos;instant.</p>
          ) : (
            <div className="grid">
              {approved.map((app) => (
                <ApplicationCard key={app.id} app={app} />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
