-- Owner-only karmic expert copy: stored next to the buyer text in the locked table,
-- returned by karmic_expert only when the signed-in account passes is_app_admin.
begin;

alter table public.karmic_content add column if not exists expert_body text;

create or replace function public.karmic_expert(p_date text) returns text
language plpgsql stable security definer set search_path='' as $$
declare c text;
begin
  if not public.is_app_admin() then raise exception 'forbidden'; end if;
  c := public.karmic_code_for(p_date);
  if c is null then return null; end if;
  return (select k.expert_body from public.karmic_content k where k.code = c);
end $$;
revoke all on function public.karmic_expert(text) from public, anon;
grant execute on function public.karmic_expert(text) to authenticated;

commit;
