"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { KINDS, type KindKey } from "@/data/coaches";
import { getApplicationByOwner, updateOwnApplication } from "@/lib/db";
import { parseAudiences, parseLinks } from "@/lib/parse";
import { uploadImage } from "@/lib/images";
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

  // Photo : nouvelle image téléversée (Vercel Blob) sinon on garde l'existante ;
  // case « retirer » pour l'enlever.
  const image = formData.get("image");
  const uploaded = await uploadImage(image instanceof File ? image : null);
  const removePhoto = formData.get("remove_photo") === "on";
  const imageUrl = removePhoto ? null : (uploaded ?? fiche.image_url);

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
    // Une fiche déjà en ligne le reste (modifs publiées directement) ;
    // sinon elle (re)part en validation.
    const etat = fiche.status === "approved" ? "enligne" : "attente";
    redirect(`/mon-espace/merci?etat=${etat}`);
  }
  redirect("/mon-espace");
}
