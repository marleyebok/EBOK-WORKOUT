"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { KINDS, type KindKey } from "@/data/coaches";
import { decideApplication, updateApplication } from "@/lib/db";
import { cleanUrl, parseAudiences, parseLinks } from "@/lib/parse";
import {
  checkPassword,
  endAdminSession,
  isAdmin,
  startAdminSession,
} from "@/lib/admin-session";

export async function login(formData: FormData): Promise<void> {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) redirect("/admin?erreur=mdp");
  await startAdminSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endAdminSession();
  redirect("/admin");
}

export async function decide(formData: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");
  const id = Number(formData.get("id"));
  const decision = String(formData.get("decision"));
  if (Number.isInteger(id) && (decision === "approved" || decision === "rejected")) {
    await decideApplication(id, decision);
    revalidatePath("/");
  }
  redirect("/admin");
}

export async function edit(formData: FormData): Promise<void> {
  if (!(await isAdmin())) redirect("/admin");

  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const kind = String(formData.get("kind") ?? "") as KindKey;
  const city = String(formData.get("city") ?? "").trim().slice(0, 60);
  const remote = formData.get("remote") === "on";
  const audiences = parseAudiences(formData);
  const description = String(formData.get("description") ?? "").trim().slice(0, 600);
  const rate = String(formData.get("rate") ?? "").trim().slice(0, 60) || null;
  const links = parseLinks(formData);
  const imageUrl = cleanUrl(formData.get("image_url")) ?? null;

  if (
    Number.isInteger(id) &&
    name &&
    city &&
    description &&
    kind in KINDS &&
    audiences.length > 0
  ) {
    await updateApplication(id, {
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
  }
  redirect("/admin");
}
