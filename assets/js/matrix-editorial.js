/* Position-specific Aqeeq readings, supplied only through the existing protected
 * Matrix content API. Keep published legacy sources untouched for rollback and
 * for sections that have not yet been editorially completed. */
(()=>{
 'use strict';
 const q=(n,s)=>n?.querySelector(s);
 const mk=(tag,cls,t)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(t!==undefined)n.textContent=t;return n};
 const records=new WeakMap(),watched=new WeakSet();
 const slots={
  'aqm-sec-center':{position:'core',key:'core',title:'الجوهر ومنطقة الراحة'},
  'aqm-sec-personal':{position:'personal',key:'personal_A',title:'الشخصية والصورة الخارجية'}
 };
 const chartSelector=Object.values(slots).map(x=>'#mresult svg.aqm-svg [data-position='+x.key+']').join(',');
 const allowed=new Set(['core','personal','talents','father_line','mother_line','ancestral_programs','money','love','mission','age_cycles','chakra','children_line','transformation_rx','composite_programs']);
 const validNumber=n=>Number.isInteger(n)&&n>=1&&n<=22;
 function valid(data,position,number){
  return data&&data.schemaVersion===1&&data.mode==='individual'&&data.position===position&&data.number===number
   &&typeof data.version==='string'&&typeof data.preview==='boolean'&&Array.isArray(data.blocks)&&data.blocks.length>0&&data.blocks.length<=100
   &&data.blocks.every(x=>x&&['h2','p'].includes(x.k)&&typeof x.t==='string'&&x.t.trim()&&x.t.length<18000);
 }
 async function getReading(position,number,{signal}={}){
  if(!allowed.has(position)||!validNumber(number))throw Error('invalid position');
  const path='/assets/data/matrix/editorial/individual/'+position+'-'+String(number).padStart(2,'0')+'.json?v=editorial-v1';
  const r=await fetch(path,{credentials:'same-origin',signal});
  if(!r.ok)throw Error('unavailable');
  const data=await r.json();if(!valid(data,position,number))throw Error('invalid text');
  return data;
 }
 function name(number){try{return (window.AqeeqMatrixMethodAdapter||window.MatrixMethodAdapter)?.getArcanaInfo(number)?.name||''}catch{return ''}}
 function render(body,number,data,slot){
  q(body,':scope > .aqm-editorial-unit')?.remove();
  const reading=mk('section','aqm-editorial-unit');reading.dir='rtl';
  const heading=mk('h4','aqm-slot-title',slot.title+' · الأركانا '+number+(name(number)?' · '+name(number):''));
  reading.append(heading);
  for(const block of data.blocks){
   reading.append(mk(block.k==='h2'?'h5':'p',block.k==='h2'?'aqm-g-h1':'aqm-g-p',block.t.trim()));
  }
  if(!data.preview&&typeof data.reflection_question==='string'&&data.reflection_question.trim()){
   const p=mk('p','aqm-g-p aqm-reflection',data.reflection_question.trim());reading.append(p);
  }
  if(data.preview)reading.append(mk('p','aqm-g-p aqm-pending-note','هذه قراءة مختصرة. سجّل الدخول لاستكمال القراءة وفق إتاحة حسابك.'));
  const footer=q(body,':scope > .aqm-inline-footer');if(footer)footer.before(reading);else body.append(reading);
 }
 function prepare(item){
  // Only editorially completed individual slots are managed.
  const slot=slots[item?.id];if(!slot||!item.closest('#mresult'))return false;
  const out=item.closest('#mresult'),number=Number(q(out,'svg.aqm-svg [data-position='+slot.key+']')?.getAttribute('data-arcana'));
  const body=q(item,':scope > .aqm-acc-body');if(!body||!validNumber(number))return false;
  body.setAttribute('data-aq-editorial-managed','');
  let rec=records.get(item);
  if(rec?.number===number){
   if(rec.status==='pending'){body.setAttribute('data-aq-reading-pending','');return true}
   if(rec.status==='ready'&&!q(body,':scope > .aqm-editorial-unit'))render(body,number,rec.data,slot);
   // The old renderer may hydrate its grid later. It remains hidden; the new
   // reading is a separate sibling and isn't affected by that update.
   body.removeAttribute('data-aq-reading-pending');return true;
  }
  rec={number,status:'pending'};records.set(item,rec);body.setAttribute('data-aq-reading-pending','');
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  getReading(slot.position,number,{signal:controller.signal}).then(data=>{
   if(records.get(item)!==rec||!item.isConnected)return;
   rec.status='ready';rec.data=data;render(body,number,data,slot);body.removeAttribute('data-aq-reading-pending');
  }).catch(()=>{
   if(records.get(item)!==rec||!item.isConnected)return;
   rec.status='failed';
   const reading=mk('section','aqm-editorial-unit');
   reading.append(mk('p','aqm-g-p aqm-pending-note','تعذّر تحميل القراءة المحدّثة الآن. يمكنك إعادة المحاولة.'));
   const retry=mk('button','aqm-inline-close','إعادة المحاولة');retry.type='button';
   retry.addEventListener('click',()=>{records.delete(item);reading.remove();prepare(item)});
   reading.append(retry);const footer=q(body,':scope > .aqm-inline-footer');if(footer)footer.before(reading);else body.append(reading);
   body.removeAttribute('data-aq-reading-pending');
  }).finally(()=>clearTimeout(timeout));
  return true;
 }
 function watch(item){
  if(!slots[item?.id]||!item.closest('#mresult')||watched.has(item))return;
  watched.add(item);new MutationObserver(()=>{if(item.classList.contains('open'))prepare(item)}).observe(item,{attributes:true,attributeFilter:['class']});
 }
 function openEditorialFromChart(ev){
  const node=ev.target.closest?.(chartSelector);if(!node)return;
  const id=Object.keys(slots).find(k=>slots[k].key===node.getAttribute('data-position'));if(!id)return;
  if(ev.type==='keydown'&&!['Enter',' '].includes(ev.key))return;
  const out=node.closest('#mresult'),item=q(out,'#'+id),head=q(item,'.aqm-acc-header');if(!head)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  q(out,'[data-aq-workspace-tab=read]')?.click();
  if(!item.classList.contains('open'))head.click();else prepare(item);
  const bottom=q(document,'body > header.aqh-header')?.getBoundingClientRect().bottom||116;
  const tab=q(out,'[data-aq-workspace-tabs]'),extra=(getComputedStyle(tab||item).position==='sticky'?(tab?.getBoundingClientRect().height||0):0)+12;
  window.scrollBy({top:item.getBoundingClientRect().top-bottom-extra,behavior:'instant'});
 }
 window.addEventListener('click',openEditorialFromChart,true);window.addEventListener('keydown',openEditorialFromChart,true);
 window.AqMatrixEditorial={getReading,prepare,watch};
 const css=mk('style');css.id='aq-matrix-editorial-css';css.textContent=`
 @layer aq-calculator-opening {
 html body #mresult :is(#aqm-sec-center,#aqm-sec-personal) > .aqm-acc-body[data-aq-editorial-managed] > :not(.aqm-editorial-unit,.aqm-inline-footer){display:none!important}
 html body #mresult :is(#aqm-sec-center,#aqm-sec-personal) > .aqm-acc-body[data-aq-editorial-managed] .aqm-editorial-unit{display:block;direction:rtl;text-align:right;min-width:0}
 html body #mresult :is(#aqm-sec-center,#aqm-sec-personal) > .aqm-acc-body[data-aq-editorial-managed] .aqm-editorial-unit .aqm-g-p{white-space:normal;overflow-wrap:break-word}
 }
 `;
 document.head.append(css);
})();
