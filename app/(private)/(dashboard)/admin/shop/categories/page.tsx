import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { saveCategory } from "./actions";
import { PendingSubmitButton } from "@/components/admin/shop/pending-submit-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireRole(["admin"]);
  const query = await searchParams;
  const db = await createClient();
  const [{ data, error }, { data: productRows, error: productsError }] = await Promise.all([
    db.from("categories").select("*").order("sort_order").order("name"),
    db.from("products").select("id,name,category_id"),
  ]);
  if (error || productsError) throw new Error("Unable to load category management data.");
  const products = productRows ?? [];
  return <div className="space-y-8">
    <header><h1 className="text-2xl font-semibold">Categories / Kategorien</h1><p className="mt-1 text-sm text-muted-foreground">Manage shop categories and their display order. / Shop-Kategorien und Reihenfolge verwalten.</p></header>
    {query.saved === "1" && <p role="status" className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">Category saved. / Kategorie gespeichert.</p>}
    <form action={saveCategory} className="grid gap-4 rounded-xl border bg-card p-5 md:grid-cols-2">
      <h2 className="font-semibold md:col-span-2">Create category / Kategorie erstellen</h2>
      <Input name="name" required maxLength={120} placeholder="Name / Name" aria-label="Name" />
      <Input name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="slug" aria-label="Slug" />
      <Textarea name="description" maxLength={1000} placeholder="Description / Beschreibung" aria-label="Description" />
      <Input name="image_url" type="url" maxLength={2048} placeholder="Image URL / Bild-URL (optional)" aria-label="Image URL" />
      <div className="space-y-3"><Input name="sort_order" type="number" min="0" max="100000" defaultValue="0" required aria-label="Sort order / Reihenfolge" /><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked />Active / Aktiv</label><PendingSubmitButton type="submit" pendingLabel="Creating… / Wird erstellt…">Create / Erstellen</PendingSubmitButton></div>
    </form>
    <div className="space-y-4">{(data ?? []).map((category) => {
      const assigned = products.filter((p) => p.category_id === category.id).length;
      return <form key={category.id} action={saveCategory} className="grid gap-3 rounded-xl border bg-card p-5 md:grid-cols-[1fr_1fr_2fr_2fr_120px] md:items-center">
        <input type="hidden" name="id" value={category.id} />
        <Input name="name" required maxLength={120} defaultValue={category.name} aria-label="Category name" />
        <Input name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={category.slug} aria-label="Category slug" />
        <Textarea name="description" maxLength={1000} defaultValue={category.description ?? ""} aria-label="Description" />
        <Input name="image_url" type="url" maxLength={2048} defaultValue={category.image_url ?? ""} placeholder="Image URL / Bild-URL" aria-label="Image URL" />
        <Input name="sort_order" type="number" min="0" max="100000" required defaultValue={category.sort_order} aria-label="Sort order" />
        <div className="flex flex-wrap items-center gap-3 md:col-span-5">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={category.is_active} />{category.is_active ? "Active / Aktiv" : "Inactive / Inaktiv"}</label>
          <span className="text-sm text-muted-foreground">{assigned} assigned products / zugeordnete Produkte</span>
          <PendingSubmitButton type="submit" variant="secondary">Save / Speichern</PendingSubmitButton>
          <details className="text-sm"><summary className="cursor-pointer underline">{assigned} products / Produkte</summary><ul className="mt-2 space-y-1">{products.filter((p) => p.category_id === category.id).map((p) => <li key={p.id}><Link className="underline" href={`/admin/shop/products/${p.id}/edit`}>{p.name}</Link></li>)}</ul></details>
        </div>
      </form>;
    })}</div>
    {data?.length === 0 && <p className="rounded-lg border p-6 text-sm text-muted-foreground">No categories yet. / Noch keine Kategorien.</p>}
  </div>;
}
