-- إشعارات عقيق: طابور الإرسال ودواله
-- ملاحظة: توكن الإرسال لا يُحفظ في هذا الملف؛ يُضبط مرة واحدة في app_config.

create table if not exists public.notification_queue (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  slot text not null,
  kind text not null,
  title text not null,
  body text,
  url text default '/#for-you',
  fire_at timestamptz not null,
  status text not null default 'pending',
  attempts int not null default 0,
  last_error text,
  created_at timestamptz not null default now(),
  constraint notification_queue_unique unique (user_id, day, slot)
);
create index if not exists notification_queue_due_idx on public.notification_queue (status, fire_at);

alter table public.notification_queue enable row level security;
drop policy if exists nq_own_insert on public.notification_queue;
create policy nq_own_insert on public.notification_queue for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists nq_own_select on public.notification_queue;
create policy nq_own_select on public.notification_queue for select to authenticated using (auth.uid() = user_id);

create table if not exists public.app_config (key text primary key, value text not null);
alter table public.app_config enable row level security;

create or replace function public.notifications_due(p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  if p_token is null or p_token = '' or not exists (select 1 from public.app_config where key = 'notifications_token' and value = p_token) then
    raise exception 'unauthorized';
  end if;
  select coalesce(jsonb_agg(x), '[]'::jsonb) into v from (
    select q.id, q.user_id, q.day, q.slot, q.kind, q.title, q.body, q.url,
      (select jsonb_agg(jsonb_build_object('id', s.id, 'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth_key', s.auth_key))
         from public.push_subscriptions s
        where s.user_id = q.user_id and s.disabled = false) as subs
      from public.notification_queue q
     where q.status = 'pending' and q.fire_at <= now() and q.attempts < 3
     order by q.fire_at
     limit 300
  ) x;
  return v;
end $$;

create or replace function public.notifications_mark(p_token text, p_id bigint, p_status text, p_error text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_token is null or p_token = '' or not exists (select 1 from public.app_config where key = 'notifications_token' and value = p_token) then
    raise exception 'unauthorized';
  end if;
  update public.notification_queue
     set status = p_status, last_error = p_error, attempts = attempts + 1
   where id = p_id;
end $$;

create or replace function public.notifications_disable_sub(p_token text, p_sub_id uuid, p_error text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_token is null or p_token = '' or not exists (select 1 from public.app_config where key = 'notifications_token' and value = p_token) then
    raise exception 'unauthorized';
  end if;
  update public.push_subscriptions set disabled = true, last_error = p_error where id = p_sub_id;
end $$;

grant execute on function public.notifications_due(text) to anon, authenticated;
grant execute on function public.notifications_mark(text,bigint,text,text) to anon, authenticated;
grant execute on function public.notifications_disable_sub(text,uuid,text) to anon, authenticated;
