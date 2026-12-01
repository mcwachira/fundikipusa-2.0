"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Link, useRouter } from "@/i18n/navigation"
import { useLocale, useTranslations } from "next-intl"
import { useState } from "react"
import { formatCurrency, type Product } from "@/lib/shop-data"
import { useCart } from "@/lib/cart"

export function ProductDetailsClient({ product }: { product: Product }) {
  const t = useTranslations("shop")
  const locale = useLocale()
  const router = useRouter()
  const cart = useCart()
  const variants = product.variants ?? []
  const [options, setOptions] = useState<Record<string, string>>({})
  const [quantity, setQuantity] = useState(1)

  const selectedVariant = options.__variant_id
    ? variants.find((variant) => variant.id === options.__variant_id)
    : variants.some((variant) => Object.keys(variant.attributes).length === 0)
      ? undefined
      : variants.find((variant) =>
    Object.keys(variant.attributes).length === Object.keys(options).length &&
    Object.entries(variant.attributes).every(([key, value]) => options[key] === value)
  )

  const optionGroups = variants.some((variant) => Object.keys(variant.attributes).length === 0) ? [] : product.options
  const needsVariant = variants.length > 0
  const chosen = needsVariant ? selectedVariant : undefined
  const stock = needsVariant ? chosen?.stock ?? 0 : product.stock
  const price = chosen?.price ?? product.price_kes
  const variantInCart = cart.items.filter((item) => item.product_id === product.id && item.variant_id === (chosen?.id ?? null)).reduce((sum, item) => sum + item.quantity, 0)
  const maxQuantity = Math.min(20, Math.max(0, stock - variantInCart))
  const soldOut = needsVariant ? (chosen ? stock < 1 : variants.every((variant) => variant.stock < 1)) : stock < 1
  const unavailable = chosen || !needsVariant ? maxQuantity < 1 : false

  const safeQuantity = Math.max(1, Math.min(quantity, maxQuantity || 1))

  function chooseOption(name: string, value: string) {
    setOptions((current) => {
      const next = { ...current, [name]: value }
      // Drop downstream choices that no longer form a real variant.
      for (const key of Object.keys(next)) {
        if (key === name) continue
        const possible = variants.some((variant) => Object.entries(next).every(([selectedKey, selectedValue]) => selectedKey === key || variant.attributes[selectedKey] === selectedValue))
        if (!possible) delete next[key]
      }
      return next
    })
    setQuantity(1)
  }

  function addProduct() {
    if (soldOut || unavailable || (needsVariant && !chosen) || !cart.hydrated) return
    if (cart.add({
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      variant_id: chosen?.id ?? null,
      variant_name: chosen?.name ?? null,
      variant_sku: chosen?.sku ?? null,
      unit_price: price,
      currency: product.currency,
      image: product.image,
      stock,
      quantity: safeQuantity,
      options: chosen?.attributes ?? {},
    })) router.push("/cart")
  }

  const translateOrRaw = (key: string, value: string) => {
    const path = `options.${key.toLowerCase()}`
    return t.has(path) ? t(path) : value
  }
  const translateValueOrRaw = (value: string) => {
    const path = `options.values.${value.toLowerCase()}`
    return t.has(path) ? t(path) : value
  }

  return (
    <div>
      <Link href="/shop" className="text-sm text-muted-foreground hover:text-primary">&larr; {t("backToShop")}</Link>
      <p className="mt-6 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{product.category}</p>
      <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{product.name}</h1>
      <p className="mt-4 text-2xl font-bold text-primary">{formatCurrency(price, product.currency, locale)}</p>
      {chosen?.sku && <p className="mt-1 text-sm text-muted-foreground">{t("sku")}: {chosen.sku}</p>}
      <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{product.description}</p>
      <p className="mt-5 text-sm text-muted-foreground">
        {soldOut ? t("status.currentlySoldOut") : unavailable ? t("status.stockInCart") : t("status.stockAvailable", { count: needsVariant && !chosen ? variants.reduce((sum, item) => sum + item.stock, 0) : stock - variantInCart })}
      </p>

      {optionGroups.map((option) => (
        <div key={option.name} className="mt-6">
          <p className="text-sm font-semibold">{translateOrRaw(option.name, option.name)}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {option.values.map((value) => {
              const selected = options[option.name] === value
              const available = variants.some((variant) => variant.stock > 0 && variant.attributes[option.name] === value && Object.entries(options).every(([key, selectedValue]) => key === option.name || variant.attributes[key] === selectedValue))
              return <Button key={value} type="button" aria-pressed={selected} disabled={!available} onClick={() => chooseOption(option.name, value)} className={`rounded-full border px-4 py-2 text-sm transition ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"}`}>
                {translateValueOrRaw(value)}
              </Button>
            })}
          </div>
        </div>
      ))}

      {needsVariant && optionGroups.length === 0 && <div className="mt-6 flex flex-wrap gap-2" aria-label={t("selectVariant")}>
        {variants.map((variant) => <Button key={variant.id} type="button" aria-pressed={chosen?.id === variant.id} disabled={variant.stock < 1} onClick={() => { setOptions({ __variant_id: variant.id }); setQuantity(1) }}>{variant.name}</Button>)}
      </div>}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="product-quantity">{t("quantity")}</label>
        <Input id="product-quantity" type="number" min={1} max={maxQuantity || 1} step={1} disabled={soldOut || unavailable || (needsVariant && !chosen) || !cart.hydrated} value={safeQuantity} onChange={(event) => setQuantity(Math.max(1, Math.min(maxQuantity || 1, Math.floor(Number(event.target.value) || 1))))} className="w-24" />
        <Button type="button" disabled={soldOut || unavailable || (needsVariant && !chosen) || !cart.hydrated} onClick={addProduct} className="rounded-full px-8 py-3">
          {soldOut ? t("status.soldOut") : unavailable ? t("status.maximumInCart") : needsVariant && !chosen ? t("status.chooseOption", { option: optionGroups[0]?.name ?? t("selectVariant") }) : !cart.hydrated ? t("status.loadingCart") : t("status.addToCart")}
        </Button>
      </div>
      <p className="mt-5 text-sm text-muted-foreground">{t("purchaseNote")}</p>
    </div>
  )
}
