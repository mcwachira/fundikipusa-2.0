"use server"

import { allowGuestCheckout } from "@/lib/checkout/guest-rate-limit.server"
import { guestOrderToken, rememberGuestOrder } from "@/lib/checkout/guest-access.server"
import { checkoutReceipt, checkoutRequest, checkoutSecret } from "@/lib/checkout/validation"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

const checkoutErrors = {
    checkout_invalid: "invalid",
    checkout_conflict: "conflict",
    checkout_unavailable: "unavailable",
    checkout_currency: "currency",
    checkout_stock: "stock",
    checkout_delivery: "delivery",
} as const

type CheckoutError =
    | (typeof checkoutErrors)[keyof typeof checkoutErrors]
    | "server"

export async function submitCheckout(
    input: unknown,
    attemptSecret: unknown,
): Promise<{ orderId: string } | { error: CheckoutError }> {
    const secret = checkoutSecret.safeParse(attemptSecret)

    if (!secret.success) {
        return { error: "invalid" }
    }

    const parsed = checkoutRequest.safeParse(input)

    if (!parsed.success) {
        return {
            error: parsed.error.issues.some(
                (issue) => issue.path[0] === "delivery",
            )
                ? "delivery"
                : "invalid",
        }
    }

    try {
        // Check whether this request belongs to a signed-in customer.
        const sessionClient = await createClient()
        const {
            data: { user },
        } = await sessionClient.auth.getUser()

        const token = guestOrderToken(secret.data)

        if (user) {
            // Registered customer:
            // Keep their authenticated JWT so auth.uid() identifies them.
            const { data, error } = await sessionClient
                .rpc("create_checkout_order", {
                    p_request: parsed.data,
                    p_guest_token: token,
                })
                .single()

            if (error || !data) {
                const code = error?.message

                if (code && Object.hasOwn(checkoutErrors, code)) {
                    return {
                        error: checkoutErrors[
                            code as keyof typeof checkoutErrors
                            ],
                    }
                }

                return { error: "server" }
            }

            const receipt = checkoutReceipt.safeParse(data)

            if (!receipt.success || receipt.data.is_guest) {
                return { error: "server" }
            }

            return { orderId: receipt.data.order_id }
        }

        // Guest customer:
        // Rate-limit before using the privileged database client.
        const allowed = await allowGuestCheckout(parsed.data.phone)

        if (!allowed) {
            return { error: "unavailable" }
        }

        // This client is server-only. Its secret key is never sent
        // to the browser. auth.uid() is NULL for this guest request.
        const adminClient = createAdminClient()

        const { data, error } = await adminClient
            .rpc("create_checkout_order", {
                p_request: parsed.data,
                p_guest_token: token,
            })
            .single()

        if (error || !data) {
            const code = error?.message

            if (code && Object.hasOwn(checkoutErrors, code)) {
                return {
                    error: checkoutErrors[
                        code as keyof typeof checkoutErrors
                        ],
                }
            }

            return { error: "server" }
        }

        const receipt = checkoutReceipt.safeParse(data)

        if (!receipt.success || !receipt.data.is_guest) {
            return { error: "server" }
        }

        const { order_id } = receipt.data

        // Store the guest capability in the customer's HttpOnly cookie.
        await rememberGuestOrder(order_id, token)

        return { orderId: order_id }
    } catch {
        // Do not expose database, Redis or secret configuration errors.
        return { error: "server" }
    }
}