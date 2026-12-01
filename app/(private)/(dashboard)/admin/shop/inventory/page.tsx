import Link from "next/link";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export default async function InventoryPage() {
  await requireRole(["admin"]);
  const db = await createClient();
  const [{ data: products, error: productError }, { data: inventory, error: inventoryError }] = await Promise.all([
    db.from("products").select("id,name,slug,status").order("name"),
    db.from("product_inventory").select("*").order("updated_at", { ascending: false }),
  ]);
  if (productError || inventoryError) throw new Error("Unable to load inventory.");
  const variantsResult = await db.from("product_variants").select("id,product_id,name,is_active").order("sort_order");
  if (variantsResult.error) throw new Error("Unable to load inventory variants.");
  const rows = (products ?? []).flatMap((product) => {
    const variants = (variantsResult.data ?? []).filter((variant) => variant.product_id === product.id);
    const owners = variants.length ? variants : [{ id: null, product_id: product.id, name: product.name, is_active: true }];
    return owners.map((owner) => {
      const entry = (inventory ?? []).find((stock) => stock.product_id === product.id && stock.variant_id === owner.id);
      return { product, owner, quantity: entry?.quantity ?? 0, threshold: entry?.low_stock_threshold ?? null };
    });
  });
  return <div className="space-y-6">
    <header><h1 className="text-2xl font-semibold">Inventory / Bestand</h1><p className="mt-1 text-sm text-muted-foreground">Product and variant stock are tracked separately. / Produkt- und Variantenbestand werden getrennt geführt.</p></header>
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="grid gap-2 border-b bg-muted/40 px-4 py-3 text-xs font-semibold uppercase text-muted-foreground sm:grid-cols-[2fr_1fr_1fr_1fr_auto]"><span>Product / Produkt</span><span>SKU owner</span><span>Quantity / Menge</span><span>Status</span><span /></div>
      {rows.map(({ product, owner, quantity, threshold }) => <div key={`${product.id}:${owner.id ?? "product"}`} className="grid gap-2 border-b px-4 py-4 text-sm last:border-0 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-center">
        <span className="font-medium">{product.name}<span className="ml-2 text-xs text-muted-foreground">{owner.id ? `${owner.name} · ${owner.is_active ? "Active / Aktiv" : "Inactive / Inaktiv"}` : "Product stock / Produktbestand"}</span></span>
        <span>{owner.id ? "Variant / Variante" : "Product / Produkt"}</span><span>{quantity}</span><span>{quantity === 0 ? "Out of stock / Nicht vorrätig" : threshold !== null && quantity <= threshold ? "Low stock / Niedriger Bestand" : threshold === null ? "Threshold not set / Schwelle fehlt" : "In stock / Vorrätig"}</span>
        <Link className="inline-flex h-8 items-center justify-center rounded-md border px-3 text-xs font-medium hover:bg-muted" href={`/admin/shop/products/${product.id}/edit`}>Manage / Verwalten</Link>
      </div>)}
      {rows.length === 0 && <p className="p-6 text-sm text-muted-foreground">No products available. / Keine Produkte vorhanden.</p>}
    </div>
  </div>;
}
