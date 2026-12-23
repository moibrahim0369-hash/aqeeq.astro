-- Schema applied 2026-12-23. Owner identity assignment is intentionally out-of-band and private.
-- Separate from astro_private_files/compat_private_files: public review modes cannot read any of these records.
begin;
-- No administrator is automatically given access. Seed the verified owner's
-- auth user id in a separate deployment step after explicit identity confirmation.
create table public.matrix_expert_owner_accounts (
 user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.matrix_expert_owner_accounts enable row level security;
revoke all on table public.matrix_expert_owner_accounts from public,anon,authenticated;
grant select on table public.matrix_expert_owner_accounts to authenticated;
grant select,insert,update,delete on table public.matrix_expert_owner_accounts to service_role;
create policy matrix_expert_owner_self on public.matrix_expert_owner_accounts for select to authenticated using ((select auth.uid())=user_id);
create function public.is_matrix_expert_owner() returns boolean language sql stable security invoker set search_path='' as $$
 select auth.uid() is not null and public.is_app_admin() and exists(select 1 from public.matrix_expert_owner_accounts where user_id=auth.uid())
$$;
revoke all on function public.is_matrix_expert_owner() from public,anon;
grant execute on function public.is_matrix_expert_owner() to authenticated;

create table public.matrix_expert_dialect (
  source_path text not null check (source_path ~ '^matrix/[A-Za-z0-9_./-]+[.]json$' and position('..' in source_path)=0 and length(source_path)<=500),
  source_version text not null check (length(source_version) between 1 and 200),
  source_sha256 text not null check (source_sha256 ~ '^[0-9a-f]{64}$'),
  payload jsonb not null check (coalesce((
    jsonb_typeof(payload)='object'
    and payload->>'schemaVersion'='1'
    and payload->>'sourcePath'=source_path
    and payload->>'sourceVersion'=source_version
    and payload->>'sourceSha256'=source_sha256
    and jsonb_typeof(payload->'blocks')='array'
    and jsonb_array_length(payload->'blocks') between 1 and 300
    and payload->>'locale'='ar-EG'
    and payload->>'status' in ('approved','editorial-draft')
  ),false)),
  created_at timestamptz not null default now(),
  primary key(source_path,source_version,source_sha256)
);
alter table public.matrix_expert_dialect enable row level security;
revoke all on table public.matrix_expert_dialect from public, anon, authenticated;
grant select on table public.matrix_expert_dialect to authenticated;
grant select,insert,update,delete on table public.matrix_expert_dialect to service_role;
create policy matrix_expert_dialect_admin_read on public.matrix_expert_dialect for select to authenticated
using ((select auth.uid()) is not null and (select public.is_matrix_expert_owner()));

create table public.matrix_expert_prices (
 owner_id uuid not null references auth.users(id) on delete cascade,
 product_id text not null check (product_id in ('complete','karma','money','love','ancestry','identity','talents','chakras','programs','family','age','change','forecast','repetition','custom')),
 price_minor integer check(price_minor between 0 and 999999999),
 currency text not null default 'EGP' check(currency in ('EGP','SAR','AED','USD','EUR')),
 primary key(owner_id,product_id)
);
alter table public.matrix_expert_prices enable row level security;
revoke all on table public.matrix_expert_prices from public, anon, authenticated;
grant select,insert,update,delete on table public.matrix_expert_prices to authenticated;
grant select,insert,update,delete on table public.matrix_expert_prices to service_role;
create policy matrix_expert_price_read on public.matrix_expert_prices for select to authenticated using ((select auth.uid())=owner_id and (select public.is_matrix_expert_owner()));
create policy matrix_expert_price_insert on public.matrix_expert_prices for insert to authenticated with check ((select auth.uid())=owner_id and (select public.is_matrix_expert_owner()));
create policy matrix_expert_price_update on public.matrix_expert_prices for update to authenticated using ((select auth.uid())=owner_id and (select public.is_matrix_expert_owner())) with check ((select auth.uid())=owner_id and (select public.is_matrix_expert_owner()));
create policy matrix_expert_price_delete on public.matrix_expert_prices for delete to authenticated using ((select auth.uid())=owner_id and (select public.is_matrix_expert_owner()));
commit;
