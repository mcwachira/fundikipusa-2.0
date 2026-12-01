
-- Adds atomic, admin-only operations for managing product image metadata.
-- Apply this migration to the linked Supabase project after reviewing it.

begin;

do $migration$
begin
    if exists (
        select 1
        from public.product_images
        where is_primary
        group by product_id
        having count(*) > 1
    ) then
        raise exception 'Resolve products with multiple primary images before applying this migration.';
end if;
end;
$migration$;

create unique index if not exists product_images_one_primary_per_product_idx
    on public.product_images (product_id)
    where is_primary;

create or replace function public.admin_set_product_primary_image(
    p_product_id text,
    p_image_id text
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
begin
    if auth.uid() is null or not exists (
        select 1
        from public.user_roles as role_row
        where role_row.user_id::text = auth.uid()::text
          and role_row.role::text = 'admin'
    ) then
        raise exception 'Administrator access required.' using errcode = '42501';
end if;

    if p_product_id is null or p_product_id = '' or p_image_id is null or p_image_id = '' then
        raise exception 'Product and image IDs are required.' using errcode = '22023';
end if;

    perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended('product-images:' || p_product_id, 0)
    );

    if not exists (
        select 1
        from public.products
        where id::text = p_product_id
    ) then
        raise exception 'Product not found.' using errcode = '22023';
end if;

update public.product_images
set is_primary = false
where product_id::text = p_product_id
      and is_primary;

update public.product_images
set is_primary = true
where product_id::text = p_product_id
      and id::text = p_image_id;

if not found then
        raise exception 'Image does not belong to the specified product.' using errcode = '22023';
end if;
end;
$function$;

create or replace function public.admin_reorder_product_images(
    p_product_id text,
    p_image_ids text[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
product_image_count bigint;
begin
    if auth.uid() is null or not exists (
        select 1
        from public.user_roles as role_row
        where role_row.user_id::text = auth.uid()::text
          and role_row.role::text = 'admin'
    ) then
        raise exception 'Administrator access required.' using errcode = '42501';
end if;

    if p_product_id is null or p_product_id = '' or p_image_ids is null then
        raise exception 'Product ID and image order are required.' using errcode = '22023';
end if;

    perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended('product-images:' || p_product_id, 0)
    );

    if not exists (
        select 1
        from public.products
        where id::text = p_product_id
    ) then
        raise exception 'Product not found.' using errcode = '22023';
end if;

    if exists (
        select requested.image_id
        from pg_catalog.unnest(p_image_ids) as requested(image_id)
        group by requested.image_id
        having count(*) > 1
    ) then
        raise exception 'Image order contains duplicate IDs.' using errcode = '22023';
end if;

select count(*)
into product_image_count
from public.product_images
where product_id::text = p_product_id;

if product_image_count <> pg_catalog.cardinality(p_image_ids) then
        raise exception 'Image order must include every image for this product exactly once.' using errcode = '22023';
end if;

    if exists (
        select 1
        from pg_catalog.unnest(p_image_ids) as requested(image_id)
        where not exists (
            select 1
            from public.product_images as image_row
            where image_row.product_id::text = p_product_id
              and image_row.id::text = requested.image_id
        )
    ) then
        raise exception 'An image does not belong to the specified product.' using errcode = '22023';
end if;

update public.product_images as image_row
set sort_order = (requested.ordinality - 1)::integer
from pg_catalog.unnest(p_image_ids) with ordinality as requested(image_id, ordinality)
where image_row.product_id::text = p_product_id
  and image_row.id::text = requested.image_id;
end;
$function$;

create or replace function public.admin_delete_product_image(
    p_product_id text,
    p_image_id text
)
returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
deleted_image_url text;
    deleted_was_primary boolean;
    replacement_image_id text;
begin
    if auth.uid() is null or not exists (
        select 1
        from public.user_roles as role_row
        where role_row.user_id::text = auth.uid()::text
          and role_row.role::text = 'admin'
    ) then
        raise exception 'Administrator access required.' using errcode = '42501';
end if;

    if p_product_id is null or p_product_id = '' or p_image_id is null or p_image_id = '' then
        raise exception 'Product and image IDs are required.' using errcode = '22023';
end if;

    perform pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended('product-images:' || p_product_id, 0)
    );

select image_row.image_url, image_row.is_primary
into deleted_image_url, deleted_was_primary
from public.product_images as image_row
where image_row.product_id::text = p_product_id
      and image_row.id::text = p_image_id
    for update;

if not found then
        raise exception 'Image does not belong to the specified product.' using errcode = '22023';
end if;

delete from public.product_images
where product_id::text = p_product_id
      and id::text = p_image_id;

if deleted_was_primary then
select image_row.id::text
into replacement_image_id
from public.product_images as image_row
where image_row.product_id::text = p_product_id
order by image_row.sort_order, image_row.created_at, image_row.id::text
    limit 1;

if replacement_image_id is not null then
update public.product_images
set is_primary = true
where product_id::text = p_product_id
              and id::text = replacement_image_id;
end if;
end if;

return deleted_image_url;
end;
$function$;

revoke all on function public.admin_set_product_primary_image(text, text) from public;
revoke all on function public.admin_reorder_product_images(text, text[]) from public;
revoke all on function public.admin_delete_product_image(text, text) from public;

revoke all on function public.admin_set_product_primary_image(text, text) from anon;
revoke all on function public.admin_reorder_product_images(text, text[]) from anon;
revoke all on function public.admin_delete_product_image(text, text) from anon;

grant execute on function public.admin_set_product_primary_image(text, text) to authenticated;
grant execute on function public.admin_reorder_product_images(text, text[]) to authenticated;
grant execute on function public.admin_delete_product_image(text, text) to authenticated;

commit;
