
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { adjustProductInventory, saveProductVariant, updateProduct } from "../../actions";

import { ProductImageManager } from "@/components/admin/shop/product-image-manager";
import { ConfirmSubmit } from "@/components/admin/shop/confirm-submit";
import { PendingSubmitButton } from "@/components/admin/shop/pending-submit-button";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

type Props = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ stockUpdated?: string; stockOwner?: string; productSaved?: string; variantSaved?: string }>;
};

export default async function EditProductPage({ params, searchParams }: Props) {
    await requireRole(["admin"]);

    const [{ id }, query] = await Promise.all([params, searchParams]);
    const supabase = await createClient();

    const [
        { data: product, error: productError },
        { data: categories, error: categoryError },
        { data: images, error: imagesError },
        { data: variants, error: variantsError },
        { data: inventory, error: inventoryError },
        { data: movements, error: movementsError },
    ] = await Promise.all([
        supabase
            .from("products")
            .select("*")
            .eq("id", id)
            .maybeSingle(),

        supabase
            .from("categories")
            .select("id, name, is_active")
            .order("sort_order", { ascending: true }),

        supabase
            .from("product_images")
            .select("*")
            .eq("product_id", id)
            .order("sort_order", { ascending: true })
            .order("created_at", { ascending: true })
            .order("id", { ascending: true }),
        supabase.from("product_variants").select("*").eq("product_id", id).order("sort_order").order("created_at"),
        supabase.from("product_inventory").select("*").eq("product_id", id),
        supabase.from("stock_movements").select("*").eq("product_id", id).order("created_at", { ascending: false }).limit(100),
    ]);

    if (productError) {
        throw new Error(`Could not load product: ${productError.message}`);
    }

    if (categoryError) {
        throw new Error(`Could not load categories: ${categoryError.message}`);
    }

    if (imagesError) {
        throw new Error(`Could not load product images: ${imagesError.message}`);
    }
    if (variantsError || inventoryError || movementsError) throw new Error("Could not load product variant or inventory records.");

    if (!product) {
        notFound();
    }

    const action = updateProduct.bind(null, product.id);
    const variantAction = saveProductVariant.bind(null, product.id);
    const inventoryAction = adjustProductInventory.bind(null, product.id);
    const updatedQuantity = query.stockUpdated && /^\d+$/.test(query.stockUpdated) ? Number(query.stockUpdated) : null;
    const updatedOwner = query.stockOwner === "product"
        ? product.name
        : variants?.find((variant) => variant.id === query.stockOwner)?.name ?? "variant";

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            {/* Page heading */}
            <div>
                <Link
                    href="/admin/shop/products"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Back to products
                </Link>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Edit product
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Update the catalogue information for {product.name}.
                        </p>
                    </div>

                    <span className="rounded-full border px-3 py-1 text-xs font-medium capitalize">
                        {product.status}
                    </span>
                </div>
            </div>

            {/* Product image management */}
            <ProductImageManager
                productId={product.id}
                productName={product.name}
                images={images ?? []}
            />

            {updatedQuantity !== null && Number.isSafeInteger(updatedQuantity) && updatedQuantity >= 0 && (
                <p role="status" className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm font-medium">
                    Inventory for {updatedOwner} updated. Resulting quantity: {updatedQuantity}. / Bestand für {updatedOwner} aktualisiert. Neuer Bestand: {updatedQuantity}.
                </p>
            )}
            {query.productSaved === "1" && <p role="status" className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">Product saved. / Produkt gespeichert.</p>}
            {query.variantSaved === "1" && <p role="status" className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">Variant saved. / Variante gespeichert.</p>}

            {/* Product information */}
            <form action={action} className="space-y-8">
                {/* Basic information */}
                <section className="space-y-5 rounded-xl border bg-card p-6">
                    <div>
                        <h2 className="font-semibold">Basic information</h2>
                        <p className="text-sm text-muted-foreground">
                            Product name, URL and descriptions.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="name">Product name *</Label>
                            <Input
                                id="name"
                                name="name"
                                required
                                maxLength={160}
                                defaultValue={product.name}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="slug">URL slug *</Label>
                            <Input
                                id="slug"
                                name="slug"
                                required
                                defaultValue={product.slug}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sku">SKU</Label>
                            <Input
                                id="sku"
                                name="sku"
                                defaultValue={product.sku ?? ""}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="category_id">Category</Label>
                            <select
                                id="category_id"
                                name="category_id"
                                defaultValue={product.category_id ?? ""}
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="">Uncategorised</option>

                                {(categories ?? []).map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                        disabled={
                                            !category.is_active &&
                                            category.id !== product.category_id
                                        }
                                    >
                                        {category.name}
                                        {!category.is_active ? " (inactive)" : ""}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="short_description">
                            Short description
                        </Label>

                        <Textarea
                            id="short_description"
                            name="short_description"
                            rows={2}
                            defaultValue={product.short_description ?? ""}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Full description</Label>

                        <Textarea
                            id="description"
                            name="description"
                            rows={6}
                            defaultValue={product.description ?? ""}
                        />
                    </div>
                </section>

                {/* Pricing */}
                <section className="space-y-5 rounded-xl border bg-card p-6">
                    <div>
                        <h2 className="font-semibold">Pricing</h2>
                        <p className="text-sm text-muted-foreground">
                            Prices are stored in {product.currency}.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="price">Price *</Label>

                            <Input
                                id="price"
                                name="price"
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                defaultValue={String(product.price)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="compare_at_price">
                                Compare-at price
                            </Label>

                            <Input
                                id="compare_at_price"
                                name="compare_at_price"
                                type="number"
                                min="0"
                                step="0.01"
                                defaultValue={
                                    product.compare_at_price == null
                                        ? ""
                                        : String(product.compare_at_price)
                                }
                            />
                        </div>
                    </div>
                </section>

                {/* Publishing and options */}
                <section className="space-y-5 rounded-xl border bg-card p-6">
                    <div>
                        <h2 className="font-semibold">
                            Publishing and options
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Control product visibility and shop settings.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>

                        <select
                            id="status"
                            name="status"
                            defaultValue={product.status}
                            className="h-9 w-full max-w-sm rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <option value="draft">Draft</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <Checkbox
                                id="is_featured"
                                name="is_featured"
                                value="on"
                                defaultChecked={product.is_featured}
                            />

                            <Label htmlFor="is_featured">
                                Feature this product
                            </Label>
                        </div>

                        <div className="flex items-center gap-3">
                            <Checkbox
                                id="requires_shipping"
                                name="requires_shipping"
                                value="on"
                                defaultChecked={product.requires_shipping}
                            />

                            <Label htmlFor="requires_shipping">
                                This product requires shipping
                            </Label>
                        </div>
                    </div>
                </section>

                {/* Form actions */}
                <div className="flex flex-wrap justify-end gap-3">
                    <Button variant="outline" type="button">
                        <Link href="/admin/shop/products">Cancel</Link>
                    </Button>

                    <Button type="submit">
                        Save changes
                    </Button>
                </div>
            </form>

            <section className="space-y-5 rounded-xl border bg-card p-6">
                <div><h2 className="font-semibold">Variants / Varianten</h2><p className="text-sm text-muted-foreground">Attributes are flexible JSON text pairs. / Attribute sind flexible Textpaare.</p></div>
                {(variants ?? []).map((variant) => <form key={variant.id} action={variantAction} className="grid gap-3 rounded-lg border p-4 md:grid-cols-2">
                    <input type="hidden" name="variant_id" value={variant.id} />
                    <label className="space-y-1 text-sm">Name / Name<Input name="variant_name" required maxLength={160} defaultValue={variant.name} /></label>
                    <label className="space-y-1 text-sm">SKU<Input name="variant_sku" maxLength={100} defaultValue={variant.sku ?? ""} /></label>
                    <label className="space-y-1 text-sm">Attributes JSON<Input name="attributes" required defaultValue={JSON.stringify(variant.attributes)} /></label>
                    <label className="space-y-1 text-sm">Optional price / Optionaler Preis<Input name="variant_price" type="number" min="0" step="0.01" defaultValue={variant.price == null ? "" : String(variant.price)} /></label>
                    <label className="space-y-1 text-sm">Sort order / Reihenfolge<Input name="variant_sort_order" type="number" min="0" max="100000" required defaultValue={variant.sort_order} /></label>
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="variant_active" defaultChecked={variant.is_active} />Active / Aktiv</label>
                    <PendingSubmitButton type="submit" variant="secondary">Save variant / Variante speichern</PendingSubmitButton>
                </form>)}
                {(variants ?? []).length === 0 && <p className="text-sm text-muted-foreground">No variants. This product uses product-level stock. / Keine Varianten. Dieses Produkt nutzt den Produktbestand.</p>}
                <form action={variantAction} className="grid gap-3 rounded-lg border border-dashed p-4 md:grid-cols-2">
                    <h3 className="font-medium md:col-span-2">Add variant / Variante hinzufügen</h3>
                    <label className="space-y-1 text-sm">Name / Name<Input name="variant_name" required maxLength={160} /></label>
                    <label className="space-y-1 text-sm">SKU<Input name="variant_sku" maxLength={100} /></label>
                    <label className="space-y-1 text-sm">Attributes JSON<Input name="attributes" required defaultValue="{}" /></label>
                    <label className="space-y-1 text-sm">Optional price / Optionaler Preis<Input name="variant_price" type="number" min="0" step="0.01" /></label>
                    <label className="space-y-1 text-sm">Sort order / Reihenfolge<Input name="variant_sort_order" type="number" min="0" max="100000" defaultValue="0" required /></label>
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="variant_active" defaultChecked />Active / Aktiv</label>
                    <PendingSubmitButton type="submit" pendingLabel="Adding… / Wird hinzugefügt…">Add variant / Hinzufügen</PendingSubmitButton>
                </form>
            </section>

            <section className="space-y-5 rounded-xl border bg-card p-6">
                <div><h2 className="font-semibold">Inventory / Bestand</h2><p className="text-sm text-muted-foreground">Adjustments are recorded atomically with an administrator and reason. / Änderungen werden gemeinsam mit Administrator und Grund protokolliert.</p></div>
                {(variants?.length ? variants : [{ id: null, name: product.name }]).map((owner) => {
                    const row = (inventory ?? []).find((entry) => entry.variant_id === owner.id);
                    const quantity = row?.quantity ?? 0;
                    const threshold = row?.low_stock_threshold ?? null;
                    const history = (movements ?? []).filter((movement) => movement.variant_id === owner.id);
                    return <div key={owner.id ?? "product"} className="space-y-3 rounded-lg border p-4">
                        <h3 className="font-medium">{owner.name} · {quantity} {quantity === 0 ? "Out of stock / Nicht vorrätig" : threshold !== null && quantity <= threshold ? "Low stock / Niedriger Bestand" : "In stock / Vorrätig"}</h3>
                        <p className="text-xs text-muted-foreground">{threshold === null ? "Low-stock threshold not configured / Keine Warnschwelle konfiguriert" : `Low-stock threshold / Warnschwelle: ${threshold}`}</p>
                        <ConfirmSubmit action={inventoryAction} className="grid gap-3 sm:grid-cols-[140px_1fr_auto]" message="Apply this stock adjustment? / Diese Bestandsänderung übernehmen?">
                                <input type="hidden" name="variant_id" value={owner.id ?? ""} />
                                <Input name="quantity_change" type="number" step="1" required placeholder="+/- quantity" aria-label="Quantity adjustment" />
                                <Input name="reason" maxLength={500} required placeholder="Reason / Grund" aria-label="Reason" />
                                <PendingSubmitButton type="submit" pendingLabel="Adjusting… / Wird angepasst…">Adjust / Anpassen</PendingSubmitButton>
                        </ConfirmSubmit>
                        <ul className="space-y-1 text-sm">{history.map((movement) => <li key={movement.id} className="flex flex-wrap justify-between gap-2"><span>{movement.created_at} · {movement.quantity_change > 0 ? "+" : ""}{movement.quantity_change} · {movement.reason}</span><span className="text-muted-foreground">Admin: {movement.created_by ?? "—"}</span></li>)}</ul>
                    </div>;
                })}
                {(movements ?? []).length === 0 && <p className="text-sm text-muted-foreground">No inventory movements yet. / Noch keine Bestandsbewegungen.</p>}
            </section>
        </div>
    );
}
