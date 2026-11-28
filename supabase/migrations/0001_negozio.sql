-- Negozio codice: lista d'attesa, ordini, licenze e download.
-- Le scritture avvengono solo lato server con la service role (webhook Stripe,
-- API della lista d'attesa e dei download). Gli utenti leggono solo i propri dati.

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  product_slug text,
  tier text check (tier in ('personale', 'commerciale')),
  consent boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists waitlist_email_product_idx
  on public.waitlist (lower(email), coalesce(product_slug, ''));

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  stripe_session_id text not null unique,
  stripe_payment_intent text,
  product_slug text not null,
  tier text not null check (tier in ('personale', 'commerciale')),
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'eur',
  livemode boolean not null,
  customer_email text,
  status text not null default 'paid' check (status in ('paid', 'refunded')),
  created_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id);

create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  order_id uuid not null unique references public.orders (id) on delete restrict,
  product_slug text not null,
  tier text not null check (tier in ('personale', 'commerciale')),
  license_key text not null unique,
  updates_until timestamptz not null,
  status text not null default 'active' check (status in ('active', 'revoked')),
  livemode boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists licenses_user_idx on public.licenses (user_id);

create table if not exists public.downloads (
  id bigint generated always as identity primary key,
  license_id uuid not null references public.licenses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists downloads_license_idx on public.downloads (license_id, created_at);

alter table public.waitlist enable row level security;
alter table public.orders enable row level security;
alter table public.licenses enable row level security;
alter table public.downloads enable row level security;

-- Nessuna policy sulla lista d'attesa: solo la service role la legge e la scrive.

create policy "orders: lettura dei propri"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "licenses: lettura delle proprie"
  on public.licenses for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "downloads: lettura dei propri"
  on public.downloads for select to authenticated
  using ((select auth.uid()) = user_id);
