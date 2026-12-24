/* Account-owned form data and explicit saved charts. No calculator arithmetic here. */
(function(root){
'use strict';
if(root.AqAccountTools)return;
const $=id=>document.getElementById(id);
const forms=[
 ['cform','result','f-date','f-name','f-time','f-unknown','f-city'],
 ['mform','mresult','m-date','m-name'],['lpform','lpresult','lp-date','lp-name'],
 ['synastry-form','syn-result','syn-date-a','syn-name-a'],
 ['mxc-form','mxc-result','mxc-d1','mxc-n1'],
 ['mxk-form','mxk-result','mxk-d','mxk-n',null,null,null,null,true],
 ['cp-form','cp-out','cp1-date','cp1-name','cp1-time','cp1-unknown','cp1-city'],
 ['vm-form','vm-out','vm1-date','vm1-name','vm1-time','vm1-unknown','vm1-city'],
 ['eam-form','eam-result','eam-b-date','eam-b-name','eam-b-time','eam-b-unknown','eam-b-city'],
 ['y27-form','y27-result','y27-date','y27-name','y27-time','y27-unknown','y27-city'],
 ['kt-form','kt-result','kt-date','kt-name'],
 ['sj-form','sj-result','sj-date','sj-name','sj-time','sj-notime',null,'sj-tz'],
 ['kg-form','kg-result','kg-date','kg-name','kg-time','kg-notime',null,'kg-tz'],
 ['zw-form','zw-result','zw-date','zw-name','zw-time','zw-notime'],
 ['gk-form','gk-out','gk-f-date','gk-f-name','gk-f-time','gk-f-unknown','gk-f-city'],
 ['tol-form','tol-out','tol-f-date','tol-f-name','tol-f-time','tol-f-unknown','tol-f-city'],
 ['hd-form','hd-result','hd-date','hd-name','hd-time',null,'hd-place'],
 ['vg-form','vg-result','vg-date','vg-name','vg-time','vg-unknown','vg-place'],
 ['ni-form','ni-result','ni-date','ni-birth-name']
];
const byForm=new Map(forms.map(s=>[s[0],s]));
let owner=null, profile=null, currentPlace=null, generation=0, started=false, scheduled=false, restored=false, loading=false, rows=[], libraryState='idle';
const autoPlaces=new Map();
const touched=new WeakSet(), fresh=new WeakSet(), automatic=new WeakMap(), submitted=new WeakMap(),pending=new WeakMap();
const placeHooks=new Map();
let prefOwner=null,prefs=null,prefTimer=null;
const defaults={day:true,near:true,peak:false,time:'08:00'};
function hydratePreferences(id){if(!id||prefOwner===id)return;const u=root.AqSession?.user;if(!u||u.id!==id)return;prefOwner=id;try{const prior=localStorage.getItem('aqeeq_settings_owner_v1');if(prior!==id){for(const k of ['aqeeq_username_v1','aqeeq_private_v1','aqeeq_yp_notif_v1','aqeeq_yp_inbseen_v1'])localStorage.removeItem(k);}localStorage.setItem('aqeeq_settings_owner_v1',id);const p=u?.id===id?u.user_metadata?.aqeeq_preferences_v1:null;let existing={};try{existing=JSON.parse(localStorage.getItem('aqeeq_yp_notif_v1')||'{}')}catch(_){}prefs={...defaults,...existing,...(p?.notifications||{})};localStorage.setItem('aqeeq_yp_notif_v1',JSON.stringify(prefs));}catch(_){prefs={...defaults}}}
function settingsUI(){const host=$('fy-body');if(!host||!profileOwner()||!prefs)return;const privacy=$('yp-private');if(privacy){privacy.checked=true;privacy.disabled=true;const note=privacy.closest('label')?.querySelector('small');if(note&&note.textContent!=='الخرائط المحفوظة وبيانات الميلاد خاصة بحسابك دائمًا.')note.textContent='الخرائط المحفوظة وبيانات الميلاد خاصة بحسابك دائمًا.';}for(const e of host.querySelectorAll('[data-nf]')){if(Object.hasOwn(prefs,e.dataset.nf))e.checked=!!prefs[e.dataset.nf]}const time=host.querySelector('[data-nf-time]');if(time&&[...time.options].some(o=>o.value===prefs.time))time.value=prefs.time;const group=time?.closest('.yp-set-g');if(group&&!group.querySelector('[data-aq-pref-status]')){const note=document.createElement('p');note.dataset.aqPrefStatus='1';note.className='aq-account-charts-status';note.setAttribute('role','status');note.textContent='تفضيلات حسابك؛ لا يعني حفظها تفعيل إرسال التنبيهات.';group.append(note)}}
function savePref(e){if(!profileOwner()||!prefs)return;const n=e.target?.dataset?.nf;if(n&&['day','near','peak'].includes(n))prefs[n]=e.target.checked;else if(e.target?.hasAttribute?.('data-nf-time')&&/^(?:06|07|08|09|12|18|21):00$/.test(e.target.value))prefs.time=e.target.value;else return;const g=generation,id=owner;clearTimeout(prefTimer);prefTimer=setTimeout(async()=>{if(g!==generation||!profileOwner())return;const status=document.querySelector('[data-aq-pref-status]');try{const r=await key().auth.updateUser({data:{aqeeq_preferences_v1:{notifications:{...prefs}}}});if(r.error)throw r.error;if(g===generation&&status)status.textContent='تم حفظ تفضيلاتك في حسابك.';}catch(_){if(g===generation&&status)status.textContent='حُفظ الاختيار على هذا الجهاز، لكن تعذرت مزامنته مع الحساب.'}},400)}
const emit=(e,type)=>e.dispatchEvent(new Event(type,{bubbles:true}));
const assign=(e,v)=>{if(!e)return;if(e.type==='checkbox')e.checked=!!v;else e.value=v??'';emit(e,'input');emit(e,'change');};
const value=e=>e.type==='checkbox'?e.checked:e.value;
const shown=e=>!!(e&&e.getClientRects().length&&!e.closest('[hidden],[aria-hidden="true"]')&&getComputedStyle(e).visibility!=='hidden');
const key=()=>root.aqeeqSupabase;
const activeUser=()=>root.AqSession?.known ? root.AqSession.user?.id||null : owner;
const norm=v=>root.AqBirthAtlas?.norm?.(v)||String(v||'').trim().toLowerCase();
const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&!isNaN(Date.parse(v));
const standalone=()=>!$('acct-user')||['/human-design/','/vedic-gemstones/','/name-identity/'].includes(location.pathname);
const profileOwner=()=>owner&&(!root.AqSession?.known||activeUser()===owner);
function setOwner(id){
 if(owner===id)return;
 generation++;owner=id;profile=null;prefOwner=null;prefs=null;clearTimeout(prefTimer);currentPlace=null;restored=false;rows=[];loading=false;libraryState='idle';
 // Clear only fields filled by this module, without resetting visitor-entered values.
 for(const spec of forms){const f=$(spec[0]);if(!f)continue;for(const e of f.querySelectorAll('input,select'))if(automatic.has(e)&&!touched.has(e)&&value(e)===automatic.get(e)){assign(e,e.type==='checkbox'?false:'');automatic.delete(e);}if(spec[6])clearAutoPlace(spec[6]);}
 renderLibrary();
}
function put(id,v,force=false){
 const e=$(id);if(!e||e.disabled&&!['checkbox','time'].includes(e.type)||touched.has(e)&&!force)return;
 const old=automatic.get(e),cur=value(e);
 if(!force&&cur!==''&&cur!==false&&cur!==old)return;
 if(cur===v){automatic.set(e,cur);return;}assign(e,v);automatic.set(e,value(e));
}
async function resolvePlace(p){
 if(!p?.birthCity||!p?.country)return null;for(let i=0;i<45&&!root.AqBirthAtlas?.load;i++)await new Promise(r=>setTimeout(r,100));if(!root.AqBirthAtlas?.load)return null;
 try{const a=await root.AqBirthAtlas.load(),countries=a.countries.filter(c=>c.terms.includes(norm(p.country)));if(countries.length!==1)return null;
 const hits=a.cities.filter(c=>c.country.code===countries[0].code&&c.terms.includes(norm(p.birthCity)));return hits.length===1?hits[0]:null;}
 catch(_){return null}
}
function offset(p,place){
 if(!place?.zone||!p?.date||!p.time||p.noTime)return null;
 try{const [y,m,d]=p.date.split('-').map(Number),[h,mi]=p.time.split(':').map(Number),naive=Date.UTC(y,m-1,d,h,mi);
 let estimate=naive;const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:place.zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const local=t=>{const a=Object.fromEntries(fmt.formatToParts(t).map(x=>[x.type,x.value]));return Date.UTC(+a.year,+a.month-1,+a.day,+a.hour,+a.minute)};
 for(let i=0;i<4;i++)estimate+=naive-local(estimate);
 if(local(estimate)!==naive||local(estimate-3600000)===naive||local(estimate+3600000)===naive)return null;
 return (naive-estimate)/3600000;}catch(_){return null;}
}
function setPlace(id,p,force=false){
 if(!id||!p)return false;
 const hook=placeHooks.get(id);
 if(hook)return hook.set(p,force);
 return !!root.AqBirthAtlas?.selectSaved?.(id,p,force);
}
function readPlace(id){return placeHooks.get(id)?.read?.()||root.AqBirthAtlas?.getSaved?.(id);}
function clearAutoPlace(id){
 const old=autoPlaces.get(id);if(!old)return;
 if(!touched.has($(id))&&readPlace(id)?.id===old){const hook=placeHooks.get(id);if(hook)hook.clear?.();else root.AqBirthAtlas?.clearSaved?.(id);}
 autoPlaces.delete(id);
}
function fill(spec){
 if(!profileOwner()||!profile?.date||new URLSearchParams(location.search).has('saved_chart'))return;
 const [fid,,d,n,t,u,c,z,child]=spec,f=$(fid);if(!f||!shown(f)||child||fresh.has(f))return;
 const date=$(d);if(!date||touched.has(date)||[...f.querySelectorAll('input,select')].some(e=>touched.has(e)&&e.closest('.aq-ds,.aq-dsx-date,.aq-ts')))return;
 // A date already entered by the visitor or restored from another chart is never replaced.
 if(date.value&&date.value!==profile.date&&date.value!==automatic.get(date))return;
 put(d,profile.date);
 if(n)put(n, fid==='ni-form' ? [profile.firstName,profile.lastName].filter(Boolean).join(' ') : profile.name||'');
 if(u&&$(u)&&!touched.has($(u))){put(u,!!profile.noTime);}
 if(t&&!profile.noTime&&profile.time)put(t,profile.time);else if(t&&profile.noTime&&automatic.has($(t)))put(t,'');
 if(c&&currentPlace&&!touched.has($(c))){const existing=readPlace(c);if(existing?.id===currentPlace.id||setPlace(c,currentPlace,!!existing&&autoPlaces.get(c)===existing.id))autoPlaces.set(c,currentPlace.id);}
 if(z&&currentPlace){const e=$(z),v=offset(profile,currentPlace);if(e&&v!==null&&!touched.has(e)){if(![...e.options].some(o=>o.value===String(v)))e.add(new Option(currentPlace.name+' ('+(v>=0?'+':'')+v+')',String(v)));put(z,String(v),true);}}
}
async function update(p,id){
 if(!id||!p?.date){if(id&&owner!==id)setOwner(id);profile=null;currentPlace=null;return}
 setOwner(id);const changed=profile?.birthCity!==p.birthCity||profile?.country!==p.country;if(changed)currentPlace=null;profile={...p};schedule();const g=generation,place=await resolvePlace(p);if(g!==generation||profile?.date!==p.date||profile?.birthCity!==p.birthCity||profile?.country!==p.country)return;
 currentPlace=place;if(!place&&changed)for(const id of autoPlaces.keys())clearAutoPlace(id);schedule();
}
function snapshot(){
 for(const spec of forms)fill(spec);
 if(profileOwner())restoreRequested();
 mountLibrary();settingsUI();
 for(const spec of forms)mountSave(spec);
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;snapshot()})}
function authSession(id){if(id!==owner)setOwner(id);if(id)hydratePreferences(id);if(id&&$('aq-account-charts-list')&&libraryState==='idle')loadLibrary();schedule();}
function inputData(spec){
 const f=$(spec[0]);if(!f)return null;
 const fields={},places={};for(const e of f.querySelectorAll('input[id],select[id]')){
  if(!e.id||e.disabled&&e.type!=='time'||['hidden','submit','button','file','password','email','search'].includes(e.type)||e.closest('.aq-birth-picker')||e.matches('[id$="-lat"],[id$="-lon"],[id$="-off"],.aq-ds-d,.aq-ds-m,.aq-ds-y,.aq-dsx-d,.aq-dsx-m,.aq-dsx-y')||e.id.endsWith('-city')||placeHooks.has(e.id))continue;
  if(e.type==='checkbox'||e.value!=='')fields[e.id]=value(e);
 }
 for(const e of f.querySelectorAll('select[id$="-city"], input[id]')){
  if(!e.id.endsWith('-city')&&!placeHooks.has(e.id))continue;
  const p=placeHooks.get(e.id)?.read?.()||root.AqBirthAtlas?.getSaved?.(e.id);
  if(p?.id)places[e.id]=String(p.id);
 }
 // Date helpers hide native inputs without changing type.
 for(const e of f.querySelectorAll('input[type=date][id]'))if(e.value)fields[e.id]=e.value;
 if(!validDate(fields[spec[2]]))return null;
 const extra=spec[0]==='ni-form'?{mode:document.querySelector('[data-ni-mode][aria-pressed=true]')?.dataset.niMode,candidates:[...f.querySelectorAll('.ni-candidate')].map(c=>({name:c.querySelector('.ni-candidate-name')?.value||'',latin:c.querySelector('.ni-candidate-latin')?.value||''}))}:null;return {form:spec[0],fields,places,...(extra?{extra}:{})};
}
function route(){let path=location.pathname;if(path==='/index.html')path='/';return /^\/(?:[a-z0-9-]+\/)?$/.test(path)?path:null}
function routeTitle(spec){return ($(spec[1])?.querySelector('h2')?.textContent||document.querySelector('h1')?.textContent||document.title||'خريطة شخصية').trim().slice(0,140)}
function cloudError(){return 'تعذر الحفظ في حسابك. حاول مرة أخرى عند توفر الاتصال.'}
async function save(spec,btn){
 if(!profileOwner()){location.assign('/#account');return}
 const data=submitted.get($(spec[0]))||inputData(spec),path=route();if(!data||!path)return;
 btn.disabled=true;btn.textContent='جارٍ الحفظ…';const id=owner,g=generation;
 try {
 const fields=data.fields,title=routeTitle(spec),name=spec[3]?String(fields[spec[3]]||''):'',date=fields[spec[2]],hash=location.hash.slice(0,100);
 const entry={user_id:id,route:path,view_hash:hash,title,name:name.slice(0,140),birth_date:date,input_data:data};
 const encoded=JSON.stringify([entry.route,entry.view_hash,data]); const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(encoded));
 entry.fingerprint=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
 if(g!==generation||!profileOwner())throw Error('session');
 const r=await key().from('account_saved_charts').upsert(entry,{onConflict:'user_id,fingerprint'}).select('id').single();
 if(r.error)throw r.error;if(g!==generation)return;
 btn.textContent='تم الحفظ في حسابك ✓';loadLibrary();
 }catch(_){if(g===generation){btn.textContent=cloudError();btn.disabled=false;return}}
 finally{if(g===generation)btn.disabled=false}
}
function mountSave(spec){
 const result=$(spec[1]);if(!result||!shown(result)||!result.children.length||!profileOwner())return;
 // A genuine result is required: stored inputs must have come from a successful visible calculation.
 const f=$(spec[0]);if(!f)return;const attempt=pending.get(f);if(attempt&&(!attempt.visible||attempt.first!==result.firstElementChild||attempt.text!==result.textContent)){submitted.set(f,attempt.data);pending.delete(f);}if(!submitted.has(f)||result.querySelector('.ferr:not([hidden])'))return;
 const bar=result.querySelector('.aqrb-actions,.hd-result-actions,.vg-result-actions,.ni-result-actions')||result.querySelector('.aq-result-banner')||result;
 if(bar.querySelector('[data-aq-account-save]'))return;
 const b=document.createElement('button');b.type='button';b.className='aq-account-save';b.dataset.aqAccountSave='1';b.textContent='حفظ في خرائطي';b.addEventListener('click',()=>save(spec,b));bar.prepend(b);
}
async function loadLibrary(){
 if(loading||!profileOwner()||!key())return;loading=true;const g=generation;libraryState='loading';renderLibrary();
 try{const r=await key().from('account_saved_charts').select('id,route,view_hash,title,name,birth_date,created_at').eq('user_id',owner).order('created_at',{ascending:false}).limit(100);if(r.error)throw r.error;if(g!==generation)return;rows=r.data||[];libraryState='ready'}
 catch(_){if(g===generation)libraryState='error'}
 finally{if(g===generation){loading=false;renderLibrary()}}
}
function renderLibrary(){
 const host=$('aq-account-charts-list');if(!host)return;host.replaceChildren();const status=document.createElement('p');status.className='aq-account-charts-status';
 status.textContent=!profileOwner()?'سجّل الدخول لحفظ خرائطك في حسابك.':libraryState==='loading'?'جارٍ تحميل خرائطك…':libraryState==='error'?'تعذر تحميل الخرائط.':!rows.length?'لا توجد خرائط محفوظة بعد. احسب أي خريطة ثم اختر «حفظ في خرائطي».':rows.length+' خريطة محفوظة';
 host.append(status);if(libraryState==='error'){const b=document.createElement('button');b.className='aq-account-save';b.textContent='إعادة المحاولة';b.onclick=loadLibrary;host.append(b);}
 if(!profileOwner())return;
 for(const row of rows){const card=document.createElement('article');card.className='aq-account-chart';const text=document.createElement('div'),h=document.createElement('strong'),p=document.createElement('small');h.textContent=row.title;p.textContent=[row.name,row.birth_date].filter(Boolean).join(' · ');text.append(h,p);
 const open=document.createElement('button');open.type='button';open.className='aq-account-save';open.textContent='فتح';open.onclick=()=>{if(!/^\/(?:[a-z0-9-]+\/)?$/.test(row.route)||!/^[a-f0-9-]{36}$/i.test(row.id))return;location.assign(row.route+'?saved_chart='+encodeURIComponent(row.id)+(row.view_hash?.startsWith('#')?row.view_hash:''))};
 const del=document.createElement('button');del.type='button';del.className='aq-account-remove';del.textContent='حذف';del.onclick=async()=>{if(!confirm('حذف هذه الخريطة من حسابك؟'))return;const g=generation;del.disabled=true;try{const r=await key().from('account_saved_charts').delete().eq('id',row.id).eq('user_id',owner);if(r.error)throw r.error;if(g===generation)loadLibrary()}catch(_){if(g===generation){del.textContent='تعذر الحذف';del.disabled=false}}};card.append(text,open,del);host.append(card);}
}
function mountLibrary(){
 const scope=$('aqpj-overview');if(!scope||scope.querySelector('#aq-account-charts-list'))return;
 const anchor=scope.querySelector('.archive');if(!anchor)return;
 const sec=document.createElement('section');sec.className='aq-account-charts';const h=document.createElement('h2');h.textContent='خرائطي المحفوظة';const list=document.createElement('div');list.id='aq-account-charts-list';sec.append(h,list);anchor.before(sec);renderLibrary();if(libraryState==='idle')loadLibrary();
}
async function restoreRequested(){
 const id=new URLSearchParams(location.search).get('saved_chart');if(restored||!id||!/^[a-f0-9-]{36}$/i.test(id)||!profileOwner()||!key())return;
 restored=true;const g=generation;
 try{const r=await key().from('account_saved_charts').select('route,view_hash,input_data').eq('id',id).eq('user_id',owner).maybeSingle();if(r.error||!r.data||g!==generation||r.data.route!==route())return;
 const data=r.data.input_data,spec=byForm.get(data?.form);if(!spec)return;
 for(let i=0;i<100&&!shown($(spec[0]));i++)await new Promise(ok=>setTimeout(ok,100));if(g!==generation)return;
 const f=$(spec[0]);if(!f)return;fresh.add(f);
 if([...f.querySelectorAll('input,select')].some(e=>touched.has(e)))return;
 if(spec[0]==='ni-form'&&data.extra?.mode){[...document.querySelectorAll('[data-ni-mode]')].find(b=>b.dataset.niMode===data.extra.mode)?.click();for(const c of data.extra.candidates||[]){$('ni-add-candidate')?.click();const last=f.querySelector('.ni-candidate:last-child');if(last){assign(last.querySelector('.ni-candidate-name'),c.name);assign(last.querySelector('.ni-candidate-latin'),c.latin)}}}
 for(const [id,v] of Object.entries(data.fields||{})){const e=$(id);if(e&&f.contains(e)&&!['password','email','file','submit','button','hidden'].includes(e.type)&&!id.endsWith('-city')&&!placeHooks.has(id))put(id,v,true)}
 if(Object.keys(data.places||{}).length){const a=await root.AqBirthAtlas?.load?.();if(g!==generation)return;
 for(const [id,pid] of Object.entries(data.places)){const e=$(id);if(e&&f.contains(e)){const p=a?.cities?.find(c=>String(c.id)===String(pid));if(p)setPlace(id,p,true)}}}
 // Restore the exact inputs but leave calculation to the visitor, including any missing place or time.
 const note=document.createElement('p');note.className='aq-account-charts-status';note.setAttribute('role','status');note.textContent='استعدنا بيانات خريطتك المحفوظة. يمكنك إعادة حسابها أو تعديلها.';f.prepend(note);
 const url=new URL(location.href);url.searchParams.delete('saved_chart');history.replaceState(null,'',url);
 }catch(_){}
}
function install(){
 if(started)return;started=true;
 const css=document.createElement('style');css.textContent='.aq-account-save{border:1px solid #b89a5d;border-radius:12px;padding:10px 14px;background:white;color:#70263f;font:inherit;font-weight:650;cursor:pointer;white-space:normal}.aq-account-save:disabled{opacity:.6}.aq-account-charts{margin:18px 0;border:1px solid #e5d9c4;padding:15px;border-radius:17px;background:#fff}.aq-account-charts h2{font-size:19px;margin:0 0 9px}.aq-account-charts-status{font:inherit;font-size:13px;color:#76675a;line-height:1.7}.aq-account-chart{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0;border-top:1px solid #eee5d7}.aq-account-chart>div{flex:1;min-width:120px}.aq-account-chart small{display:block;color:#716659;margin-top:4px;overflow-wrap:anywhere}.aq-account-remove{border:none;background:transparent;color:#70263f;font:inherit;padding:8px;cursor:pointer}';document.head.append(css);
 document.addEventListener('input',e=>{if(e.isTrusted&&e.target.matches?.('input,select')&&byForm.has(e.target.closest('form')?.id))touched.add(e.target)},true);
 document.addEventListener('change',savePref,true);
 document.addEventListener('change',e=>{if(e.isTrusted&&e.target.matches?.('input,select')&&byForm.has(e.target.closest('form')?.id))touched.add(e.target)},true);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-aqrb-action="new"],#hd-new,#vg-new,#ni-new');if(!b)return;const spec=forms.find(s=>$(s[1])?.contains(b));if(spec&&$(spec[0])){fresh.add($(spec[0]));submitted.delete($(spec[0]));}},true);
 document.addEventListener('submit',e=>{const spec=byForm.get(e.target.id);if(spec){fresh.add(e.target);const data=inputData(spec);if(data){const r=$(spec[1]);pending.set(e.target,{data,visible:shown(r),first:r?.firstElementChild,text:r?.textContent});}}},true);
 document.addEventListener('click',e=>{if(e.target.closest('#eam-calculate')){const s=byForm.get('eam-form'),f=$(s[0]);if(f){fresh.add(f);const d=inputData(s);if(d){const r=$(s[1]);pending.set(f,{data:d,visible:shown(r),first:r?.firstElementChild,text:r?.textContent});}}}},true);
 document.addEventListener('aq:session',e=>authSession(e.detail?.user?.id||null));
 for(const ev of ['aqeeq:profile-ready','aqeeq:profile-saved','aqeeq:cities-ready'])document.addEventListener(ev,schedule);
 window.addEventListener('hashchange',schedule);new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});schedule();
 if(root.AqSession?.known)authSession(root.AqSession.user?.id||null);
}
async function standaloneInit(){
 // Reuse the same persisted Supabase session. Never read a previous user's birth-cache.
 try{if(!key()&&!root.supabase){await new Promise((ok,no)=>{const s=document.createElement('script');s.src='/assets/js/vendor/supabase-umd.js';s.onload=ok;s.onerror=no;document.head.append(s)})}
 const sb=key()||(await import('/supabase-client.js')).supabase;
 const change=async(session)=>{const id=session?.user?.id||null;authSession(id);if(!id)return;const g=generation;const r=await sb.from('profiles').select('first_name,last_name,birth_date,birth_time,birth_time_unknown,birth_city,birth_country').eq('id',id).maybeSingle();if(g!==generation||r.error||!r.data)return;const p=r.data;update({date:p.birth_date,name:[p.first_name,p.last_name].filter(Boolean).join(' '),firstName:p.first_name,lastName:p.last_name,time:p.birth_time?.slice(0,5)||'',noTime:p.birth_time_unknown||!p.birth_time,birthCity:p.birth_city,country:p.birth_country},id)};
 sb.auth.onAuthStateChange((_,s)=>setTimeout(()=>change(s).catch(()=>{}),0));const r=await sb.auth.getSession();await change(r.data?.session);
 }catch(_){}
}
root.AqAccountTools={update,authSession,registerPlace:(id,hook)=>{placeHooks.set(id,hook);schedule()},loadLibrary,forms:forms.map(s=>s[0])};
document.dispatchEvent(new Event('aq:account-tools-ready'));
const start=()=>{install();if(standalone())standaloneInit()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window);
