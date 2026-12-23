/* Owner-only Matrix Studio. No calculations, checkout, customer storage or automatic sending. */
(function(root){
'use strict';
const mk=(tag,cls,t)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!=null)e.textContent=t;return e};
const button=(label,fn,cls='aqmx-btn')=>{const e=mk('button',cls,label);e.type='button';e.onclick=fn;return e};
const products=[
 ['complete','التقرير الشامل لمصفوفة القدر','الخريطة بجميع فصول القراءة المتاحة',null],
 ['karma','تقرير الذيل الكارمي','الذيل بترتيبه المعتمد', ['karmic_tail']],
 ['money','تقرير المال والعمل','خط المال والوفرة والموهبة والتوجه المهني',['money_line','talents','purposes']],
 ['love','تقرير الحب والزواج','العلاقة والاحتياجات والجاذبية والحدود',['love_line','center','personal']],
 ['ancestry','تقرير الأجداد والسلالة','خط الأب وخط الأم والجذور العائلية',['father_line','mother_line','ancestral_programs']],
 ['identity','تقرير الشخصية والجوهر','الهوية والصورة الخارجية ونقاط القوة والظل',['center','personal','talents']],
 ['talents','تقرير الغاية والمواهب','الرسالة والمواهب وكيفية تفعيلها',['purposes','talents']],
 ['chakras','تقرير الشاكرات','الطاقات والاحتياجات في المراكز السبعة',['chakras']],
 ['programs','تقرير البرامج المركبة','التركيبات المطابقة داخل المصفوفة',['composite_programs']],
 ['family','تقرير الأبناء والأسرة','الرعاية والتواصل والسلالة',['children_line','father_line','mother_line']],
 ['age','تقرير دورات العمر','المراحل العمرية والطاقات الزمنية',['age_cycles']],
 ['change','تقرير التحوّل','الأنماط ومسارات المراجعة',['transformation_rx','center','karmic_tail']],
 ['forecast','تقرير التوقعات','سنوي وشهري وأسبوعي ويومي بحسب الخريطة',['forecast']],
 ['repetition','تقرير شفرة التكرار','المواضع المتكررة والأنماط المرتبطة بها',['repetition']],
 ['custom','تقرير مخصص','اختيار الفصول المطلوبة فقط',[]]
].map(([id,title,desc,chapters])=>Object.freeze({id,title,desc,chapters}));
const currencies=['EGP','SAR','AED','USD','EUR'];
const sourcePath=p=>typeof p==='string'&&/^matrix\/[A-Za-z0-9_./-]+\.json$/.test(p)&&!p.includes('..');
function priceMinor(v){
 const raw=String(v??'').trim();if(!raw)return null;
 if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(raw))throw Error('invalid price');
 const [whole,dec='']=raw.split('.'),n=Number(whole)*100+Number(dec.padEnd(2,'0'));
 if(!Number.isSafeInteger(n)||n<0||n>999999999)throw Error('invalid price');return n;
}
function selectChapters(product,catalog){
 const set=new Set(catalog.map(c=>c.id));
 return product.chapters===null?catalog.map(c=>c.id):product.chapters.filter(x=>set.has(x));
}
function canonicalBlocks(blocks){if(!Array.isArray(blocks))throw Error('missing blocks');return JSON.stringify(blocks.map(b=>({k:b.k,t:b.t})))}
async function sha256(s){
 const b=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
}
const sameShape=(original,translated)=>Array.isArray(translated)&&translated.length===original.length&&translated.every((b,i)=>b.k===original[i].k&&typeof b.t==='string'&&b.t.trim());
async function matchingDialect(record,candidates){
 if(!sourcePath(record.sourcePath)||typeof record.sourceVersion!=='string'||!Array.isArray(record.blocks))return null;
 const orig=record.sourceBlocks||record.blocks,hash=await sha256(canonicalBlocks(orig));
 const row=candidates.find(x=>x.source_path===record.sourcePath&&x.source_version===record.sourceVersion&&x.source_sha256===hash);
 const d=row?.payload;if(!d||d.schemaVersion!==1||d.locale!=='ar-EG'||d.status!=='approved'||d.sourcePath!==record.sourcePath||d.sourceVersion!==record.sourceVersion||d.sourceSha256!==hash||!sameShape(orig,d.blocks))return null;
 if(record.reflection_question?.trim()&&!d.reflection_question?.trim())return null;
 if(Array.isArray(record.legacyBlocks)&&record.legacyBlocks.length){
  const legacyHash=await sha256(canonicalBlocks(record.legacyBlocks));
  if(d.legacySourceSha256!==legacyHash||!sameShape(record.legacyBlocks,d.legacyBlocks)||typeof d.legacyTitle!=='string'||!d.legacyTitle.trim())return null;
  if(record.legacyLabel&&d.legacyLabel!==record.legacyLabel)return null;
  const full=[...(d.legacyLabel?[{k:'h2',t:'الاسم الأرشيفي · '+d.legacyLabel}]:[]),{k:'h2',t:'القراية الأصلية'},{k:'h2',t:d.legacyTitle},...d.legacyBlocks,{k:'h2',t:'القراية الموسعة · التشريح النفسي والطاقي الكرمي'},...d.blocks];
  return {...d,blocks:full};
 }
 // Native collector may append exactly one reflection block; no other text can disappear.
 if(record.blocks.length!==orig.length+(record.reflection_question?.trim()?1:0))return null;
 return d;
}
async function mount(panel,{out}){
 const sb=root.aqeeqSupabase,reporter=root.AqMatrixExpertReport,uid=root.AqSession?.user?.id;
 let live=true,pending=null,previewCleanup=null,epoch=0;
 const ownerCheck=async()=>{
  if(!live||!panel.isConnected||!out.isConnected||!uid||root.AqSession?.user?.id!==uid||root.AqSession?.isAdmin!==true)return false;
  const r=await sb.rpc('is_matrix_expert_owner');return !r.error&&r.data===true&&live&&panel.isConnected&&root.AqSession?.user?.id===uid;
 };
 if(!reporter||!await ownerCheck())throw Error('forbidden');
 const cleanup=()=>{if(!live)return;live=false;epoch++;pending?.abort();previewCleanup?.();previewCleanup=null;document.removeEventListener('aq:session',onSession);watch.disconnect();panel.replaceChildren()};
 const onSession=()=>{if(root.AqSession?.user?.id!==uid||root.AqSession?.isAdmin!==true)cleanup()};
 const watch=new MutationObserver(()=>{if(!panel.isConnected||!out.isConnected)cleanup()});
 watch.observe(out,{childList:true,subtree:true});document.addEventListener('aq:session',onSession);
 const status=mk('p','aqmx-note');status.setAttribute('role','status');
 const header=mk('header','aqmx-intro');header.append(mk('h3','','مكتب عقيق · وضع الخبير'),mk('p','','جلساتك الخاصة باللهجة المصرية، وتقارير العملاء بالفصحى المعتمدة. اختَر ما يخص العميل بعد حساب خريطته.'));
 const controls=mk('section','aqmx-card aqxe-controls'),body=mk('div','aqmx-card-body');
 const label=mk('label','aqxe-label','المنتج أو نوع الجلسة');const choice=mk('select','aqxe-select');choice.setAttribute('aria-label','نوع التقرير');
 products.forEach(p=>{const o=mk('option','',p.title);o.value=p.id;choice.append(o)});label.append(choice);
 const description=mk('p','aqmx-note');const money=mk('div','aqxe-money');const priceLabel=mk('label','aqxe-label','سعر التقرير (اختياري)'),price=mk('input','aqxe-input');price.type='text';price.inputMode='decimal';price.placeholder='لم يُحدد';price.maxLength=10;priceLabel.append(price);
 const currLabel=mk('label','aqxe-label','العملة'),currency=mk('select','aqxe-select');for(const c of currencies){const o=mk('option','',c);o.value=c;currency.append(o)}currLabel.append(currency);
 const prices=new Map();let pricingReady=false;
 const save=button('حفظ السعر',async()=>{
  const productId=choice.value;const amount=price.value;const unit=currency.value;
  save.disabled=true;
  try{if(!pricingReady||!await ownerCheck())throw Error('forbidden');const minor=priceMinor(amount);
   const r=await sb.from('matrix_expert_prices').upsert({owner_id:uid,product_id:productId,price_minor:minor,currency:unit},{onConflict:'owner_id,product_id'});
   if(r.error||!await ownerCheck())throw Error('save');prices.set(productId,{price_minor:minor,currency:unit});status.textContent='تم حفظ السعر الخاص بك. لم تُنشأ عملية دفع.';
  }catch{if(live)status.textContent='لم يُحفظ السعر. تحقّق من الرقم والصلاحية والاتصال.'}finally{if(live)save.disabled=!pricingReady}
 },'aqmx-outline');save.disabled=true;
 money.append(priceLabel,currLabel,save);const checklist=mk('div','aqmx-choices');
 const toolbar=mk('div','aqmx-controls'),view=mk('div','aqxe-result');const catalog=reporter.chapterCatalog(out);let checks=[];
 const session=button('فتح قراءة الجلسة بالمصري',()=>collect('session'));
 const preview=button('معاينة تقرير العميل PDF',()=>collect('report'));
 const all=button('تحديد الكل',()=>{const any=checks.some(x=>!x.checked);checks.forEach(x=>x.checked=any);updateButtons()},'aqmx-outline');
 toolbar.append(all,session,preview);
 body.append(label,description,money,mk('h4','','الفصول المطلوبة'),checklist,toolbar);controls.append(body);
 panel.replaceChildren(header,controls,status,view);
 function updateButtons(){const none=!checks.some(x=>x.checked);session.disabled=preview.disabled=none||!!pending;all.disabled=!!pending}
 function clearView(){epoch++;pending?.abort();pending=null;previewCleanup?.();previewCleanup=null;view.replaceChildren()}
 function pick(){
  clearView();const p=products.find(x=>x.id===choice.value)||products[0],selected=new Set(selectChapters(p,catalog));
  description.textContent=p.desc;
  const row=prices.get(p.id);price.value=row?.price_minor==null?'':(row.price_minor/100).toFixed(2);currency.value=row?.currency||'EGP';
  checklist.replaceChildren();checks=[];
  for(const c of catalog){const l=mk('label','aqmx-choice'),input=mk('input');input.type='checkbox';input.value=c.id;input.checked=selected.has(c.id);input.onchange=()=>{clearView();updateButtons()};l.append(input,mk('span','',c.title));checklist.append(l);checks.push(input)}
  status.textContent='السعر خاص بك؛ لا يُعرض للزوار ولا يُحصّل تلقائيًا.';
  updateButtons();
 }
 choice.onchange=pick;pick();
 async function renderSession(report,myEpoch,signal){
  if(!await ownerCheck()||myEpoch!==epoch||signal.aborted)return;
  const paths=[...new Set(report.chapters.flatMap(ch=>ch.records.map(r=>r.sourcePath)).filter(sourcePath))];
  let candidates=[],failed=false;
  for(let i=0;i<paths.length;i+=40){
   if(signal.aborted||!await ownerCheck())return;
   const q=sb.from('matrix_expert_dialect').select('source_path,source_version,source_sha256,payload').in('source_path',paths.slice(i,i+40));
   const r=await (q.abortSignal?q.abortSignal(signal):q);if(r.error){failed=true;break}candidates.push(...(r.data||[]));
  }
  let done=0,total=0;const fragment=document.createDocumentFragment();
  for(const ch of report.chapters){
   const card=mk('details','aqmx-card'),sum=mk('summary','aqmx-card-title');sum.append(mk('strong','',ch.title),mk('span','aqmx-more','عرض القراءة'));card.append(sum);
   const content=mk('div','aqmx-card-body');for(const record of ch.records){
    if(signal.aborted||myEpoch!==epoch)return;total++;
    const dialect=failed?null:await matchingDialect(record,candidates);
    if(dialect)done++;
    const part=mk('article','aqxe-reading');part.append(mk('h4','',record.title||ch.title));
    part.append(mk('small','aqxe-badge',dialect?'النسخة المصرية المعتمدة':'النسخة الفصحى الأصلية · المصرية قيد الإعداد'));
    for(const b of (dialect?.blocks||record.blocks))part.append(mk(b.k==='h2'?'h5':b.k==='q'?'blockquote':'p','',b.t));
    const reflection=dialect?.reflection_question;if(reflection)part.append(mk('p','aqxe-reflect',reflection));
    content.append(part);
   }card.append(content);fragment.append(card);
  }
  if(!await ownerCheck()||signal.aborted||myEpoch!==epoch)return;
  view.replaceChildren(mk('p','aqmx-note',failed?'تعذّر تحميل مكتبة الجلسات الخاصة، لذا تظهر القراءة الأصلية فقط.':'المصرية المعتمدة: '+done+' من '+total+' قراءة. لا يُستبدل نص غير مكتمل بقراءة رقم آخر.'),fragment);
 }
 async function collect(mode){
  clearView();const myEpoch=epoch,ids=checks.filter(c=>c.checked).map(c=>c.value),product=products.find(p=>p.id===choice.value)||products[0];if(!ids.length)return;
  const controller=new AbortController();pending=controller;updateButtons();status.textContent='جارٍ جمع فصول الخريطة وقراءة النصوص الأصلية…';
  try{
   if(!await ownerCheck())throw Error('forbidden');
   const report=await reporter.collectReport(out,ids,{ownerCheck,signal:controller.signal});
   if(!live||controller.signal.aborted||myEpoch!==epoch||!await ownerCheck())return;
   if(mode==='session')await renderSession(report,myEpoch,controller.signal);else previewCleanup=await reporter.mountPreview(view,report,{ownerCheck,title:product.title,onBack:()=>{clearView();updateButtons()}});
   if(live&&myEpoch===epoch)status.textContent=mode==='session'?'قراءة الجلسة الخاصة.':'راجع الفصول قبل حفظ التقرير أو طباعته.';
  }catch{if(live&&myEpoch===epoch&&!controller.signal.aborted){view.replaceChildren();status.textContent='لم تكتمل القراءة المطلوبة؛ لم يُنشأ تقرير ناقص. حاول مرة أخرى.'}}
  finally{if(live&&myEpoch===epoch){pending=null;updateButtons()}}
 }
 try{
  const res=await sb.from('matrix_expert_prices').select('product_id,price_minor,currency').eq('owner_id',uid);
  if(!res.error&&await ownerCheck()){for(const row of res.data||[])if(products.some(p=>p.id===row.product_id))prices.set(row.product_id,row);pricingReady=true;save.disabled=false;pick()}
 }catch{}if(live&&!pricingReady)status.textContent='تحديد الفصول متاح؛ تعذّر تحميل الأسعار المحفوظة.';
 return cleanup;
}
if(typeof document!=='undefined'){
 const style=mk('style');style.id='aqx-studio-style';style.textContent=`
 #mresult #aqm-workspace-expert .aqxe-label { display:grid;gap:6px;min-width:0;color:#682139;font-weight:750; }
 #mresult #aqm-workspace-expert .aqxe-money {display:grid;grid-template-columns: minmax(0,1fr) minmax(0,.7fr) auto;gap:8px;align-items:end;margin:12px 0}
 #mresult #aqm-workspace-expert .aqxe-input,#mresult #aqm-workspace-expert .aqxe-select{min-height:45px;width:100%;min-width:0;box-sizing:border-box;border:1px solid #c6a363;border-radius:10px;background:#fff;color:#4b3135;padding:9px;font:600 1rem Cairo,sans-serif}
 #mresult #aqm-workspace-expert h4,#mresult #aqm-workspace-expert h5{color:#682139;line-height:1.7}
 #mresult #aqm-workspace-expert .aqxe-reading{border-bottom:1px solid #e5d4b4;padding:10px 0 18px;margin:0 0 12px;line-height:1.9}
 #mresult #aqm-workspace-expert .aqxe-badge{display:inline-block;border-radius:8px;background:#f9f2e1;color:#704b29;padding:4px 8px;font-weight:700}
 #mresult #aqm-workspace-expert .aqxe-reflect{background:#f9f2e1;border-inline-start:3px solid #c6a363;padding:10px}
 @media(max-width:390px){#mresult #aqm-workspace-expert .aqxe-money{grid-template-columns:1fr 1fr}#mresult #aqm-workspace-expert .aqxe-money>button{grid-column:1/-1}}
 `;document.head.append(style);
}
const api={mount,products,priceMinor,selectChapters,matchingDialect,canonicalBlocks};
root.AqMatrixExpertStudio=api;
if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
