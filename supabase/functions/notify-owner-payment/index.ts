import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
const SITE='https://moibrahim0369-hash.github.io/aqeeq.astro/#admin-pay';
const esc=(s:unknown)=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]!));
Deno.serve(async(req:Request)=>{try{
 const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
 const key=req.headers.get('x-notify-key')||'';
 const ok=key&&key.length<200?(await admin.rpc('owner_notify_key_ok',{p_key:key})).data===true:false;
 if(!ok)return new Response('unauthorized',{status:401});
 const {id}=await req.json();
 if(typeof id!=='string'||!/^[0-9a-f-]{36}$/i.test(id))return new Response('bad',{status:400});
 const {data:rows}=await admin.rpc('owner_pending_payments');
 const p=(rows||[]).find((r:any)=>r.id===id);
 if(!p)return new Response('nothing',{status:200});
 const {data:admins}=await admin.from('app_admins').select('email');
 const to=(admins||[]).map((a:any)=>a.email).filter(Boolean);
 const rk=Deno.env.get('RESEND_API_KEY')||(await admin.rpc('owner_resend_key')).data;
 if(!rk||!to.length)return new Response('no_mail_config',{status:500});
 const amount=(p.amount_cents/100).toFixed(2)+' '+p.currency;
 const html=`<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;max-width:520px;margin:auto;color:#3b1f1f"><h2 style="color:#7a1f2b">دفعة جديدة في انتظار موافقتك</h2><p>الاسم: <b>${esc(p.full_name||'—')}</b><br>الإيميل: <b>${esc(p.email)}</b><br>الطريقة: <b>${esc(p.method)}</b><br>المبلغ: <b>${esc(amount)}</b><br>رقم العملية: <b dir="ltr">${esc(p.reference)}</b></p><p>اتأكد إن الفلوس وصلت، وبعدها افتح اللوحة (سجّل دخول بنفس الجيميل بتاعك) واضغط موافقة.</p><p><a href="${SITE}" style="display:inline-block;background:#7a1f2b;color:#fff;padding:12px 26px;border-radius:12px;text-decoration:none">افتح لوحة الموافقة</a></p></div>`;
 let sent=0;const from=Deno.env.get('RESEND_FROM')||'عقيق أسترو <onboarding@resend.dev>';
 for(const t of to){const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${rk}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[t],subject:`دفعة جديدة ${amount} - ${p.full_name||p.email}`,html})});if(r.ok)sent++;}
 if(!sent)return new Response('mail_failed',{status:502});
 await admin.rpc('owner_ack_payments',{p_ids:[id]});
 return new Response('sent:'+sent+'/'+to.length,{status:200});
}catch(_){return new Response('error',{status:500});}});
