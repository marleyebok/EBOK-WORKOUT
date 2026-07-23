"use server";

import { redirect } from "next/navigation";
import { KINDS, type KindKey } from "@/data/coaches";
import { getApplicationByOwner, hasDb, insertApplication } from "@/lib/db";
import { parseAudiences, parseLinks } from "@/lib/parse";
import { uploadImage } from "@/lib/images";
import { getCurrentUserSafe, getUserId, primaryEmail } from "@/lib/admin";

export async function submitApplication(formData: FormData): Promise<void> {
  // Champ-piège anti-spam : rempli uniquement par les robots.
  if (String(formData.get("website") ?? "").trim() !== "") redirect("/candidater/merci");

  if (!hasDb()) redirect("/candidater?erreur=indisponible");

  // Compte obligatoire : la fiche est rattachée au compte Clerk du coach.
  const userId = await getUserId();
  if (!userId) redirect("/candidater");

  // Une seule fiche par coach : s'il en a déjà une, direction son espace.
  if (await getApplicationByOwner(userId)) redirect("/mon-espace");

  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const kind = String(formData.get("kind") ?? "") as KindKey;
  const city = String(formData.get("city") ?? "").trim().slice(0, 60);
  const remote = formData.get("remote") === "on";
  const audiences = parseAudiences(formData);
  const description = String(formData.get("description") ?? "").trim().slice(0, 600);
  const rate = String(formData.get("rate") ?? "").trim().slice(0, 60) || null;

  if (!name || !city || !description || !(kind in KINDS)) {
    redirect("/candidater?erreur=champs");
  }
  if (audiences.length === 0) redirect("/candidater?erreur=publics");

  // Contact : e-mail saisi, sinon l'e-mail du compte Clerk (jamais publié).
  const user = await getCurrentUserSafe();
  const contactEmail =
    String(formData.get("email") ?? "").trim().slice(0, 120) || primaryEmail(user);

  const links = parseLinks(formData);

  const image = formData.get("image");
  const imageUrl = await uploadImage(image instanceof File ? image : null);

  await insertApplication({
    name,
    kind,
    city,
    remote,
    audiences,
    description,
    rate,
    links,
    imageUrl,
    contactEmail,
    ownerUid: userId,
  });
  redirect("/mon-espace/merci?etat=cree");
}
