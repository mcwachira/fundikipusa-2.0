import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"

import { Link } from "@/i18n/navigation"
import { Container } from "@/components/site/container"
import { checkoutId } from "@/lib/checkout/validation"
import { getCheckoutConfirmation } from "@/lib/orders.server"

type Props = { params: Promise<{ id: string; locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params
    const t = await getTranslations({ locale, namespace: "order" })
    return { title: t("metadata.title"), description: t("metadata.description"), robots: { index: false, follow: false } }
}

export default async function OrderStatusPage({ params }: Props) {
    const { id, locale } = await params
    if (!checkoutId.safeParse(id).success) notFound()

    const order = await getCheckoutConfirmation(id)
    if (!order) notFound()

    const t = await getTranslations({ locale, namespace: "order" })
    const formatter = new Intl.NumberFormat(locale, {
        style: "currency",
        currency: order.currency,
        maximumFractionDigits: 20,
    })
    const money = (value: `${number}`) => formatter.format(value)

    return (
        <Container className="max-w-2xl space-y-6 py-20">
            <h1 className="text-3xl font-extrabold">{t("title")}</h1>
            <dl className="grid gap-4 rounded-2xl border p-5 sm:grid-cols-3">
                <div className="min-w-0">
                    <dt className="text-sm text-muted-foreground">{t("reference")}</dt>
                    <dd className="break-all font-mono font-semibold">{order.order_number}</dd>
                </div>
                <div>
                    <dt className="text-sm text-muted-foreground">{t("orderStatus")}</dt>
                    <dd>{order.status === "pending_payment" ? t("pendingPayment") : t("statusUnavailable")}</dd>
                </div>
                <div>
                    <dt className="text-sm text-muted-foreground">{t("paymentStatus")}</dt>
                    <dd>{order.payment_status === "pending" ? t("paymentPending") : t("statusUnavailable")}</dd>
                </div>
            </dl>
            {order.is_guest && <p>{t("guestAccess")}</p>}
            {order.reservation_status === "released" && <p role="status">{t("reservationExpired")}</p>}
            {order.payment_status === "pending" && <p>{t("paymentNotice")}</p>}
            <section className="rounded-2xl border p-5">
                <h2 className="text-lg font-semibold">{t("items")}</h2>
                <ul className="divide-y">
                    {order.items.map((item) => (
                        <li key={item.id} className="flex justify-between gap-4 py-3">
                            <div className="min-w-0">
                                <p className="font-medium">{item.product_name}</p>
                                {item.variant_name && <p>{item.variant_name}</p>}
                                <p className="text-sm text-muted-foreground">
                                    {t("itemQuantity", { quantity: item.quantity, price: money(item.unit_price) })}
                                </p>
                            </div>
                            <p className="shrink-0">{money(item.line_total)}</p>
                        </li>
                    ))}
                </ul>
                <p className="flex justify-between gap-4 border-t pt-4 font-bold">
                    <span>{t("total")}</span><span>{money(order.grand_total)}</span>
                </p>
            </section>
            {order.delivery && (
                <section className="rounded-2xl border p-5">
                    <h2 className="text-lg font-semibold">{t("delivery")}</h2>
                    <p>{order.delivery.city}</p>
                    <p className="whitespace-pre-line">{order.delivery.address}</p>
                </section>
            )}
            <Link href="/shop" className="inline-block underline">{t("continueShopping")}</Link>
        </Container>
    )
}
