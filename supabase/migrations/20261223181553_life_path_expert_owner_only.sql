-- Owner-only Egyptian Life Path library. Deliberately independent from public
-- readings and from the Matrix dialect tables. Reuse the already-confirmed
-- hand-selected owner account predicate; app-admin alone is not sufficient.
begin;
create table public.life_path_expert_dialect (
  reading_key text not null check (
    length(reading_key) between 5 and 180 and
    reading_key ~ '^(individual|compat)/[a-z0-9_]+(/[a-z0-9_]+){1,5}$'
  ),
  source_version text not null check (length(source_version) between 1 and 120),
  payload jsonb not null check (coalesce((
    jsonb_typeof(payload) = 'object'
    and payload->>'schemaVersion' = '1'
    and payload->>'readingKey' = reading_key
    and payload->>'sourceVersion' = source_version
    and payload->>'locale' = 'ar-EG'
    and payload->>'status' = 'approved'
    and jsonb_typeof(payload->'title') = 'string'
    and length(btrim(payload->>'title')) between 1 and 400
    and jsonb_typeof(payload->'blocks') = 'array'
    and jsonb_array_length(payload->'blocks') between 1 and 100
    and jsonb_typeof(payload->'questions') = 'array'
    and jsonb_array_length(payload->'questions') <= 40
  ),false)),
  created_at timestamptz not null default now(),
  primary key(reading_key,source_version)
);
alter table public.life_path_expert_dialect enable row level security;
revoke all on table public.life_path_expert_dialect from public, anon, authenticated;
grant select on table public.life_path_expert_dialect to authenticated;
grant select,insert,update,delete on table public.life_path_expert_dialect to service_role;
create policy life_path_expert_dialect_owner_read on public.life_path_expert_dialect
for select to authenticated
using ((select auth.uid()) is not null and (select public.is_matrix_expert_owner()));
-- No public function, write grants, storage policy or review/admin bypass is added.
commit;
