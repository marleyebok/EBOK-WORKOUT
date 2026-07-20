/**
 * Source de vérité de l'annuaire EBOK Workout.
 *
 * Même philosophie que le reste de la galaxie : les profils « fondateurs »
 * vivent ici, ceux du formulaire vivent en base (schéma `workout`).
 *
 * ⚠️ Les profils marqués `example: true` montrent le rendu attendu :
 * à remplacer par de vrais coachs/préparateurs validés.
 */

export type KindKey = 'coach' | 'prepa' | 'shooting' | 'mental';

export interface Kind {
  label: string;
  plural: string;
  color: string;
}

export const KINDS: Record<KindKey, Kind> = {
  coach: { label: 'Coach individuel', plural: 'coachs individuels', color: '#E23A3A' },
  prepa: { label: 'Préparateur physique', plural: 'préparateurs physiques', color: '#2E6FD6' },
  shooting: { label: 'Shooting coach', plural: 'shooting coachs', color: '#C9A227' },
  mental: { label: 'Préparation mentale', plural: 'préparateurs mentaux', color: '#8A4CE0' },
};

/** Publics accueillis. */
export const AUDIENCES = ['Jeunes', 'Adultes', 'Compétition', 'Loisir'] as const;
export type Audience = (typeof AUDIENCES)[number];

export interface CoachLinks {
  site?: string;
  instagram?: string;
  x?: string;
  youtube?: string;
  tiktok?: string;
}

export interface Coach {
  id: string;
  /** Nom ou nom d'activité. */
  name: string;
  kind: KindKey;
  /** Ville principale d'activité. */
  city: string;
  /** Propose aussi du suivi à distance. */
  remote?: boolean;
  audiences: Audience[];
  /** Présentation : parcours, diplômes, méthode. */
  description: string;
  /** Tarif indicatif affiché tel quel (ex. « 40 €/séance »). */
  rate?: string;
  links: CoachLinks;
  imageUrl?: string;
  example?: boolean;
}

export const COACHES: Coach[] = [
  {
    id: 'exemple-coach',
    name: 'Ton profil de coach ici',
    kind: 'coach',
    city: 'Paris',
    remote: false,
    audiences: ['Jeunes', 'Compétition'],
    description:
      "Profil d'exemple : coach diplômé qui propose des séances individuelles techniques — remplace-le en candidatant via « Devenir coach partenaire ».",
    rate: '40 €/séance',
    links: { site: 'https://ebok-basketball.vercel.app' },
    example: true,
  },
  {
    id: 'exemple-prepa',
    name: 'Ton profil de préparateur ici',
    kind: 'prepa',
    city: 'Lyon',
    remote: true,
    audiences: ['Adultes', 'Compétition'],
    description:
      "Profil d'exemple : préparateur physique spécialisé basket — renfo, prévention des blessures, athlétisation, suivi à distance possible.",
    rate: 'à partir de 35 €/séance',
    links: { site: 'https://ebok-basketball.vercel.app' },
    example: true,
  },
  {
    id: 'exemple-shooting',
    name: 'Ton profil de shooting coach ici',
    kind: 'shooting',
    city: 'Bordeaux',
    remote: false,
    audiences: ['Jeunes', 'Adultes', 'Loisir'],
    description:
      "Profil d'exemple : spécialiste de la mécanique de tir — analyse vidéo, correction gestuelle et volume de tir encadré.",
    rate: '45 €/séance',
    links: { site: 'https://ebok-basketball.vercel.app' },
    example: true,
  },
];

/**
 * Adresse de contact temporaire (repli e-mail du formulaire).
 * À remplacer par workout@ebok.fr après la Phase 0.
 */
export const CONTACT_EMAIL = 'marley.ebok@gmail.com';
