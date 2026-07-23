import { clerkMiddleware } from "@clerk/nextjs/server";

/**
 * Middleware Clerk (identité unique de la galaxie EBOK).
 * Rend `auth()` / `currentUser()` disponibles dans l'App Router.
 * L'annuaire public reste accessible sans compte ; seul l'espace admin
 * (et, en phase 2, l'espace coach) exige une session Clerk.
 */
export default clerkMiddleware();

export const config = {
  matcher: [
    // Toutes les routes sauf les fichiers statiques et les internes Next.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Toujours pour les routes API.
    "/(api|trpc)(.*)",
  ],
};
