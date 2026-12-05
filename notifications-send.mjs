/* عقيق أسترو — مُرسل الإشعارات
   يقرأ من notification_queue كل ما حان وقته، يبعته عبر Web Push، ويسجّل النتيجة.
   يعمل من GitHub Actions كل 15 دقيقة. لا يحتاج أي مفتاح سوى توكن الإرسال ومفاتيح VAPID. */
import webpush from 'web-push';

const SB = process.env.SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY;
const TOKEN = process.env.NOTIFICATIONS_TOKEN;
const VAPID_PUBLIC = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:aqeeq.astro@gmail.com';

function need(name, v) {
  if (!v) { console.error('missing env', name); process.exit(1); }
}
need('SUPABASE_URL', SB); need('SUPABASE_ANON_KEY', ANON); need('NOTIFICATIONS_TOKEN', TOKEN);
need('VAPID_PUBLIC_KEY', VAPID_PUBLIC); need('VAPID_PRIVATE_KEY', VAPID_PRIVATE);

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE);

async function rpc(fn, body) {
  const res = await fetch(`${SB}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: {
      'apikey': ANON,
      'Authorization': `Bearer ${ANON}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${fn} ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

async function main() {
  const rows = await rpc('notifications_due', { p_token: TOKEN });
  if (!Array.isArray(rows) || rows.length === 0) {
    console.log('nothing due');
    return;
  }
  console.log('due rows:', rows.length);

  for (const row of rows) {
    const subs = Array.isArray(row.subs) ? row.subs : [];
    if (subs.length === 0) {
      await rpc('notifications_mark', { p_token: TOKEN, p_id: row.id, p_status: 'no_subscription', p_error: null });
      continue;
    }
    const payload = JSON.stringify({
      title: row.title,
      body: row.body || '',
      url: row.url || '/#for-you',
      tag: `aq-${row.day}-${row.slot}`
    });
    let delivered = 0, errors = [];
    for (const sub of subs) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth_key } },
          payload,
          { TTL: 3600, urgency: 'normal' }
        );
        delivered++;
      } catch (err) {
        const code = err && err.statusCode;
        errors.push(`${sub.id}:${code || err.message}`);
        if (code === 404 || code === 410) {
          await rpc('notifications_disable_sub', { p_token: TOKEN, p_sub_id: sub.id, p_error: String(code) });
        }
      }
    }
    const status = delivered > 0 ? 'sent' : 'pending'; // يعيد المحاولة حتى 3 مرات
    await rpc('notifications_mark', {
      p_token: TOKEN,
      p_id: row.id,
      p_status: status,
      p_error: errors.length ? errors.join(',').slice(0, 400) : null
    });
    console.log(`${row.id} ${row.slot} ${status} delivered=${delivered} errors=${errors.length}`);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
