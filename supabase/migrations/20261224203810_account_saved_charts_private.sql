-- Private explicit saved calculator inputs, not computed or paid interpretation content.
create table public.account_saved_charts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  route text not null check (route ~ '^/([a-z0-9-]+/)?$'),
  view_hash text not null default '' check (length(view_hash)<=100 and (view_hash='' or left(view_hash,1)='#')),
  title text not null check (length(title) between 1 and 140),
  name text not null default '' check (length(name)<=140),
  birth_date date not null,
  input_data jsonb not null check (jsonb_typeof(input_data)='object' and octet_length(input_data::text)<=32768),
  fingerprint text not null check (fingerprint ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  unique(user_id,fingerprint)
);
create index account_saved_charts_owner_time_idx on public.account_saved_charts(user_id,created_at desc);
alter table public.account_saved_charts enable row level security;
revoke all on table public.account_saved_charts from public, anon, authenticated;
grant select, insert, update, delete on table public.account_saved_charts to authenticated;
create policy account_saved_charts_select on public.account_saved_charts for select to authenticated using ((select auth.uid())=user_id);
create policy account_saved_charts_insert on public.account_saved_charts for insert to authenticated with check ((select auth.uid())=user_id);
create policy account_saved_charts_update on public.account_saved_charts for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy account_saved_charts_delete on public.account_saved_charts for delete to authenticated using ((select auth.uid())=user_id);
