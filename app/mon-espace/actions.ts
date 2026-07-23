"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { KINDS, type KindKey } from "@/data/coaches";
import { getApplicationByOwner, updateOwnApplication } from "@/lib/db";
import { cleanUrl, parseAudiences, parseLinks } from "@/lib/parse";
import { getUserId } from "@/lib/admin";

/**
 * Édition de sa propre fiche par le coach connecté.
 * Ownership vérifié côté base (updateOwnApplication filtre sur owner_uid).
 * « Publiées directement » : une fiche déjà en ligne le reste après édition.
 */
export async function editOwn(formData: FormData): Promise<void> {
  const userId = await getUserId();
  if (!userId) redirect("/mon-espace");
  const fiche = await getApplicationByOwner(userId);
  if (!fiche) redirect("/candidater");

  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const kind = String(formData.get("kind") ?? "") as KindKey;
  const city = String(formData.get("city") ?? "").trim().slice(0, 60);
  const remote = formData.get("remote") === "on";
  const audiences = parseAudiences(formData);
  const description = String(formData.get("description") ?? "").trim().slice(0, 600);
  const rate = String(formData.get("rate") ?? "").trim().slice(0, 60) || null;
  const links = parseLinks(formData);
  const imageUrl = cleanUrl(formData.get("image_url")) ?? null;

  if (name && city && description && kind in KINDS && audiences.length > 0) {
    await updateOwnApplication(userId, fiche.id, {
      name,
      kind,
      city,
      remote,
      audiences,
      description,
      rate,
      links,
      imageUrl,
    });
    revalidatePath("/");
    revalidatePath("/mon-espace");
  }
  redirect("/mon-espace");
}
