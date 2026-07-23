import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Anton, Inter } from "next/font/google";
import "./globals.css";

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "EBOK Workout — trouve ton coach pour progresser en individuel",
  description:
    "La mise en relation entre joueurs, coachs individuels et préparateurs physiques du basket francophone. Trouve la bonne personne près de chez toi pour ton travail individuel. Un outil de la galaxie EBOK.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      publishableKey={
        process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "pk_live_Y2xlcmsuZWJvay5mciQ"
      }
      signInFallbackRedirectUrl="/mon-espace"
      signUpFallbackRedirectUrl="/mon-espace"
    >
      <html lang="fr" className={`${anton.variable} ${inter.variable}`}>
        <body>
          {/* Barre commune de la galaxie EBOK (fichier identique dans toutes les apps) */}
          <script src="/ebok-galaxy.js" defer />
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
