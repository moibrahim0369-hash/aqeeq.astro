-- Server-only compatibility texts (synastry, composite, matrix compat). No client access; read only by the compat-content function.
begin;
create table if not exists public.compat_private_files(path text primary key,payload jsonb not null,updated_at timestamptz not null default now());
alter table public.compat_private_files enable row level security;
revoke all on public.compat_private_files from public,anon,authenticated;
grant select,insert,update on public.compat_private_files to service_role;
commit;
