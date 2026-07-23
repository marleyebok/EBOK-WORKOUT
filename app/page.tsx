import AuthNav from "@/components/AuthNav";
import Directory from "@/components/Directory";
import { COACHES, type Coach } from "@/data/coaches";
import { approvedApplications } from "@/lib/db";

/** Les profils validés par l'admin apparaissent au plus tard 5 min après. */
export const revalidate = 300;

export default async function Home() {
  const submitted: Coach[] = (await approvedApplications()).map((app) => ({
    id: `app-${app.id}`,
    name: app.name,
    kind: app.kind,
    city: app.city,
    remote: app.remote,
    audiences: app.audiences,
    description: app.description,
    rate: app.rate ?? undefined,
    links: app.links,
    imageUrl: app.image_url ?? undefined,
  }));
  const coaches = [...COACHES, ...submitted];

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

      <main className="wrap">
        <section className="hero">
          <span className="eyebrow">Galaxie EBOK · 1 compte, 10 outils</span>
          <h1>
            Ton prochain niveau se travaille <span className="hl">en individuel</span>
          </h1>
          <p className="lede">
            Coachs individuels, préparateurs physiques, shooting coachs et
            préparateurs mentaux du basket francophone : trouve la bonne
            personne près de chez toi, compare et contacte directement.
          </p>
        </section>

        <Directory coaches={coaches} />

        <section className="propose" id="candidater">
          <h2>Coach ou préparateur ?</h2>
          <p>
            Tu accompagnes des joueurs et joueuses en individuel ? Crée ton
            profil : c&apos;est gratuit, tu gagnes en visibilité et les joueurs de
            ta région te trouvent enfin.
          </p>
          <a className="btn" href="/candidater">
            Devenir coach partenaire
          </a>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap">
          EBOK Workout — un outil de la galaxie{" "}
          <a href="https://ebok-basketball.vercel.app">EBOK Basketball</a> · ©
          2026
          <p className="footer-admin">
            <a href="/admin">🔑 Connexion espace admin</a>
          </p>
        </div>
      </footer>
    </>
  );
}
