/* Aqeeq Astro · private Egyptian session accordions.
 * Only mounting approved Egyptian records, exact source identity matched via
 * the existing studio helper. No template, pricing, report, checkout or storage.
 * Public users cannot see an expert fallback; DB policies enforce owner access.
 */
(function(root){'use strict';
 const q=(r,s)=>r?.querySelector(s),qa=(r,s)=>r?[...r.querySelectorAll(s)]:[];
 const mk=(doc,tag,cls,t)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=String(t);return e};
 const clean=v=>typeof v==='string'?v.trim():'';
 const validN=n=>Number.isInteger(n)&&n>=1&&n<=22;
 const validPath=p=>typeof p==='string'&&/^matrix\/[A-Za-z0-9_./-]+\.json$/.test(p)&&!p.includes('..');
 const CHAPTERS=['center','karmic_tail','purposes','personal','talents','father_line','mother_line','ancestral_programs','love_line','money_line','chakras','composite_programs','children_line','age_cycles','transformation_rx','forecast','repetition'];
 const BLOCKS=new Set(['h1','h2','p','li','c','q','tr']);
 const activeMounts=new WeakMap();
 function button(doc,text,fn,cls='aqmx-outline'){const b=mk(doc,'button',cls,text);b.type='button';b.addEventListener('click',fn);return b}
 function inline(doc,target,t){const write=(el,text)=>{for(const part of String(text).split(/(\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}(?:\s*[-–]\s*\d{1,2}){1,2})\b)/g)){if(!part)continue;if(/^\d{1,4}(?:\s*[-–]\s*\d{1,2}){1,2}$/.test(part)){const b=mk(doc,'bdi','',part);b.dir='ltr';el.append(b)}else el.append(doc.createTextNode(part))}};for(const p of String(t).split(/(\*\*[^*]+\*\*)/g)){if(!p)continue;if(p.startsWith('**')&&p.endsWith('**')){const b=mk(doc,'strong');write(b,p.slice(2,-2));target.append(b)}else write(target,p)}return target}
 function paintBlock(doc,b){if(!b||!BLOCKS.has(b.k)||!clean(b.t))throw Error('invalid Egyptian block');if(b.k==='tr'){const row=mk(doc,'div','aqxs-table-row');for(const cell of b.t.split(' | '))row.append(inline(doc,mk(doc,'span'),cell));return row}const cls=b.k==='q'?'aqxs-reflect':b.k==='li'?'aqxs-item':b.k==='c'?'aqxs-cont':'';return inline(doc,mk(doc,b.k==='h1'||b.k==='h2'?'h5':b.k==='q'?'blockquote':'p',cls),b.t)}
 function snapshot(out){
  const chart=q(out,'svg.aqm-svg');if(!chart||!out.isConnected)throw Error('chart not ready');
  const stamp=()=>JSON.stringify([clean(q(out,'#aqm-report-title')?.textContent),qa(out,'.aqm-meta-pill').map(n=>clean(n.textContent)),out.dataset.aqmGender||'',qa(chart,'[data-position][data-arcana]').map(n=>[n.dataset.position,n.dataset.arcana]),qa(out,'#aqm-forecast [data-fc-arcana]').map(n=>[n.dataset.fcArcana,clean(q(n.closest('.aqm-fc-card,.aqm-fc-month'),'small,.aqm-fc-mdate')?.textContent)])]);
  const original=stamp();return ()=>out.isConnected&&q(out,'svg.aqm-svg')===chart&&stamp()===original;
 }
 function validateCatalog(catalog){if(!Array.isArray(catalog)||catalog.length!==CHAPTERS.length||catalog.some((c,i)=>c.id!==CHAPTERS[i]||!clean(c.title)))throw Error('incomplete matrix chapters');return catalog}
 function validTranslation(d){return !!d&&d.status==='approved'&&d.locale==='ar-EG'&&Array.isArray(d.blocks)&&d.blocks.length>0&&d.blocks.every(b=>b&&BLOCKS.has(b.k)&&clean(b.t))}
 function timeout(p,signal,ms=22000){return new Promise((resolve,reject)=>{if(signal.aborted){reject(Error('aborted'));return}let settled=false;const finish=(fn,v)=>{if(settled)return;settled=true;clearTimeout(timer);signal.removeEventListener('abort',abort);fn(v)},abort=()=>finish(reject,Error('aborted')),timer=setTimeout(()=>finish(reject,Error('timeout')),ms);signal.addEventListener('abort',abort,{once:true});Promise.resolve(p).then(v=>finish(resolve,v),e=>finish(reject,e))})}
 function addStyle(doc){if(doc.getElementById('aqx-session-only-css'))return;const style=mk(doc,'style');style.id='aqx-session-only-css';style.textContent=`
 #mresult #aqm-workspace-expert .aqxs-session{direction:rtl;min-width:0}
 #mresult #aqm-workspace-expert .aqxs-card{box-sizing:border-box;background:#fff!important;border:1px solid #ccb17a!important;border-radius:15px!important;box-shadow:0 5px 13px #6022380d!important;padding:0!important;margin:0 0 13px!important;overflow:hidden;min-width:0}
 #mresult #aqm-workspace-expert .aqxs-title{display:flex;align-items:center;justify-content:space-between;gap:9px;min-height:68px;list-style:none;cursor:pointer;padding:12px;color:#68243b;box-sizing:border-box;outline-offset:-4px}
 #mresult #aqm-workspace-expert .aqxs-title::-webkit-details-marker{display:none}
 #mresult #aqm-workspace-expert .aqxs-title:focus-visible{outline:2px solid #74263f}
 #mresult #aqm-workspace-expert .aqxs-label{flex:1 1 auto;min-width:0;display:grid;gap:6px}
 #mresult #aqm-workspace-expert .aqxs-label strong{font:800 clamp(.95rem,3.8vw,1.15rem)/1.6 Cairo,sans-serif;color:#68243b;overflow-wrap:break-word}
 #mresult #aqm-workspace-expert .aqxs-nums{display:flex;flex-wrap:wrap;gap:4px;margin:0;padding:0;list-style:none}
 #mresult #aqm-workspace-expert .aqxs-n{display:inline-flex;align-items:center;justify-content:center;min-width:24px;padding:3px 7px;background:#fff7e7;border:1px solid #d4bd89;color:#74263f;border-radius:20px;font:750 .75rem/1.3 Cairo,sans-serif}
 #mresult #aqm-workspace-expert .aqxs-action{flex:0 0 auto;display:grid;place-items:center;text-align:center;min-width:72px;min-height:44px;padding:5px 8px;color:#783047;background:#f8edf0;border:1px solid #e3c9cf;border-radius:8px;font:750 .7rem/1.5 Cairo,sans-serif;white-space:nowrap}
 #mresult #aqm-workspace-expert .aqxs-action-arrow{display:block;font-size:1.03rem;line-height:1;transition:none}
 #mresult #aqm-workspace-expert .aqxs-card[open] .aqxs-action-arrow{transform:rotate(180deg)}
 #mresult #aqm-workspace-expert .aqxs-body{border-top:1px solid #e1cfad;padding:13px;min-width:0;text-align:right;overflow-anchor:none}
 #mresult #aqm-workspace-expert .aqxs-card:not([open]) .aqxs-body{display:none!important}
 #mresult #aqm-workspace-expert .aqxs-status{margin:4px 0 12px;padding:9px 11px;background:#faf5eb;border-inline-start:3px solid #c7a86c;border-radius:8px;color:#6e5a42;font:650 .89rem/1.8 Cairo,sans-serif}
 #mresult #aqm-workspace-expert .aqxs-status[data-state=ready]{background:#f0f7ee;border-inline-color:#73976e;color:#325d2f}
 #mresult #aqm-workspace-expert .aqxs-status[data-state=incomplete],#mresult #aqm-workspace-expert .aqxs-status[data-state=error]{background:#fff4ed;border-inline-color:#c47747;color:#8a4b29}
 #mresult #aqm-workspace-expert .aqxs-record{border-top:1px solid #dfccac;margin:16px 0 0;padding:13px 0 3px;min-width:0;overflow-wrap:break-word}
 #mresult #aqm-workspace-expert .aqxs-record h4{font:800 1.06rem/1.65 Cairo,sans-serif;color:#682139;margin:2px 0 9px;overflow-wrap:break-word}
 #mresult #aqm-workspace-expert .aqxs-record h5{font:750 .99rem/1.75 Cairo,sans-serif;color:#682139;margin:16px 0 7px;padding-inline-start:8px;border-inline-start:2px solid #c6a363}
 #mresult #aqm-workspace-expert .aqxs-record p,#mresult #aqm-workspace-expert .aqxs-record blockquote{font:600 .94rem/1.95 Cairo,sans-serif;color:#3f3530;margin:8px 0;white-space:pre-wrap;overflow-wrap:break-word}
 #mresult #aqm-workspace-expert .aqxs-badge{display:inline-block;font:750 .72rem/1.55 Cairo,sans-serif;border-radius:7px;background:#eaf5e9;border:1px solid #aac6a4;padding:4px 8px;color:#376738;margin-bottom:5px}
 #mresult #aqm-workspace-expert .aqxs-badge[data-state=incomplete]{background:#fff0e4;border-color:#ecc9af;color:#93512d}
 #mresult #aqm-workspace-expert .aqxs-reflect{padding:9px 11px!important;background:#faf4e6;border-inline-start:3px solid #c6a363;border-radius:5px}
 #mresult #aqm-workspace-expert .aqxs-item,#mresult #aqm-workspace-expert .aqxs-cont{padding-inline-start:14px;position:relative}
 #mresult #aqm-workspace-expert .aqxs-item::before{content:'◆';position:absolute;inset-inline-start:0;top:.35em;color:#b09155;font-size:.65em}
 #mresult #aqm-workspace-expert .aqxs-table-row{display:flex;gap:8px;flex-wrap:wrap;border:1px solid #d9c8a6;padding:6px 8px;background:#fffaf0;margin:4px 0;line-height:1.7}
 #mresult #aqm-workspace-expert .aqxs-table-row span{min-width:0;flex:1 1 90px;overflow-wrap:anywhere}
 #mresult #aqm-workspace-expert .aqxs-close{display:flex;justify-content:center;border-top:1px solid #e1cfad;padding-top:13px;margin-top:13px}
 #mresult #aqm-workspace-expert .aqxs-close button,#mresult #aqm-workspace-expert .aqxs-retry{min-height:44px;min-width:100px;max-width:100%;border:1px solid #c6a363;background:#fff;color:#682139;border-radius:9px;padding:7px 12px;font:750 .85rem/1.6 Cairo,sans-serif;cursor:pointer}
 #mresult #aqm-workspace-expert .aqxs-close button:focus-visible,#mresult #aqm-workspace-expert .aqxs-retry:focus-visible{outline:2px solid #74263f;outline-offset:2px}
 @media(max-width:360px){#mresult #aqm-workspace-expert .aqxs-title{padding:10px;gap:6px}#mresult #aqm-workspace-expert .aqxs-body{padding:10px}#mresult #aqm-workspace-expert .aqxs-action{min-width:65px;font-size:.66rem}}
 `;doc.head.append(style)}
 async function mount(panel,{out,ownerCheck:externalOwnerCheck}={}){
  if(!panel?.isConnected||!out?.isConnected||panel.closest('#mresult')!==out)throw Error('expert panel unavailable');
  const doc=panel.ownerDocument,reporter=root.AqMatrixExpertReport,studio=root.AqMatrixExpertStudio,sb=root.aqeeqSupabase,uid=root.AqSession?.user?.id;
  // Never show a guest or another account even if a caller accidentally passes an optimistic callback.
  activeMounts.get(panel)?.cleanup?.();panel.replaceChildren();if(!uid||root.AqSession?.isAdmin!==true||!reporter?.collectReport||!reporter?.chapterCatalog||!studio?.matchingDialect||!sb?.from||!sb?.rpc)return ()=>{};
  let live=true,watch=null,states=new Map();const isCurrent=snapshot(out),token={};activeMounts.set(panel,token);
  const sameUser=()=>root.AqSession?.user?.id===uid;
  const alive=()=>live&&activeMounts.get(panel)===token&&panel.isConnected&&isCurrent()&&sameUser();
  const ownerCheck=async()=>{
   if(!alive()||root.AqSession?.isAdmin!==true)return false;
   try{const ok=externalOwnerCheck?await externalOwnerCheck():await sb.rpc('is_matrix_expert_owner').then(r=>!r.error&&r.data===true);return ok===true&&alive()&&root.AqSession?.isAdmin===true}catch{return false}
  };
  const cleanup=()=>{if(!live)return;live=false;for(const s of states.values()){s.epoch++;s.controller?.abort();s.controller=null;s.report=null;s.content.replaceChildren()}states.clear();watch?.disconnect();doc.removeEventListener('aq:session',sessionChanged);doc.removeEventListener('aq:admin',sessionChanged);if(activeMounts.get(panel)===token){activeMounts.delete(panel);panel.replaceChildren()}};token.cleanup=cleanup;
  const sessionChanged=()=>{if(!alive()){cleanup();return}setTimeout(async()=>{if(live&&!await ownerCheck())cleanup()},0)};
  if(!await ownerCheck()){cleanup();return cleanup}
  if(!alive()){cleanup();return cleanup}
  const catalog=validateCatalog(reporter.chapterCatalog(out));addStyle(doc);
  const host=mk(doc,'div','aqxs-session'),intro=mk(doc,'header','aqmx-intro');intro.append(mk(doc,'h3','','وضع الخبير · القراءة المصرية'),mk(doc,'p','','كل جزء من الخريطة في تبويب مستقل. افتح القسم اللي محتاجه أثناء الجلسة.'));host.append(intro);
  const accordions=mk(doc,'div','aqxs-accordions');accordions.setAttribute('aria-label','أقسام القراءة المصرية الخاصة');host.append(accordions);
  for(const c of catalog){
   const card=mk(doc,'details','aqmx-card aqxs-card');card.dataset.chapterId=c.id;
   const summary=mk(doc,'summary','aqmx-card-title aqxs-title'),label=mk(doc,'span','aqxs-label');label.append(mk(doc,'strong','',c.title));const numbers=(Array.isArray(c.numbers)?c.numbers:[]).map(Number).filter(validN);
   if(numbers.length){const pills=mk(doc,'span','aqxs-nums');pills.setAttribute('aria-label','أرقام القسم '+numbers.join('، '));for(const n of numbers)pills.append(mk(doc,'span','aqxs-n',n));label.append(pills)}
   const action=mk(doc,'span','aqxs-action'),actionText=mk(doc,'span','','عرض التفاصيل'),arrow=mk(doc,'span','aqxs-action-arrow','⌄');arrow.setAttribute('aria-hidden','true');action.append(actionText,arrow);summary.append(label,action);card.append(summary);
   const body=mk(doc,'div','aqmx-card-body aqxs-body'),status=mk(doc,'p','aqxs-status',''),content=mk(doc,'div','aqxs-content'),foot=mk(doc,'div','aqxs-close');status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.hidden=true;
   const close=button(doc,'إغلاق التبويب',()=>{card.open=false;summary.focus({preventScroll:true})});foot.append(close);body.append(status,content,foot);card.append(body);accordions.append(card);
   const s={id:c.id,title:c.title,card,summary,actionText,body,status,content,epoch:0,controller:null,state:'idle',report:null};states.set(c.id,s);
   const statusText=(state,msg)=>{s.state=state;card.dataset.state=state;status.dataset.state=state;status.textContent=msg;status.hidden=false;body.setAttribute('aria-busy',String(state==='pending'))};
   const isOperation=(epoch,signal)=>alive()&&card.open&&s.epoch===epoch&&s.controller?.signal===signal&&!signal.aborted;
   function cancel(){s.epoch++;s.controller?.abort();s.controller=null;s.state='idle';delete card.dataset.state;status.hidden=true;status.textContent='';body.removeAttribute('aria-busy');content.replaceChildren();s.report=null}
   async function verify(epoch,signal){if(!isOperation(epoch,signal))return false;if(!await timeout(ownerCheck(),signal,8000)){cleanup();return false}if(!isOperation(epoch,signal))return false;return true}
   async function load(){
    if(!live||!card.open||s.state==='pending'||s.state==='ready')return;
    if(!alive()){cleanup();return}const controller=new AbortController(),signal=controller.signal,epoch=++s.epoch;s.controller=controller;s.report=null;content.replaceChildren();statusText('pending','جارٍ تحميل القراءة المصرية المطابقة…');
    try{
     if(!await verify(epoch,signal))return;const report=await timeout(reporter.collectReport(out,[s.id],{ownerCheck,signal}),signal,30000);
     if(!isOperation(epoch,signal))return;if(!report?.isCurrent?.()||!Array.isArray(report.chapters)||report.chapters.length!==1||report.chapters[0].id!==s.id)throw Error('matrix changed');const chapter=report.chapters[0],records=chapter.records;
     if(!Array.isArray(records)||records.some(r=>!validPath(r.sourcePath)||!clean(r.sourceVersion)||!Array.isArray(r.blocks)||!r.blocks.length))throw Error('invalid original records');
     // Repetition legitimately has no reading when the native chart contains no repeats.
     if(chapter.noRepeat===true&&records.length===0){if(!await verify(epoch,signal)||!report.isCurrent())return;s.report=report;statusText('ready','الخريطة دي مفيهاش طاقات متكررة في المواضع المعروضة.');return}
     if(!records.length)throw Error('empty chapter');
     const paths=[...new Set(records.map(r=>r.sourcePath))],candidates=[];
     for(let i=0;i<paths.length;i+=40){if(!await verify(epoch,signal))return;const req=sb.from('matrix_expert_dialect').select('source_path,source_version,source_sha256,payload').in('source_path',paths.slice(i,i+40)).in('source_version',[...new Set(records.filter(r=>paths.slice(i,i+40).includes(r.sourcePath)).map(r=>r.sourceVersion))]);const result=await timeout(req.abortSignal?req.abortSignal(signal):req,signal,16000);if(result?.error||!Array.isArray(result?.data))throw Error('private library unavailable');candidates.push(...result.data)}
     if(!isOperation(epoch,signal)||!report.isCurrent())return;
     let complete=0;const fragment=doc.createDocumentFragment();
     for(const r of records){
      if(!isOperation(epoch,signal)||!report.isCurrent())return;const matched=await studio.matchingDialect(r,candidates);const dialect=validTranslation(matched)?matched:null;
      const part=mk(doc,'article','aqxs-record'),title=inline(doc,mk(doc,'h4',''),r.title||chapter.title),badge=mk(doc,'span','aqxs-badge',dialect?'المصرية المعتمدة':'النسخة المصرية غير مكتملة');part.append(title,badge);
      if(dialect){complete++;for(const b of dialect.blocks)part.append(paintBlock(doc,b));if(clean(dialect.reflection_question))part.append(inline(doc,mk(doc,'blockquote','aqxs-reflect'),dialect.reflection_question));if(r.positions?.length)part.append(inline(doc,mk(doc,'p','aqxs-reflect'),'أماكن تكرار الرقم في الخريطة: '+r.positions.join('، ')))}
      else{badge.dataset.state='incomplete';part.append(mk(doc,'p','','القراية المصرية المطابقة لسه مش معتمدة للموضع ده. مفيش نص بديل معروض هنا.'))}
      fragment.append(part);
     }
     if(!await verify(epoch,signal)||!report.isCurrent())return;s.report=report;content.replaceChildren(fragment);
     if(complete===records.length)statusText('ready','القراءة المصرية المعتمدة · '+complete+' من '+records.length+' موضع.');
     else{statusText('incomplete','القسم لسه مش مكتمل: '+complete+' من '+records.length+' موضع معتمد بالمصري.');const retry=button(doc,'إعادة المحاولة',()=>load(),'aqxs-retry');content.append(retry)}
    }catch(e){if(isOperation(epoch,signal)){content.replaceChildren();s.report=null;statusText('error','تعذّر تحميل القراءة المصرية الخاصة. حاول مرة تانية؛ مفيش قراءة ناقصة أو بالفصحى هتظهر بدلها.');content.append(button(doc,'إعادة المحاولة',()=>load(),'aqxs-retry'))}}
    finally{if(s.epoch===epoch){s.controller=null;if(s.state==='pending'){s.state='idle';status.hidden=true;body.removeAttribute('aria-busy')}}}
   }
   card.addEventListener('toggle',()=>{actionText.textContent=card.open?'إغلاق التفاصيل':'عرض التفاصيل';if(!live)return;if(!card.open){cancel();return}load()});
  }
  if(!await ownerCheck()){cleanup();return cleanup}panel.replaceChildren(host);
  watch=new MutationObserver(()=>{if(!alive())cleanup()});watch.observe(out,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['data-aqm-gender','data-arcana','data-position','data-fc-arcana']});doc.addEventListener('aq:session',sessionChanged);doc.addEventListener('aq:admin',sessionChanged);
  return cleanup;
 }
 root.AqMatrixExpertSession={mount,validateCatalog};if(typeof module!=='undefined'&&module.exports)module.exports=root.AqMatrixExpertSession;
})(typeof window!=='undefined'?window:globalThis);
