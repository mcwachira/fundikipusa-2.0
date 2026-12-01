import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { createProduct } from "../actions";

export default async function NewProductPage() {
    await requireRole(["admin"]);

    const supabase = await createClient();

    const { data: categories, error } = await supabase
        .from("categories")
        .select("id, name, is_active")
        .order("sort_order", { ascending: true });

    if (error) {
        throw new Error(`Could not load product categories: ${error.message}`);
    }

    return (
        <div className="space-y-8">
            <div>
                <Link
                    href="/admin/shop/products"
                    className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Back to products
                </Link>

                <h1 className="text-2xl font-semibold tracking-tight">
                    Add product
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Create a product in the Fundi Kipusa shop catalogue.
                </p>
            </div>

            <form action={createProduct} className="space-y-8">
                <section className="space-y-5 rounded-xl border bg-card p-6">
                    <div>
                        <h2 className="font-semibold">Basic information</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Enter the product name and descriptions.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="space-y-2">
                            <span className="text-sm font-medium">Product name *</span>
                            <Input
                                name="name"
                                required
                                maxLength={160}
                                placeholder="Enter product name"
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            />
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">URL slug</span>
                            <Input
                                name="slug"
                                placeholder="Generated from product name if blank"
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            />
                            <span className="block text-xs text-muted-foreground">
                Use lowercase letters, numbers and hyphens.
              </span>
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">SKU</span>
                            <Input
                                name="sku"
                                maxLength={100}
                                placeholder="Optional product code"
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            />
                        </label>

                        <label className="space-y-2">
                            <span className="text-sm font-medium">Category</span>
                            <NativeSelect
                                name="category_id"
                                defaultValue=""
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            >
                                <option value="">Uncategorised</option>
                                {(categories ?? []).map((category) => (
                                    <option
                                        key={category.id}
                                        value={category.id}
                                        disabled={!category.is_active}
                                    >
                                        {category.name}
                                        {!category.is_active ? " (inactive)" : ""}
                                    </option>
                                ))}
                            </NativeSelect>
                        </label>
                    </div>

                    <label className="block space-y-2">
                        <span className="text-sm font-medium">Short description</span>
                        <Textarea
                            name="short_description"
                            rows={2}
                            maxLength={300}
                            placeholder="A short summary shown in product listings."
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                        />
                    </label>

                    <label className="block space-y-2">
                        <span className="text-sm font-medium">Full description</span>
                        <Textarea
                            name="description"
                            rows={6}
                            placeholder="Describe the product."
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                        />
                    </label>
                </section>

                <section className="space-y-5 rounded-xl border bg-card p-6">
                    <div>
                        <h2 className="font-semibold">Pricing</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Product prices are entered in Kenyan shillings.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="space-y-2">
                            <span className="text-sm font-medium">Price (KES) *</span>
                            <Input
                                name="price"
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                placeholder="0.00"
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            />
                        </label>

                        <label className="space-y-2">
              <span className="text-sm font-medium">
                Compare-at price (KES)
              </span>
                            <Input
                                name="compare_at_price"
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Optional original price"
                                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                            />
                        </label>
                    </div>
                </section>

                <section className="space-y-5 rounded-xl border bg-card p-6">
                    <div>
                        <h2 className="font-semibold">Publishing</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Choose whether the product should appear in the public shop.
                        </p>
                    </div>

                    <label className="block max-w-sm space-y-2">
                        <span className="text-sm font-medium">Status</span>
                        <NativeSelect
                            name="status"
                            defaultValue="draft"
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                        >
                            <option value="draft">Draft</option>
                            <option value="active">Active</option>
                        </NativeSelect>
                    </label>

                    <div className="space-y-3">
                        <label className="flex items-center gap-3 text-sm">
                            <Checkbox
                                name="is_featured"
                                className="size-4 rounded border"
                            />
                            Feature this product in the shop
                        </label>

                        <label className="flex items-center gap-3 text-sm">
                            <Checkbox
                                name="requires_shipping"
                                defaultChecked
                                className="size-4 rounded border"
                            />
                            This product requires shipping
                        </label>
                    </div>
                </section>

                <div className="flex flex-wrap justify-end gap-3">
                    <Link
                        href="/admin/shop/products"
                        className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
                    >
                        Cancel
                    </Link>

                    <Button
                        type="submit"
                        className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                        Create product
                    </Button>
                </div>
            </form>
        </div>
    );
}
