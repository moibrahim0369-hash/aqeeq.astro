-- Karmic tail report price: Egypt 299 EGP (wallet), everywhere else 14 USD (PayPal).
-- The old rows (199 EGP / 7 USD) stay for orders already sent at that price, but nothing new can be submitted on them.
begin;
insert into public.products(code,name_ar,amount_cents,currency,active,access_days) values
 ('karmic_tail_egp_299','الذيل الكارمي',29900,'EGP',true,null),
 ('karmic_tail_usd_14','الذيل الكارمي',1400,'USD',true,null)
on conflict(code) do nothing;

create or replace function public.karmic_submit(p_product text,p_method text,p_reference text,p_date text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); m uuid;
begin
 if u is null then raise exception 'not_authenticated'; end if;
 if p_product not in ('karmic_tail_egp_299','karmic_tail_usd_14','karmic_tail_egp_199','karmic_tail_usd_7') then raise exception 'unknown_product'; end if;
 if public.karmic_code_for(p_date) is null then raise exception 'report_unavailable'; end if;
 if exists(select 1 from public.karmic_orders o join public.manual_payments mp on mp.id=o.manual_payment_id
           where o.user_id=u and o.birth_date=p_date and mp.status in ('pending','approved')) then raise exception 'already_submitted'; end if;
 m := public.submit_manual_payment(p_product,p_method,p_reference);
 insert into public.karmic_orders(user_id,birth_date,manual_payment_id) values(u,p_date,m);
 return m;
end $$;
revoke all on function public.karmic_submit(text,text,text,text) from public,anon;
grant execute on function public.karmic_submit(text,text,text,text) to authenticated;

create or replace function public.karmic_access(p_date text) returns uuid language sql stable security definer set search_path='' as $$
 select o2.id from public.karmic_orders o2
  join public.manual_payments mp on mp.id=o2.manual_payment_id
  join public.orders o on o.id=mp.order_id
 where o2.user_id=auth.uid() and o2.birth_date=p_date and mp.user_id=auth.uid() and o.user_id=auth.uid()
   and mp.status='approved' and o.status='paid' and o.product_code in ('karmic_tail_egp_299','karmic_tail_usd_14','karmic_tail_egp_199','karmic_tail_usd_7')
   and o.amount_cents=mp.amount_cents and o.currency=mp.currency
   and exists(select 1 from public.entitlements e where e.user_id=auth.uid() and e.product=o.product_code and e.status='active' and (e.expires_at is null or e.expires_at>now()))
 limit 1;
$$;
revoke all on function public.karmic_access(text) from public,anon;
grant execute on function public.karmic_access(text) to authenticated;
commit;
