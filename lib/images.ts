import { put } from "@vercel/blob";

/**
 * Téléversement de la photo d'un profil vers Vercel Blob.
 * Nécessite BLOB_READ_WRITE_TOKEN (onglet Storage du projet Vercel).
 * Sans token, l'image est simplement ignorée.
 */

const MAX_BYTES = 2 * 1024 * 1024; // 2 Mo

export function uploadsEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function uploadImage(file: File | null): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (!uploadsEnabled()) return null;
  if (file.size > MAX_BYTES) return null;
  if (!file.type.startsWith("image/")) return null;

  const extension = (file.name.split(".").pop() || "img").toLowerCase().slice(0, 5);
  const { url } = await put(`workout/photos/profil.${extension}`, file, {
    access: "public",
    addRandomSuffix: true,
  });
  return url;
}
