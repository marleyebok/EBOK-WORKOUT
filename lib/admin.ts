import { auth, currentUser } from "@clerk/nextjs/server";

/** ID de l'utilisateur Clerk connecté (ou null), sans jamais lever. */
export async function getUserId(): Promise<string | null> {
  try {
    return (await auth()).userId;
  } catch {
    return null;
  }
}

/**
 * Autorisation admin — déléguée à CLERK (compte unique de la galaxie EBOK).
 * Remplace l'ancienne session maison (mot de passe + cookie HMAC).
 *
 * Admin = e-mail de l'utilisateur Clerk connecté présent dans l'allowlist.
 * marley.ebok@gmail.com est admin d'office ; on peut en ajouter via l'env
 * ADMIN_EMAILS (séparés par des virgules). « Zéro miroir » : l'e-mail est lu
 * en direct depuis Clerk, jamais copié en base.
 */
const OWNER_EMAIL = "marley.ebok@gmail.com";

export const ADMIN_EMAILS = [
  OWNER_EMAIL,
  ...String(process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean),
];

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

type ClerkUser = Awaited<ReturnType<typeof currentUser>>;

/** E-mail principal de l'utilisateur Clerk (ou null). */
export function primaryEmail(user: ClerkUser): string | null {
  if (!user) return null;
  const primary =
    user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId) ??
    user.emailAddresses[0];
  return primary?.emailAddress ?? null;
}

/** Utilisateur Clerk courant, sans jamais lever (clé secrète absente, erreur
 *  réseau transitoire…) : renvoie null en cas de souci plutôt que de casser
 *  la page. */
export async function getCurrentUserSafe(): Promise<ClerkUser> {
  try {
    return await currentUser();
  } catch {
    return null;
  }
}

/** Vrai si l'utilisateur Clerk connecté est administrateur. */
export async function isAdmin(): Promise<boolean> {
  return isAdminEmail(primaryEmail(await getCurrentUserSafe()));
}
