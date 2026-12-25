create table if not exists public.profile (id int primary key check (id = 1), data jsonb not null);
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) <= 100),
  email text not null check (char_length(email) <= 200),
  message text not null check (char_length(message) <= 2000)
);
alter table public.profile enable row level security;
alter table public.messages enable row level security;

grant select on public.profile to anon, authenticated;
grant insert, update on public.profile to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, delete on public.messages to authenticated;

drop policy if exists "anyone reads profile" on public.profile;
create policy "anyone reads profile" on public.profile for select using (true);
drop policy if exists "owner adds profile" on public.profile;
create policy "owner adds profile" on public.profile for insert to authenticated with check (auth.uid() = 'a5ef0b8e-7661-4c1c-9f8b-650d99a55392');
drop policy if exists "owner edits profile" on public.profile;
create policy "owner edits profile" on public.profile for update to authenticated using (auth.uid() = 'a5ef0b8e-7661-4c1c-9f8b-650d99a55392') with check (auth.uid() = 'a5ef0b8e-7661-4c1c-9f8b-650d99a55392');
drop policy if exists "anyone sends message" on public.messages;
create policy "anyone sends message" on public.messages for insert to anon, authenticated with check (true);
drop policy if exists "owner reads messages" on public.messages;
create policy "owner reads messages" on public.messages for select to authenticated using (auth.uid() = 'a5ef0b8e-7661-4c1c-9f8b-650d99a55392');
drop policy if exists "owner deletes messages" on public.messages;
create policy "owner deletes messages" on public.messages for delete to authenticated using (auth.uid() = 'a5ef0b8e-7661-4c1c-9f8b-650d99a55392');
notify pgrst, 'reload schema';
