-- ═══════════════════════════════════════════════════════════════════════════
-- Freelancer Invoicing — Supabase Database Schema
-- Run this once in: Supabase Dashboard → SQL Editor → New Query
-- ═══════════════════════════════════════════════════════════════════════════

-- ── 1. PROFILES ─────────────────────────────────────────────────────────────
-- One row per authenticated user. Created automatically by the trigger below.
create table if not exists public.profiles (
  id                        uuid references auth.users on delete cascade primary key,

  -- Step 1 · Business identity
  legal_business_name       text,
  contact_email             text,
  contact_phone             text,
  logo_url                  text,

  -- Step 2 · Address & tax
  business_address          text,
  tax_identification_number text,

  -- Step 3 · Invoice defaults
  base_currency             text         not null default 'USD',
  default_payment_terms     integer      not null default 30,
  accepted_payment_methods  text[]                default array[]::text[],
  default_tax_rate          numeric(5,2) not null default 0,
  invoice_number_prefix     text         not null default 'INV-',
  starting_invoice_number   integer      not null default 1,
  default_footer_notes      text,

  -- Meta
  onboarding_complete       boolean      not null default false,
  created_at                timestamptz  not null default now(),
  updated_at                timestamptz  not null default now()
);

comment on table public.profiles is
  'One row per auth user, created by trigger on signup. Holds all onboarding fields.';

-- ── 2. CLIENTS ──────────────────────────────────────────────────────────────
create table if not exists public.clients (
  id         uuid        default gen_random_uuid() primary key,
  user_id    uuid        references public.profiles(id) on delete cascade not null,
  name       text        not null,
  email      text,
  address    text,
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── 3. ROW LEVEL SECURITY ───────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.clients  enable row level security;

-- Profiles: each user can only read and update their own row.
-- INSERT is handled exclusively by the trigger (security definer).
create policy "profiles: owner select"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: owner update"
  on public.profiles for update
  using (auth.uid() = id);

-- Clients: full CRUD for the owner only.
create policy "clients: owner select"
  on public.clients for select
  using (auth.uid() = user_id);

create policy "clients: owner insert"
  on public.clients for insert
  with check (auth.uid() = user_id);

create policy "clients: owner update"
  on public.clients for update
  using (auth.uid() = user_id);

create policy "clients: owner delete"
  on public.clients for delete
  using (auth.uid() = user_id);

-- ── 4. STORAGE BUCKET ───────────────────────────────────────────────────────
-- Run these after enabling Storage in your Supabase project.
-- (Dashboard → Storage → Create bucket → name: "logos", Public: ON)

-- Allow authenticated users to upload/replace their own logo.
create policy "logos: owner upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "logos: owner update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Anyone can read logo files (they appear on client-facing invoices).
create policy "logos: public read"
  on storage.objects for select
  using (bucket_id = 'logos');

-- ── 3b. INVOICES ────────────────────────────────────────────────────────────
create table if not exists public.invoices (
  id             uuid        default gen_random_uuid() primary key,
  user_id        uuid        references public.profiles(id) on delete cascade not null,
  number         text        not null default '',
  status         text        not null default 'draft',
  issue_date     date,
  due_date       date,
  client_name    text        not null default '',
  client_email   text        not null default '',
  client_address text        not null default '',
  tax_rate       text        not null default '0',
  items          jsonb       not null default '[]',
  history        jsonb       not null default '[]',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

alter table public.invoices enable row level security;

create policy "invoices: owner select"
  on public.invoices for select using (auth.uid() = user_id);

create policy "invoices: owner insert"
  on public.invoices for insert with check (auth.uid() = user_id);

create policy "invoices: owner update"
  on public.invoices for update using (auth.uid() = user_id);

create policy "invoices: owner delete"
  on public.invoices for delete using (auth.uid() = user_id);

-- ── 5. AUTO-UPDATE updated_at ────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

create or replace trigger clients_updated_at
  before update on public.clients
  for each row execute procedure public.set_updated_at();

create or replace trigger invoices_updated_at
  before update on public.invoices
  for each row execute procedure public.set_updated_at();

-- ── 6. AUTH TRIGGER — create blank profile row on signup ────────────────────
-- security definer lets the function write to profiles even though
-- the new user has no RLS permissions yet at the moment of signup.
create or replace function public.handle_new_user()
returns trigger language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, contact_email)
  values (new.id, new.email);
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
