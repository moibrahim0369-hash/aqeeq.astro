-- Locked astrology text library: files, one birth date per account, per-day distinct-path quota. No client access.
begin;
create table if not exists public.astro_private_files(path text primary key,payload jsonb not null,hook jsonb,updated_at timestamptz not null default now());
create table if not exists public.astro_account_reading(user_id uuid primary key,birth_key text not null,corrections integer not null default 0,created_at timestamptz not null default now());
create table if not exists public.astro_path_access(user_id uuid not null,day date not null,path text not null,primary key(user_id,day,path));
alter table public.astro_private_files enable row level security;
alter table public.astro_account_reading enable row level security;
alter table public.astro_path_access enable row level security;
revoke all on public.astro_private_files,public.astro_account_reading,public.astro_path_access from public,anon,authenticated;
grant select,insert,update on public.astro_private_files,public.astro_account_reading,public.astro_path_access to service_role;
grant delete on public.astro_path_access to service_role;
create or replace function public.astro_access(p_user uuid,p_birth text,p_paths text[],p_owner boolean,p_limit integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare b text; n integer; fresh integer;
begin
 if p_owner then return jsonb_build_object('ok',true); end if;
 if p_birth is null or p_birth !~ '^\d{4}-\d{2}-\d{2}$' then return jsonb_build_object('ok',false,'reason','birth_required'); end if;
 select birth_key into b from public.astro_account_reading where user_id=p_user;
 if b is null then insert into public.astro_account_reading(user_id,birth_key) values(p_user,p_birth) on conflict(user_id) do nothing; select birth_key into b from public.astro_account_reading where user_id=p_user; end if;
 if b<>p_birth then return jsonb_build_object('ok',false,'reason','birth_locked'); end if;
 delete from public.astro_path_access where day<current_date-3;
 select count(*) into n from public.astro_path_access where user_id=p_user and day=current_date;
 select count(*) into fresh from unnest(p_paths) x(p) where not exists(select 1 from public.astro_path_access a where a.user_id=p_user and a.day=current_date and a.path=x.p);
 if n+fresh>p_limit then return jsonb_build_object('ok',false,'reason','quota_exceeded'); end if;
 insert into public.astro_path_access(user_id,day,path) select p_user,current_date,x from unnest(p_paths) x on conflict do nothing;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.astro_access(uuid,text,text[],boolean,integer) from public,anon,authenticated;
grant execute on function public.astro_access(uuid,text,text[],boolean,integer) to service_role;
commit;
