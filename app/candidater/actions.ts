"use server";

import { redirect } from "next/navigation";
import { KINDS, type KindKey } from "@/data/coaches";
import { hasDb, insertApplication } from "@/lib/db";
import { parseAudiences, parseLinks } from "@/lib/parse";
import { uploadImage } from "@/lib/images";

export async function submitApplication(formData: FormData): Promise<void> {
  // Champ-piège anti-spam : rempli uniquement par les robots.
  if (String(formData.get("website") ?? "").trim() !== "") redirect("/candidater/merci");

  if (!hasDb()) redirect("/candidater?erreur=indisponible");

  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const kind = String(formData.get("kind") ?? "") as KindKey;
  const city = String(formData.get("city") ?? "").trim().slice(0, 60);
  const remote = formData.get("remote") === "on";
  const audiences = parseAudiences(formData);
  const description = String(formData.get("description") ?? "").trim().slice(0, 600);
  const rate = String(formData.get("rate") ?? "").trim().slice(0, 60) || null;
  const contactEmail =
    String(formData.get("email") ?? "").trim().slice(0, 120) || null;

  if (!name || !city || !description || !(kind in KINDS)) {
    redirect("/candidater?erreur=champs");
  }
  if (audiences.length === 0) redirect("/candidater?erreur=publics");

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
  });
  redirect("/candidater/merci");
}
