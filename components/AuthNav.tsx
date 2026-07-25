"use client";

import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
  useUser,
} from "@clerk/nextjs";
import Link from "next/link";

/**
 * Barre d'authentification de l'en-tête (compte unique de la galaxie EBOK).
 * Déconnecté : « Se connecter » / « Créer un compte » (modales Clerk).
 * Connecté : espace coach, menu du compte, et — pour l'admin — accès direct
 * à /admin. La liste admin côté client est publique (l'e-mail propriétaire) ;
 * l'autorisation réelle reste vérifiée côté serveur.
 */
const ADMIN_EMAILS = ["marley.ebok@gmail.com"];

// Après inscription (jamais connexion) : questionnaire de bienvenue centralisé
// sur ebok.fr (une seule fois par compte), qui revient ensuite ici.
const ONBOARDING_RETURN_TO = "https://workout.ebok.fr/mon-espace";
const SIGNUP_REDIRECT = `https://ebok.fr/onboarding?return_to=${encodeURIComponent(ONBOARDING_RETURN_TO)}`;

function AdminLink() {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress?.toLowerCase();
  if (!email || !ADMIN_EMAILS.includes(email)) return null;
  return (
    <Link className="auth-link auth-admin" href="/admin">
      👑 Admin
    </Link>
  );
}

export default function AuthNav() {
  return (
    <nav className="auth-nav">
      <SignedOut>
        {/* Popup plutôt que redirection plein écran pour les providers OAuth
            (Google…) : la session est déjà active côté client au moment où
            Clerk applique la redirection post-connexion. */}
        <SignInButton mode="modal" oauthFlow="popup">
          <button className="auth-link" type="button">
            Se connecter
          </button>
        </SignInButton>
        <SignUpButton mode="modal" forceRedirectUrl={SIGNUP_REDIRECT} oauthFlow="popup">
          <button className="auth-cta" type="button">
            Créer un compte
          </button>
        </SignUpButton>
      </SignedOut>
      <SignedIn>
        <AdminLink />
        <Link className="auth-link" href="/mon-espace">
          Mon espace coach
        </Link>
        <UserButton />
      </SignedIn>
    </nav>
  );
}
