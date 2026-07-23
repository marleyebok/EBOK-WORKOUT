import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

/**
 * Middleware Clerk (identité unique de la galaxie EBOK).
 *
 * Robustesse : le middleware lit les clés dans l'environnement (il ne voit pas
 * la clé passée à <ClerkProvider>). Pour ne JAMAIS casser le site public :
 *  - la clé publishable (publique) est fournie en dur en secours, comme le reste
 *    de la galaxie ;
 *  - sans CLERK_SECRET_KEY (impossible de vérifier une session), le middleware
 *    devient un simple passe-plat : l'annuaire public reste servi, seul l'espace
 *    admin est indisponible tant que la clé secrète n'est pas configurée.
 */
const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "pk_live_Y2xlcmsuZWJvay5mciQ";

export default process.env.CLERK_SECRET_KEY
  ? clerkMiddleware({ publishableKey: PUBLISHABLE_KEY })
  : () => NextResponse.next();

export const config = {
  matcher: [
    // Toutes les routes sauf les fichiers statiques et les internes Next.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Toujours pour les routes API.
    "/(api|trpc)(.*)",
  ],
};
