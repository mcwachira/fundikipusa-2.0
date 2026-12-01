import assert from "node:assert/strict"
import test from "node:test"
import { checkoutRequest, checkoutConfirmation, checkoutReceipt, checkoutSecret } from "../../lib/checkout/validation.ts"

const product = "10000000-0000-4000-8000-000000000001"
const item = { product_id: product, variant_id: null, quantity: 1 }
const valid = {
    key: "20000000-0000-4000-8000-000000000001",
    items: [item], name: " Ada ", email: "ADA@example.com",
    phone: "(0713) 956-590", delivery: null, notes: null,
}

test("normalizes contact details and allows omitted shipping for digital carts", () => {
    const data = checkoutRequest.parse(valid)
    assert.equal(data.name, "Ada")
    assert.equal(data.email, "ada@example.com")
    assert.equal(data.phone, "+254713956590")
    assert.equal(data.delivery, null)
})

test("rejects malformed requests and untrusted extra fields", () => {
    const invalid = [
        { items: [] }, { items: [{ ...item, product_id: "bad" }] },
        { items: [{ ...item, variant_id: "bad" }] },
        ...[0, -1, 21, 1.5].map((quantity) => ({ items: [{ ...item, quantity }] })),
        { items: [{ ...item, quantity: 15 }, { ...item, quantity: 6 }] },
        { items: [{ ...item, unit_price: 1 }] }, { currency: "KES" }, { user_id: product },
        { email: "bad" }, { phone: "1234" }, { delivery: { city: "Mombasa", address: "" } },
        { notes: "a".repeat(501) }, { key: "bad" },
    ]
    for (const change of invalid) {
        assert.equal(checkoutRequest.safeParse({ ...valid, ...change }).success, false, JSON.stringify(change))
    }
})

test("confirmation rejects unexpected data at every projection level", () => {
    const item = {
        id: product, product_name: "Order item", variant_name: null, quantity: 1,
        unit_price: "12.50", line_total: "12.50",
    }
    const receipt = {
        order_number: "FK-TEST", is_guest: true, status: "pending_payment", payment_status: "pending",
        reservation_status: "reserved", currency: "KES", grand_total: "12.50", delivery: null,
        items: [item],
    }
    assert.ok(checkoutConfirmation.safeParse(receipt).success)
    for (const extra of [
        { internal_notes: "private" }, { provider_response: {} }, { payload: {} },
        { items: [{ ...item, snapshot: {} }] },
        { delivery: { city: "Mombasa", address: "Test", admin_note: "private" } },
    ]) {
        assert.equal(checkoutConfirmation.safeParse({ ...receipt, ...extra }).success, false)
    }
})

test("checkout receipt requires a valid order ID and accepts no extra fields", () => {
    const receipt = { order_id: product, order_number: "FK-TEST", is_guest: true }
    assert.ok(checkoutReceipt.safeParse(receipt).success)
    assert.equal(checkoutReceipt.safeParse({ ...receipt, order_id: "../bad" }).success, false)
    assert.equal(checkoutReceipt.safeParse({ ...receipt, access_token: "unexpected" }).success, false)
})

test("requires a 256-bit hex guest attempt secret", () => {
    assert.equal(checkoutSecret.safeParse("1".repeat(64)).success, true)
    for (const invalid of ["1".repeat(63), "1".repeat(65), "z".repeat(64), undefined]) {
        assert.equal(checkoutSecret.safeParse(invalid).success, false)
    }
})
