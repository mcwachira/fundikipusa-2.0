
-- Phase 2: Shop integrity and atomic inventory adjustment.
--
-- Existing database protections are preserved:
--   * categories_slug_key
--   * idx_inventory_product_without_variant
--   * idx_inventory_variant
--   * product_inventory_quantity_check
--   * product_inventory_low_stock_threshold_check
--   * product_variants_price_check
--
-- This migration adds:
--   * Case-insensitive variant SKU uniqueness.
--   * Per-product variant attribute uniqueness.
--   * Composite foreign keys enforcing variant/product ownership.
--   * Admin-only atomic inventory adjustments.
--
-- Review and apply manually after the preflight checks pass.

begin;

-- =========================================================
-- 1. PREFLIGHT CHECKS
-- =========================================================

do $preflight$
begin
  -- Category slugs are already protected by categories_slug_key.
  -- This check is retained as an explicit integrity assertion.
  if exists (
    select 1
    from public.categories
    group by slug
    having count(*) > 1
  ) then
    raise exception
      'Duplicate category slugs exist; resolve them before applying this migration.';
end if;

  -- The new SKU index enforces case-insensitive uniqueness.
  if exists (
    select lower(btrim(sku))
    from public.product_variants
    where sku is not null
      and btrim(sku) <> ''
    group by lower(btrim(sku))
    having count(*) > 1
  ) then
    raise exception
      'Duplicate variant SKUs exist when compared case-insensitively; resolve them before applying this migration.';
end if;

  -- Each product must have unique variant attribute combinations.
  if exists (
    select product_id, attributes
    from public.product_variants
    group by product_id, attributes
    having count(*) > 1
  ) then
    raise exception
      'Duplicate product variant attribute combinations exist; resolve them before applying this migration.';
end if;

  -- Existing inventory ownership indexes should already enforce this.
  if exists (
    select product_id
    from public.product_inventory
    where variant_id is null
    group by product_id
    having count(*) > 1
  ) or exists (
    select variant_id
    from public.product_inventory
    where variant_id is not null
    group by variant_id
    having count(*) > 1
  ) then
    raise exception
      'Duplicate inventory owners exist; resolve them before applying this migration.';
end if;

  -- Existing quantity constraint should already enforce this.
  if exists (
    select 1
    from public.product_inventory
    where quantity < 0
  ) then
    raise exception
      'Negative inventory exists; resolve it before applying this migration.';
end if;

  -- Detect inventory records referencing nonexistent variants.
  if exists (
    select 1
    from public.product_inventory i
    left join public.product_variants v
      on v.id = i.variant_id
    where i.variant_id is not null
      and v.id is null
  ) then
    raise exception
      'Inventory records reference nonexistent variants; resolve them before applying this migration.';
end if;

  -- Detect stock movement records referencing nonexistent variants.
  if exists (
    select 1
    from public.stock_movements m
    left join public.product_variants v
      on v.id = m.variant_id
    where m.variant_id is not null
      and v.id is null
  ) then
    raise exception
      'Stock movement records reference nonexistent variants; resolve them before applying this migration.';
end if;

  -- Ensure inventory variants belong to the recorded product.
  if exists (
    select 1
    from public.product_inventory i
    join public.product_variants v
      on v.id = i.variant_id
    where v.product_id <> i.product_id
  ) then
    raise exception
      'Inventory records reference variants belonging to another product; resolve them before applying this migration.';
end if;

  -- Ensure movement variants belong to the recorded product.
  if exists (
    select 1
    from public.stock_movements m
    join public.product_variants v
      on v.id = m.variant_id
    where v.product_id <> m.product_id
  ) then
    raise exception
      'Stock movements reference variants belonging to another product; resolve them before applying this migration.';
end if;

end;
$preflight$;


-- =========================================================
-- 2. VARIANT UNIQUENESS
-- =========================================================

-- SKU uniqueness is case-insensitive.
-- Blank and NULL SKUs are excluded.
create unique index if not exists
    product_variants_sku_unique_ci_idx
    on public.product_variants (
    lower(btrim(sku))
    )
    where sku is not null
    and btrim(sku) <> '';

-- A product cannot have two variants with identical attributes.
create unique index if not exists
    product_variants_attributes_unique_idx
    on public.product_variants (
    product_id,
    attributes
    );


-- =========================================================
-- 3. VARIANT / PRODUCT OWNERSHIP INTEGRITY
-- =========================================================

-- Required as the referenced composite key for the foreign keys below.
create unique index if not exists
    product_variants_id_product_id_unique_idx
    on public.product_variants (
    id,
    product_id
    );

-- Ensure inventory variant_id and product_id always identify
-- a variant belonging to that same product.
alter table public.product_inventory
    add constraint product_inventory_variant_product_fkey
        foreign key (variant_id, product_id)
            references public.product_variants (id, product_id);

-- Ensure stock movement variant_id and product_id always identify
-- a variant belonging to that same product.
alter table public.stock_movements
    add constraint stock_movements_variant_product_fkey
        foreign key (variant_id, product_id)
            references public.product_variants (id, product_id);


-- =========================================================
-- 4. ATOMIC ADMIN INVENTORY ADJUSTMENT
-- =========================================================

create or replace function public.admin_adjust_product_inventory(
  p_product_id uuid,
  p_variant_id uuid,
  p_quantity_change integer,
  p_reason text
)
returns integer
language plpgsql
security definer
set search_path = ''
as $function$

declare
actor_id uuid := auth.uid();
  current_quantity integer;
  resulting_quantity integer;
  inventory_id uuid;
  has_variants boolean;

begin

  -- Only administrators may adjust inventory.
  -- Reuses the existing SECURITY DEFINER role helper.
  if actor_id is null
     or not public.has_role(
       'admin'::public.app_role,
       actor_id
     ) then

    raise exception 'Administrator access required.'
      using errcode = '42501';

end if;


  -- Validate adjustment input.
  if p_product_id is null
     or p_quantity_change is null
     or p_quantity_change = 0
     or p_reason is null
     or btrim(p_reason) = ''
     or length(btrim(p_reason)) > 500 then

    raise exception
      'Product, nonzero adjustment, and a reason of at most 500 characters are required.'
      using errcode = '22023';

end if;


  -- Confirm that the product exists.
  if not exists (
    select 1
    from public.products p
    where p.id = p_product_id
  ) then

    raise exception 'Product not found.'
      using errcode = '22023';

end if;


  -- A product with variant records must use variant-level inventory.
  -- This includes inactive variants, preserving the existing
  -- inventory model.
select exists (
    select 1
    from public.product_variants v
    where v.product_id = p_product_id
)
into has_variants;


if (p_variant_id is null and has_variants)
     or (p_variant_id is not null and not has_variants) then

    raise exception
      'Inventory owner does not match the product variant configuration.'
      using errcode = '22023';

end if;


  -- If a variant was supplied, verify that it belongs to this product.
  if p_variant_id is not null
     and not exists (
       select 1
       from public.product_variants v
       where v.id = p_variant_id
         and v.product_id = p_product_id
     ) then

    raise exception 'Variant does not belong to this product.'
      using errcode = '22023';

end if;


  -- Serialize adjustments for the same inventory owner.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(
      'shop-inventory:'
        || p_product_id::text
        || ':'
        || coalesce(p_variant_id::text, 'product'),
      0
    )
  );


  -- Lock the inventory row before reading its quantity.
select
    i.id,
    i.quantity
into
    inventory_id,
    current_quantity
from public.product_inventory i
where i.product_id = p_product_id
  and (
    (p_variant_id is null and i.variant_id is null)
        or i.variant_id = p_variant_id
    )
    for update;


-- Create an inventory row if one does not exist.
-- low_stock_threshold uses its existing default of 5.
if inventory_id is null then

    insert into public.product_inventory (
      product_id,
      variant_id,
      quantity
    )
    values (
      p_product_id,
      p_variant_id,
      0
    )
    returning id, quantity
    into inventory_id, current_quantity;

end if;


  -- Calculate the resulting quantity.
  resulting_quantity :=
    current_quantity + p_quantity_change;


  -- Reject adjustments that would result in negative inventory.
  if resulting_quantity < 0 then

    raise exception
      'Inventory adjustment would result in negative stock.'
      using errcode = '22023';

end if;


  -- Update inventory.
update public.product_inventory
set
    quantity = resulting_quantity,
    updated_at = pg_catalog.now()
where id = inventory_id;


-- Record the corresponding stock movement.
-- Both operations commit or roll back together.
insert into public.stock_movements (
    product_id,
    variant_id,
    quantity_change,
    reason,
    created_by
)
values (
           p_product_id,
           p_variant_id,
           p_quantity_change,
           btrim(p_reason),
           actor_id
       );


return resulting_quantity;

end;

$function$;


-- =========================================================
-- 5. FUNCTION EXECUTION PERMISSIONS
-- =========================================================

-- Remove default execution permissions.
revoke all
    on function public.admin_adjust_product_inventory(
    uuid,
    uuid,
    integer,
    text
    )
    from public, anon;

-- Authenticated users can call the RPC, but the function itself
-- verifies that the caller has the admin role.
grant execute
on function public.admin_adjust_product_inventory(
  uuid,
  uuid,
  integer,
  text
)
to authenticated;


commit;
