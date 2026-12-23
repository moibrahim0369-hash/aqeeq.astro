/* AQEEQ ASTRO · private Egyptian readings. This module contains no reading body.
 * A section is loaded only after a fresh owner authorization. The editorial
 * planner selects the exact records from the native Life Path result. */
(function(root){
 'use strict';
 const DEFAULT_VERSION='life-path-editorial-v1';
 const mounts=new WeakMap();
 const clean=v=>typeof v==='string'?v.trim():'';
 const keyOK=k=>typeof k==='string'&&k.length<=180&&/^(individual|compat)\/[a-z0-9_]+(?:\/[a-z0-9_]+){1,5}$/.test(k);
 const versionOK=v=>typeof v==='string'&&v.length<=120&&!!v.trim();
 const mk=(doc,tag,cls,t)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=String(t);return e};
 const q=(r,s)=>r?.querySelector(s);
 function validatedPlan(plan){
  if(!plan||!versionOK(plan.version||DEFAULT_VERSION)||!clean(plan.section)||!clean(plan.title)||!Array.isArray(plan.records)||!plan.records.length||plan.records.length>90)return null;
  if(plan.records.some(r=>!r||!keyOK(r.key)||typeof r.label!=='string'))return null;
  return {version:plan.version||DEFAULT_VERSION,section:plan.section,title:plan.title,records:plan.records.map(r=>({key:r.key,label:r.label,value:r.value==null?'':String(r.value)})),notices:Array.isArray(plan.notices)?plan.notices.filter(clean).slice(0,12):[]};
 }
 function signature(plan){return JSON.stringify(validatedPlan(plan))}
 function validPayload(row,key,version){
  if(row?.reading_key!==key||row.source_version!==version)return null;
  const p=row.payload;
  if(!p||p.schemaVersion!==1||p.readingKey!==key||p.sourceVersion!==version||p.locale!=='ar-EG'||p.status!=='approved'||!clean(p.title)||!Array.isArray(p.blocks)||!p.blocks.length||!Array.isArray(p.questions))return null;
  if(p.blocks.length>100||p.questions.length>40||p.blocks.some(b=>!b||!clean(b.heading)||!Array.isArray(b.paragraphs)||!b.paragraphs.length||b.paragraphs.length>100||b.paragraphs.some(t=>!clean(t)))||p.questions.some(t=>!clean(t)))return null;
  return p;
 }
 function timeout(p,signal,ms=18000){
  return new Promise((resolve,reject)=>{
   if(signal.aborted){reject(Error('aborted'));return}
   let done=false;
   const settle=(fn,v)=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',abort);fn(v)};
   const abort=()=>settle(reject,Error('aborted')),timer=setTimeout(()=>settle(reject,Error('timeout')),ms);
   signal.addEventListener('abort',abort,{once:true});
   Promise.resolve(p).then(v=>settle(resolve,v),e=>settle(reject,e));
  });
 }
 async function fetchRecords(sb,plan,signal,verify){
  const valid=validatedPlan(plan);if(!valid)throw Error('invalid plan');
  const unique=[...new Set(valid.records.map(r=>r.key))],result=new Map();
  for(let i=0;i<unique.length;i+=24){
   if(signal.aborted||!await verify())throw Error('forbidden');
   const keys=unique.slice(i,i+24);
   const rq=sb.from('life_path_expert_dialect').select('reading_key,source_version,payload').eq('source_version',valid.version).in('reading_key',keys);
   const response=await timeout(typeof rq.abortSignal==='function'?rq.abortSignal(signal):rq,signal);
   if(response?.error||!Array.isArray(response?.data))throw Error('private library unavailable');
   for(const row of response.data){
    const key=row?.reading_key,p=keys.includes(key)?validPayload(row,key,valid.version):null;
    if(p&&!result.has(key))result.set(key,p);
   }
  }
  if(signal.aborted||!await verify())throw Error('forbidden');
  return result;
 }
 function renderReading(doc,p,ref){
  const a=mk(doc,'article','aqlx-reading');
  if(clean(ref.label)){const title=mk(doc,'h4','',ref.label+(ref.value?' · '+ref.value:''));a.append(title)}
  a.append(mk(doc,'h4','',p.title));
  for(const block of p.blocks){
   a.append(mk(doc,'h5','',block.heading));
   for(const par of block.paragraphs)a.append(mk(doc,'p','',par));
  }
  if(p.questions.length){
   const group=mk(doc,'div','aqlx-questions');group.append(mk(doc,'h5','','أسئلة للتأمل'));
   for(const question of p.questions)group.append(mk(doc,'blockquote','',question));a.append(group);
  }
  return a;
 }
 // This method intentionally does not return private payloads to other scripts.
 // It mounts in a connected owner-only panel, aborting and erasing every
 // section on close, recalc, result replacement or authorization loss.
 async function mount(panel,{out,list,ownerCheck,getPlan,stillCurrent}={}){
  if(!panel?.isConnected||!out?.isConnected||!list?.isConnected||!panel.closest('#lpresult,#syn-result')||!['lpresult','syn-result'].includes(out.id)||typeof ownerCheck!=='function'||typeof getPlan!=='function'||typeof stillCurrent!=='function')throw Error('invalid host');
  const sb=root.aqeeqSupabase,uid=root.AqSession?.user?.id,doc=panel.ownerDocument;
  if(!uid||root.AqSession?.isAdmin!==true||!sb?.from||!sb?.rpc)return ()=>{};
  mounts.get(panel)?.cleanup?.();
  let live=true;const states=new Set(),token={};mounts.set(panel,token);
  const alive=()=>live&&mounts.get(panel)===token&&panel.isConnected&&out.isConnected&&list.isConnected&&stillCurrent()&&root.AqSession?.user?.id===uid&&root.AqSession?.isAdmin===true;
  async function verify(){
   if(!alive())return false;
   try{const a=await sb.rpc('is_matrix_expert_owner');return !a.error&&a.data===true&&await ownerCheck()===true&&alive()}catch{return false}
  }
  function cancel(s){s.epoch++;s.pending?.abort();s.pending=null;s.content.replaceChildren();s.status.hidden=true;s.status.textContent='';s.state='idle';}
  function cleanup(){
   if(!live)return;live=false;for(const s of states)cancel(s);states.clear();
   doc.removeEventListener('aq:session',sessionChanged);doc.removeEventListener('aq:admin',sessionChanged);
   if(mounts.get(panel)===token){mounts.delete(panel);panel.replaceChildren();}
  }
  // A session event may mean a token/role change even when the UID is unchanged.
  // Remove private DOM before any asynchronous reauthorization.
  function sessionChanged(){cleanup();}
  token.cleanup=cleanup;
  doc.addEventListener('aq:session',sessionChanged);doc.addEventListener('aq:admin',sessionChanged);
  if(!await verify()){cleanup();return cleanup;}
  const h=mk(doc,'header','aqlx-intro');h.append(mk(doc,'h3','','وضع الخبير · القراءة المصرية'),mk(doc,'p','','القراءة الخاصة بجلساتك. افتح القسم اللي محتاجه؛ الأرقام هي نفسها اللي حسبتها خريطة مسار الحياة.'));
  const host=mk(doc,'div','aqlx-list');host.setAttribute('aria-label','أقسام قراءة الخبير الخاصة');
  let total=0;
  for(const item of [...list.querySelectorAll(':scope > .aqm-acc-item[data-aq-life-key]')]){
   const rawPlan=getPlan(out,item),initial=validatedPlan(rawPlan);
   total++;
   if(!initial){
    const unavailable=mk(doc,'article','aqlx-card'),head=mk(doc,'button','aqlx-summary');head.type='button';head.setAttribute('aria-expanded','false');head.append(mk(doc,'strong','',q(item,'.aqm-acc-title')?.textContent||'قسم من الخريطة'),mk(doc,'span','aqlx-action','عرض التفاصيل'));
    const body=mk(doc,'div','aqlx-body');body.hidden=true;body.id=out.id+'-aq-life-expert-unavailable-'+total;head.setAttribute('aria-controls',body.id);const setOpen=v=>{head.setAttribute('aria-expanded',String(v));unavailable.dataset.open=String(v);body.hidden=!v};head.addEventListener('click',()=>setOpen(body.hidden));const notices=Array.isArray(rawPlan?.notices)?rawPlan.notices.filter(clean):[];body.append(mk(doc,'p','aqlx-status',notices.join(' ')||'القسم ده محتاج أرقام أو بيانات إضافية من الخريطة؛ مفيش قراءة بديلة هتظهر.'));const close=mk(doc,'button','aqlx-close','إغلاق التبويب');close.type='button';close.addEventListener('click',()=>{setOpen(false);head.focus({preventScroll:true})});body.append(close);unavailable.append(head,body);host.append(unavailable);continue;
   }
   const card=mk(doc,'article','aqlx-card'),summary=mk(doc,'button','aqlx-summary'),label=mk(doc,'span','aqlx-label');
   summary.type='button';summary.setAttribute('aria-expanded','false');card.dataset.open='false';
   label.append(mk(doc,'strong','',initial.title));
   const pills=mk(doc,'span','aqlx-pills');
   for(const val of [...new Set(initial.records.map(r=>r.value).filter(Boolean))])pills.append(mk(doc,'span','aqlx-pill',val));
   if(pills.children.length)label.append(pills);
   const action=mk(doc,'span','aqlx-action');action.append(mk(doc,'span','','عرض التفاصيل'),mk(doc,'span','aqlx-arrow','⌄'));summary.append(label,action);card.append(summary);
   const body=mk(doc,'div','aqlx-body'),status=mk(doc,'p','aqlx-status'),content=mk(doc,'div','aqlx-content'),foot=mk(doc,'div','aqlx-foot');
   body.hidden=true;body.id=out.id+'-aq-life-expert-reading-'+total;summary.setAttribute('aria-controls',body.id);
   status.hidden=true;status.setAttribute('role','status');status.setAttribute('aria-live','polite');
   const close=mk(doc,'button','aqlx-close','إغلاق التبويب');close.type='button';close.addEventListener('click',()=>{setOpen(false);summary.focus({preventScroll:true})});
   foot.append(close);body.append(status,content,foot);card.append(body);host.append(card);
   const sig=signature(initial),s={epoch:0,pending:null,state:'idle',content,status};states.add(s);
   const setStatus=(state,msg)=>{s.state=state;status.dataset.state=state;status.textContent=msg;status.hidden=false;body.setAttribute('aria-busy',String(state==='loading'))};
   async function load(){
    if(body.hidden||s.state==='loading'||s.state==='ready'||!alive())return;
    const controller=new AbortController(),signal=controller.signal,e=++s.epoch;s.pending=controller;
    const current=()=>alive()&&!body.hidden&&s.epoch===e&&!signal.aborted&&signature(getPlan(out,item))===sig;
    setStatus('loading','جارٍ تحميل القراءة المصرية المطابقة…');
    try{
     if(!current()||!await verify()){cleanup();return}
     const records=await fetchRecords(sb,initial,signal,()=>current()&&verify());
     if(!current())return;
     if(!await verify()){cleanup();return}
     if(!current())return;
     const frag=doc.createDocumentFragment();let missing=0;
     for(const ref of initial.records){
      const p=records.get(ref.key);
      if(!p){missing++;continue}
      frag.append(renderReading(doc,p,ref));
     }
     // No wrong-position or public-language substitute and no partial chapter.
     if(missing){content.replaceChildren();setStatus('missing','القراءة المصرية المطابقة للقسم لسه غير مكتملة. جرّب مرة تانية بعد اعتمادها.');return;}
     for(const notice of initial.notices)frag.append(mk(doc,'p','aqlx-status',notice));
     content.replaceChildren(frag);setStatus('ready',initial.notices.length?'القراءات المتاحة المطابقة للبيانات الحالية.':'القراءة المصرية المطابقة.');
    }catch{
     if(!current())return;
     content.replaceChildren();setStatus('error','تعذّر فتح القراءة الخاصة حاليًا. جرّب مرة تانية.');
     const retry=mk(doc,'button','aqlx-close','إعادة المحاولة');retry.type='button';retry.addEventListener('click',()=>{cancel(s);load()});content.append(retry);
    }finally{if(s.epoch===e)s.pending=null;}
   }
   function setOpen(v){card.dataset.open=String(v);summary.setAttribute('aria-expanded',String(v));body.hidden=!v;if(v)load();else{cancel(s);body.removeAttribute('aria-busy')}}
   summary.addEventListener('click',()=>setOpen(body.hidden));
  }
  if(!total)h.append(mk(doc,'p','aqlx-status','مفيش أقسام قراءة مطابقة متاحة للخريطة دي حاليًا.'));
  if(!alive()){cleanup();return cleanup}
  panel.replaceChildren(h,host);return cleanup;
 }
 const api=Object.freeze({mount,validatedPlan,signature,validPayload});
 if(typeof module!=='undefined'&&module.exports)module.exports={...api,fetchRecords};
 if(root)root.AqLifeExpertSession=api;
})(typeof window!=='undefined'?window:globalThis);
