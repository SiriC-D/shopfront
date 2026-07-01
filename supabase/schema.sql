-- =========================================================
-- SHOPFRONT DATABASE SCHEMA
-- Run this entire file in Supabase: Project -> SQL Editor -> New query -> Run
-- =========================================================

-- ---------------------------------------------------------
-- PROFILES
-- One row per auth user. is_admin controls access to /admin.
-- ---------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Users can view their own profile"
  on profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on profiles for update
  using (auth.uid() = id);

-- Automatically create a profile row whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------
-- PRODUCTS
-- Publicly readable. Only admins can write.
-- ---------------------------------------------------------
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents >= 0),
  image_url text not null default '',
  category text not null default 'general',
  stock integer not null default 0,
  created_at timestamptz not null default now()
);

alter table products enable row level security;

create policy "Anyone can view products"
  on products for select
  using (true);

create policy "Admins can insert products"
  on products for insert
  with check (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can update products"
  on products for update
  using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

create policy "Admins can delete products"
  on products for delete
  using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- ---------------------------------------------------------
-- CART ITEMS
-- Each user can only see/change their own cart.
-- ---------------------------------------------------------
create table if not exists cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

alter table cart_items enable row level security;

create policy "Users manage their own cart"
  on cart_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------
-- ORDERS + ORDER ITEMS
-- Created at checkout. Users can only see their own orders.
-- ---------------------------------------------------------
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  total_cents integer not null default 0,
  status text not null default 'placed',
  created_at timestamptz not null default now()
);

alter table orders enable row level security;

create policy "Users view their own orders"
  on orders for select
  using (auth.uid() = user_id);

create policy "Users create their own orders"
  on orders for insert
  with check (auth.uid() = user_id);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,
  unit_price_cents integer not null,
  quantity integer not null
);

alter table order_items enable row level security;

create policy "Users view items on their own orders"
  on order_items for select
  using (
    exists (select 1 from orders where orders.id = order_id and orders.user_id = auth.uid())
  );

create policy "Users create items on their own orders"
  on order_items for insert
  with check (
    exists (select 1 from orders where orders.id = order_id and orders.user_id = auth.uid())
  );

-- ---------------------------------------------------------
-- SEED DATA — a few sample products so the store isn't empty
-- ---------------------------------------------------------
insert into products (name, description, price_cents, image_url, category, stock)
values
  ('Minimal Desk Lamp', 'A sleek adjustable LED desk lamp with warm and cool light modes.', 3499, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600', 'home', 25),
  ('Canvas Backpack', 'Durable water-resistant canvas backpack with laptop sleeve.', 5999, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', 'accessories', 40),
  ('Ceramic Pour-Over Set', 'Hand-glazed ceramic pour-over coffee dripper and mug set.', 4299, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600', 'home', 15),
  ('Wireless Earbuds', 'Compact true-wireless earbuds with active noise cancellation.', 7999, 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600', 'electronics', 60),
  ('Merino Wool Scarf', 'Soft merino wool scarf, hand-finished, one size.', 2899, 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=600', 'accessories', 30),
  ('Mechanical Keyboard', 'Compact 65% mechanical keyboard with hot-swappable switches.', 8999, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600', 'electronics', 20)
on conflict do nothing;

-- =========================================================
-- After running this file, make yourself an admin:
-- 1. Sign up for an account in the running app.
-- 2. In Supabase: Table Editor -> profiles -> find your row -> set is_admin to true.
-- =========================================================
