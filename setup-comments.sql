create table public.comments (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  photo text not null check (char_length(photo) <= 300),
  name text not null check (char_length(name) between 1 and 60),
  comment text not null check (char_length(comment) between 1 and 500)
);
alter table public.comments enable row level security;
grant select on public.comments to anon, authenticated;
grant insert (photo, name, comment) on public.comments to anon, authenticated;
grant delete on public.comments to authenticated;
create policy "anyone reads comments" on public.comments for select using (true);
create policy "anyone adds comments" on public.comments for insert to anon, authenticated with check (true);
create policy "owner deletes comments" on public.comments for delete to authenticated using (auth.uid() = 'a5ef0b8e-7661-4c1c-9f8b-650d99a55392');
