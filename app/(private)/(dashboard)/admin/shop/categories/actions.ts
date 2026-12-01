"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

function value(form: FormData, key: string) {
  const item = form.get(key);
  return typeof item === "string" ? item.trim() : "";
}

function validCategory(name: string, slug: string, sort: string) {
  if (!name || name.length > 120) throw new Error("Category name is required (maximum 120 characters).");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120) throw new Error("Use a unique lowercase slug with letters, numbers, and hyphens.");
  if (!sort) throw new Error("Display order is required.");
  const order = Number(sort);
  if (!Number.isInteger(order) || order < 0 || order > 100000) throw new Error("Sort order must be a whole number from 0 to 100000.");
  return order;
}

function validImageUrl(value: string) {
  if (!value) return null;
  if (value.length > 2048) throw new Error("Category image URL is too long.");
  let url: URL;
  try { url = new URL(value); } catch { throw new Error("Enter a valid category image URL."); }
  if (!['https:', 'http:'].includes(url.protocol)) throw new Error("Category image URL must use HTTP or HTTPS.");
  return url.toString();
}

export async function saveCategory(form: FormData) {
  await requireRole(["admin"]);
  const db = await createClient();
  const id = value(form, "id");
  const name = value(form, "name");
  const slug = value(form, "slug");
  const description = value(form, "description");
  const image_url = validImageUrl(value(form, "image_url"));
  const is_active = value(form, "is_active") === "on";
  const sort_order = validCategory(name, slug, value(form, "sort_order"));
  if (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error("Invalid category ID.");
  const duplicate = await db.from("categories").select("id").eq("slug", slug).neq("id", id || "00000000-0000-0000-0000-000000000000").maybeSingle();
  if (duplicate.error) throw new Error("Could not check category slug uniqueness.");
  if (duplicate.data) throw new Error("That category slug is already in use.");
  if (description.length > 1000) throw new Error("Category description must be at most 1000 characters.");
  const payload = { name, slug, description: description || null, image_url, is_active, sort_order };
  if (id) {
    const { data: updated, error } = await db.from("categories").update(payload).eq("id", id).select("id").maybeSingle();
    if (error) {
      if (error.code === "23505") throw new Error("That category slug is already in use.");
      throw new Error(`Could not save category: ${error.message}`);
    }
    if (!updated) throw new Error("Category could not be found or was not updated.");
  } else {
    const { error } = await db.from("categories").insert(payload);
    if (error) {
      if (error.code === "23505") throw new Error("That category slug is already in use.");
      throw new Error(`Could not create category: ${error.message}`);
    }
  }
  revalidatePath("/admin/shop/categories");
  revalidatePath("/admin/shop/products");
  revalidatePath("/[locale]/shop", "page");
  revalidatePath("/[locale]/shop/[slug]", "page");
  redirect("/admin/shop/categories?saved=1");
}
