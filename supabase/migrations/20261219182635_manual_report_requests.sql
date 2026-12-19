begin;

create table public.manual_report_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product text not null check (product in ('year-2027','karmic-tail','life-path')),
  created_at timestamptz not null default now(),
  status text not null default 'requested' check (status in ('requested','quoted','verified','closed')),
  amount_minor integer check (amount_minor > 0 and amount_minor <= 100000000),
  currency text check (currency in ('EGP','USD')),
  transfer_details text check (char_length(btrim(transfer_details)) between 5 and 600),
  check (status not in ('quoted','verified') or
        (amount_minor is not null and currency is not null and transfer_details is not null))
);
create unique index manual_report_one_active_per_product
  on public.manual_report_requests(user_id,product) where status in ('requested','quoted');
create index manual_report_owner on public.manual_report_requests(user_id,created_at desc);

create table public.manual_report_transfer_refs (
  request_id uuid primary key references public.manual_report_requests(id) on delete cascade,
  reference text not null check (reference ~ '^[A-Za-z0-9٠-٩۰-۹][A-Za-z0-9٠-٩۰-۹ ./_-]{1,78}[A-Za-z0-9٠-٩۰-۹]$'),
  received_at timestamptz not null default now()
);

alter table public.manual_report_requests enable row level security;
alter table public.manual_report_transfer_refs enable row level security;
revoke all on public.manual_report_requests, public.manual_report_transfer_refs from public,anon,authenticated;
grant all on public.manual_report_requests, public.manual_report_transfer_refs to service_role;
grant select on public.manual_report_requests to authenticated;
grant insert(product) on public.manual_report_requests to authenticated;
grant select(request_id,received_at) on public.manual_report_transfer_refs to authenticated;
grant insert(request_id,reference) on public.manual_report_transfer_refs to authenticated;

create policy manual_order_read_own on public.manual_report_requests for select to authenticated
  using (user_id = (select auth.uid()) and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false);
create policy manual_order_create_own on public.manual_report_requests for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'requested'
    and coalesce((select (auth.jwt()->>'is_anonymous')::boolean),false) = false);
create policy manual_ref_read_own on public.manual_report_transfer_refs for select to authenticated
  using (exists (select 1 from public.manual_report_requests r where r.id = request_id and r.user_id = (select auth.uid())));
create policy manual_ref_after_quote on public.manual_report_transfer_refs for insert to authenticated
  with check (exists (select 1 from public.manual_report_requests r where r.id = request_id
    and r.user_id = (select auth.uid()) and r.status = 'quoted'));

commit;
