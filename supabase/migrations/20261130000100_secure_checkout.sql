begin;

-- ============================================================
-- PHASE 3A / 3B
-- Secure guest and registered checkout
-- Atomic inventory reservation and expiry release
--
-- No payment provider integration, payment verification,
-- customer order history or admin order management.
-- ============================================================

-- ============================================================
-- 1. PREFLIGHT: VERIFY PHASE 2 CONTRACT
-- ============================================================

do $preflight$
declare
adjustment text;
    relation regclass;
    compatible boolean;
    inventory_indexes integer;
begin
select pg_catalog.pg_get_functiondef(
               pg_catalog.to_regprocedure(
                       'public.admin_adjust_product_inventory(uuid,uuid,integer,text)'
               )
       )
into adjustment;

if adjustment is null
       or position(
            'pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(''shop-inventory:''||p_product_id::text||'':''||coalesce(p_variant_id::text,''product''),0))'
            in pg_catalog.regexp_replace(adjustment, '[[:space:]]', '', 'g')
       ) = 0 then
        raise exception
            'Phase 2 inventory lock definition differs. Review before applying checkout.';
end if;

    foreach relation in array array[
        'public.product_inventory'::regclass,
        'public.stock_movements'::regclass
    ] loop
        if pg_catalog.has_table_privilege(
            'authenticated', relation, 'INSERT, UPDATE, DELETE, TRUNCATE'
        )
        or pg_catalog.has_any_column_privilege(
            'authenticated', relation, 'INSERT, UPDATE'
        )
        or pg_catalog.has_table_privilege(
            'anon', relation, 'INSERT, UPDATE, DELETE, TRUNCATE'
        )
        or pg_catalog.has_any_column_privilege(
            'anon', relation, 'INSERT, UPDATE'
        ) then
            raise exception 'Unexpected direct inventory grants on %', relation;
end if;
end loop;

    if exists (
        select 1
        from pg_catalog.pg_roles
        where rolname in ('anon', 'authenticated')
          and (rolsuper or rolbypassrls)
    ) then
        raise exception
            'An API role can bypass RLS. Review role configuration before applying checkout.';
end if;

select pg_catalog.count(*)
into inventory_indexes
from pg_catalog.pg_index i
         join pg_catalog.pg_class idx on idx.oid = i.indexrelid
where i.indrelid = 'public.product_inventory'::regclass
      and i.indisunique
      and i.indisvalid
      and i.indisready
      and i.indnkeyatts = 1
      and (
          (
              idx.relname = 'idx_inventory_product_without_variant'
              and pg_catalog.pg_get_indexdef(i.indexrelid, 1, false) = 'product_id'
              and pg_catalog.pg_get_expr(i.indpred, i.indrelid) = '(variant_id IS NULL)'
          )
          or
          (
              idx.relname = 'idx_inventory_variant'
              and pg_catalog.pg_get_indexdef(i.indexrelid, 1, false) = 'variant_id'
              and (
                  i.indpred is null
                  or pg_catalog.pg_get_expr(i.indpred, i.indrelid) = '(variant_id IS NOT NULL)'
              )
          )
      );

if inventory_indexes <> 2 then
        raise exception
            'Phase 2 inventory owner indexes differ. Verify equivalent unique keys before applying checkout.';
end if;

    if exists (
        select 1
        from public.product_inventory
        group by product_id, variant_id
        having count(*) > 1
    )
    or exists (
        select 1 from public.product_inventory where quantity < 0
    ) then
        raise exception
            'Existing inventory has duplicate owners or negative stock.';
end if;

    if not exists (
        select 1
        from pg_catalog.pg_attribute
        where attrelid = 'public.orders'::regclass
          and attname = 'user_id'
          and not attnotnull
          and not attisdropped
    ) then
        raise exception
            'Guest checkout requires a nullable orders.user_id.';
end if;

for adjustment in
select pg_catalog.pg_get_expr(conbin, conrelid)
from pg_catalog.pg_constraint
where conrelid = 'public.orders'::regclass
          and contype = 'c'
    loop
        execute pg_catalog.format(
            'select (%s) is not false from pg_catalog.jsonb_populate_record(null::public.orders, $1)',
            adjustment
        )
into strict compatible
    using '{"status":"pending_payment","payment_status":"pending"}'::jsonb;

if not compatible then
            raise exception
                'Live order check rejects the pending checkout states: %',
                adjustment;
end if;
end loop;
end
$preflight$;


-- ============================================================
-- 2. INVENTORY RESERVATIONS
-- ============================================================

create table public.shop_inventory_reservations (
                                                    id uuid primary key default pg_catalog.gen_random_uuid(),

                                                    order_id uuid not null
                                                        references public.orders(id) on delete restrict,

                                                    order_item_id uuid not null unique
                                                        references public.order_items(id) on delete restrict,

                                                    product_id uuid not null
                                                        references public.products(id) on delete restrict,

                                                    variant_id uuid,

                                                    quantity integer not null
                                                        check (quantity between 1 and 20),

                                                    status text not null default 'reserved',

                                                    expires_at timestamptz not null,

                                                    created_at timestamptz not null default pg_catalog.now(),

                                                    updated_at timestamptz not null default pg_catalog.now(),

                                                    released_at timestamptz,

                                                    consumed_at timestamptz,

                                                    foreign key (variant_id, product_id)
                                                        references public.product_variants(id, product_id)
                                                        on delete restrict,

                                                    check (expires_at > created_at),

                                                    check (
                                                        (
                                                            status = 'reserved'
                                                                and released_at is null
                                                                and consumed_at is null
                                                            )
                                                            or
                                                        (
                                                            status = 'released'
                                                                and released_at is not null
                                                                and consumed_at is null
                                                            )
                                                            or
                                                        (
                                                            status = 'consumed'
                                                                and released_at is null
                                                                and consumed_at is not null
                                                            )
                                                        )
);

create index shop_reservations_order_idx
    on public.shop_inventory_reservations(order_id);

create index shop_reservations_expiry_idx
    on public.shop_inventory_reservations(expires_at, order_id)
    where status = 'reserved';


-- ============================================================
-- 3. CHECKOUT REQUESTS AND IDEMPOTENCY
-- ============================================================

create table public.shop_checkout_requests (
                                               order_id uuid primary key
                                                   references public.orders(id) on delete restrict,

                                               user_id uuid,

                                               guest_token_hash bytea unique
                                                   check (
                                                       guest_token_hash is null
                                                           or pg_catalog.octet_length(guest_token_hash) = 32
                                                       ),

                                               guest_token_expires_at timestamptz,

                                               idempotency_key uuid not null,

                                               request_hash bytea not null
                                                   check (pg_catalog.octet_length(request_hash) = 32),

                                               check (
                                                   (user_id is null) <> (guest_token_hash is null)
                                                   ),

                                               check (
                                                   (
                                                       user_id is null
                                                           and guest_token_hash is not null
                                                           and guest_token_expires_at is not null
                                                       )
                                                       or
                                                   (
                                                       user_id is not null
                                                           and guest_token_hash is null
                                                           and guest_token_expires_at is null
                                                       )
                                                   )
);

create unique index shop_checkout_registered_key_idx
    on public.shop_checkout_requests(user_id, idempotency_key)
    where user_id is not null;


-- ============================================================
-- 4. PRIVATE TABLE ACCESS
-- ============================================================

alter table public.shop_inventory_reservations
    enable row level security;

alter table public.shop_checkout_requests
    enable row level security;

revoke all on public.shop_inventory_reservations,
    public.shop_checkout_requests
    from public, anon, authenticated, service_role;


-- ============================================================
-- 5. COMMERCE TABLE PERMISSIONS
--
-- Preserve existing customer ownership and admin policies.
-- Do not add restrictive admin-only policies.
-- ============================================================

do $permissions$
declare
table_name text;
    relation regclass;
begin
    foreach table_name in array array[
        'orders',
        'order_items',
        'payments',
        'payment_events'
    ] loop
        relation := pg_catalog.format('public.%I', table_name)::regclass;

execute pg_catalog.format(
        'alter table %s enable row level security',
        relation
        );

execute pg_catalog.format(
        'revoke all privileges on table %s from public, anon cascade',
        relation
        );

if pg_catalog.has_table_privilege(
            'anon',
            relation,
            'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER'
        )
        or pg_catalog.has_any_column_privilege(
            'anon',
            relation,
            'SELECT, INSERT, UPDATE, REFERENCES'
        ) then
            raise exception
                'Anonymous access remains on %. Review inherited grants.',
                relation;
end if;
end loop;
end
$permissions$;


-- ============================================================
-- 6. SHARED INVENTORY LOCK HELPER
-- Exact Phase 2 lock namespace and key.
-- ============================================================

create function public.lock_shop_inventory_owner(
    p_product_id uuid,
    p_variant_id uuid
)
    returns void
    language sql
    set search_path = ''
as $$
select pg_catalog.pg_advisory_xact_lock(
               pg_catalog.hashtextextended(
                       'shop-inventory:'
                           || p_product_id::text
            || ':'
            || coalesce(p_variant_id::text, 'product'),
                       0
               )
       )
           $$;


-- ============================================================
-- 7. ATOMIC CHECKOUT ORDER CREATION
-- ============================================================

create function public.create_checkout_order(
    p_request jsonb,
    p_guest_token text default null
)
    returns table(
                     order_id uuid,
                     order_number text,
                     is_guest boolean
                 )
    language plpgsql
security definer
set search_path = ''
as $$
declare
actor uuid := auth.uid();

    uuid_pattern constant text :=
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

    request_key uuid;
    request_digest bytea;
    guest_digest bytea;
    lock_scope text;

    previous public.shop_checkout_requests%rowtype;

    lines jsonb;
    line jsonb;
    priced_lines jsonb := '[]'::jsonb;

    customer_name text;
    customer_email text;
    customer_phone text;
    notes text;

    delivery jsonb;
    city text;
    address text;

    shipping_required boolean := false;

    product public.products%rowtype;
    variant public.product_variants%rowtype;
    stock public.product_inventory%rowtype;
    item public.order_items%rowtype;
    created_order public.orders%rowtype;

    product_key uuid;
    variant_key uuid;
    units integer;

    order_currency text;
    price numeric;
    subtotal numeric := 0;

    reference text;
    expiry timestamptz;
    guest_expiry timestamptz;
begin
    -- Guest capability validation.
    if actor is null then
        if p_guest_token is null
           or pg_catalog.length(p_guest_token) <> 64
           or p_guest_token !~ '^[0-9a-f]{64}$' then
            raise exception using
                errcode = '22023',
                message = 'checkout_invalid';
end if;

        guest_digest :=
            pg_catalog.sha256(
                pg_catalog.decode(p_guest_token, 'hex')
            );
end if;

    -- Request structure validation.
    if p_request is null
       or pg_catalog.pg_column_size(p_request) > 32768
       or pg_catalog.jsonb_typeof(p_request) <> 'object' then
        raise exception using
            errcode = '22023',
            message = 'checkout_invalid';
end if;

    if p_request - array[
        'key', 'items', 'name', 'email', 'phone', 'delivery', 'notes'
    ] <> '{}'::jsonb
       or coalesce(p_request->>'key', '') !~* uuid_pattern
       or pg_catalog.jsonb_typeof(p_request->'items') is distinct from 'array'
       or pg_catalog.jsonb_typeof(p_request->'name') is distinct from 'string'
       or pg_catalog.jsonb_typeof(p_request->'email') is distinct from 'string'
       or pg_catalog.jsonb_typeof(p_request->'phone') is distinct from 'string'
       or coalesce(pg_catalog.jsonb_typeof(p_request->'notes'), 'null')
            not in ('null', 'string') then
        raise exception using
            errcode = '22023',
            message = 'checkout_invalid';
end if;

    -- Contact information.
    request_key := (p_request->>'key')::uuid;

    customer_name := pg_catalog.regexp_replace(
        p_request->>'name',
        '^[[:space:]]+|[[:space:]]+$',
        '',
        'g'
    );

    customer_email := pg_catalog.lower(
        pg_catalog.regexp_replace(
            p_request->>'email',
            '^[[:space:]]+|[[:space:]]+$',
            '',
            'g'
        )
    );

    customer_phone := pg_catalog.regexp_replace(
        p_request->>'phone',
        '[[:space:]()-]',
        '',
        'g'
    );

    customer_phone := pg_catalog.regexp_replace(
        customer_phone,
        '^(0|254|[+]254)',
        '+254'
    );

    notes := nullif(
        pg_catalog.regexp_replace(
            p_request->>'notes',
            '^[[:space:]]+|[[:space:]]+$',
            '',
            'g'
        ),
        ''
    );

    if pg_catalog.char_length(customer_name) not between 1 and 100
       or pg_catalog.char_length(customer_email) > 254
       or customer_email !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
       or customer_phone !~ '^[+]254[17][0-9]{8}$'
       or pg_catalog.char_length(notes) > 500 then
        raise exception using
            errcode = '22023',
            message = 'checkout_invalid';
end if;

    -- Delivery validation.
    delivery := nullif(p_request->'delivery', 'null'::jsonb);

    if delivery is not null then
        if pg_catalog.jsonb_typeof(delivery) <> 'object' then
            raise exception using
                errcode = '22023',
                message = 'checkout_delivery';
end if;

        city := pg_catalog.regexp_replace(
            delivery->>'city',
            '^[[:space:]]+|[[:space:]]+$',
            '',
            'g'
        );

        address := pg_catalog.regexp_replace(
            delivery->>'address',
            '^[[:space:]]+|[[:space:]]+$',
            '',
            'g'
        );

        if delivery - array['city', 'address'] <> '{}'::jsonb
           or pg_catalog.jsonb_typeof(delivery->'city') is distinct from 'string'
           or pg_catalog.jsonb_typeof(delivery->'address') is distinct from 'string'
           or pg_catalog.char_length(city) not between 1 and 100
           or pg_catalog.char_length(address) not between 1 and 300 then
            raise exception using
                errcode = '22023',
                message = 'checkout_delivery';
end if;

        delivery := pg_catalog.jsonb_build_object(
            'city', city,
            'address', address
        );
end if;

    -- Cart line validation.
    if pg_catalog.jsonb_array_length(p_request->'items') not between 1 and 30 then
        raise exception using
            errcode = '22023',
            message = 'checkout_invalid';
end if;

for line in
select value
from pg_catalog.jsonb_array_elements(p_request->'items')
         loop
    if pg_catalog.jsonb_typeof(line) <> 'object'
           or line - array['product_id', 'variant_id', 'quantity'] <> '{}'::jsonb
           or coalesce(line->>'product_id', '') !~* uuid_pattern
           or (
                line->>'variant_id' is not null
                and line->>'variant_id' !~* uuid_pattern
           )
           or pg_catalog.jsonb_typeof(line->'quantity') is distinct from 'number'
    or coalesce(line->>'quantity', '') !~ '^([1-9]|1[0-9]|20)$' then
    raise exception using
    errcode = '22023',
    message = 'checkout_invalid';
end if;
end loop;

    -- Aggregate duplicate product/variant lines.
select pg_catalog.jsonb_agg(
               pg_catalog.to_jsonb(grouped)
                   order by grouped.product_id, grouped.variant_id nulls first
       )
into lines
from (
         select
             (value->>'product_id')::uuid as product_id,
             (value->>'variant_id')::uuid as variant_id,
             sum((value->>'quantity')::integer)::integer as quantity
         from pg_catalog.jsonb_array_elements(p_request->'items')
         group by 1, 2
     ) grouped;

if exists (
        select 1
        from pg_catalog.jsonb_array_elements(lines)
        where (value->>'quantity')::integer > 20
    )
    or (
        select sum((value->>'quantity')::integer)
        from pg_catalog.jsonb_array_elements(lines)
    ) > 100 then
        raise exception using
            errcode = '22023',
            message = 'checkout_invalid';
end if;

    -- Canonical request hash.
    request_digest := pg_catalog.sha256(
        pg_catalog.convert_to(
            pg_catalog.jsonb_build_array(
                lines,
                customer_name,
                customer_email,
                customer_phone,
                delivery,
                notes
            )::text,
            'UTF8'
        )
    );

    -- Idempotency lock.
    lock_scope := case
        when actor is null then 'guest:' || pg_catalog.encode(guest_digest, 'hex')
        else 'user:' || actor::text || ':' || request_key::text
end;

    perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended('shop-checkout:' || lock_scope, 0)
    );

    -- Idempotency lookup.
    if actor is null then
select r.*
into previous
from public.shop_checkout_requests r
where r.guest_token_hash = guest_digest
  and r.user_id is null;
else
select r.*
into previous
from public.shop_checkout_requests r
where r.user_id = actor
  and r.idempotency_key = request_key;
end if;

    if found then
        if previous.idempotency_key <> request_key
           or previous.request_hash <> request_digest then
            raise exception using
                errcode = '23505',
                message = 'checkout_conflict';
end if;

        if actor is null
           and previous.guest_token_expires_at <= pg_catalog.clock_timestamp() then
            raise exception using
                errcode = '22023',
                message = 'checkout_unavailable';
end if;

return query
select o.id, o.order_number, actor is null
from public.orders o
where o.id = previous.order_id
  and o.user_id is not distinct from actor;

return;
end if;

    -- Acquire inventory owner locks in deterministic order.
for line in
select value
from pg_catalog.jsonb_array_elements(lines)
         loop
    perform public.lock_shop_inventory_owner(
            (line->>'product_id')::uuid,
            (line->>'variant_id')::uuid
        );
end loop;

    -- Validate products, variants, prices and stock.
for line in
select value
from pg_catalog.jsonb_array_elements(lines)
         loop
    product_key := (line->>'product_id')::uuid;
variant_key := (line->>'variant_id')::uuid;
        units := (line->>'quantity')::integer;

select p.*
into product
from public.products p
where p.id = product_key
    for update;

if not found
           or product.status is distinct from 'active'
           or product.price is null
           or product.price::text in ('NaN', 'Infinity', '-Infinity')
           or product.price < 0
           or product.currency is null
           or product.currency !~ '^[A-Z]{3}$' then
            raise exception using
                errcode = '22023',
                message = 'checkout_unavailable';
end if;

        if product.category_id is not null then
            perform 1
            from public.categories c
            where c.id = product.category_id
              and c.is_active
            for share;

            if not found then
                raise exception using
                    errcode = '22023',
                    message = 'checkout_unavailable';
end if;
end if;

        variant := null;

        if variant_key is null then
            if exists (
                select 1
                from public.product_variants v
                where v.product_id = product_key
            ) then
                raise exception using
                    errcode = '22023',
                    message = 'checkout_unavailable';
end if;
else
select v.*
into variant
from public.product_variants v
where v.id = variant_key
  and v.product_id = product_key
  and v.is_active
    for share;

if not found
               or variant.price < 0
               or variant.price::text in ('NaN', 'Infinity', '-Infinity') then
                raise exception using
                    errcode = '22023',
                    message = 'checkout_unavailable';
end if;
end if;

        if order_currency is not null
           and order_currency <> product.currency then
            raise exception using
                errcode = '22023',
                message = 'checkout_currency';
end if;

        order_currency := product.currency;
        price := coalesce(variant.price, product.price);
        shipping_required := shipping_required or product.requires_shipping;

select i.*
into stock
from public.product_inventory i
where i.product_id = product_key
  and i.variant_id is not distinct from variant_key
    for update;

if not found or stock.quantity < units then
            raise exception using
                errcode = '22023',
                message = 'checkout_stock';
end if;

        subtotal := subtotal + price * units;

        priced_lines := priced_lines || pg_catalog.jsonb_build_array(
            pg_catalog.jsonb_build_object(
                'inventory_id', stock.id,
                'product_id', product_key,
                'variant_id', variant_key,
                'product_name', product.name,
                'variant_name', variant.name,
                'sku', coalesce(variant.sku, product.sku),
                'quantity', units,
                'unit_price', price,
                'line_total', price * units,
                'snapshot', pg_catalog.jsonb_build_object(
                    'product_id', product_key,
                    'variant_id', variant_key,
                    'slug', product.slug,
                    'product_name', product.name,
                    'variant_name', variant.name,
                    'sku', coalesce(variant.sku, product.sku),
                    'variant_attributes', variant.attributes,
                    'currency', order_currency,
                    'unit_price', price,
                    'requires_shipping', product.requires_shipping
                )
            )
        );
end loop;

    if shipping_required and delivery is null then
        raise exception using
            errcode = '22023',
            message = 'checkout_delivery';
end if;

    -- Create order.
    reference := 'FK-' || pg_catalog.upper(
        pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', '')
    );

    expiry := pg_catalog.clock_timestamp() + interval '30 minutes';
    guest_expiry := pg_catalog.clock_timestamp() + interval '30 days';

insert into public.orders (
    order_number,
    user_id,
    customer_name,
    customer_email,
    customer_phone,
    customer_notes,
    status,
    payment_status,
    currency,
    subtotal,
    discount_total,
    shipping_total,
    tax_total,
    grand_total,
    shipping_address
)
values (
           reference,
           actor,
           customer_name,
           customer_email,
           customer_phone,
           notes,
           'pending_payment',
           'pending',
           order_currency,
           subtotal,
           0,
           0,
           0,
           subtotal,
           case when shipping_required then delivery else null end
       )
    returning * into created_order;

if created_order.user_id is distinct from actor
       or created_order.status is distinct from 'pending_payment'
       or created_order.payment_status is distinct from 'pending'
       or created_order.currency is distinct from order_currency
       or created_order.subtotal is distinct from subtotal
       or created_order.grand_total is distinct from subtotal then
        raise exception
            'Live order defaults, precision or triggers modified the checkout result.';
end if;

    -- Deduct stock, create order items, reservations and movements.
for line in
select value
from pg_catalog.jsonb_array_elements(priced_lines)
         loop
    units := (line->>'quantity')::integer;

update public.product_inventory i
set
    quantity = i.quantity - units,
    updated_at = pg_catalog.now()
where i.id = (line->>'inventory_id')::uuid
          and i.quantity >= units;

if not found then
            raise exception using
                errcode = '22023',
                message = 'checkout_stock';
end if;

insert into public.order_items (
    order_id,
    product_id,
    variant_id,
    product_name,
    variant_name,
    sku,
    quantity,
    unit_price,
    line_total,
    discount_amount,
    tax_amount,
    product_snapshot
)
values (
           created_order.id,
           (line->>'product_id')::uuid,
           (line->>'variant_id')::uuid,
           line->>'product_name',
           line->>'variant_name',
           line->>'sku',
           units,
           (line->>'unit_price')::numeric,
           (line->>'line_total')::numeric,
           0,
           0,
           line->'snapshot'
       )
    returning * into item;

if item.unit_price is distinct from (line->>'unit_price')::numeric
           or item.line_total is distinct from (line->>'line_total')::numeric then
            raise exception
                'Live order item precision or triggers modified the checkout price.';
end if;

insert into public.shop_inventory_reservations (
    order_id,
    order_item_id,
    product_id,
    variant_id,
    quantity,
    expires_at
)
values (
           created_order.id,
           item.id,
           item.product_id,
           item.variant_id,
           units,
           expiry
       );

insert into public.stock_movements (
    product_id,
    variant_id,
    quantity_change,
    reason,
    reference,
    created_by
)
values (
           item.product_id,
           item.variant_id,
           -units,
           'order_reservation',
           created_order.order_number,
           actor
       );
end loop;

    -- Record idempotency request.
insert into public.shop_checkout_requests (
    user_id,
    guest_token_hash,
    guest_token_expires_at,
    idempotency_key,
    request_hash,
    order_id
)
values (
           actor,
           guest_digest,
           case when actor is null then guest_expiry else null end,
           request_key,
           request_digest,
           created_order.id
       );

return query
select created_order.id, created_order.order_number, actor is null;
end
$$;


-- ============================================================
-- 8. SECURE ORDER CONFIRMATION PROJECTION
-- ============================================================

create function public.get_checkout_confirmation(
    p_order_id uuid,
    p_guest_token text default null
)
    returns jsonb
    language sql
    stable
security definer
set search_path = ''
as $$
select pg_catalog.jsonb_build_object(
               'order_number', o.order_number,
               'is_guest', o.user_id is null,
               'status', o.status,
               'payment_status', o.payment_status,
               'currency', o.currency,
               'grand_total', o.grand_total::text,
               'delivery',
               case
                   when o.shipping_address is not null then
                       pg_catalog.jsonb_build_object(
                               'city', o.shipping_address->>'city',
                               'address', o.shipping_address->>'address'
                       )
                   end,
               'reservation_status',
               (
                   select case
                              when pg_catalog.bool_and(r.status = 'released') then 'released'
                              when pg_catalog.bool_and(r.status = 'consumed') then 'consumed'
                              when pg_catalog.bool_and(r.status = 'reserved') then 'reserved'
                              end
                   from public.shop_inventory_reservations r
                   where r.order_id = o.id
               ),
               'items',
               coalesce(
                       (
                           select pg_catalog.jsonb_agg(
                                          pg_catalog.jsonb_build_object(
                                                  'id', i.id,
                                                  'product_name', i.product_name,
                                                  'variant_name', i.variant_name,
                                                  'quantity', i.quantity,
                                                  'unit_price', i.unit_price::text,
                                                  'line_total', i.line_total::text
                                          )
                                              order by i.id
                                  )
                           from public.order_items i
                           where i.order_id = o.id
                       ),
                       '[]'::jsonb
               )
       )
from public.orders o
where o.id = p_order_id
  and (
    o.user_id = auth.uid()
        or (
        o.user_id is null
            and exists (
            select 1
            from public.shop_checkout_requests r
            where r.order_id = o.id
              and r.user_id is null
              and r.guest_token_expires_at > pg_catalog.clock_timestamp()
              and r.guest_token_hash = case
                                           when pg_catalog.length(p_guest_token) = 64
                                               and p_guest_token ~ '^[0-9a-f]{64}$'
                        then pg_catalog.sha256(
                                                   pg_catalog.decode(p_guest_token, 'hex')
                             )
                end
        )
        )
    )
    $$;


-- ============================================================
-- 9. RELEASE EXPIRED RESERVATIONS
--
-- Pending orders with no payment attempt can expire.
-- Failed/cancelled orders can also release their stock.
-- Processing and paid orders are not released.
--
-- Phase 3C must update orders.payment_status to failed or
-- cancelled after a terminal failed/cancelled payment attempt.
-- ============================================================

create function public.release_expired_shop_reservations()
    returns uuid
    language plpgsql
security definer
set search_path = ''
as $$
declare
candidate public.orders%rowtype;
    reservation public.shop_inventory_reservations%rowtype;
    cutoff timestamptz := pg_catalog.clock_timestamp();
begin
select o.*
into candidate
from public.orders o
where o.status = 'pending_payment'
  and o.paid_at is null
  and (
    (
        o.payment_status = 'pending'
            and not exists (
            select 1
            from public.payments p
            where p.order_id = o.id
        )
        )
        or o.payment_status in ('failed', 'cancelled')
    )
  and exists (
    select 1
    from public.shop_inventory_reservations r
    where r.order_id = o.id
      and r.status = 'reserved'
      and r.expires_at <= cutoff
)
  and not exists (
    select 1
    from public.shop_inventory_reservations r
    where r.order_id = o.id
      and (
        r.status <> 'reserved'
            or r.expires_at > cutoff
        )
)
order by o.created_at, o.id
    limit 1
    for update of o skip locked;

if not found then
        return null;
end if;

    -- Recheck payment state after acquiring the order lock.
    if candidate.paid_at is not null
       or candidate.payment_status not in ('pending', 'failed', 'cancelled')
       or (
           candidate.payment_status = 'pending'
           and exists (
               select 1
               from public.payments p
               where p.order_id = candidate.id
           )
       ) then
        return null;
end if;

    -- Lock reservation rows and inventory owners.
for reservation in
select r.*
from public.shop_inventory_reservations r
where r.order_id = candidate.id
order by r.product_id, r.variant_id nulls first
    for update
    loop
        perform public.lock_shop_inventory_owner(
            reservation.product_id,
            reservation.variant_id
        );
end loop;

    -- Restore each reserved quantity exactly once.
for reservation in
select r.*
from public.shop_inventory_reservations r
where r.order_id = candidate.id
  and r.status = 'reserved'
  and r.expires_at <= cutoff
order by r.product_id, r.variant_id nulls first
    loop
update public.product_inventory i
set
    quantity = i.quantity + reservation.quantity,
    updated_at = cutoff
where i.product_id = reservation.product_id
  and i.variant_id is not distinct from reservation.variant_id;

if not found then
            insert into public.product_inventory (
                product_id,
                variant_id,
                quantity
            )
            values (
                reservation.product_id,
                reservation.variant_id,
                reservation.quantity
            );
end if;

insert into public.stock_movements (
    product_id,
    variant_id,
    quantity_change,
    reason,
    reference
)
values (
           reservation.product_id,
           reservation.variant_id,
           reservation.quantity,
           'order_reservation_release',
           candidate.order_number
       );

update public.shop_inventory_reservations
set
    status = 'released',
    released_at = cutoff,
    updated_at = cutoff
where id = reservation.id
  and status = 'reserved';
end loop;

return candidate.id;
end
$$;


-- ============================================================
-- 10. CONSUME RESERVATIONS AFTER VERIFIED PAYMENT
-- ============================================================

create function public.consume_shop_reservations(
    p_order_id uuid
)
    returns integer
    language plpgsql
security definer
set search_path = ''
as $$
declare
order_record public.orders%rowtype;
    cutoff timestamptz;
    changed integer;
begin
select o.*
into order_record
from public.orders o
where o.id = p_order_id
    for update;

if not found then
        raise exception using
            errcode = '22023',
            message = 'reservation_unavailable';
end if;

    if order_record.payment_status is distinct from 'paid'
       or order_record.paid_at is null then
        raise exception using
            errcode = '22023',
            message = 'reservation_unavailable';
end if;

    cutoff := pg_catalog.clock_timestamp();

    if not exists (
        select 1
        from public.order_items i
        where i.order_id = p_order_id
    ) then
        raise exception using
            errcode = '22023',
            message = 'reservation_unavailable';
end if;

    -- Every order item must have a matching reservation.
    if exists (
        select 1
        from public.order_items i
        left join public.shop_inventory_reservations r
          on r.order_item_id = i.id
         and r.order_id = i.order_id
        where i.order_id = p_order_id
          and (
              r.id is null
              or r.product_id is distinct from i.product_id
              or r.variant_id is distinct from i.variant_id
              or r.quantity is distinct from i.quantity
          )
    )
    or exists (
        select 1
        from public.shop_inventory_reservations r
        left join public.order_items i
          on i.id = r.order_item_id
         and i.order_id = r.order_id
        where r.order_id = p_order_id
          and i.id is null
    ) then
        raise exception using
            errcode = '22023',
            message = 'reservation_unavailable';
end if;

    -- Idempotent repeat after all reservations are consumed.
    if not exists (
        select 1
        from public.shop_inventory_reservations r
        where r.order_id = p_order_id
          and r.status <> 'consumed'
    ) then
        return 0;
end if;

    if exists (
        select 1
        from public.shop_inventory_reservations r
        where r.order_id = p_order_id
          and (
              r.status <> 'reserved'
              or r.expires_at <= cutoff
          )
    ) then
        raise exception using
            errcode = '22023',
            message = 'reservation_unavailable';
end if;

update public.shop_inventory_reservations
set
    status = 'consumed',
    consumed_at = cutoff,
    updated_at = cutoff
where order_id = p_order_id
  and status = 'reserved';

get diagnostics changed = row_count;

if changed = 0 then
        raise exception using
            errcode = '22023',
            message = 'reservation_unavailable';
end if;

return changed;
end
$$;


-- ============================================================
-- 11. FUNCTION EXECUTE PERMISSIONS
-- ============================================================

revoke all on function
    public.lock_shop_inventory_owner(uuid, uuid)
    from public, anon, authenticated, service_role;

-- Order creation:
-- Authenticated customers use their own JWT.
-- Guest checkout uses the server-only service-role client.
-- Anonymous browser RPC execution is deliberately removed.
revoke all on function
    public.create_checkout_order(jsonb, text)
    from public, anon, authenticated, service_role;

grant execute on function
public.create_checkout_order(jsonb, text)
to authenticated, service_role;

-- Confirmation remains callable by anon because the server-side
-- guest confirmation flow may use the public client plus capability.
revoke all on function
    public.get_checkout_confirmation(uuid, text)
    from public, anon, authenticated, service_role;

grant execute on function
public.get_checkout_confirmation(uuid, text)
to anon, authenticated, service_role;

-- Trusted worker/payment settlement operations only.
revoke all on function
    public.release_expired_shop_reservations(),
    public.consume_shop_reservations(uuid)
    from public, anon, authenticated, service_role;

grant execute on function
public.release_expired_shop_reservations(),
    public.consume_shop_reservations(uuid)
to service_role;

commit;