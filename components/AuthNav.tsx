"use client";

import {
  SignedIn,
  SignedOut,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import Link from "next/link";

/**
 * Barre d'authentification de l'en-tête (compte unique de la galaxie EBOK).
 * Déconnecté : « Se connecter » / « Créer un compte » (modales Clerk).
 * Connecté : accès à l'espace coach + menu du compte.
 */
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
        <Link className="auth-link" href="/mon-espace">
          Mon espace coach
        </Link>
        <UserButton />
      </SignedIn>
    </nav>
  );
}
