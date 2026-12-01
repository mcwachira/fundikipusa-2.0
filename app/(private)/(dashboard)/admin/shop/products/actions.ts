"use server"

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";


function textValue(formData:FormData, key:string){
    const value = formData.get(key);
    return typeof value  === "string"? value.trim():"";
}

function makeSlug(value: string) {
    return value
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

function requiredPrice(formData: FormData, key: string, label: string) {
    const raw = textValue(formData, key);
    if (!raw) throw new Error(`${label} is required.`);
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || value > Number.MAX_SAFE_INTEGER) {
        throw new Error(`Enter a valid ${label.toLowerCase()}.`);
    }
    return value;
}

function isProductId(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function revalidateShopPages() {
    revalidatePath("/[locale]/shop", "page");
    revalidatePath("/[locale]/shop/[slug]", "page");
}

function normalizedAttributes(attributes: Record<string, string>) {
    return JSON.stringify(Object.fromEntries(Object.entries(attributes).sort(([a], [b]) => a.localeCompare(b))));
}

export async function createProduct(formData: FormData) {
    const { user } = await requireRole(["admin"]);
    const supabase = await createClient();

    const name = textValue(formData, "name");
    const requestedSlug = makeSlug(textValue(formData, "slug") || name);
    const sku = textValue(formData, "sku");
    const description = textValue(formData, "description");
    const shortDescription = textValue(formData, "short_description");
    const categoryId = textValue(formData, "category_id");
    const status = textValue(formData, "status");

    const price = requiredPrice(formData, "price", "Product price");
    const compareAtValue = textValue(formData, "compare_at_price");
    const compareAtPrice = compareAtValue ? Number(compareAtValue) : null;

    if (!name || name.length > 160 || !requestedSlug || requestedSlug.length > 160 || sku.length > 100) {
        throw new Error("Product name and a valid slug are required.");
    }

    if (
        compareAtPrice !== null &&
        (!Number.isFinite(compareAtPrice) || compareAtPrice < 0 || compareAtPrice > Number.MAX_SAFE_INTEGER)
    ) {
        throw new Error("Enter a valid comparison price.");
    }

    if (!["draft", "active"].includes(status)) {
        throw new Error("Select a valid product status.");
    }

    const { data: existingProduct, error: slugError } = await supabase
        .from("products")
        .select("id")
        .eq("slug", requestedSlug)
        .maybeSingle();

    if (slugError) {
        throw new Error(`Could not check product slug: ${slugError.message}`);
    }

    if (existingProduct) throw new Error("That product URL slug is already in use. Choose another slug.");

    if (categoryId) {
        const { data: category, error: categoryError } = await supabase.from("categories").select("id,is_active").eq("id", categoryId).maybeSingle();
        if (categoryError || !category?.is_active) throw new Error("Choose an active category.");
    }

    const { data, error } = await supabase
        .from("products")
        .insert({
            name,
            slug: requestedSlug,
            sku: sku || null,
            description: description || null,
            short_description: shortDescription || null,
            category_id: categoryId || null,
            price,
            compare_at_price: compareAtPrice,
            currency: "KES",
            status,
            is_featured: formData.get("is_featured") === "on",
            requires_shipping: formData.get("requires_shipping") === "on",
            created_by: user.id,
        })
        .select("id")
        .single();

    if (error) {
        if (error.code === "23505") throw new Error("That product URL slug or SKU is already in use.");
        throw new Error(`Could not create product: ${error.message}`);
    }

    revalidatePath("/admin/shop/products");
    revalidateShopPages();

    redirect(`/admin/shop/products/${data.id}/edit`);
}


export async function updateProduct(
    productId: string,
    formData: FormData,
) {
    await requireRole(["admin"]);
    const supabase = await createClient();

    const name = textValue(formData, "name");
    const requestedSlug = makeSlug(textValue(formData, "slug") || name);
    const sku = textValue(formData, "sku");
    const description = textValue(formData, "description");
    const shortDescription = textValue(formData, "short_description");
    const categoryId = textValue(formData, "category_id");
    const status = textValue(formData, "status");

    const price = requiredPrice(formData, "price", "Product price");
    const compareAtValue = textValue(formData, "compare_at_price");
    const compareAtPrice = compareAtValue ? Number(compareAtValue) : null;

    if (!isProductId(productId) || !name || name.length > 160 || !requestedSlug || requestedSlug.length > 160 || sku.length > 100) {
        throw new Error("Product ID, name and slug are required.");
    }

    if (
        compareAtPrice !== null &&
        (!Number.isFinite(compareAtPrice) || compareAtPrice < 0 || compareAtPrice > Number.MAX_SAFE_INTEGER)
    ) {
        throw new Error("Enter a valid comparison price.");
    }

    if (!["draft", "active", "inactive"].includes(status)) {
        throw new Error("Select a valid product status.");
    }

    const { data: targetProduct, error: targetError } = await supabase.from("products").select("id,category_id").eq("id", productId).maybeSingle();
    if (targetError || !targetProduct) throw new Error("Product could not be found.");

    if (categoryId) {
        const { data: category, error: categoryError } = await supabase.from("categories").select("id,is_active").eq("id", categoryId).maybeSingle();
        if (categoryError || !category || (!category.is_active && category.id !== targetProduct.category_id)) throw new Error("Choose an active category or keep this product's existing inactive category.");
    }

    const { data: existingProduct, error: lookupError } = await supabase
        .from("products")
        .select("id")
        .eq("slug", requestedSlug)
        .neq("id", productId)
        .maybeSingle();

    if (lookupError) {
        throw new Error(`Could not check product slug: ${lookupError.message}`);
    }

    if (existingProduct) {
        throw new Error("That product URL slug is already in use.");
    }

    const { data: updatedProduct, error } = await supabase
        .from("products")
        .update({
            name,
            slug: requestedSlug,
            sku: sku || null,
            description: description || null,
            short_description: shortDescription || null,
            category_id: categoryId || null,
            price,
            compare_at_price: compareAtPrice,
            status,
            is_featured: formData.get("is_featured") === "on",
            requires_shipping: formData.get("requires_shipping") === "on",
        })
        .eq("id", productId)
        .select("id")
        .maybeSingle();

    if (error) {
        if (error.code === "23505") throw new Error("That product URL slug or SKU is already in use.");
        throw new Error(`Could not update product: ${error.message}`);
    }
    if (!updatedProduct) throw new Error("Product could not be found or was not updated.");

    revalidatePath("/admin/shop/products");
    revalidatePath(`/admin/shop/products/${productId}/edit`);
    revalidateShopPages();

    redirect(`/admin/shop/products/${productId}/edit?productSaved=1`);
}

export async function saveProductVariant(productId: string, formData: FormData) {
    await requireRole(["admin"]);
    const supabase = await createClient();
    const variantId = textValue(formData, "variant_id");
    const name = textValue(formData, "variant_name");
    const sku = textValue(formData, "variant_sku");
    const rawAttributes = textValue(formData, "attributes");
    const priceText = textValue(formData, "variant_price");
    const sortOrderText = textValue(formData, "variant_sort_order");
    const sortOrder = sortOrderText ? Number(sortOrderText) : Number.NaN;
    let attributes: Record<string, string>;
    try {
        if (!rawAttributes) throw new Error();
        const parsed: unknown = JSON.parse(rawAttributes);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
        const normalized = Object.create(null) as Record<string, string>;
        for (const [key, item] of Object.entries(parsed)) {
            if (!key.trim() || key.length > 80 || typeof item !== "string" || !item.trim() || item.length > 120) throw new Error();
            const normalizedKey = key.trim();
            if (Object.hasOwn(normalized, normalizedKey)) throw new Error();
            normalized[normalizedKey] = item.trim();
        }
        attributes = normalized;
    } catch {
        throw new Error('Attributes must be a JSON object of text pairs, for example {"Size":"Small"}.');
    }
    const price = priceText ? Number(priceText) : null;
    if (!isProductId(productId) || !name || name.length > 160 || !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 100000 || (price !== null && (!Number.isFinite(price) || price < 0 || price > Number.MAX_SAFE_INTEGER)) || sku.length > 100 || rawAttributes.length > 10000) {
        throw new Error("Enter a variant name, valid optional price, and whole number sort order.");
    }
    if (variantId && !isProductId(variantId)) throw new Error("Invalid variant ID.");
    const { data: product, error: productError } = await supabase.from("products").select("id").eq("id", productId).maybeSingle();
    if (productError || !product) throw new Error("Product could not be found.");
    if (variantId) {
        const { data: owned, error: ownerError } = await supabase.from("product_variants").select("id").eq("id", variantId).eq("product_id", productId).maybeSingle();
        if (ownerError || !owned) throw new Error("Variant does not belong to this product.");
    }
    if (sku) {
        const { data: skus, error: skuError } = await supabase.from("product_variants").select("id,sku").not("sku", "is", null);
        if (skuError) throw new Error("Could not validate variant SKU uniqueness.");
        if ((skus ?? []).some((row) => row.id !== variantId && row.sku?.trim().toLowerCase() === sku.toLowerCase())) {
            throw new Error("That SKU is already assigned to another variant (SKUs are case-insensitive).");
        }
    }
    const { data: existingVariants, error: attributesError } = await supabase.from("product_variants").select("id,attributes").eq("product_id", productId);
    if (attributesError) throw new Error("Could not validate variant attribute combinations.");
    const attributesKey = normalizedAttributes(attributes);
    if ((existingVariants ?? []).some((row) => {
        if (row.id === variantId || !row.attributes || typeof row.attributes !== "object" || Array.isArray(row.attributes)) return false;
        const pairs = Object.entries(row.attributes).filter((entry): entry is [string, string] => typeof entry[1] === "string");
        return normalizedAttributes(Object.fromEntries(pairs)) === attributesKey;
    })) {
        throw new Error("This attribute combination already exists for the product.");
    }
    const payload = { name, sku: sku || null, attributes, price, sort_order: sortOrder, is_active: formData.get("variant_active") === "on" };
    if (variantId) {
        const { data: updated, error } = await supabase.from("product_variants").update(payload).eq("id", variantId).eq("product_id", productId).select("id").maybeSingle();
        if (error) {
            if (error.code === "23505") throw new Error(error.message.includes("sku_unique_ci") ? "That SKU is already in use (SKUs are case-insensitive)." : "This attribute combination already exists for the product.");
            throw new Error(`Could not save variant: ${error.message}`);
        }
        if (!updated) throw new Error("Variant could not be found or was not updated.");
    } else {
        const { error } = await supabase.from("product_variants").insert({ ...payload, product_id: productId });
        if (error) {
            if (error.code === "23505") throw new Error(error.message.includes("sku_unique_ci") ? "That SKU is already in use (SKUs are case-insensitive)." : "This attribute combination already exists for the product.");
            throw new Error(`Could not create variant: ${error.message}`);
        }
    }
    revalidatePath(`/admin/shop/products/${productId}/edit`);
    revalidateShopPages();
    redirect(`/admin/shop/products/${productId}/edit?variantSaved=1`);
}

export async function adjustProductInventory(productId: string, formData: FormData) {
    await requireRole(["admin"]);
    const variantId = textValue(formData, "variant_id") || null;
    const quantityText = textValue(formData, "quantity_change");
    const quantityChange = quantityText ? Number(quantityText) : Number.NaN;
    const reason = textValue(formData, "reason");
    if (!isProductId(productId) || (variantId !== null && !isProductId(variantId)) || !Number.isSafeInteger(quantityChange) || quantityChange === 0 || Math.abs(quantityChange) > 1000000 || !reason || reason.length > 500) {
        throw new Error("Enter a nonzero whole number adjustment and a reason of at most 500 characters.");
    }
    const supabase = await createClient();
    const { data: resultingQuantity, error } = await supabase.rpc("admin_adjust_product_inventory", {
        p_product_id: productId,
        p_variant_id: variantId,
        p_quantity_change: quantityChange,
        p_reason: reason,
    });
    if (error) throw new Error(`Inventory adjustment failed: ${error.message}`);
    if (!Number.isSafeInteger(resultingQuantity) || resultingQuantity < 0) throw new Error("The inventory service returned an invalid quantity.");
    revalidatePath(`/admin/shop/products/${productId}/edit`);
    revalidatePath("/admin/shop/inventory");
    revalidateShopPages();
    redirect(`/admin/shop/products/${productId}/edit?stockUpdated=${resultingQuantity}&stockOwner=${encodeURIComponent(variantId ?? "product")}`);
}



export async function saveProductImage(
    productId: string,
    storagePath: string,
    altText: string,
) {
    await requireRole(["admin"]);

    const supabase = await createClient();

    if (
        !isProductId(productId) || typeof storagePath !== "string" || typeof altText !== "string" || altText.length > 500 ||
        !storagePath.startsWith(`products/${productId}/`) ||
        storagePath.includes("..")
    ) {
        throw new Error("Invalid product image location.");
    }

    const { data: product, error: productError } = await supabase
        .from("products")
        .select("id")
        .eq("id", productId)
        .maybeSingle();

    if (productError || !product) {
        throw new Error("Could not verify the selected product.");
    }

    const { data: existingImages, error: imagesError } = await supabase
        .from("product_images")
        .select("id, is_primary, sort_order")
        .eq("product_id", productId)
        .order("sort_order", { ascending: false });

    if (imagesError) {
        throw new Error(`Could not load existing images: ${imagesError.message}`);
    }

    const images = existingImages ?? [];

    const nextSortOrder =
        images.length > 0
            ? Math.max(...images.map((image) => image.sort_order)) + 1
            : 0;

    const isFirstPrimary =
        images.length === 0 && !images.some((image) => image.is_primary);

    const { data: publicUrlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(storagePath);

    const { error: insertError } = await supabase
        .from("product_images")
        .insert({
            product_id: productId,
            image_url: publicUrlData.publicUrl,
            alt_text: altText.trim() || null,
            is_primary: isFirstPrimary,
            sort_order: nextSortOrder,
        });

    if (insertError) {
        throw new Error(`Could not save product image: ${insertError.message}`);
    }

    revalidatePath("/admin/shop/products");
    revalidatePath(`/admin/shop/products/${productId}/edit`);
    revalidatePath("/[locale]/shop", "page");
    revalidatePath("/[locale]/shop/[slug]", "page");

    return { success: true };
}

function isSafeImageId(value: unknown): value is string {
    return (
        typeof value === "string" &&
        /^[A-Za-z0-9_-]{1,128}$/.test(value)
    );
}

function revalidateProductImages(productId: string) {
    revalidatePath("/admin/shop/products");
    revalidatePath(`/admin/shop/products/${productId}/edit`);
    revalidatePath("/[locale]/shop", "page");
    revalidatePath("/[locale]/shop/[slug]", "page");
}

export async function setProductImagePrimary(
    productId: string,
    imageId: string,
) {
    await requireRole(["admin"]);

    if (!isSafeImageId(productId) || !isSafeImageId(imageId)) {
        throw new Error("Invalid product or image ID.");
    }

    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_set_product_primary_image", {
        p_product_id: productId,
        p_image_id: imageId,
    });

    if (error) {
        throw new Error(`Could not set the primary image: ${error.message}`);
    }

    revalidateProductImages(productId);
    return { success: true };
}

export async function reorderProductImages(
    productId: string,
    imageIds: string[],
) {
    await requireRole(["admin"]);

    if (
        !isSafeImageId(productId) ||
        !Array.isArray(imageIds) ||
        imageIds.some((imageId) => !isSafeImageId(imageId)) ||
        new Set(imageIds).size !== imageIds.length
    ) {
        throw new Error("Invalid product image order.");
    }

    const supabase = await createClient();
    const { error } = await supabase.rpc("admin_reorder_product_images", {
        p_product_id: productId,
        p_image_ids: imageIds,
    });

    if (error) {
        throw new Error(`Could not save the image order: ${error.message}`);
    }

    revalidateProductImages(productId);
    return { success: true };
}

function getProductImageStoragePath(imageUrl: string, productId: string) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl) return null;

    try {
        const expectedOrigin = new URL(supabaseUrl).origin;
        const url = new URL(imageUrl);
        const prefix = "/storage/v1/object/public/product-images/";

        if (
            url.origin !== expectedOrigin ||
            url.search ||
            url.hash ||
            !url.pathname.startsWith(prefix)
        ) {
            return null;
        }

        const storagePath = decodeURIComponent(url.pathname.slice(prefix.length));
        const segments = storagePath.split("/");

        if (
            !storagePath.startsWith(`products/${productId}/`) ||
            segments.some((segment) => !segment || segment === "." || segment === "..") ||
            storagePath.includes("\\")
        ) {
            return null;
        }

        return storagePath;
    } catch {
        return null;
    }
}

export async function deleteProductImage(
    productId: string,
    imageId: string,
) {
    await requireRole(["admin"]);

    if (!isSafeImageId(productId) || !isSafeImageId(imageId)) {
        throw new Error("Invalid product or image ID.");
    }

    const supabase = await createClient();
    const { data: imageUrl, error } = await supabase.rpc(
        "admin_delete_product_image",
        {
            p_product_id: productId,
            p_image_id: imageId,
        },
    );

    if (error) {
        throw new Error(`Could not delete the product image: ${error.message}`);
    }

    revalidateProductImages(productId);

    const storagePath = imageUrl
        ? getProductImageStoragePath(imageUrl, productId)
        : null;

    if (!storagePath) {
        return {
            success: true,
            warning:
                "Image metadata was removed, but its Storage object could not be safely identified for cleanup.",
        };
    }

    const { error: storageError } = await supabase.storage
        .from("product-images")
        .remove([storagePath]);

    if (storageError) {
        return {
            success: true,
            warning:
                "Image metadata was removed, but Storage cleanup failed. Check the product-images bucket delete policy.",
        };
    }

    return { success: true };
}
