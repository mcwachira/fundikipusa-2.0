import { z } from "zod"

export const checkoutId = z.guid()
export const checkoutSecret = z.string().length(64).regex(/^[0-9a-f]{64}$/)

const phone = z.string().max(40)
    .transform((value) => value.replace(/[\s()-]/g, "").replace(/^(0|254|[+]254)/, "+254"))
    .pipe(z.string().regex(/^\+254[17][0-9]{8}$/))

export const checkoutRequest = z.strictObject({
    key: checkoutId,
    items: z.array(z.strictObject({
        product_id: checkoutId,
        variant_id: checkoutId.nullable(),
        quantity: z.number().int().min(1).max(20),
    })).min(1).max(30),
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
    phone,
    delivery: z.strictObject({
        city: z.string().trim().min(1).max(100),
        address: z.string().trim().min(1).max(300),
    }).nullable(),
    notes: z.string().trim().max(500).nullable(),
}).superRefine(({ items }, context) => {
    const quantities = new Map<string, number>()
    let total = 0
    for (const item of items) {
        const owner = `${item.product_id.toLowerCase()}:${item.variant_id?.toLowerCase() ?? ""}`
        quantities.set(owner, (quantities.get(owner) ?? 0) + item.quantity)
        total += item.quantity
    }
    if (total > 100 || Array.from(quantities.values()).some((quantity) => quantity > 20)) {
        context.addIssue({ code: "custom", path: ["items"], message: "Quantity limit exceeded" })
    }
})

const money = z.string().regex(/^\d+(\.\d+)?$/).transform((value) => value as `${number}`)

export const checkoutReceipt = z.strictObject({
    order_id: checkoutId,
    order_number: z.string().min(1),
    is_guest: z.boolean(),
})

export const checkoutConfirmation = z.strictObject({
    order_number: z.string(),
    is_guest: z.boolean(),
    status: z.string(),
    payment_status: z.string(),
    currency: z.string().regex(/^[A-Z]{3}$/),
    grand_total: money,
    reservation_status: z.enum(["reserved", "released", "consumed"]).nullable(),
    delivery: z.strictObject({ city: z.string().nullable(), address: z.string().nullable() }).nullable(),
    items: z.array(z.strictObject({
        id: checkoutId,
        product_name: z.string(),
        variant_name: z.string().nullable(),
        quantity: z.number().int().positive(),
        unit_price: money,
        line_total: money,
    })),
})
