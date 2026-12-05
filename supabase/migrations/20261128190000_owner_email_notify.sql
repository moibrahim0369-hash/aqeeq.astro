-- Email the owner when a manual payment is submitted (pg_net -> edge function notify-owner-payment).
create extension if not exists pg_net with schema extensions;
do $$ begin
 if not exists(select 1 from vault.secrets where name='OWNER_NOTIFY_KEY') then
  perform vault.create_secret(replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''),'OWNER_NOTIFY_KEY');
 end if;
end $$;
create or replace function public.owner_notify_key_ok(p_key text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from vault.decrypted_secrets where name='OWNER_NOTIFY_KEY' and decrypted_secret=p_key);
$$;
revoke all on function public.owner_notify_key_ok(text) from public,anon,authenticated;
grant execute on function public.owner_notify_key_ok(text) to service_role;
create or replace function public.manual_payment_notify() returns trigger language plpgsql security definer set search_path='' as $$
declare k text;
begin
 select decrypted_secret into k from vault.decrypted_secrets where name='OWNER_NOTIFY_KEY';
 perform net.http_post(url:='https://trcveoewbxqzhhvzawxy.supabase.co/functions/v1/notify-owner-payment',
  headers:=jsonb_build_object('Content-Type','application/json','x-notify-key',k),
  body:=jsonb_build_object('id',new.id));
 return new;
exception when others then return new; -- never block a customer's payment submission
end $$;
revoke all on function public.manual_payment_notify() from public,anon,authenticated;
drop trigger if exists trg_manual_payment_notify on public.manual_payments;
create trigger trg_manual_payment_notify after insert on public.manual_payments for each row when (new.status='pending') execute function public.manual_payment_notify();
create or replace function public.owner_resend_key() returns text language sql stable security definer set search_path='' as $$ select decrypted_secret from vault.decrypted_secrets where name='RESEND_API_KEY' $$;
revoke all on function public.owner_resend_key() from public,anon,authenticated;
grant execute on function public.owner_resend_key() to service_role;
