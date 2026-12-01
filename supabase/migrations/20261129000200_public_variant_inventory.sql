
-- Exposes catalogue stock by its actual inventory owner.
-- This does not grant direct table access and returns rows only
-- for active products and active variants.

begin;

create or replace function public.get_public_product_inventory()
returns table(
    product_id text,
    variant_id text,
    quantity integer
)
language sql
stable
security definer
set search_path = ''
as $function$
select
    inventory.product_id::text,
    inventory.variant_id::text,
    inventory.quantity::integer
from public.product_inventory as inventory
         join public.products as product
              on product.id = inventory.product_id
         left join public.product_variants as variant
                   on variant.id = inventory.variant_id
                       and variant.product_id = inventory.product_id
where product.status::text = 'active'
      and (
          (
              inventory.variant_id is null
              and not exists (
                  select 1
                  from public.product_variants as any_variant
                  where any_variant.product_id = product.id
              )
          )
          or (
              inventory.variant_id is not null
              and variant.is_active is true
          )
      );
$function$;

revoke all on function public.get_public_product_inventory() from public;

grant execute on function public.get_public_product_inventory()
to anon, authenticated;

commit;
