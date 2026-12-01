
"use client"

import { useRef, useState, type FormEvent } from "react"
import { submitCheckout } from "./actions"
import { Link, useRouter } from "@/i18n/navigation"
import { Container } from "@/components/site/container"
import { formatCurrency } from "@/lib/shop-data"
import { useCart } from "@/lib/cart"
import { useLocale, useTranslations } from "next-intl"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

type CheckoutAttempt = { key: string; secret: string }
type CheckoutError = Extract<Awaited<ReturnType<typeof submitCheckout>>, { error: string }>["error"]

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")
}

function restoreAttempt(storageKey: string): CheckoutAttempt | null {
  const stored = sessionStorage.getItem(storageKey)
  if (!stored) return null
  const attempt = JSON.parse(stored)
  if (typeof attempt?.key !== "string" ||
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(attempt.key) ||
      typeof attempt?.secret !== "string" ||
      !/^[0-9a-f]{64}$/.test(attempt.secret)) return null
  return { key: attempt.key, secret: attempt.secret }
}

export default function CheckoutForm() {
  const t = useTranslations("checkout")
  const locale = useLocale()
  const cart = useCart()
  const router = useRouter()
  const submitting = useRef(false)
  const attempt = useRef<{ fingerprint: string; credentials: CheckoutAttempt } | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<CheckoutError | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    submitting.current = true
    setPending(true)
    setError(null)

    const form = new FormData(event.currentTarget)
    const value = (field: string) => String(form.get(field) ?? "").trim()
    const city = value("city")
    const address = value("address")
    const request = {
      items: cart.items.map(({ product_id, variant_id, quantity }) => ({ product_id, variant_id, quantity }))
        .sort((a, b) => a.product_id.localeCompare(b.product_id) ||
          (a.variant_id ?? "").localeCompare(b.variant_id ?? "")),
      name: value("name"),
      email: value("email").toLowerCase(),
      phone: value("phone").replace(/[\s()-]/g, "").replace(/^(0|254|[+]254)/, "+254"),
      delivery: city || address ? { city, address } : null,
      notes: value("notes") || null,
    }

    let completed = false
    try {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(request)))
      const fingerprint = hex(new Uint8Array(digest))
      const storageKey = `fk-checkout-attempt:${fingerprint}`
      let credentials = attempt.current?.fingerprint === fingerprint
        ? attempt.current.credentials
        : { key: crypto.randomUUID(), secret: hex(crypto.getRandomValues(new Uint8Array(32))) }
      try {
        credentials = restoreAttempt(storageKey) ?? credentials
        sessionStorage.setItem(storageKey, JSON.stringify(credentials))
      } catch {
        // The in-memory credentials still protect retries on this page.
      }
      attempt.current = { fingerprint, credentials }

      const result = await submitCheckout({ ...request, key: credentials.key }, credentials.secret)
      if ("error" in result) {
        setError(result.error)
        return
      }

      completed = true
      cart.clear()
      try { sessionStorage.removeItem(storageKey) } catch { /* navigation can proceed */ }
      router.replace(`/order/${result.orderId}`)
    } catch {
      setError("server")
    } finally {
      if (!completed) {
        submitting.current = false
        setPending(false)
      }
    }
  }

  if (!cart.hydrated) {
    return (
        <Container className="py-24 text-center">{t("loading")}</Container>
    )
  }

  if (cart.items.length === 0) {
    return (
        <Container className="py-24 text-center">
          <h1 className="text-3xl font-bold">{t("emptyTitle")}</h1>
          <Link href="/shop" className="mt-5 inline-block underline">
            {t("returnToShop")}
          </Link>
        </Container>
    )
  }

  return (
      <Container className="grid gap-10 py-16 lg:grid-cols-[1fr_360px]">
        <div>
          <h1 className="text-4xl font-extrabold">{t("title")}</h1>

          <p className="mt-3 text-muted-foreground">
            {t("description")}
          </p>

          <form
              className="mt-8 space-y-6"
              onSubmit={handleSubmit}
          >
            <section className="space-y-4">
              <h2 className="text-xl font-bold">{t("customerDetails")}</h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                      htmlFor="customer-name"
                      className="mb-1 block text-sm font-medium"
                  >
                    {t("fullName")}
                  </label>
                  <Input
                      id="customer-name"
                      name="name"
                      required
                      maxLength={100}
                      autoComplete="name"
                      placeholder={t("namePlaceholder")}
                      className="w-full rounded-xl border border-input bg-background px-4 py-3"
                  />
                </div>

                <div>
                  <label
                      htmlFor="customer-email"
                      className="mb-1 block text-sm font-medium"
                  >
                    {t("email")}
                  </label>
                  <Input
                      id="customer-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      placeholder={t("emailPlaceholder")}
                      className="w-full rounded-xl border border-input bg-background px-4 py-3"
                  />
                </div>

                <div>
                  <label
                      htmlFor="customer-phone"
                      className="mb-1 block text-sm font-medium"
                  >
                    {t("phone")}
                  </label>
                  <Input
                      id="customer-phone"
                      name="phone"
                      type="tel"
                      required
                      maxLength={40}
                      autoComplete="tel"
                      placeholder={t("phonePlaceholder")}
                      className="w-full rounded-xl border border-input bg-background px-4 py-3"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold">{t("deliveryDetails")}</h2>

              <div>
                <label
                    htmlFor="delivery-city"
                    className="mb-1 block text-sm font-medium"
                >
                  {t("townCity")}
                </label>
                <Input
                    id="delivery-city"
                    name="city"
                    maxLength={100}
                    autoComplete="address-level2"
                    placeholder={t("cityPlaceholder")}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3"
                />
              </div>

              <div>
                <label
                    htmlFor="delivery-address"
                    className="mb-1 block text-sm font-medium"
                >
                  {t("deliveryAddress")}
                </label>
                <Textarea
                    id="delivery-address"
                    name="address"
                    maxLength={300}
                    rows={3}
                    autoComplete="street-address"
                    placeholder={t("addressPlaceholder")}
                    className="w-full rounded-xl border border-input bg-background px-4 py-3"
                />
              </div>
            </section>

            <div>
              <label htmlFor="customer-notes" className="mb-1 block text-sm font-medium">
                {t("notes")}
              </label>
              <Textarea id="customer-notes" name="notes" maxLength={500} rows={2} />
            </div>

            <p className="rounded-xl border border-border bg-muted/50 p-4 text-sm">
              {t("paymentPendingNotice")}
            </p>

            {error && <p role="alert" className="text-destructive">{t(`errors.${error}`)}</p>}

            <Button type="submit" disabled={pending} aria-busy={pending} className="w-full rounded-full">
              {t(pending ? "submitting" : "placeOrder")}
            </Button>

            <Link
                href="/cart"
                className="block text-center text-sm text-muted-foreground underline"
            >
              {t("returnToCart")}
            </Link>
          </form>
        </div>

        <aside className="h-fit rounded-3xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold">{t("summary")}</h2>

          <ul className="mt-5 space-y-4">
            {cart.items.map((item) => (
                <li key={item.key} className="flex justify-between gap-4 text-sm">
              <span className="min-w-0">
                <span className="block font-medium">{item.name}</span>
                <span className="text-muted-foreground">
                  {t("quantity", { count: item.quantity })}
                </span>
              </span>

                  <span className="shrink-0 font-semibold">
                {formatCurrency(item.unit_price * item.quantity, item.currency, locale)}
              </span>
                </li>
            ))}
          </ul>

          <div className="mt-5 flex justify-between border-t border-border pt-5 text-lg font-bold">
            <span>{t("estimatedTotal")}</span>
            <span>{Object.entries(cart.totalsByCurrency).map(([currency, amount]) => formatCurrency(amount, currency, locale)).join(" · ")}</span>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            {t("deliveryNote")}
          </p>
        </aside>
      </Container>
  )
}
