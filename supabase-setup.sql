-- Create a Supabase Auth user for the site owner before running this script.
-- Owner UID from Authentication > Users.

insert into storage.buckets (id, name, public)
values ('episodes', 'episodes', true)
on conflict (id) do update set public = true;

create table if not exists public.episodes (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 160),
  storage_path text not null unique,
  created_at timestamptz not null default now()
);

revoke all on table public.episodes from anon, authenticated;
grant select on table public.episodes to anon, authenticated;
grant insert, delete on table public.episodes to authenticated;

alter table public.episodes enable row level security;

drop policy if exists "Anyone can read published episodes" on public.episodes;
create policy "Anyone can read published episodes"
  on public.episodes for select
  to anon, authenticated
  using (true);

drop policy if exists "Owner can publish episodes" on public.episodes;
create policy "Owner can publish episodes"
  on public.episodes for insert
  to authenticated
  with check (
    (select auth.uid()) = 'efbe710f-4439-4288-b279-f05a1339bfdf'::uuid
  );

drop policy if exists "Owner can delete episodes" on public.episodes;
create policy "Owner can delete episodes"
  on public.episodes for delete
  to authenticated
  using (
    (select auth.uid()) = 'efbe710f-4439-4288-b279-f05a1339bfdf'::uuid
  );

drop policy if exists "Anyone can read published episode images" on storage.objects;
create policy "Anyone can read published episode images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'episodes');

drop policy if exists "Owner can upload episode images" on storage.objects;
create policy "Owner can upload episode images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'episodes'
    and (select auth.uid()) = 'efbe710f-4439-4288-b279-f05a1339bfdf'::uuid
  );

drop policy if exists "Owner can delete episode images" on storage.objects;
create policy "Owner can delete episode images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'episodes'
    and (select auth.uid()) = 'efbe710f-4439-4288-b279-f05a1339bfdf'::uuid
  );
