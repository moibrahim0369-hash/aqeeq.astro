/* In-site notification feed, never a push subscription. General events use the native Sky worker. */
(function(root){
'use strict';if(root.AqeeqBellFeed)return;
const P={sun:'الشمس',moon:'القمر',mercury:'عطارد',venus:'الزهرة',mars:'المريخ',jupiter:'المشتري',saturn:'زحل',uranus:'أورانوس',neptune:'نبتون',pluto:'بلوتو'};
const S=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const A=[[0,'اقتران'],[60,'تسديس'],[90,'تربيع'],[120,'تثليث'],[180,'مقابلة']];
const slow=['jupiter','saturn','uranus','neptune','pluto'];
const PUBLIC_KEY='aq_bell_seen_general_v2',PERSONAL_KEY='aq_bell_seen_account_v2:';
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const dateLabel=d=>d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
const deg=n=>n.toLocaleString('ar-EG',{maximumFractionDigits:2})+'°';
const stampOf=d=>Math.floor(d.getTime()/300000)*300000;
const fcast=at=>'/daily-horoscope/?at='+at;
const today='/#for-you', account='/#account';
function skyHref(it,at){return '/live-sky/transits/?'+new URLSearchParams({school:it.school==='فيدي'?'vedic':'western',t:it.id,at:String(at),view:'transits'})+'#sky';}
function daily(now){return {id:'forecast:'+dateKey(now),title:'توقعات الأبراج اليوم',sub:'قراءات الأبراج الاثني عشر · '+dateLabel(now),href:fcast(now.getTime()),kind:'forecast'};}
function general(items,now){
 const list=[daily(now)],day=dateKey(now),stamp=stampOf(now),found=new Set();
 function add(it,label,id){if(!it||found.has(it.id))return;found.add(it.id);list.push({id:label+':'+day+':'+id,title:it.title,sub:[label==='moon'?'عبور القمر الغربي':label==='vedic'?'عبور القمر الفيدي':label==='angle'?'زاوية فلكية':label==='phase'?'طور القمر':'حركة الكوكب',it.sub,it.line].filter(Boolean).join(' · '),href:skyHref(it,stamp),kind:label});}
 add(items.find(x=>x.id==='w-moon'),'moon',items.find(x=>x.id==='w-moon')?.s);
 add(items.find(x=>x.id==='v-moon'),'vedic',items.find(x=>x.id==='v-moon')?.s);
 const aspects=items.filter(x=>x.kind==='aspect'&&Number.isFinite(x.orb)).sort((a,b)=>a.orb-b.orb||a.id.localeCompare(b.id));
 for(const it of aspects.slice(0,3))add(it,'angle',it.id);
 const phase=items.find(x=>x.id==='ph-cur');if(phase)add(phase,'phase',phase.title);
 // A planetary retrograde is shown only when reported by the engine; no invented stations.
 const retro=items.find(x=>x.kind==='retro'&&x.p!=='moon');if(retro)add(retro,'retro',retro.id);
 return list;
}
const dist=(a,b)=>Math.abs(((a-b+540)%360)-180);
function contacts(natal,sky,next){const out=[];if(!natal?.bodies||!sky?.bodies||!next?.bodies)return out;
 for(const t of sky.bodies.filter(b=>P[b.key]))for(const n of natal.bodies.filter(b=>P[b.key])){
 const future=next.bodies.find(b=>b.key===t.key);if(!future)continue;
 for(const [angle,label] of A){const delta=Math.abs(dist(t.lon,n.lon)-angle),later=Math.abs(dist(future.lon,n.lon)-angle),limit=t.key==='moon'?(angle===0||angle===180?4:3):slow.includes(t.key)?(angle===0||angle===180?2:1.5):2.5;
 if(delta<=limit)out.push({t,n,label,delta,later,limit,app:later<delta,score:delta/limit});}
 }return out.sort((a,b)=>a.score-b.score||a.delta-b.delta||a.t.key.localeCompare(b.t.key)||a.n.key.localeCompare(b.n.key));}
function personal(natal,sky,next,preferences,now,houseOf){
 if(!natal?.known||!Array.isArray(natal.cusps)||natal.cusps.length!==12)return [];
 const day=dateKey(now),result=[],all=contacts(natal,sky,next),moon=sky.bodies.find(b=>b.key==='moon'),due=now.getHours()*60+now.getMinutes(),parts=String(preferences.time).split(':').map(Number),threshold=parts[0]*60+parts[1];
 const add=(id,title,sub)=>result.push({id:id+':'+day,title,sub,href:today,kind:'personal'});
 if(preferences.day&&due>=threshold&&moon){const house=houseOf(moon.lon,natal.cusps);if(Number.isInteger(house)&&house>=1&&house<=12)add('day','القمر العابر في '+S[moon.sign], 'في البيت '+house+' من خريطتك · سماء يومك');}
 const near=preferences.near&&all.find(x=>x.app&&x.delta>0.2);if(near)add('near',P[near.t.key]+' '+near.label+' '+P[near.n.key]+' الميلادي','اتصال يقترب من الدقة · الفارق '+deg(near.delta));
 const peak=preferences.peak&&all.find(x=>x.delta<=.2);if(peak)add('peak',P[peak.t.key]+' '+peak.label+' '+P[peak.n.key]+' الميلادي','اتصال قريب جدًا من الزاوية الدقيقة · الفارق '+deg(peak.delta));
 return result;
}
function loadSeen(key){try{const o=JSON.parse(localStorage.getItem(key)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{};}catch(_){return {};}}
function isUnread(item,key,known){if((known||loadSeen(key))[item.id])return false;if(key===PUBLIC_KEY&&item.kind==='article'){try{const cut=localStorage.getItem('aq_notif_seen_v1');const legacy=Date.parse(cut),actual=Date.parse(item.publishedAt||'');if(Number.isFinite(legacy)&&Number.isFinite(actual)&&actual<=legacy)return false;}catch(_){}}return true;}
function saveSeen(key,ids){try{const now=Date.now(),prior=loadSeen(key),out={};for(const [id,ts] of Object.entries(prior))if(Number.isFinite(ts)&&now-ts<35*864e5)out[id]=ts;for(const id of ids)out[id]=now;localStorage.setItem(key,JSON.stringify(out));}catch(_){}}
const scripts=new Map();
function script(url,test){if(test())return Promise.resolve();if(scripts.has(url))return scripts.get(url);const task=new Promise((ok,no)=>{const el=document.createElement('script');el.src=url;el.async=true;el.onload=()=>test()?ok():no(Error('script unavailable'));el.onerror=()=>no(Error('script unavailable'));document.head.append(el);}).catch(e=>{scripts.delete(url);throw e;});scripts.set(url,task);return task;}
let clientTask;
async function client(){if(root.aqeeqSupabase)return root.aqeeqSupabase;if(clientTask)return clientTask;clientTask=(async()=>{await script('/assets/js/vendor/supabase-umd.js',()=>!!root.supabase?.createClient);return (await import('/supabase-client.js')).supabase;})().catch(e=>{clientTask=null;throw e;});return clientTask;}
let workerPending=null,workerStamp=null,workerResult=null;
function skyData(stamp){if(stamp===workerStamp&&workerResult)return Promise.resolve(workerResult);if(workerPending&&workerPending.stamp===stamp)return workerPending.task;
 const task=new Promise((ok,no)=>{if(!root.Worker)return no(Error('worker unavailable'));let w;try{w=new Worker('/assets/js/live-sky-compute-worker.js?v=20261222-sky-responsive');}catch(e){no(e);return;}let done=false;const settle=(err,value)=>{if(done)return;done=true;clearTimeout(timer);w.terminate();if(err)no(err);else ok(value);};const timer=setTimeout(()=>settle(Error('sky timeout')),25000);w.onerror=()=>settle(Error('sky unavailable'));w.onmessage=e=>{if(e.data?.id!==1)return;if(Array.isArray(e.data.result))settle(null,e.data.result);else settle(Error('sky result unavailable'));};w.postMessage({id:1,type:'list',stamp});}).then(v=>{workerStamp=stamp;workerResult=v;return v;}).finally(()=>{if(workerPending?.stamp===stamp)workerPending=null;});workerPending={stamp,task};return task;}
let articleTask;
function articles(){if(articleTask)return articleTask;articleTask=(typeof root.AQ_FC==='function'?root.AQ_FC():fetch('/assets/data/featured-content.json').then(r=>{if(!r.ok)throw Error('articles');return r.json();})).then(d=>{const rows=Array.isArray(d)?d:d.articles||[];return rows.filter(x=>x?.title&&/^[a-z0-9-]+$/.test(x.slug||'')&&Number.isFinite(Date.parse(x.publishedAt))&&Date.parse(x.publishedAt)<=Date.now()).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,3).map(a=>({id:'article:'+a.slug+':'+a.publishedAt,publishedAt:a.publishedAt,title:a.title,sub:'مقال · '+new Date(a.publishedAt).toLocaleDateString('ar-EG',{day:'numeric',month:'long'}),href:'/articles/'+a.slug+'/',kind:'article'}));}).catch(()=>{articleTask=null;return [];});return articleTask;}
async function natalFor(profile){if(!profile.birth_date||profile.birth_time_unknown||!profile.birth_time||!profile.birth_city||!profile.birth_country)return null;
 await Promise.all([script('/assets/js/public-birth-places.js',()=>!!root.AqBirthAtlas?.load),script('/astronomy.min.js',()=>!!root.Astronomy).then(()=>script('/assets/js/astro-engine.js',()=>!!root.Astro?.chart))]);
 const atlas=await root.AqBirthAtlas.load(),norm=root.AqBirthAtlas.norm,countries=atlas.countries.filter(c=>c.terms.includes(norm(profile.birth_country)));if(countries.length!==1)return null;
 const places=atlas.cities.filter(p=>p.country.code===countries[0].code&&p.terms.includes(norm(profile.birth_city)));if(places.length!==1)return null;
 const p=places[0],[y,m,d]=profile.birth_date.split('-').map(Number),[h,mi]=profile.birth_time.split(':').map(Number);
 const utcMs=root.Astro.localToUtcMs(y,m,d,h,mi,p.zone,'reject');const natal=root.Astro.chart({utcMs,lat:p.lat,lon:p.lon,hs:'placidus',known:true});if(!natal.cusps?.every(Number.isFinite))return null;return {natal,place:p};}
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
const defaultPrefs={day:true,near:true,peak:false,time:'08:00'};
let cssReady=false;
function style(){if(cssReady)return;cssReady=true;const el=make('style');el.textContent='.aq-not-feed{direction:rtl;text-align:start;color:#35262a;font-family:Cairo,Tahoma,sans-serif}.aq-not-feed .aq-bell-section-title{margin:12px 6px 4px;font-size:.78rem;font-weight:800;color:#765a46}.aq-not-feed .aq-bell-row{position:relative;display:grid!important;gap:3px;padding:10px 11px!important;margin:2px 0;text-decoration:none!important;border-radius:12px;color:#4e2836!important;background:#fff;border:1px solid #e9e1da}.aq-not-feed .aq-bell-row strong{font:750 .87rem/1.55 Cairo,Tahoma,sans-serif;color:#59283b}.aq-not-feed .aq-bell-row small{font:500 .72rem/1.6 Cairo,Tahoma,sans-serif;color:#63564d}.aq-not-feed .aq-bell-row[data-unread="true"]{border-inline-start:3px solid #8b1f3a;background:#fffaf5}.aq-not-feed .aq-bell-status{font:.75rem/1.7 Cairo,Tahoma,sans-serif;color:#63564d;margin:7px}.aq-not-feed .aq-bell-mark{border:1px solid #e5d9ce;border-radius:8px;background:#fff;color:#59283b;padding:5px 9px;font:700 .73rem Cairo,Tahoma,sans-serif;cursor:pointer}.aq-not-feed .aq-bell-mark[hidden]{display:none}.aq-not-feed .aq-bell-actions{display:flex;justify-content:space-between;align-items:center;gap:8px}';document.head.append(el);}
function attach({host,badgeEl=null,isOpen,legacy=false,onClose=null}){style();let pub=[daily(new Date())],pubArticles=[],person=[],owner=null,natal=null,preferences=defaultPrefs,generation=0,request=0,opened=false,rendered=false,status='لحظات ونحسب أحدث حركة للسماء…',personalStatus='',authKnown=false,authBound=false,timer=null,authEpoch=0;
 const feed=make('div','aq-not-feed');host.replaceChildren(feed);
 const publicItems=()=>pub.concat(pubArticles),pKey=()=>owner?PERSONAL_KEY+owner:null;
 function unread(){const a=loadSeen(PUBLIC_KEY),b=pKey()?loadSeen(pKey()):{};return publicItems().filter(x=>isUnread(x,PUBLIC_KEY,a)).length+person.filter(x=>isUnread(x,pKey(),b)).length;}
 function badge(){const day=daily(new Date());if(!opened&&pub[0]?.id!==day.id)pub=[day];if(!badgeEl)return;const n=unread();badgeEl.textContent=n>9?'9+':String(n);badgeEl.hidden=n===0;badgeEl.parentElement?.setAttribute('aria-label',n?'الإشعارات، '+n+' غير مقروءة':'الإشعارات');}
 function mark(ids,key){if(key&&ids.length)saveSeen(key,ids);badge();}
 function markSeen(){if(!rendered)return;mark(publicItems().map(x=>x.id),PUBLIC_KEY);mark(person.map(x=>x.id),pKey());}
 function row(item,key){const a=make('a','aq-bell-row');a.href=item.href;a.dataset.unread=String(isUnread(item,key));a.append(make('strong','',item.title),make('small','',item.sub));a.addEventListener('click',()=>{mark([item.id],key);if(onClose)onClose();});return a;}
 function render(){badge();if(!opened||!isOpen())return;feed.replaceChildren();const actions=make('div','aq-bell-actions');if(legacy){const title=make('strong','','الإشعارات');actions.append(title);}const markAll=make('button','aq-bell-mark','تحديد الكل كمقروء');markAll.type='button';markAll.hidden=unread()===0;markAll.addEventListener('click',e=>{e.stopPropagation();markSeen();render();});actions.append(markAll);if(legacy){const close=make('button','aq-bell-mark','إغلاق');close.type='button';close.setAttribute('aria-label','إغلاق');close.addEventListener('click',()=>onClose?.());actions.append(close);}feed.append(actions);
 function addGeneral(){feed.append(make('h3','aq-bell-section-title','السماء وتوقعات الأبراج'));for(const x of pub)feed.append(row(x,PUBLIC_KEY));if(status){const note=make('p','aq-bell-status',status);note.setAttribute('role','status');feed.append(note);}}
 function addPersonal(){feed.append(make('h3','aq-bell-section-title','إشعارات تخصّ خريطتك'));if(person.length){for(const x of person)feed.append(row(x,pKey()));}else {const text=personalStatus||(!authKnown?'جارٍ التحقق من الحساب…':owner?'لا توجد إشعارات شخصية مفعّلة أو قريبة الآن.':'سجّل الدخول للحصول على إشعارات خريطتك الخاصة.');feed.append(make('p','aq-bell-status',text));if(authKnown&&!owner){const a=make('a','aq-bell-row','تسجيل الدخول');a.href=account;feed.append(a);}else if(owner&&personalStatus.includes('أكمل')){const a=make('a','aq-bell-row','إكمال بيانات ميلادي');a.href=account;feed.append(a);}}}
 if(owner){addPersonal();addGeneral();}else{addGeneral();addPersonal();}
 if(pubArticles.length){feed.append(make('h3','aq-bell-section-title','من مكتبة عقيق'));for(const x of pubArticles)feed.append(row(x,PUBLIC_KEY));}rendered=true;}
 function calcPersonal(now){if(!owner||!natal){person=[];return;}const {natal:ch,place:p}=natal,engine=root.Astro,at=now.getTime();try{const sky=engine.chart({utcMs:at,lat:p.lat,lon:p.lon,known:false}),next=engine.chart({utcMs:at+3*3600000,lat:p.lat,lon:p.lon,known:false});person=personal(ch,sky,next,preferences,now,engine.houseOf);personalStatus='';}catch(_){person=[];personalStatus='تعذر حساب العبورات الشخصية الآن.';}}
 async function applyUser(user,supabase){const uid=user?.id||null,g=++generation;owner=uid;natal=null;person=[];authKnown=true;personalStatus=uid?'جارٍ استعادة بيانات ميلادك المحفوظة…':'';render();if(!uid)return;
 preferences={...defaultPrefs,...(user.user_metadata?.aqeeq_preferences_v1?.notifications||{})};try{if(localStorage.getItem('aqeeq_settings_owner_v1')===uid)Object.assign(preferences,JSON.parse(localStorage.getItem('aqeeq_yp_notif_v1')||'{}'));}catch(_){}
 try{const r=await supabase.from('profiles').select('id,birth_date,birth_time,birth_time_unknown,birth_city,birth_country').eq('id',uid).maybeSingle();if(g!==generation||owner!==uid)return;if(r.error)throw r.error;if(!r.data||r.data.id!==uid){personalStatus='أكمل بيانات ميلادك لتظهر إشعاراتك الشخصية.';render();return;}const ch=await natalFor(r.data);if(g!==generation||owner!==uid)return;natal=ch;if(!ch)personalStatus='أكمل وقت ومكان وتاريخ ميلادك بدقة لتظهر إشعاراتك الشخصية.';else calcPersonal(new Date());render();}catch(_){if(g===generation&&owner===uid){personalStatus='تعذر تجهيز إشعارات خريطتك. أعد فتح الجرس عند توفر الاتصال.';render();}}}
 async function auth(){const token=++authEpoch;try{const supabase=await client();if(token!==authEpoch)return;if(!authBound){authBound=true;supabase.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){++authEpoch;applyUser(null,supabase);return;}if(!session?.user||event==='INITIAL_SESSION')return;if(event==='SIGNED_IN'||event==='USER_UPDATED'){const g=++authEpoch;setTimeout(()=>{if(g===authEpoch)applyUser(session.user,supabase);},0);}});}const r=await supabase.auth.getSession();if(token!==authEpoch)return;if(r.error)throw r.error;await applyUser(r.data?.session?.user||null,supabase);}catch(_){if(token!==authEpoch)return;authKnown=false;owner=null;natal=null;person=[];personalStatus='تعذر التحقق من الحساب. يمكنك متابعة إشعارات السماء العامة.';render();}}
 async function refresh(){if(!opened||document.hidden)return;const id=++request,now=new Date(),stamp=stampOf(now);if(pub[0]?.id!==daily(now).id)pub=[daily(now)];calcPersonal(now);render();const promise=skyData(stamp);promise.then(items=>{if(id!==request)return;pub=general(items,now);status='';render();},()=>{if(id!==request)return;status='تعذر تحميل حركة السماء الآن. يمكنك فتح تقويم السماء مباشرة.';render();});articles().then(a=>{if(id===request){pubArticles=a;render();}});}
 function open(){if(opened){refresh();return;}opened=true;rendered=false;refresh();if(!authKnown)auth();if(!timer)timer=setInterval(()=>{if(!document.hidden)refresh();},300000);}
 function close(){opened=false;rendered=false;clearInterval(timer);timer=null;badge();}
 function setUser(user){if(!opened)return;const id=user?.id||null;if(authKnown&&id===owner)return;if(!id){++authEpoch;generation++;owner=null;natal=null;person=[];authKnown=true;personalStatus='';render();}else auth();}
 document.addEventListener('aqeeq:profile-saved',()=>{if(opened)auth();});document.addEventListener('visibilitychange',()=>{if(opened&&!document.hidden)refresh();});
 badge();return {open,close,badge,markSeen,setUser,render};}
root.AqeeqBellFeed={attach,general,personal,contacts,dayKey:dateKey};
})(typeof window!=='undefined'?window:globalThis);
