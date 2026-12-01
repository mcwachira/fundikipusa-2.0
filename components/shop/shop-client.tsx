
"use client"

import { NativeSelect } from "@/components/ui/native-select";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { Search } from "lucide-react"
import { Container } from "@/components/site/container"
import { PageHero } from "@/components/site/page-hero"
import type { Category, Product } from "@/lib/shop-data"
import { formatCurrency } from "@/lib/shop-data"
import { useCart } from "@/lib/cart"

type ShopClientProps = {
  categories: Category[]
  products: Product[]
}

export function ShopClient({
                             categories,
                             products,
                           }: ShopClientProps) {
  const t = useTranslations("shop")
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const cart = useCart()

  const categoryParam = searchParams.get("category") ?? ""
  const query = (searchParams.get("q") ?? "").slice(0, 80)
  const sortParam = searchParams.get("sort") ?? "new"

  const sort = ["new", "price-asc", "price-desc"].includes(sortParam)
      ? sortParam
      : "new"

  const activeCategory = categories.find(
      (item) => item.slug === categoryParam
  )

  const category = activeCategory?.slug ?? ""

  let rows = products.filter((product) => {
    const matchesCategory =
        !activeCategory || product.category === activeCategory.name

    const matchesSearch =
        !query.trim() ||
        `${product.name} ${product.description}`
            .toLowerCase()
            .includes(query.trim().toLowerCase())

    return product.image !== "" && matchesCategory && matchesSearch
  })

  if (sort === "price-asc") {
    rows = [...rows].sort((a, b) => a.price_kes - b.price_kes)
  } else if (sort === "price-desc") {
    rows = [...rows].sort((a, b) => b.price_kes - a.price_kes)
  } else {
    rows = [...rows].sort(
        (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
    )
  }

  function updateSearch(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())

    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }

    const search = params.toString()

    router.replace(search ? `${pathname}?${search}` : pathname, {
      scroll: false,
    })
  }

  const chip = (active: boolean) =>
      `rounded-full border px-4 py-2 text-sm font-semibold transition ${
          active
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border hover:bg-muted"
      }`

  return (
      <>
        <PageHero
            title={t("title")}
            subtitle={t("description")}
        />

        <Container className="pt-10">
          <div className="flex flex-wrap gap-2">
            <Link
                href={{
                  pathname: "/shop",
                  query: {
                    q: query || undefined,
                    sort,
                  },
                }}
                aria-current={!activeCategory ? "page" : undefined}
                className={chip(!activeCategory)}
            >
              {t("allCategories")}
            </Link>

            {categories.map((item) => (
                <Link
                    key={item.id}
                    href={{
                      pathname: "/shop",
                      query: {
                        category: item.slug,
                        q: query || undefined,
                        sort,
                      },
                    }}
                    aria-current={category === item.slug ? "page" : undefined}
                    className={chip(category === item.slug)}
                >
                  {item.name}
                </Link>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
            <label className="relative">
              <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                  aria-label={t("searchLabel")}
                  value={query}
                  placeholder={t("searchPlaceholder")}
                  maxLength={80}
                  onChange={(event) => updateSearch("q", event.target.value)}
                  className="w-full rounded-full border border-input bg-background py-2 pr-4 pl-9"
              />
            </label>

            <NativeSelect
                value={sort}
                onChange={(event) => updateSearch("sort", event.target.value)}
                className="rounded-full border border-input bg-background px-4 py-2"
                aria-label={t("sortLabel")}
            >
              <option value="new">{t("sort.newest")}</option>
              <option value="price-asc">{t("sort.priceAscending")}</option>
              <option value="price-desc">{t("sort.priceDescending")}</option>
            </NativeSelect>
          </div>
        </Container>

        <Container className="grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {rows.map((product) => {
            const quantityInCart = cart.items
                .filter((item) => item.product_id === product.id)
                .reduce((total, item) => total + item.quantity, 0)

            const unavailable = product.stock - quantityInCart < 1

            return (
                <div
                    key={product.id}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card"
                >
                  <Link
                      href={`/shop/${product.slug}`}
                      className="relative aspect-square overflow-hidden bg-muted"
                  >
                    <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {product.category}
                    </p>

                    <Link
                        href={`/shop/${product.slug}`}
                        className="font-display text-lg font-bold"
                    >
                      {product.name}
                    </Link>

                    <p className="mt-1 font-semibold text-primary">
                      {formatCurrency(product.price_kes, product.currency, locale)}
                    </p>

                    {product.options.length > 0 ? (
                        <Link
                            href={`/shop/${product.slug}`}
                            className="mt-4 rounded-full bg-secondary py-2 text-center font-semibold text-secondary-foreground hover:opacity-90"
                        >
                          {product.stock < 1
                              ? t("status.soldOut")
                              : unavailable
                                  ? t("status.maximumInCart")
                                  : t("status.chooseOptions")}
                        </Link>
                    ) : (
                        <Button
                            type="button"
                            disabled={unavailable || !cart.hydrated}
                            onClick={() =>
                                cart.add({
                                  product_id: product.id,
                                  slug: product.slug,
                                  name: product.name,
                                  variant_id: null,
                                  variant_name: null,
                                  variant_sku: null,
                                  unit_price: product.price_kes,
                                  currency: product.currency,
                                  image: product.image,
                                  stock: product.stock,
                                  quantity: 1,
                                  options: {},
                                })
                            }
                            className="mt-4 rounded-full bg-secondary py-2 font-semibold text-secondary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {product.stock < 1
                              ? t("status.soldOut")
                              : unavailable
                                  ? t("status.maximumInCart")
                                  : t("status.addToCart")}
                        </Button>
                    )}
                  </div>
                </div>
            )
          })}

          {rows.length === 0 && (
              <p className="col-span-full py-16 text-center text-muted-foreground">
                {t("noResults")}
              </p>
          )}
        </Container>
      </>
  )
}
