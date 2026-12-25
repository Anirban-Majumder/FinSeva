-- One row per person: the whole return as JSON. See TaxReturn in lib/taxReturn.tsx.
create table public.returns (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (pg_column_size(data) < 8192)
);

alter table public.returns enable row level security;

revoke all on public.returns from anon, authenticated;
grant select, insert, update, delete on public.returns to authenticated;

create policy "People only reach their own return"
  on public.returns for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
