# Shopfront

A full-stack e-commerce storefront: product catalog, real user accounts, cart, checkout, order history, and an admin panel to manage products — built entirely on free tiers, no API keys or credit card required.

## Features

- Browse products by category
- Sign up / sign in with real accounts (Supabase Auth)
- Add to cart, adjust quantities, remove items — cart stored per user in Postgres
- Checkout creates a real order + order line items, protected by row-level security
- Order history with per-order detail pages
- Admin panel (role-gated) to create, edit, and delete products

## Tech stack

Next.js 15 (App Router, Server Actions) · TypeScript · Tailwind CSS · Supabase (Postgres + Auth + Row Level Security)

## Local setup

1. Create a free project at https://supabase.com
2. In your Supabase project: **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and run it. This creates all tables, security policies, and a few sample products.
3. In your Supabase project: **Project Settings → API**, copy the **Project URL** and **anon public key**.
4. `npm install`
5. Copy `.env.local.example` to `.env.local` and fill in the two values from step 3.
6. `npm run dev`, open http://localhost:3000
7. Sign up for an account in the running app.
8. Back in Supabase: **Table Editor → profiles**, find your row, set `is_admin` to `true`. Reload the app — you'll now see an "Admin" link in the navbar.

## Deployment

Deploy to Vercel, and add the same two environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in the Vercel project settings.
