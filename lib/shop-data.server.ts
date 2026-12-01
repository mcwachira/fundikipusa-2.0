
import "server-only"

import { createClient } from "@/lib/supabase/server"
import type { Category, Product, ProductOption, ShopVariant } from "@/lib/shop-data"

type Locale = "en" | "de"

export type ShopProductImage = {
    id: string
    image_url: string
    alt_text: string | null
    is_primary: boolean
    sort_order: number
}

export type ShopProduct = Product & {
    images: ShopProductImage[]
}

type JsonRecord = Record<string, unknown>

function isRecord(value: unknown): value is JsonRecord {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

function getRecord(value: unknown): JsonRecord {
    return isRecord(value) ? value : {}
}

function getGermanCategoryName(slug: string, fallback: string) {
    const translations: Record<string, string> = {
        watches: "Uhren",
        "handmade-products": "Handgefertigte Produkte",
        accessories: "Accessoires",
    }

    return translations[slug] ?? fallback
}

function getTranslation(
    metadata: unknown,
    locale: Locale,
    field: "name" | "description",
    fallback: string,
) {
    if (locale === "en") return fallback

    const translations = getRecord(getRecord(metadata).translations)
    const german = getRecord(translations.de)
    const translated = german[field]

    return typeof translated === "string" && translated.trim()
        ? translated
        : fallback
}

function getVariantOptions(
    variants: Array<{
        attributes: unknown
        sort_order: number
    }>,
): ProductOption[] {
    const optionValues = new Map<string, Set<string>>()

    for (const variant of variants) {
        const attributes = getRecord(variant.attributes)

        for (const [name, rawValue] of Object.entries(attributes)) {
            if (typeof rawValue !== "string" || !rawValue.trim()) continue

            if (!optionValues.has(name)) {
                optionValues.set(name, new Set())
            }

            optionValues.get(name)!.add(rawValue)
        }
    }

    return Array.from(optionValues.entries()).map(([name, values]) => ({
        name,
        values: Array.from(values),
    }))
}

export async function getShopData(locale: Locale) {
    const supabase = await createClient()

    const [
        { data: categoryRows, error: categoryError },
        { data: productRows, error: productError },
        { data: imageRows, error: imageError },
        { data: variantRows, error: variantError },
        { data: stockRows, error: stockError },
    ] = await Promise.all([
        supabase
            .from("categories")
            .select("*")
            .eq("is_active", true)
            .order("sort_order"),

        supabase
            .from("products")
            .select("*")
            .eq("status", "active")
            .order("created_at", { ascending: false }),

        supabase
            .from("product_images")
            .select("*")
            .order("sort_order"),

        supabase
            .from("product_variants")
            .select("*")
            .order("sort_order"),

        supabase.rpc("get_public_product_inventory"),
    ])

    if (categoryError) {
        throw new Error("Unable to load shop categories.")
    }

    if (productError) {
        throw new Error("Unable to load shop products.")
    }

    if (imageError) {
        throw new Error("Unable to load product images.")
    }

    if (variantError) {
        throw new Error("Unable to load product variants.")
    }

    if (stockError) {
        throw new Error("Unable to load product stock.")
    }

    const categories: Category[] = (categoryRows ?? []).map((category) => ({
        id: category.id,
        slug: category.slug,
        name:
            locale === "de"
                ? getGermanCategoryName(category.slug, category.name)
                : category.name,
    }))

    const categoryMap = new Map(
        categories.map((category) => [category.id, category]),
    )

    const inventoryByProduct = new Map<string, Array<{ variant_id: string | null; quantity: number }>>()
    for (const row of stockRows ?? []) {
        const entries = inventoryByProduct.get(row.product_id) ?? []
        entries.push({ variant_id: row.variant_id, quantity: Number(row.quantity) })
        inventoryByProduct.set(row.product_id, entries)
    }

    const products: ShopProduct[] = (productRows ?? []).map((product) => {
            const images = (imageRows ?? [])
                .filter((image) => image.product_id === product.id)
                .sort(
                    (a, b) =>
                        a.sort_order - b.sort_order ||
                        a.created_at.localeCompare(b.created_at) ||
                        a.id.localeCompare(b.id),
                )
            const primaryImage =
                images.find((image) => image.is_primary) ?? images[0]

            const productVariants = (variantRows ?? []).filter(
                (variant) => variant.product_id === product.id,
            )
            const variants = productVariants.filter((variant) => variant.is_active)
            const inventory = inventoryByProduct.get(product.id) ?? []
            const loadedVariants: ShopVariant[] = variants.map((variant) => {
                const attributes: Record<string, string> = {}
                for (const [name, value] of Object.entries(getRecord(variant.attributes))) {
                    if (typeof value === "string" && value.trim()) attributes[name] = value
                }
                return {
                    id: variant.id,
                    name: variant.name,
                    sku: variant.sku,
                    attributes,
                    price: variant.price,
                    is_active: variant.is_active,
                    stock: inventory
                        .filter((entry) => entry.variant_id === variant.id)
                        .reduce((sum, entry) => sum + entry.quantity, 0),
                }
            })
            const hasVariants = productVariants.length > 0
            const productStock = hasVariants
                ? 0
                : inventory
                    .filter((entry) => entry.variant_id === null)
                    .reduce((sum, entry) => sum + entry.quantity, 0)

            const category = product.category_id
                ? categoryMap.get(product.category_id)
                : undefined

            const metadata = product.metadata

            const name = getTranslation(
                metadata,
                locale,
                "name",
                product.name,
            )

            const description = getTranslation(
                metadata,
                locale,
                "description",
                product.description ?? product.short_description ?? "",
            )

            return {
                id: product.id,
                slug: product.slug,
                name,
                description,
                price_kes: product.price,
                currency: product.currency,
                image: primaryImage?.image_url ?? "",
                images: images.map((image) => ({
                    id: image.id,
                    image_url: image.image_url,
                    alt_text: image.alt_text,
                    is_primary: image.is_primary,
                    sort_order: image.sort_order,
                })),
                stock: hasVariants ? loadedVariants.reduce((sum, variant) => sum + variant.stock, 0) : productStock,
                category: category?.name ?? "",
                options: getVariantOptions(variants),
                variants: loadedVariants,
                created_at: product.created_at,
            }
        })

    return { categories, products }
}

export async function getShopProduct(slug: string, locale: Locale) {
    const { products } = await getShopData(locale)

    return products.find((product) => product.slug === slug) ?? null
}
