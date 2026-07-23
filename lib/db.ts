import { neon } from "@neondatabase/serverless";
import type { Audience, CoachLinks, KindKey } from "@/data/coaches";

/**
 * Accès à la base Neon de la galaxie (schéma `workout`).
 * Sans DATABASE_URL, tout se dégrade proprement : site statique,
 * candidature par e-mail.
 */

export function hasDb(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function sql() {
  return neon(process.env.DATABASE_URL!);
}

export interface Application {
  id: number;
  name: string;
  kind: KindKey;
  city: string;
  remote: boolean;
  audiences: Audience[];
  description: string;
  rate: string | null;
  contact_email: string | null;
  links: CoachLinks;
  image_url: string | null;
  status: "pending" | "approved" | "rejected";
  owner_uid: string | null;
  created_at: string;
}

let schemaReady = false;

async function ensureSchema(): Promise<void> {
  if (schemaReady) return;
  const q = sql();
  await q`CREATE SCHEMA IF NOT EXISTS workout`;
  await q`
    CREATE TABLE IF NOT EXISTS workout.applications (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name TEXT NOT NULL,
      kind TEXT NOT NULL,
      city TEXT NOT NULL,
      remote BOOLEAN NOT NULL DEFAULT false,
      audiences JSONB NOT NULL DEFAULT '[]',
      description TEXT NOT NULL,
      rate TEXT,
      contact_email TEXT,
      links JSONB NOT NULL DEFAULT '{}',
      image_url TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      decided_at TIMESTAMPTZ
    )`;
  // Phase 2 (comptes coachs) : rattache une candidature au coach Clerk qui l'a
  // créée. Nullable : les candidatures anonymes (par e-mail) restent sans
  // propriétaire. Ajoutée dès maintenant pour ne pas re-migrer plus tard.
  await q`ALTER TABLE workout.applications ADD COLUMN IF NOT EXISTS owner_uid TEXT`;
  schemaReady = true;
}

export interface ApplicationFields {
  name: string;
  kind: KindKey;
  city: string;
  remote: boolean;
  audiences: Audience[];
  description: string;
  rate: string | null;
  links: CoachLinks;
  imageUrl: string | null;
}

export async function insertApplication(
  input: ApplicationFields & { contactEmail: string | null; ownerUid: string | null }
): Promise<void> {
  await ensureSchema();
  await sql()`
    INSERT INTO workout.applications
      (name, kind, city, remote, audiences, description, rate, contact_email, links, image_url, owner_uid)
    VALUES (${input.name}, ${input.kind}, ${input.city}, ${input.remote},
            ${JSON.stringify(input.audiences)}::jsonb, ${input.description},
            ${input.rate}, ${input.contactEmail},
            ${JSON.stringify(input.links)}::jsonb, ${input.imageUrl}, ${input.ownerUid})`;
}

export async function updateApplication(
  id: number,
  fields: ApplicationFields
): Promise<void> {
  await ensureSchema();
  await sql()`
    UPDATE workout.applications
    SET name = ${fields.name}, kind = ${fields.kind}, city = ${fields.city},
        remote = ${fields.remote},
        audiences = ${JSON.stringify(fields.audiences)}::jsonb,
        description = ${fields.description}, rate = ${fields.rate},
        links = ${JSON.stringify(fields.links)}::jsonb,
        image_url = ${fields.imageUrl}
    WHERE id = ${id}`;
}

export async function listApplications(
  status: Application["status"]
): Promise<Application[]> {
  await ensureSchema();
  const rows = await sql()`
    SELECT id, name, kind, city, remote, audiences, description, rate,
           contact_email, links, image_url, status, owner_uid,
           created_at::text AS created_at
    FROM workout.applications
    WHERE status = ${status}
    ORDER BY created_at DESC
    LIMIT 200`;
  return rows as unknown as Application[];
}

/** Fiche appartenant à un coach (par son ID Clerk), ou null. */
export async function getApplicationByOwner(ownerUid: string): Promise<Application | null> {
  await ensureSchema();
  const rows = await sql()`
    SELECT id, name, kind, city, remote, audiences, description, rate,
           contact_email, links, image_url, status, owner_uid,
           created_at::text AS created_at
    FROM workout.applications
    WHERE owner_uid = ${ownerUid}
    ORDER BY created_at DESC
    LIMIT 1`;
  return (rows[0] as unknown as Application) ?? null;
}

/**
 * Édition par le coach propriétaire de sa propre fiche.
 * « Publiées directement » : une fiche déjà `approved` le reste (les modifs
 * partent en ligne sans re-validation) ; une fiche `rejected` repasse en
 * `pending` (nouvelle soumission) ; une fiche `pending` reste `pending`.
 */
export async function updateOwnApplication(
  ownerUid: string,
  id: number,
  fields: ApplicationFields
): Promise<void> {
  await ensureSchema();
  await sql()`
    UPDATE workout.applications
    SET name = ${fields.name}, kind = ${fields.kind}, city = ${fields.city},
        remote = ${fields.remote},
        audiences = ${JSON.stringify(fields.audiences)}::jsonb,
        description = ${fields.description}, rate = ${fields.rate},
        links = ${JSON.stringify(fields.links)}::jsonb,
        image_url = ${fields.imageUrl},
        status = CASE WHEN status = 'rejected' THEN 'pending' ELSE status END
    WHERE id = ${id} AND owner_uid = ${ownerUid}`;
}

export async function decideApplication(
  id: number,
  status: "approved" | "rejected"
): Promise<void> {
  await ensureSchema();
  await sql()`
    UPDATE workout.applications
    SET status = ${status}, decided_at = now()
    WHERE id = ${id}`;
}

export async function approvedApplications(): Promise<Application[]> {
  if (!hasDb()) return [];
  try {
    return await listApplications("approved");
  } catch {
    return [];
  }
}
