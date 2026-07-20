# EBOK Workout 🏋️🏀

> **Trouve ton coach, progresse en individuel.**
> La mise en relation entre joueurs, coachs individuels et préparateurs
> physiques du basket francophone. Un outil de la galaxie
> [EBOK Basketball](https://github.com/marleyebok/EBOK-BASKETBALL).

## Le concept

Le travail individuel explose dans le basket : séances technique, préparation
physique, mécanique de tir, préparation mentale. EBOK Workout met en relation
les joueurs et joueuses qui veulent progresser avec les professionnels qui
les accompagnent :

- **Côté joueurs** : un annuaire filtrable (spécialité, ville, public,
  recherche libre), gratuit et sans compte, avec les liens directs des coachs.
- **Côté coachs/préparateurs** : un profil vitrine gratuit (spécialité,
  ville, suivi à distance, publics, présentation, tarifs, photo, réseaux)
  via le formulaire « Devenir coach partenaire », validé par un
  administrateur avant publication.
- **À terme** : réservation en ligne et commission sur les séances (Stripe),
  une fois l'audience installée.

## Statut

🟠 **En développement** — MVP fonctionnel :

- Next.js 16 (App Router), thème sombre « salle de workout », accent volt.
- Annuaire filtrable ; profils fondateurs dans `data/coaches.ts`, profils
  candidatés dans la base Neon de la galaxie (schéma `workout`, créé
  automatiquement).
- Formulaire `/candidater` avec photo (Vercel Blob) et champ-piège anti-spam.
- Admin `/admin` : publier, refuser, modifier, retirer un profil
  (mot de passe provisoire, remplacé par le compte unique Clerk en Phase 3).
- Barre galaxie commune (`public/ebok-galaxy.js`).

## Activer le formulaire et l'admin

Dans Vercel → projet EBOK-WORKOUT → Settings → Environment Variables :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | La « Connection string » du projet Neon « ebok » (le même que Médias) |
| `ADMIN_PASSWORD` | Le mot de passe de la page `/admin` |

Photos : onglet **Storage** → Create Database → **Blob** → connecter
(`BLOB_READ_WRITE_TOKEN` est injectée automatiquement). Puis Redeploy.

## Lancer en local

```bash
npm install
cp .env.example .env.local   # puis remplir les variables
npm run dev
```
