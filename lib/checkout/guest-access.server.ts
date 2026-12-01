import "server-only"

import { createHash } from "node:crypto"
import { cookies } from "next/headers"

import { checkoutId, checkoutSecret } from "./validation"

const cookieName = (id: string) => `fk-order-${checkoutId.parse(id).toLowerCase()}`

// The browser retains the attempt secret for retries. The order cookie carries
// a separate, domain-specific capability that never appears in a URL.
export function guestOrderToken(attemptSecret: string) {
    return createHash("sha256").update("fk-guest-order-v1:").update(attemptSecret).digest("hex")
}

export async function rememberGuestOrder(id: string, token: string) {
    const name = cookieName(id)
    const store = await cookies()
    if (store.get(name)?.value === token) return

    store.set(name, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
    })
}

export async function readGuestOrder(id: string) {
    const token = (await cookies()).get(cookieName(id))?.value
    return checkoutSecret.safeParse(token).data
}
