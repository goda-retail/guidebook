-- Guidebook GODA Resource: isi dikunci di Supabase, hanya bisa dibaca akun yang ada di allowlist.
-- BELUM DIJALANKAN. Jalankan setelah cara login disetujui.
create table if not exists public.res_allowlist (
  email text primary key,           -- huruf kecil, sama dengan email di GODA Resource
  nama text,
  role text not null check (role in ('super_admin','super_spectator','master_admin','master_distributor','master_region','master_area')),
  aktif boolean not null default true,
  updated_at timestamptz not null default now()
);
create table if not exists public.res_sections (
  guide text not null check (guide in ('internal','dealer')),
  slug text not null,
  sort_order int not null,
  roles text[] not null,            -- role yang boleh melihat bagian ini
  data jsonb not null,              -- title, category, icon, blocks
  updated_at timestamptz not null default now(),
  primary key (guide, slug)
);
create table if not exists public.res_meta (guide text primary key, data jsonb not null);

alter table public.res_allowlist enable row level security;
alter table public.res_sections  enable row level security;
alter table public.res_meta      enable row level security;

-- role akun yang sedang login (null jika email tidak terdaftar / nonaktif)
create or replace function public.res_my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.res_allowlist where email = lower(auth.jwt() ->> 'email') and aktif
$$;
revoke all on function public.res_my_role() from public;
grant execute on function public.res_my_role() to authenticated;

-- akun hanya bisa melihat baris allowlist miliknya sendiri
create policy res_allow_self on public.res_allowlist for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));
-- bagian guidebook hanya untuk role yang tercantum
create policy res_sections_by_role on public.res_sections for select to authenticated
  using (public.res_my_role() = any(roles));
create policy res_meta_member on public.res_meta for select to authenticated
  using (public.res_my_role() is not null);
-- tidak ada akses untuk anon; tidak ada policy insert/update/delete (hanya service role / SQL editor)
