
"use client"

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { Trash2 } from "lucide-react"
import { Container } from "@/components/site/container"
import { formatCurrency } from "@/lib/shop-data"
import { useCart } from "@/lib/cart"
import { useLocale, useTranslations } from "next-intl"

export default function CartPage() {
    const t = useTranslations("cart")
    const shopT = useTranslations("shop")
    const locale = useLocale()
    const cart = useCart()

    if (!cart.hydrated) {
        return (
            <Container className="py-24 text-center">
                <p className="text-muted-foreground">{t("loading")}</p>
            </Container>
        )
    }

    if (cart.items.length === 0) {
        return (
            <Container className="py-24 text-center">
                <h1 className="text-4xl font-extrabold">{t("emptyTitle")}</h1>
                <p className="mt-3 text-muted-foreground">
                    {t("emptyDescription")}
                </p>
                <Link
                    href="/shop"
                    className="mt-6 inline-block rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground"
                >
                    {t("browseShop")}
                </Link>
            </Container>
        )
    }

    return (
        <Container className="grid gap-10 py-16 lg:grid-cols-[1fr_360px]">
            <div>
                <h1 className="text-3xl font-extrabold sm:text-4xl">{t("title")}</h1>

                <ul className="mt-8 divide-y divide-border">
                    {cart.items.map((item) => {
                        const maxQuantity = Math.max(
                            0,
                            Math.min(20, item.stock)
                        )

                        return (
                            <li
                                key={item.key}
                                className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 py-5 sm:grid-cols-[80px_minmax(0,1fr)_auto] sm:gap-4"
                            >
                                <Link
                                    href={`/shop/${item.slug}`}
                                    className="relative block aspect-square overflow-hidden rounded-xl bg-muted"
                                >
                                    {item.image ? <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" /> : <span className="grid h-full place-items-center text-xs text-muted-foreground">{shopT("imageUnavailable")}</span>}
                                </Link>

                                <div className="min-w-0">
                                    <Link
                                        href={`/shop/${item.slug}`}
                                        className="font-semibold hover:text-primary"
                                    >
                                        {item.name}
                                    </Link>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {formatCurrency(item.unit_price, item.currency, locale)}
                                    </p>

                                    {item.variant_name && <p className="text-xs text-muted-foreground">{item.variant_name}</p>}
                                    {item.variant_sku && <p className="text-xs text-muted-foreground">{shopT("sku")}: {item.variant_sku}</p>}

                                    {Object.entries(item.options).map(([name, value]) => (
                                        <p key={name} className="text-xs text-muted-foreground">
                                            {(shopT.has(`options.${name.toLowerCase()}`) ? shopT(`options.${name.toLowerCase()}`) : name)}:{" "}
                                            {shopT.has(`options.values.${value.toLowerCase()}`) ? shopT(`options.values.${value.toLowerCase()}`) : value}
                                        </p>
                                    ))}
                                    {item.stock < 1 && <p className="text-xs text-destructive">{t("unavailable")}</p>}

                                    <label htmlFor={`quantity-${item.key}`} className="sr-only">
                                        {t("quantityFor", { name: item.name })}
                                    </label>

                                    <Input
                                        id={`quantity-${item.key}`}
                                        type="number"
                                        min={1}
                                        max={maxQuantity}
                                        disabled={maxQuantity < 1}
                                        step={1}
                                        value={item.quantity}
                                        onChange={(event) =>
                                            cart.setQty(item.key, Number(event.target.value) || 1)
                                        }
                                        className="mt-2 w-20 rounded-lg border border-input bg-background px-2 py-1"
                                    />
                                </div>

                                <div className="flex flex-col items-end gap-3">
                                    <p className="font-semibold">
                                        {formatCurrency(item.unit_price * item.quantity, item.currency, locale)}
                                    </p>

                                    <Button
                                        type="button"
                                        onClick={() => cart.remove(item.key)}
                                        aria-label={t("removeItem", { name: item.name })}
                                        className="grid h-10 w-10 place-items-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-destructive"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </Button>
                                </div>
                            </li>
                        )
                    })}
                </ul>

                <Button
                    type="button"
                    onClick={cart.clear}
                    className="mt-5 text-sm text-muted-foreground underline hover:text-destructive"
                >
                    {t("clear")}
                </Button>
            </div>

            <aside className="h-fit rounded-3xl border border-border bg-card p-6">
                <h2 className="text-xl font-bold">{t("summary")}</h2>

                <div className="mt-5 flex justify-between text-lg font-bold">
                    <span>{t("total")}</span>
                    <span>{Object.entries(cart.totalsByCurrency).map(([currency, amount]) => formatCurrency(amount, currency, locale)).join(" · ")}</span>
                </div>

                <p className="mt-3 text-sm text-muted-foreground">
                    {t("deliveryNote")}
                </p>

                <Link
                    href="/checkout"
                    className="mt-6 block rounded-full bg-primary py-3 text-center font-semibold text-primary-foreground transition hover:opacity-90"
                >
                    {t("checkout")}
                </Link>

                <Link
                    href="/shop"
                    className="mt-4 block text-center text-sm text-muted-foreground hover:text-primary"
                >
                    {t("continueShopping")}
                </Link>
            </aside>
        </Container>
    )
}
