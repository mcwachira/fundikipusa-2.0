import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"
import test from "node:test"

const container = process.env.CHECKOUT_TEST_CONTAINER
const customer = "00000000-0000-4000-8000-000000000001"
const other = "00000000-0000-4000-8000-000000000002"
const admin = "00000000-0000-4000-8000-000000000003"
const simple = "10000000-0000-4000-8000-000000000001"
const varied = "10000000-0000-4000-8000-000000000002"
const foreign = "10000000-0000-4000-8000-000000000003"
const inactive = "10000000-0000-4000-8000-000000000004"
const shipping = "10000000-0000-4000-8000-000000000005"
const last = "10000000-0000-4000-8000-000000000006"
const variant = "30000000-0000-4000-8000-000000000001"
const disabled = "30000000-0000-4000-8000-000000000002"
const variantPriced = "30000000-0000-4000-8000-000000000003"
const key = (number) => `20000000-0000-4000-8000-${String(number).padStart(12, "0")}`
const line = (product_id = simple, quantity = 1, variant_id = null) => ({ product_id, quantity, variant_id })
const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8")
const quote = (value) => "'" + value.replaceAll("'", "''") + "'"

function sql(statement) {
    return new Promise((resolve, reject) => {
        const child = spawn("docker", ["exec", "-i", container, "psql", "-XqAt", "-v", "ON_ERROR_STOP=1", "-U", "postgres"])
        let stdout = ""
        let stderr = ""
        child.stdout.setEncoding("utf8").on("data", (chunk) => { stdout += chunk })
        child.stderr.setEncoding("utf8").on("data", (chunk) => { stderr += chunk })
        child.on("error", reject)
        child.on("close", (code) => code === 0 ? resolve(stdout.trim()) : reject(new Error(stderr.trim())))
        child.stdin.on("error", reject)
        child.stdin.end(statement)
    })
}

function asUser(actor, statement, role = "authenticated") {
    return sql(`set role ${role}; set request.jwt.claim.sub to ${quote(actor)}; ${statement}`)
}

function checkout(number, items, actor = customer, details = {}, token = null) {
    const request = {
        key: key(number), items, name: "Ada", email: "ada@example.com", phone: "0713956590",
        delivery: null, notes: null, ...details,
    }
    return asUser(actor, `select order_id from public.create_checkout_order(${quote(JSON.stringify(request))}, ${token ? quote(token) : "null"});`, actor ? "authenticated" : "anon")
}

const release = () => asUser("", "select public.release_expired_shop_reservations();", "service_role")
const consume = (id) => asUser("", `select public.consume_shop_reservations('${id}');`, "service_role")
const confirmation = (id, actor = customer, token = null) =>
    asUser(actor, `select public.get_checkout_confirmation('${id}', ${token ? quote(token) : "null"});`, actor ? "authenticated" : "anon")
const stock = (product, variantId = null) => sql(`
    select quantity from public.product_inventory where product_id = '${product}'
    and variant_id is not distinct from ${variantId ? quote(variantId) : "null"}::uuid;
`)

test("checkout transaction on isolated PostgreSQL", { skip: !container }, async (t) => {
    assert.equal(container, "fundikipusa-phase3-test", "Use only the dedicated disposable container")
    await sql(read("./fixture.sql"))
    await sql(read("../../supabase/migrations/20261129000300_admin_shop_management.sql"))
    await sql(read("../../supabase/migrations/20261130000100_secure_checkout.sql"))
    await sql(`
        insert into public.user_roles values ('${customer}', 'customer'), ('${other}', 'customer'), ('${admin}', 'admin');
        insert into public.products (id, name, slug, sku, price, currency, status, requires_shipping) values
            ('${simple}', 'Simple', 'simple', 'S', 12.55, 'KES', 'active', false),
            ('${varied}', 'Variant product', 'variant', 'VP', 20, 'KES', 'active', false),
            ('${foreign}', 'Foreign currency', 'foreign', 'F', 5, 'USD', 'active', false),
            ('${inactive}', 'Inactive', 'inactive', 'D', 10, 'KES', 'draft', false),
            ('${shipping}', 'Ships', 'shipping', 'T', 8, 'KES', 'active', true),
            ('${last}', 'Last unit', 'last', 'L', 10, 'KES', 'active', false);
        insert into public.product_variants(id, product_id, name, price, is_active, attributes) values
            ('${variant}', '${varied}', 'Blue', null, true, '{"colour":"blue"}'),
            ('${disabled}', '${varied}', 'Red', 30, false, '{}'),
            ('${variantPriced}', '${varied}', 'Green', 22.25, true, '{"colour":"green"}');
        insert into public.product_inventory(product_id, variant_id, quantity) values
            ('${simple}', null, 15), ('${varied}', null, 12), ('${varied}', '${variant}', 4),
            ('${varied}', '${variantPriced}', 2), ('${foreign}', null, 4),
            ('${inactive}', null, 3), ('${shipping}', null, 3), ('${last}', null, 1);
    `)

    await t.test("rejects missing guest capability, malformed and unfulfillable requests", async () => {
        await assert.rejects(checkout(1, [line()], ""), /checkout_invalid/)
        await assert.rejects(checkout(1, [line()], "", {}, "bad"), /checkout_invalid/)
        for (const items of [[line("bad")], [line(simple, 1, "bad")], [line(simple, 0)], [line(simple, 21)],
            [line(simple, 11), line(simple, 10)], [{ ...line(), unit_price: 0 }]]) {
            await assert.rejects(checkout(1, items), /checkout_invalid/)
        }
        for (const item of [line(inactive), line(varied), line(varied, 1, disabled), line(simple, 1, variant)]) {
            await assert.rejects(checkout(1, [item]), /checkout_unavailable/)
        }
        await assert.rejects(checkout(1, [line(simple, 20)]), /checkout_stock/)
        await assert.rejects(checkout(1, [line(), line(foreign)]), /checkout_currency/)
        await assert.rejects(checkout(1, [line(shipping)]), /checkout_delivery/)
        assert.equal(await sql("select count(*) from public.orders;"), "0")
    })

    let order
    await t.test("uses catalogue prices and stock, canonical retries and owner-only confirmation", async () => {
        order = await checkout(2, [line(), line(varied, 1, variant), line(), line(varied, 1, variantPriced)])
        const retry = await checkout(2, [line(varied, 1, variantPriced), line(simple, 2), line(varied, 1, variant)])
        assert.equal(order, retry)
        await assert.rejects(checkout(2, [line()]), /checkout_conflict/)
        assert.notEqual(await checkout(2, [line()], other), order)
        assert.equal(await confirmation(order, other), "")
        await assert.rejects(asUser("", "select * from public.orders;", "anon"), /permission denied/)
        assert.equal(await asUser(customer, "select count(*) from public.orders;"), "0")
        assert.equal(await asUser(customer, "update public.orders set payment_status = 'paid' returning id;"), "")
        await assert.rejects(asUser(customer, "update public.product_inventory set quantity = 99;"), /permission denied/)
        await assert.rejects(asUser(customer, "select public.release_expired_shop_reservations();"), /permission denied/)
        assert.ok(Number(await asUser(admin, "select count(*) from public.orders;")) > 0)
        const receipt = JSON.parse(await confirmation(order))
        assert.equal(receipt.is_guest, false)
        assert.equal(receipt.grand_total, "67.35")
        assert.equal(receipt.currency, "KES")
        assert.equal(receipt.status, "pending_payment")
        assert.equal(receipt.payment_status, "pending")
        assert.equal(receipt.items.find((item) => item.variant_name === "Blue").unit_price, "20.00")
        assert.equal(receipt.items.find((item) => item.variant_name === "Green").unit_price, "22.25")
        assert.equal(receipt.items.find((item) => item.product_name === "Simple").quantity, 2)
        assert.equal(await stock(varied), "12")
        assert.equal(await stock(varied, variant), "3")
        assert.equal(await sql("select count(*) from public.payments;"), "0")
        assert.equal(await sql(`select product_snapshot->'variant_attributes'->>'colour' from public.order_items
            where order_id = '${order}' and variant_id = '${variant}';`), "blue")
        assert.equal(await sql(`select user_id from public.orders where id = '${order}';`), customer)
        assert.ok(!("internal_notes" in receipt) && !("provider_response" in receipt) && !("payload" in receipt))
        const shipped = await checkout(3, [line(shipping)], customer, { delivery: { city: "Mombasa", address: "Test address" } })
        assert.deepEqual(JSON.parse(await confirmation(shipped)).delivery, { city: "Mombasa", address: "Test address" })
    })

    await t.test("checks out guests and ordinary authenticated accounts and isolates their capabilities", async () => {
        const tokenA = "a".repeat(64)
        const tokenB = "b".repeat(64)
        const roleless = "00000000-0000-4000-8000-000000000004"
        const guestRequests = await Promise.all([
            checkout(10, [line()], "", {}, tokenA),
            checkout(10, [line()], "", {}, tokenA),
        ])
        const guestOrder = guestRequests[0]
        assert.equal(guestOrder, guestRequests[1])
        assert.equal(await checkout(10, [line()], "", {}, tokenA), guestOrder)
        await assert.rejects(checkout(10, [line(simple, 2)], "", {}, tokenA), /checkout_conflict/)
        await assert.rejects(checkout(20, [line()], "", {}, tokenA), /checkout_conflict/)
        const otherGuest = await checkout(10, [line()], "", {}, tokenB)
        assert.notEqual(otherGuest, guestOrder)
        assert.equal(await sql(`select user_id is null from public.orders where id = '${guestOrder}';`), "t")
        assert.equal(await sql(`select count(*) from public.shop_inventory_reservations where order_id = '${guestOrder}';`), "1")
        assert.equal(await sql(`select encode(guest_token_hash,'hex') <> '${tokenA}' from public.shop_checkout_requests
            where order_id = '${guestOrder}';`), "t")
        assert.equal(await confirmation(guestOrder, ""), "")
        assert.equal(await confirmation(guestOrder, "", "invalid token"), "")
        assert.equal(await confirmation(guestOrder, "", tokenB), "")
        assert.equal(await confirmation(otherGuest, "", tokenA), "")
        assert.equal(await confirmation(order, "", tokenA), "")
        assert.equal(await confirmation(guestOrder, customer), "")
        const receipt = JSON.parse(await confirmation(guestOrder, "", tokenA))
        assert.equal(receipt.is_guest, true)
        assert.deepEqual(Object.keys(receipt).sort(), [
            "currency", "delivery", "grand_total", "is_guest", "items", "order_number",
            "payment_status", "reservation_status", "status",
        ])

        const registeredOrder = await checkout(10, [line()], roleless, {}, tokenA)
        assert.equal(await checkout(10, [line()], roleless), registeredOrder)
        assert.equal(await sql(`select user_id from public.orders where id = '${registeredOrder}';`), roleless)
        assert.equal(await confirmation(registeredOrder, other, tokenA), "")
        assert.equal(JSON.parse(await confirmation(registeredOrder, roleless)).is_guest, false)
        await assert.rejects(asUser("", "select guest_token_hash from public.shop_checkout_requests;", "anon"),
            /permission denied/)
        await assert.rejects(asUser("", "update public.orders set payment_status = 'paid';", "anon"), /permission denied/)
    })

    await t.test("serializes simultaneous idempotent requests and last-unit buyers", async () => {
        const requests = await Promise.all([checkout(4, [line()]), checkout(4, [line()])])
        assert.equal(requests[0], requests[1])
        assert.equal(await sql(`select count(*) from public.shop_inventory_reservations where order_id = '${requests[0]}';`), "1")
        const results = await Promise.allSettled([checkout(5, [line(last)]), checkout(5, [line(last)], "", {}, "c".repeat(64))])
        assert.equal(results.filter((result) => result.status === "fulfilled").length, 1)
        assert.match(results.find((result) => result.status === "rejected").reason.message, /checkout_stock/)
        assert.equal(await stock(last), "0")
    })

    await t.test("preserves Phase 2 administrator catalogue and stock operations", async () => {
        const categoryId = "40000000-0000-4000-8000-000000000001"
        await asUser(admin, `
            insert into public.categories (id, slug) values ('${categoryId}', 'fixture-category');
            update public.categories set is_active = false where id = '${categoryId}';
            delete from public.categories where id = '${categoryId}';
            update public.products set name = 'Simple revised' where id = '${simple}';
            update public.product_variants set name = 'Blue revised' where id = '${variant}';
        `)
        assert.equal(await asUser(admin, `select name from public.products where id = '${simple}';`), "Simple revised")
        assert.equal(await asUser(admin, `select name from public.product_variants where id = '${variant}';`), "Blue revised")
        assert.equal(await asUser(customer, `select id from public.product_inventory where product_id = '${simple}';`), "")
        const before = Number(await stock(simple))
        const adjustment = asUser(admin, `select public.admin_adjust_product_inventory('${simple}', null, 2, 'fixture adjustment');`)
        await Promise.all([adjustment, checkout(6, [line()])])
        assert.equal(await stock(simple), String(before + 1))
        assert.equal(await asUser(admin, `select count(*) from public.stock_movements
            where product_id = '${simple}' and reason = 'fixture adjustment';`), "1")
    })

    await t.test("rolls back the entire checkout when a later movement fails", async () => {
        const tables = ["orders", "order_items", "shop_inventory_reservations", "stock_movements", "shop_checkout_requests"]
        const counts = () => sql(`select ${tables.map((table) => `(select count(*) from public.${table})`).join(", ")};`)
        const before = await counts()
        const beforeStock = await stock(simple)
        await sql(`alter table public.stock_movements add constraint fixture_failure
            check (product_id <> '${foreign}' or reason <> 'order_reservation');`)
        await assert.rejects(checkout(7, [line(foreign)], "", {}, "d".repeat(64)), /fixture_failure/)
        assert.equal(await counts(), before)
        assert.equal(await stock(simple), beforeStock)
        assert.equal(await stock(foreign), "4")
        await sql("alter table public.stock_movements drop constraint fixture_failure;")
    })

    await t.test("restores expired stock once and protects paid and consumed orders", async () => {
        const consumed = await checkout(8, [line()])
        const beforeConsume = await stock(simple)
        assert.equal(await consume(consumed), "1")
        assert.equal(await consume(consumed), "0")
        assert.equal(await stock(simple), beforeConsume)
        const paid = await checkout(9, [line()])
        await sql(`
            update public.orders set payment_status = 'paid', paid_at = now() where id = '${paid}';
            update public.shop_inventory_reservations set created_at = now() - interval '2 hours',
                expires_at = now() - interval '1 hour' where order_id in ('${order}', '${paid}', '${consumed}');
        `)
        const beforeRelease = Number(await stock(simple))
        const attempts = await Promise.all([release(), release()])
        assert.deepEqual(attempts.sort(), ["", order])
        assert.equal(await release(), "")
        assert.equal(await stock(simple), String(beforeRelease + 2))
        assert.equal(await stock(varied, variant), "4")
        assert.equal(await sql(`select status from public.shop_inventory_reservations where order_id = '${paid}';`), "reserved")
        assert.equal(await sql(`select status from public.shop_inventory_reservations where order_id = '${consumed}';`), "consumed")
        assert.equal(JSON.parse(await confirmation(order)).reservation_status, "released")
        await assert.rejects(consume(order), /reservation_unavailable/)
    })
})
