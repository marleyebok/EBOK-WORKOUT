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
        <SignInButton mode="modal">
          <button className="auth-link" type="button">
            Se connecter
          </button>
        </SignInButton>
        <SignUpButton mode="modal">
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
