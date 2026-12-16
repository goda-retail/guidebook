-- =====================================================================
--  GODA Guidebook — skema database Supabase
--  Jalankan SEKALI di Supabase → SQL Editor → New query → Run.
--  Aman dijalankan ulang (idempotent).
-- =====================================================================

-- 1) Tabel isi panduan --------------------------------------------------
create table if not exists public.guide_sections (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title       text not null,
  category    text not null default '',
  icon        text not null default '',
  sort_order  integer not null default 0,
  published   boolean not null default true,
  blocks      jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.guide_meta (
  id          integer primary key default 1 check (id = 1),
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- Daftar email yang boleh mengedit
create table if not exists public.guide_admins (
  email text primary key
);

-- 2) updated_at otomatis ------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at := now(); return new; end $$;

drop trigger if exists trg_sections_touch on public.guide_sections;
create trigger trg_sections_touch before update on public.guide_sections
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_meta_touch on public.guide_meta;
create trigger trg_meta_touch before update on public.guide_meta
  for each row execute function public.touch_updated_at();

-- 3) Cek admin ----------------------------------------------------------
create or replace function public.is_guide_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.guide_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_guide_admin() to anon, authenticated;

-- 4) Row Level Security: publik hanya BACA, admin boleh tulis -----------
alter table public.guide_sections enable row level security;
alter table public.guide_meta     enable row level security;
alter table public.guide_admins   enable row level security;  -- tanpa policy = tidak bisa diakses dari API

drop policy if exists "sections: public read" on public.guide_sections;
create policy "sections: public read" on public.guide_sections
  for select to anon, authenticated
  using (published or public.is_guide_admin());

drop policy if exists "sections: admin write" on public.guide_sections;
create policy "sections: admin write" on public.guide_sections
  for all to authenticated
  using (public.is_guide_admin()) with check (public.is_guide_admin());

drop policy if exists "meta: public read" on public.guide_meta;
create policy "meta: public read" on public.guide_meta
  for select to anon, authenticated using (true);

drop policy if exists "meta: admin write" on public.guide_meta;
create policy "meta: admin write" on public.guide_meta
  for all to authenticated
  using (public.is_guide_admin()) with check (public.is_guide_admin());

-- 5) Storage untuk gambar (bucket publik "guide") -----------------------
insert into storage.buckets (id, name, public)
values ('guide', 'guide', true)
on conflict (id) do update set public = true;

drop policy if exists "guide images: admin insert" on storage.objects;
create policy "guide images: admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'guide' and public.is_guide_admin());

drop policy if exists "guide images: admin update" on storage.objects;
create policy "guide images: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'guide' and public.is_guide_admin());

drop policy if exists "guide images: admin delete" on storage.objects;
create policy "guide images: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'guide' and public.is_guide_admin());

-- 6) DAFTARKAN EMAIL ADMIN ----------------------------------------------
--    Ganti dengan email kakak (dan tim) — harus sama dengan user yang dibuat
--    di Authentication → Users.
insert into public.guide_admins (email) values
  ('ganti-dengan-email-kamu@contoh.com')
on conflict do nothing;
