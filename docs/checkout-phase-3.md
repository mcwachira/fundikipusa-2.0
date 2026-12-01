# Checkout and inventory reservations

Registered and guest buyers use the same checkout. Any valid Supabase session owns its new order through `auth.uid()`. Guests create no Auth user and their order has a null `user_id`.

Checkout sends identifiers, quantities, contact and delivery fields, notes, and an idempotency key. PostgreSQL groups item quantities and hashes the normalized request with SHA-256. Registered idempotency is scoped to the session user and key. Guest idempotency uses a separate high-entropy capability per attempt, with one stored hash per order. A retry returns the original order. A changed request using the same attempt raises a conflict. The browser retains attempt credentials in session storage so an interrupted submission can be retried with the same details in the same tab.

The successful guest checkout response sets an order-specific HttpOnly cookie for 30 days. The database keeps only the token hash. The confirmation URL contains an order ID and can be bookmarked in the original browser. Clearing the cookie, changing browsers, or reaching its expiry removes guest access. Guest confirmation is capability-based even if the buyer later signs in. Registered confirmation requires the original signed-in account. Both use the same restricted projection and return no order for missing or mismatched credentials.

PostgreSQL calculates prices using the current variant price, with a product price fallback, and reserves available inventory in the same transaction that records the order, snapshots, and stock movements. Currency comes from the catalogue. Shipping, tax and discounts are zero pending approved business rules. Delivery is required only when a product needs shipping. Order and payment states begin as `pending_payment` and `pending`.

## Manual deployment

**Deployment hold.** The Phase 3 draft has no database-enforced guest token expiry and allows the trusted consumption RPC to consume an unpaid reservation. The expiry worker also treats every payment record as blocking, including records that might be terminal. Finalize the migration against the live database definitions before using this procedure.

Guest checkout can currently be called directly through Supabase RPC. Browser throttling and limits attached only to the Next.js action cannot protect inventory. Before public launch, enforce rate and open-hold limits on the database entry point, or make checkout reachable only through an authenticated, rate-limited server boundary. Keep the expiry worker running and monitor pending holds. IP-based limits require a trusted source of client IPs and should be combined with other controls for shared addresses and rotating clients.

1. Confirm that the earlier, registered-only version of the Phase 3 migration has not been applied. This revision supersedes that unapplied script. If the earlier version is deployed, stop and prepare a forward migration that preserves its data. Review `supabase/migrations/20261130000100_secure_checkout.sql` and test it first in a non-production Supabase environment with the project's Phase 2 baseline. The preflight checks the deployed advisory lock, owner indexes, inventory grants, API roles, and initial order checks. The migration also checks for effective commerce grants that could circumvent RLS. A preflight exception rolls back the migration. Review the specific reported difference before attempting another application.
2. Apply the complete migration as one script in the project's Supabase SQL Editor with the normal migration owner. Review the reported result before deploying the checkout UI. The existing Phase 2 inventory RPC and shop policies stay in place. Existing permissive commerce policies remain subject to a new restrictive admin guard, and unnecessary anonymous and non-RLS API privileges are removed.
3. Configure a trusted worker before enabling the checkout UI. Call `public.release_expired_shop_reservations()` once per transaction and repeat until it returns NULL. NULL can also mean eligible work is currently locked, so poll again on the next scheduled run. The function is executable by `service_role` or the database owner. Keep those credentials in the trusted environment. This repository includes no scheduler installation.
4. In staging, verify registered and guest checkout and confirmation, cross-user and cross-guest denial, anonymous direct-access denial, admin stock adjustment before and after checkout, and expiry with the configured worker. Verify permissions and database behavior in the target environment before enabling production checkout. Guest reservations are available without sign-in, so assess reservation abuse before public rollout.

## Reservation lifecycle

New holds deduct available quantity for 30 minutes. Checkout and expiry acquire the Phase 2 advisory key for each inventory owner in product/variant order. Release locks the order, restores each eligible quantity, records a release movement, and marks the holds released in one transaction. It skips orders that have a payment record, a non-pending payment state, or a paid timestamp. Released holds leave the commerce order pending and the confirmation shows that the hold expired. This avoids assuming a cancellation state or changing payment state. Expired stock remains deducted until the worker processes it.

A future verified-payment transaction must lock the order row before making decisions about its reservations and call `public.consume_shop_reservations(uuid)` within the same transaction as recording the paid state. The function is restricted to the trusted role, rejects released or expired holds, returns zero for already-consumed holds, and makes no inventory change. Future payment handling must reconcile old or late attempts, since the expiry worker skips orders with a payment record.

## Local verification

Run validation with `node --test tests/checkout/validation.test.mjs`. For SQL tests, start a fresh, disposable container and run the integration test against it.

```sh
docker run --rm -d --network none --name fundikipusa-phase3-test -e POSTGRES_HOST_AUTH_METHOD=trust postgres:18
docker exec fundikipusa-phase3-test pg_isready -U postgres
CHECKOUT_TEST_CONTAINER=fundikipusa-phase3-test node --test tests/checkout/postgres.test.mjs
docker stop fundikipusa-phase3-test
```

The integration test applies fixture SQL and both phase migrations to the scratch database only. Create a fresh container for each run.
