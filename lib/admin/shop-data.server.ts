import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
type VariantRow = Database["public"]["Tables"]["product_variants"]["Row"];
type ImageRow = Database["public"]["Tables"]["product_images"]["Row"];
type InventoryRow = Database["public"]["Tables"]["product_inventory"]["Row"];

export type AdminProduct = ProductRow & {
    category: CategoryRow | null;
    images: ImageRow[];
    variants: VariantRow[];
    inventory: InventoryRow[];
    totalStock: number;
    primaryImage: ImageRow | null;
};

export async function getAdminShopData() {
    const supabase = await createClient();

    const [
        productsResult,
        categoriesResult,
        imagesResult,
        variantsResult,
        inventoryResult,
    ] = await Promise.all([
        supabase.from("products").select("*").order("created_at", {
            ascending: false,
        }),
        supabase.from("categories").select("*").order("sort_order"),
        supabase.from("product_images").select("*").order("sort_order"),
        supabase.from("product_variants").select("*").order("sort_order"),
        supabase.from("product_inventory").select("*"),
    ]);

    if (productsResult.error) {
        throw new Error("Unable to load products.");
    }

    if (categoriesResult.error) {
        throw new Error("Unable to load categories.");
    }

    if (imagesResult.error) {
        throw new Error("Unable to load product images.");
    }

    if (variantsResult.error) {
        throw new Error("Unable to load product variants.");
    }

    if (inventoryResult.error) {
        throw new Error("Unable to load product inventory.");
    }

    const categories = categoriesResult.data ?? [];
    const images = imagesResult.data ?? [];
    const variants = variantsResult.data ?? [];
    const inventory = inventoryResult.data ?? [];

    const products: AdminProduct[] = (productsResult.data ?? []).map(
        (product) => {
            const productImages = images
                .filter((image) => image.product_id === product.id)
                .sort(
                    (a, b) =>
                        Number(b.is_primary) - Number(a.is_primary) ||
                        a.sort_order - b.sort_order,
                );

            const productVariants = variants.filter(
                (variant) => variant.product_id === product.id,
            );

            const productInventory = inventory.filter(
                (entry) => entry.product_id === product.id,
            );
            const ownedInventory = productVariants.length > 0
                ? productInventory.filter((entry) => entry.variant_id !== null)
                : productInventory.filter((entry) => entry.variant_id === null);

            return {
                ...product,
                category:
                    categories.find(
                        (category) => category.id === product.category_id,
                    ) ?? null,
                images: productImages,
                variants: productVariants,
                inventory: productInventory,
                totalStock: ownedInventory.reduce(
                    (total, entry) => total + entry.quantity,
                    0,
                ),
                primaryImage: productImages[0] ?? null,
            };
        },
    );

    return {
        products,
        categories,
    };
}
