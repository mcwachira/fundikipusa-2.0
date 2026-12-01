-- Scratch databases only. Minimal columns and role semantics used by checkout.
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
grant usage on schema auth to authenticated, anon, service_role;
create function auth.uid() returns uuid language sql stable
as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create type public.app_role as enum ('admin', 'customer', 'nurse', 'employer');
create table public.user_roles(user_id uuid, role public.app_role, primary key(user_id, role));
create function public.has_role(_role public.app_role, _user_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.user_roles where role = _role and user_id = _user_id) $$;
create table public.categories(id uuid primary key, is_active boolean not null default true, slug text unique);
create table public.products(
  id uuid primary key, category_id uuid references public.categories,
  name text not null, slug text not null, sku text, price numeric(12,2) not null,
  currency text not null default 'KES', status text not null,
  requires_shipping boolean not null default false
);
create table public.product_variants(
  id uuid primary key, product_id uuid not null references public.products, name text not null,
  sku text, price numeric(12,2) check (price >= 0), attributes jsonb not null default '{}',
  is_active boolean not null default true
);
create table public.product_inventory(
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products,
  variant_id uuid references public.product_variants, quantity integer not null default 0 check (quantity >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0), updated_at timestamptz not null default now()
);
create unique index idx_inventory_product_without_variant on public.product_inventory(product_id) where variant_id is null;
create unique index idx_inventory_variant on public.product_inventory(variant_id) where variant_id is not null;
create table public.stock_movements(
  id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products,
  variant_id uuid references public.product_variants, quantity_change integer not null,
  reason text not null, reference text, created_by uuid
);
create table public.orders(
  id uuid primary key default gen_random_uuid(), order_number text not null unique,
  user_id uuid, customer_name text not null, customer_email text not null, customer_phone text not null,
  status text not null default 'pending_payment' check(status in ('pending_payment', 'cancelled')),
  payment_status text not null default 'pending' check(payment_status in ('pending', 'paid')),
  currency text not null, subtotal numeric(12,2) not null,
  discount_total numeric(12,2) not null, shipping_total numeric(12,2) not null,
  tax_total numeric(12,2) not null, grand_total numeric(12,2) not null check (grand_total >= 0),
  shipping_address jsonb, customer_notes text, internal_notes text, paid_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.order_items(
  id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders,
  product_id uuid references public.products, variant_id uuid references public.product_variants,
  product_name text not null, variant_name text, sku text, quantity integer not null, unit_price numeric(12,2) not null,
  line_total numeric(12,2) not null, discount_amount numeric(12,2) not null, tax_amount numeric(12,2) not null,
  product_snapshot jsonb not null
);
create table public.payments(id uuid primary key, order_id uuid not null references public.orders, provider_response jsonb);
create table public.payment_events(id uuid primary key, payload jsonb, processing_error text);
grant all on public.orders, public.order_items, public.payments, public.payment_events to anon, authenticated;
grant select (internal_notes) on public.orders to anon;
grant select on public.product_inventory, public.stock_movements to authenticated;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
-- Simulate overly broad permissive legacy policies. The new guard must narrow them.
create policy legacy_orders on public.orders for all using (true) with check (true);
create policy legacy_items on public.order_items for all using (true) with check (true);
create policy legacy_payments on public.payments for all using (true) with check (true);
create policy legacy_events on public.payment_events for all using (true) with check (true);

-- Model the established Phase 2 admin shop grants and row policies.
create function public.can_manage_shop()
returns boolean language sql stable security definer set search_path = ''
as $$ select public.has_role('admin'::public.app_role, auth.uid()) $$;

grant select, insert, update, delete on public.categories, public.products, public.product_variants to authenticated;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_inventory enable row level security;
alter table public.stock_movements enable row level security;

create policy fixture_admin_categories on public.categories for all to authenticated
    using (public.can_manage_shop()) with check (public.can_manage_shop());
create policy fixture_admin_products on public.products for all to authenticated
    using (public.can_manage_shop()) with check (public.can_manage_shop());
create policy fixture_admin_variants on public.product_variants for all to authenticated
    using (public.can_manage_shop()) with check (public.can_manage_shop());
create policy fixture_admin_inventory on public.product_inventory for select to authenticated
    using (public.can_manage_shop());
create policy fixture_admin_movements on public.stock_movements for select to authenticated
    using (public.can_manage_shop());
