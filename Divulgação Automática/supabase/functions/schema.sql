-- Execute no SQL Editor do Supabase.
create table if not exists public.destinations (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('telegram')),
  destination text not null,
  created_at timestamptz not null default now(),
  unique(user_id, platform, destination)
);
create table if not exists public.broadcasts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  message text not null,
  status text not null default 'pending',
  details jsonb,
  created_at timestamptz not null default now()
);
alter table public.destinations enable row level security;
alter table public.broadcasts enable row level security;
drop policy if exists "manage own destinations" on public.destinations;
create policy "manage own destinations" on public.destinations for all to authenticated
using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "read own broadcasts" on public.broadcasts;
create policy "read own broadcasts" on public.broadcasts for select to authenticated
using (auth.uid() = user_id);
drop policy if exists "insert own broadcasts" on public.broadcasts;
create policy "insert own broadcasts" on public.broadcasts for insert to authenticated
with check (auth.uid() = user_id);
-- Crie o usuário administrador em Authentication > Users no painel Supabase.
