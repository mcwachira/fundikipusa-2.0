import "server-only"

import { readGuestOrder } from "@/lib/checkout/guest-access.server"
import { checkoutConfirmation, checkoutId } from "@/lib/checkout/validation"
import { createClient } from "@/lib/supabase/server"

export async function getCheckoutConfirmation(id: string) {
    if (!checkoutId.safeParse(id).success) return null

    const supabase = await createClient()
    const token = await readGuestOrder(id)
    const { data, error } = await supabase.rpc("get_checkout_confirmation", {
        p_order_id: id,
        ...(token ? { p_guest_token: token } : {}),
    })
    if (error) throw new Error("Unable to load order confirmation.")
    if (data === null) return null

    const confirmation = checkoutConfirmation.safeParse(data)
    if (!confirmation.success) throw new Error("Unable to load order confirmation.")
    return confirmation.data
}
