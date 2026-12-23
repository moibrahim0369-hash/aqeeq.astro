/* Private candidate: not deployed. Dedicated compatibility/child loader;
 * compatibility requires existing compat-content auth/allowlist integration.
 * Do not activate any registry entry before protected coverage is verified. */
(()=>{
 'use strict';
 const targets={compat:new Set(),child:new Set(['child-0/A','child-0/E','child-1/A2','child-1/balance'])};
 const rootIds={compat:'mxc-result',child:'mxk-result'};
 const records=new WeakMap(),observed=new WeakSet(),attempts=new WeakMap();
 const mk=(tag,cls,t)=>{const e=document.createElement(tag);e.className=cls||'';if(t!==undefined)e.textContent=t;return e};
 const validN=n=>Number.isInteger(n)&&n>=1&&n<=22;
 const childCenters=new Set([3,4,5,6,7,8,9,10,11,12,13,14,16,18,20,22]);
 const eligible=(mode,sec,key,n)=>targets[mode]?.has(sec+'/'+key)&&validN(n)&&(mode!=='compat'||sec!=='pair-0'||n>=3)&&(mode!=='child'||key!=='E'||childCenters.has(n))&&(mode!=='child'||sec!=='child-1'||n>=3);
 function validate(data,mode,sec,key,n){return data&&data.schemaVersion===1&&data.mode===mode&&data.section===sec&&data.key===key&&data.number===n&&typeof data.preview==='boolean'&&typeof data.version==='string'&&Array.isArray(data.blocks)&&data.blocks.length>0&&data.blocks.length<=100&&data.blocks.every(b=>b&&['h2','p'].includes(b.k)&&typeof b.t==='string'&&b.t.trim()&&b.t.length<18000)}
 async function getModeReading(mode,sec,key,n,{signal,retry=0}={}){
  if(!eligible(mode,sec,key,n))throw Error('invalid mode slot');
  const stem=sec+'-'+key+'-'+String(n).padStart(2,'0');
  const path='/assets/data/matrix/'+(mode==='compat'?'additions/compat-editorial-'+stem:'editorial/child/'+stem)+'.json?v=editorial-v1'+(retry?'&retry='+retry:'');
  const r=await fetch(path,{credentials:'same-origin',signal});if(!r.ok)throw Error('unavailable');const d=await r.json();if(!validate(d,mode,sec,key,n))throw Error('invalid record');return d;
 }
 function render(panel,d){panel.replaceChildren(mk('h4','aqm-slot-title','قراءة موسعة · التشريح النفسي والطاقي'));
  for(const b of d.blocks)panel.append(mk(b.k==='h2'?'h5':'p',b.k==='h2'?'aqm-g-h1':'aqm-g-p',b.t));
  if(!d.preview&&typeof d.reflection_question==='string'&&d.reflection_question.trim())panel.append(mk('p','aqm-g-p aqm-reflection',d.reflection_question));
  if(d.preview)panel.append(mk('p','aqm-g-p aqm-pending-note','هذه قراءة مختصرة وفق إتاحة حسابك.'));
 }
 function prepare(slot,mode){
  const section=slot.closest('.aqm-acc-item.open'),host=slot.closest('#'+rootIds[mode]),reading=slot.closest('.mxm-reading');if(!section||!host||!reading)return;
  const {sec,pt}=slot.dataset,n=Number(slot.dataset.n);if(!eligible(mode,sec,pt,n)||section.dataset.sectionId!==sec)return;
  const signature=[mode,sec,pt,n].join('/');let rec=records.get(reading);if(rec?.signature===signature&&rec.panel.isConnected)return;
  if(rec)rec.controller.abort();reading.querySelector(':scope > .aqm-mode-editorial')?.remove();
  const panel=mk('section','aqm-mode-editorial aqm-editorial-unit');panel.dir='rtl';panel.dataset.mode=mode;panel.dataset.section=sec;panel.dataset.key=pt;panel.dataset.number=String(n);panel.append(mk('p','aqm-g-p','جارٍ تحميل القراءة الموسعة…'));slot.after(panel);
  const controller=new AbortController();rec={signature,panel,controller};records.set(reading,rec);const timeout=setTimeout(()=>controller.abort(),15000);
  getModeReading(mode,sec,pt,n,{signal:controller.signal,retry:attempts.get(slot)||0}).then(d=>{if(records.get(reading)===rec&&panel.isConnected)render(panel,d)}).catch(()=>{if(records.get(reading)!==rec||!panel.isConnected)return;panel.replaceChildren(mk('p','aqm-g-p aqm-pending-note','القراءة الأصلية متاحة أعلاه. تعذّر تحميل الإضافة الآن.'));const retry=mk('button','aqm-inline-close','إعادة محاولة تحميل الإضافة');retry.type='button';retry.addEventListener('click',()=>{attempts.set(slot,(attempts.get(slot)||0)+1);records.delete(reading);panel.remove();prepare(slot,mode)});panel.append(retry)}).finally(()=>clearTimeout(timeout));
 }
 function handle(item,mode){if(item.classList.contains('open'))item.querySelectorAll('.mxm-ptslot').forEach(slot=>prepare(slot,mode));}
 function watch(host,mode){if(!host||observed.has(host))return;observed.add(host);new MutationObserver(changes=>{for(const r of changes){if(r.type==='attributes'&&r.target.matches('.aqm-acc-item'))handle(r.target,mode);else if(r.type==='childList')for(const e of r.addedNodes)if(e.nodeType===1){if(e.matches('.aqm-acc-item.open'))handle(e,mode);e.querySelectorAll('.aqm-acc-item.open').forEach(x=>handle(x,mode));}}}).observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});host.querySelectorAll('.aqm-acc-item.open').forEach(x=>handle(x,mode));}
 document.addEventListener('aq-matrix-reading-ready',e=>{const slot=e.target;if(slot.matches?.('.mxm-ptslot')){for(const [mode,id] of Object.entries(rootIds))if(slot.closest('#'+id))prepare(slot,mode)}});
 function boot(){for(const [mode,id] of Object.entries(rootIds))watch(document.getElementById(id),mode);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
 window.AqMatrixModeEditorial={getModeReading};
 const style=mk('style');style.id='aq-matrix-mode-editorial-css';style.textContent=`
 #mxc-result .aqm-mode-editorial,#mxk-result .aqm-mode-editorial{direction:rtl;text-align:right;min-width:0;border-top:1px solid #d6bd82;padding-top:1rem;margin-top:1rem;color:#47382d}
 #mxc-result .aqm-mode-editorial .aqm-g-p,#mxk-result .aqm-mode-editorial .aqm-g-p{white-space:normal;overflow-wrap:break-word;line-height:1.9}
 #mxc-result .aqm-mode-editorial .aqm-g-h1,#mxk-result .aqm-mode-editorial .aqm-g-h1{margin-top:1.2rem;margin-bottom:.6rem;color:#682136;font-weight:700}
 #mxc-result .aqm-mode-editorial .aqm-reflection,#mxk-result .aqm-mode-editorial .aqm-reflection{background:#f8f2e7;border-inline-start:3px solid #bf9c51;border-radius:.65rem;padding:1rem;color:#47382d}
 `;document.head.append(style);
})();
