-- Run this once in the Supabase SQL Editor.
create table if not exists public.saved_products (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null,
  product jsonb not null,
  saved_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

alter table public.saved_products enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.saved_products to authenticated;

drop policy if exists "Users can read their saved products" on public.saved_products;
drop policy if exists "Users can save their own products" on public.saved_products;
drop policy if exists "Users can update their own saved products" on public.saved_products;
drop policy if exists "Users can delete their own saved products" on public.saved_products;

create policy "Users can read their saved products"
  on public.saved_products for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save their own products"
  on public.saved_products for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own saved products"
  on public.saved_products for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own saved products"
  on public.saved_products for delete
  to authenticated
  using ((select auth.uid()) = user_id);
