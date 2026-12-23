/* Aqeeq Astro · private Matrix report builder.
 * Uses existing on-screen calculation and authenticated exact library readers.
 * Never generates or substitutes a reading, writes client data, sends a report,
 * charges, or changes chart calculations. The caller supplies a server-checked
 * owner authorization function; protected content remains gated by its API.
 */
(function(root,factory){'use strict';const api=factory(root);root.AqMatrixExpertReport=api;if(typeof module==='object'&&module.exports)module.exports=api})(typeof window!=='undefined'?window:globalThis,function(root){
'use strict';
const q=(r,s)=>r?.querySelector(s),qa=(r,s)=>r?[...r.querySelectorAll(s)]:[];
const str=v=>typeof v==='string'?v.trim():'';
const num=v=>{const n=Number(v);if(!Number.isInteger(n)||n<1||n>22)throw Error('تعذّر التحقق من رقم الأركانا في الخريطة.');return n};
const n2=n=>String(num(n)).padStart(2,'0');
const CATALOG=[['center','الجوهر والمركز'],['karmic_tail','الذيل الكارمي'],['purposes','المهمة والغاية'],['personal','الشخصية والصورة الخارجية'],['talents','المواهب'],['father_line','خط الأب'],['mother_line','خط الأم'],['ancestral_programs','الأجداد والبرامج العائلية'],['love_line','خط الحب والعلاقات'],['money_line','خط المال والعمل'],['chakras','الشاكرات'],['composite_programs','البرامج المركبة'],['children_line','الأبناء واستمرارية الأجيال'],['age_cycles','دورات العمر'],['transformation_rx','مسار التحوّل'],['forecast','التوقعات الزمنية'],['repetition','شفرة التكرار']];
const IDS=new Set(CATALOG.map(x=>x[0]));
const SLOTS={
 center:[['core','core','الجوهر ومنطقة الراحة'],['core_intimacy','core','الجسد والرغبة والحميمية لدى البالغين']],
 personal:[['personal','personal_A','الشخصية والصورة الخارجية']],
 money_line:[['money','money','نقطة المال والعمل'],['money_material','axis_right_mid','مدخل المادة · C2'],['channel_balance','balance','نقطة التوازن بين الحب والمال']],
 love_line:[['love','love','نقطة القلب والعلاقات'],['love_entry','tail_D2','مدخل القلب · D2'],['channel_balance','balance','نقطة التوازن بين الحب والمال']],
 talents:[['talents_sky','talents_B','الموهبة الأساسية · B'],['talents_actualization','axis_top_mid','تفعيل الموهبة · B1'],['talents_extension','axis_top_outer','امتداد الموهبة · B2'],['talents_mother','mother_top','هبات الخط الأمومي · G'],['talents_father','father_top','هبات الخط الأبوي · F']],
 father_line:[['father_upper','father_top','الجذر الروحي لخط الأب · F'],['father_lower','father_bottom','الجذر المادي والسلوكي لخط الأب · H'],['father_combined',2,'محصلة خط الأب']],
 mother_line:[['mother_upper','mother_top','الجذر الروحي لخط الأم · G'],['mother_lower','mother_bottom','الجذر المادي والسلوكي لخط الأم · I'],['mother_combined',2,'محصلة خط الأم']],
 ancestral_programs:[['ancestry_root','ancestral_center','مركز الأجداد والسلالة'],['ancestry_common','common_center','المركز المشترك · السلالة والجوهر']],
 children_line:[['children_care',0,'طاقة الأبناء والرعاية'],['children_generation',1,'مفتاح التواصل بين الأجيال']],
 transformation_rx:[['transformation_balance',0,'التوازن بين العلاقات والموارد'],['transformation_sky',1,'محور السماء · القيم والاتجاه الداخلي'],['transformation_earth',2,'محور الأرض · التنفيذ في الواقع']],
 age_cycles:[0,10,20,30,40,50,60,70].map((a,i)=>['age_'+String(a).padStart(2,'0'),i,'محطة سن '+a+' عامًا']),
 purposes:[['mission_personal',0,'الرسالة الشخصية · 20–40 عامًا'],['mission_social',1,'الرسالة الاجتماعية · 40–60 عامًا'],['mission_spiritual',2,'الرسالة العامة · بعد الستين']]
};
const POS={core:'الجوهر والمركز',personal_A:'الشخصية',talents_B:'المواهب والروح',year_C:'طاقة المادة',tail_entry:'الذيل الكارمي · المدخل',tail_D3:'الذيل الكارمي · النقطة الوسطى',tail_D2:'الذيل الكارمي · النقطة الداخلية',love:'خط الحب',money:'خط المال',balance:'التوازن بين الحب والمال',father_top:'خط الأب · الطرف العلوي',father_bottom:'خط الأب · الطرف السفلي',mother_top:'خط الأم · الطرف العلوي',mother_bottom:'خط الأم · الطرف السفلي',father_diag_F_outer:'خط الأب العلوي · الخارجية',father_diag_F_inner:'خط الأب العلوي · الداخلية',father_diag_H_outer:'خط الأب السفلي · الخارجية',father_diag_H_inner:'خط الأب السفلي · الداخلية',mother_diag_G_outer:'خط الأم العلوي · الخارجية',mother_diag_G_inner:'خط الأم العلوي · الداخلية',mother_diag_I_outer:'خط الأم السفلي · الخارجية',mother_diag_I_inner:'خط الأم السفلي · الداخلية',axis_left_outer:'محور الشخصية · الخارجية',axis_left_mid:'محور الشخصية · الوسطى',axis_left_inner:'محور الشخصية · الداخلية',axis_right_outer:'محور المال · الخارجية',axis_right_mid:'محور المال · الوسطى',axis_top_outer:'محور المواهب · الخارجية',axis_top_mid:'محور المواهب · الوسطى',axis_top_inner:'محور المواهب · الداخلية',ancestral_center:'مركز الأجداد',common_center:'المركز المشترك'};
const CHAKRA=['sahasrara','ajna','vishuddha','anahata','manipura','svadhisthana','muladhara'];
const CHAKRA_LABEL=['التاج','العين الثالثة','الحلق','القلب','الضفيرة الشمسية','العجز','الجذر'];
const ROLES=['physics','energy','emotions'],ROLE_LABEL=['الجسد والسلوك اليومي','الطاقة وطريقة توجيه الانتباه','المشاعر والاحتياجات'];
const NEW_PROGRAMS=new Set(['6-6-18','18-9-9','11-17-6','7-19-12']);
const PROGRAMS=[['البرنامج الشخصي',['personal_A','axis_left_mid','core']],['البرنامج الروحي',['talents_B','axis_top_mid','core']],['البرنامج المادي',['year_C','axis_right_mid','core']]];
const MODERN_PATH=(position,n)=>'matrix/editorial/individual/'+position+'-'+n2(n)+'.json';
const BLOCKS=new Set(['h1','h2','p','li','c','q','tr']);
const LABELS={theme:'المحور',potential:'الإمكانات',challenge:'التحديات',practice:'الممارسة',questions:'أسئلة للتأمل',channel:'قناة الاتصال',gift:'قطب النور',trap:'قطب الظل',roots:'الجذر والموروث',fallPatterns:'أنماط السقوط التلقائي',path:'مسار التحرر',stage:'طابع المرحلة',light:'قطب النور',shadow:'قطب الظل',family:'الأسرة والتربية',protocol:'خطوات التحول',reflectiveQuestions:'أسئلة للتأمل'};
const LEGACY_LINE_FIELDS={father_line:['theme','potential','challenge','practice','questions'],mother_line:['theme','potential','challenge','practice','questions'],talents:['channel','gift','trap','practice'],ancestral_programs:['roots','fallPatterns','path'],age_cycles:['stage','light','shadow','practice'],children_line:['family'],transformation_rx:['protocol','reflectiveQuestions']};
function sourceBlocks(list){if(!Array.isArray(list)||!list.length||list.some(b=>!b||!BLOCKS.has(b.k)||!str(b.t)))throw Error('نص المصدر غير مكتمل.');return list.map(b=>({...b}));}
function optionalQuestion(blocks,t){if(str(t))blocks.push({k:'q',t});return blocks}
function exact(data,position,number){if(!data||data.schemaVersion!==1||data.mode!=='individual'||data.position!==position||data.number!==number||data.preview!==false||!str(data.version))throw Error('القراءة الكاملة المطابقة غير متاحة: '+position+' · '+number);return data}
function exactCode(data,position,code){if(!data||data.schemaVersion!==1||data.mode!=='individual'||data.position!==position||data.code!==code||data.preview!==false||!str(data.version))throw Error('القراءة الكاملة المطابقة غير متاحة: '+code);return data}
function checkedAdult(date,now=new Date()){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);if(!m)return false;const [y,mo,d]=m.slice(1).map(Number);const birth=new Date(0);birth.setUTCFullYear(y,mo-1,d);if(birth.getUTCFullYear()!==y||birth.getUTCMonth()!==mo-1||birth.getUTCDate()!==d)return false;const age=now.getFullYear()-y-((now.getMonth()+1<mo||(now.getMonth()+1===mo&&now.getDate()<d))?1:0);return age>=18}
function guardAbort(signal){if(signal?.aborted)throw new Error('أُلغيت العملية.')}
async function authorize(ownerCheck,signal){guardAbort(signal);if(typeof ownerCheck!=='function'||await ownerCheck()!==true)throw Error('يلزم التحقق من صلاحية حساب الخبير.');guardAbort(signal)}
function arcana(n){const e=root.AqeeqMatrixMethodAdapter||root.MatrixMethodAdapter;if(!e?.getArcanaInfo)throw Error('محرك المصفوفة غير جاهز.');return str(e.getArcanaInfo(num(n))?.name)}
function titleNum(label,n){return label+' · '+n+(arcana(n)?' · '+arcana(n):'')}
function chartDate(out){const m=qa(out,'.aqm-meta-pill').map(e=>str(e.textContent).match(/(?:^|\s)(\d{4}-\d{2}-\d{2})(?:$|\s)/)).find(Boolean);return m?.[1]||''}
function sanitizeChart(svg){
 const copy=svg.cloneNode(true),tags=new Set(['svg','g','style','defs','marker','rect','circle','line','path','polyline','polygon','text','tspan','title','desc']);
 for(const el of [copy,...qa(copy,'*')]){
  if(!tags.has(el.localName)){el.remove();continue}
  if(el.localName==='style'&&(/@import|expression\s*\(|url\s*\(\s*[^#]|<\/style/i.test(el.textContent))){el.remove();continue}
  for(const a of [...el.attributes]){const k=a.name.toLowerCase(),v=a.value;if(k.startsWith('on')||['href','xlink:href','tabindex','aria-describedby'].includes(k)||/^data-/.test(k)||/javascript\s*:|url\s*\(\s*[^#]/i.test(v)){el.removeAttribute(a.name)}}
  el.classList?.remove('is-active','has-focus','is-hl');
 }
 copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.removeAttribute('width');copy.removeAttribute('height');return new XMLSerializer().serializeToString(copy);
}
function chapterCatalog(out){const result=CATALOG.map(([id,title])=>({id,title}));if(!out)return result;return result.map(c=>{const item=q(out,'#aqm-sec-'+c.id);return {...c,numbers:item?qa(item,'.aqm-acc-badges .aqm-bn').map(e=>num(e.textContent)):[]}})}
function snapshot(out){
 if(!out||out.id!=='mresult'||!out.isConnected)throw Error('احسب المصفوفة الفردية أولًا.');
 const chart=q(out,'svg.aqm-svg'),date=chartDate(out),name=str(q(out,'#aqm-report-title')?.textContent);
 if(!chart||!date||!name)throw Error('بيانات الخريطة الحالية غير جاهزة.');if(!checkedAdult(date))throw Error('التقارير الفردية للبالغين فقط. استخدم مصفوفة الطفل لمن دون 18 عامًا.');
 const positions=new Map();for(const el of qa(chart,'[data-position][data-arcana]')){const key=el.dataset.position;if(POS[key]&&!positions.has(key))positions.set(key,num(el.dataset.arcana))}
 if(Object.keys(POS).some(k=>!positions.has(k)))throw Error('بعض مواضع الخريطة لم تُحسب بعد.');
 const badges={};for(const c of chapterCatalog(out)){if(c.id==='forecast'||c.id==='repetition')continue;if(!q(out,'#aqm-sec-'+c.id))throw Error('قسم ناقص: '+c.title);badges[c.id]=c.numbers}
 const chakraRows=qa(q(out,'#aqm-sec-chakras .aqm-chakra-table'),'tbody tr:not(.aqm-chakra-total-row)').map(r=>qa(r,'.aqm-chakra-badge').map(e=>num(e.textContent)));if(chakraRows.length!==7||chakraRows.some(r=>r.length!==3))throw Error('جدول الشاكرات غير مكتمل.');
 const stamp=()=>JSON.stringify([chartDate(out),str(q(out,'#aqm-report-title')?.textContent),out.dataset.aqmGender||'',qa(chart,'[data-position][data-arcana]').map(e=>[e.dataset.position,e.dataset.arcana]),qa(out,'#aqm-readings .aqm-acc-badges .aqm-bn').map(e=>e.textContent),qa(out,'#aqm-forecast [data-fc-arcana]').map(e=>[e.dataset.fcArcana,e.closest('.aqm-fc-card,.aqm-fc-month')?.querySelector('small,.aqm-fc-mdate')?.textContent])]);
 const signature=stamp(),isCurrent=()=>out.isConnected&&q(out,'svg.aqm-svg')===chart&&stamp()===signature;
 return {out,chart,date,name,positions,badges,chakraRows,gender:out.dataset.aqmGender||'',chartSvg:sanitizeChart(chart),isCurrent};
}
function checkCurrent(s,signal){guardAbort(signal);if(!s.isCurrent())throw Error('تغيّرت الخريطة أثناء الإعداد؛ أعد إنشاء التقرير من البيانات الجديدة.')}
function suffixVersion(value){let hash=2166136261;const t=JSON.stringify(value);for(let i=0;i<t.length;i++){hash=Math.imul(hash^t.charCodeAt(i),16777619)}return 'legacy-fnv1a-'+(hash>>>0).toString(16).padStart(8,'0')}
function legacyRecord(path,identity,label,number,blocks,source){return {sourcePath:path,sourceVersion:suffixVersion(source),sourceKey:identity,title:label,number,legacy:true,blocks:sourceBlocks(blocks)}}
function newRecord(data,position,number,label,extra={}){return {sourcePath:MODERN_PATH(position,number),sourceVersion:data.version,sourceKey:position+'-'+n2(number),title:titleNum(label,number),number,sourceBlocks:sourceBlocks(data.blocks),reflection_question:typeof data.reflection_question==='string'?data.reflection_question:'',blocks:optionalQuestion(sourceBlocks(data.blocks),data.reflection_question),...extra}}
function assertFullLegacyDoc(doc){if(!doc||doc.preview===true||doc.locked===true||!Array.isArray(doc.entries))throw Error('تعذّر استرجاع المصدر الأصلي الكامل.');return doc}
function valueBlocks(blocks,key,value){if(str(value)){blocks.push({k:'h2',t:LABELS[key]||key},{k:'p',t:value})}else if(Array.isArray(value)&&value.length){const arr=value.filter(x=>str(x));if(arr.length){blocks.push({k:'h2',t:LABELS[key]||key});arr.forEach(t=>blocks.push({k:'li',t}))}}}
function mergeLegacyGemini(unit,ref){
 const u=unit||[],r=ref||[],poles=u.some(b=>b.k==='li'&&b.d===0&&/^قطب (النور|الظل)/.test(b.t)),resolution=u.some(b=>b.k==='h2'&&/اتزان|الميزان|النضج|الحل|التحرر/.test(b.t));let skip=false,out=[];
 for(let i=0;i<r.length;i++){const b=r[i];if(b.k==='h1')skip=resolution&&/بروتوكول|التحول الخيميائي/.test(b.t);if(skip)continue;if(poles&&b.k==='li'&&b.d===0&&/^قطب (النور|الظل)/.test(b.t)){while(i+1<r.length&&r[i+1].k==='c')i++;continue}if(poles&&b.k==='p'&&/:\s*$/.test(b.t)&&r[i+1]?.k==='li'&&/^قطب (النور|الظل)/.test(r[i+1].t))continue;out.push(b)}
 // Same visible filter used by native Gemini card: assessment UI doesn't enter client reports.
 skip=false;return u.concat(out).filter(b=>{if(/تقييم والتأمل الذاتي/.test(b.t)&&b.k!=='tr'){skip=true;return false}if(skip&&['q','tr'].includes(b.k))return false;skip=false;return true});
}
function queue(max=6){let running=0;const pending=[];const next=()=>{while(running<max&&pending.length){running++;const j=pending.shift();Promise.resolve().then(j.fn).then(j.ok,j.bad).finally(()=>{running--;next()})}};return fn=>new Promise((ok,bad)=>{pending.push({fn,ok,bad});next()})}
async function collectReport(out,chapterIds,{ownerCheck,signal}={}){
 await authorize(ownerCheck,signal);const s=snapshot(out),ids=chapterIds==null?CATALOG.map(x=>x[0]):Array.from(new Set(chapterIds));
 if(!ids.length||ids.some(id=>!IDS.has(id)))throw Error('اختر فصلًا صالحًا على الأقل.');
 const editorial=root.AqMatrixEditorial,legacy=root.AqeeqMatrix,chakra=root.AqMatrixChakraEditorial;
 if(!editorial?.getReading||!editorial?.getTailReading||!legacy||!chakra?.getChakraReading)throw Error('مكتبة النصوص المعتمدة غير جاهزة، أعد فتح الخريطة.');
 const limit=queue(),memo=new Map(),load=(key,fn)=>{if(!memo.has(key))memo.set(key,limit(async()=>{checkCurrent(s,signal);const data=await fn();checkCurrent(s,signal);return data}));return memo.get(key)};
 const exactLoad=(position,n)=>load(MODERN_PATH(position,n),async()=>exact(await editorial.getReading(position,n,{signal}),position,n));
 const getLegacySection=id=>load('matrix/sections/'+id+'.json',async()=>assertFullLegacyDoc(await legacy.section(id)));
 const getLegacyGemini=n=>load('matrix/gemini/pos-'+n2(n)+'.json',async()=>legacy.gemini(n));
 const missingLegacy=[];
 async function modern(position,n,label,extra){return newRecord(await exactLoad(position,n),position,n,label,extra)}
 function calcSlot(chapter,key){return typeof key==='number'?num(s.badges[chapter]?.[key]):num(s.positions.get(key))}
 async function oldLine(id,rows){
  const doc=await getLegacySection(id),fields=LEGACY_LINE_FIELDS[id],records=[];
  for(const [position,key,label] of rows){const n=calcSlot(id,key),entry=doc.entries.find(e=>e.id===n),sub=position==='talents_mother'?'fromMother':position==='talents_father'?'fromFather':null,match=sub?entry?.[sub]:entry;
   if(!match||match.meta?.status==='draft'){missingLegacy.push({chapter:id,position,number:n});continue}
   const blocks=[];if(str(match.summary))blocks.push({k:'p',t:match.summary});for(const field of fields)valueBlocks(blocks,field,match.deep?.[field]);if(s.gender&&str(match.genderDynamic?.[s.gender]))blocks.push({k:'h2',t:'بصيغتك'},{k:'p',t:match.genderDynamic[s.gender]});optionalQuestion(blocks,match.deep?.reflection_question);
   if(blocks.length)records.push(legacyRecord('matrix/sections/'+id+'.json',position+'-'+n2(n),titleNum('النص الأصلي · '+label,n),n,blocks,match));else missingLegacy.push({chapter:id,position,number:n});
  }return records;
 }
 async function oldGemini(position,n,label,chapter){const data=await getLegacyGemini(n),unit=data?.positions?.[position];if(!unit||!Array.isArray(unit.blocks)||!unit.blocks.length){missingLegacy.push({chapter,position,number:n});return null}
  if(data.preview===true||data.locked===true)throw Error('النص الأصلي المختصر لا يُصدّر.');const ref=Array.isArray(data.reference?.blocks)?data.reference.blocks.filter(b=>(b.pos||'core')===position):[];const blocks=optionalQuestion(mergeLegacyGemini(unit.blocks,ref),unit.reflection_question);return legacyRecord('matrix/gemini/pos-'+n2(n)+'.json',position+'-'+n2(n),titleNum('النص الأصلي · '+label,n),n,blocks,{unit,ref})}
 async function chapter(id){
  const cat=CATALOG.find(c=>c[0]===id);const result={id,title:cat[1],numbers:[],records:[]};
  if(SLOTS[id]){
   const rows=SLOTS[id];result.numbers=rows.map(([,key])=>calcSlot(id,key));
   let originals=[];
   if(LEGACY_LINE_FIELDS[id])originals=await oldLine(id,rows);
   if(id==='money_line'||id==='love_line')originals=[await oldGemini(rows[0][0],result.numbers[0],rows[0][2],id)].filter(Boolean);
   if(id==='purposes')originals=(await Promise.all(rows.map(([,key,label])=>oldGemini('mission',calcSlot(id,key),label,id)))).filter(Boolean);
   // Modern exact text is required for every slot, including all adult core and relationship sections.
   result.records=originals.concat(await Promise.all(rows.map(([position,key,label])=>modern(position,calcSlot(id,key),label))));
  }else if(id==='karmic_tail'){
   result.numbers=['tail_D2','tail_D3','tail_entry'].map(k=>num(s.positions.get(k)));const code=result.numbers.join('-'),path='matrix/editorial/individual/karmic_tail-'+code+'.json';
   const data=await load(path,async()=>exactCode(await editorial.getTailReading(code,{signal}),'karmic_tail',code));
   if(!data.legacy||!str(data.legacy.title)||!Array.isArray(data.legacy.blocks))throw Error('أرشيف الذيل الكارمي غير مكتمل.');
   const originals=data.legacy.blocks.length?[...(str(data.legacy.label)?[{k:'h2',t:'الاسم الأرشيفي · '+data.legacy.label}]:[]),{k:'h2',t:'القراءة الأصلية'},{k:'h2',t:data.legacy.title.replace(/^عقيق أسترو \|\s*/, '')},...sourceBlocks(data.legacy.blocks)]:[];
   result.records=[{sourcePath:path,sourceVersion:data.version,sourceKey:'karmic_tail-'+code,title:'الذيل الكارمي · '+code,code,sourceBlocks:sourceBlocks(data.blocks),legacyBlocks:data.legacy.blocks.length?sourceBlocks(data.legacy.blocks):[],legacyTitle:data.legacy.title,legacyLabel:data.legacy.label||'',reflection_question:typeof data.reflection_question==='string'?data.reflection_question:'',blocks:originals.concat({k:'h2',t:'القراءة الموسعة · التشريح النفسي والطاقي الكرمي'},optionalQuestion(sourceBlocks(data.blocks),data.reflection_question))}];
  }else if(id==='composite_programs'){
   const groups=new Map();for(const [label,keys] of PROGRAMS){const nums=keys.map(k=>num(s.positions.get(k))),code=nums.join('-');if(!groups.has(code))groups.set(code,{code,nums,labels:[]});groups.get(code).labels.push(label)}
   result.numbers=[...groups.values()].flatMap(g=>g.nums);result.records=await Promise.all([...groups.values()].map(async g=>{const label=g.labels.join(' · ')+' · '+g.code;
    if(NEW_PROGRAMS.has(g.code)){const path='matrix/editorial/individual/program-'+g.code+'.json',data=await load(path,async()=>exactCode(await editorial.getProgramReading(g.code,{signal}),'composite_program',g.code));return {sourcePath:path,sourceVersion:data.version,sourceKey:'program-'+g.code,title:label,code:g.code,sourceBlocks:sourceBlocks(data.blocks),reflection_question:typeof data.reflection_question==='string'?data.reflection_question:'',blocks:optionalQuestion(sourceBlocks(data.blocks),data.reflection_question)}}
    const base=await getLegacySection('composite_programs');let hit=base.entries.find(e=>e.code===g.code),path='matrix/sections/composite_programs.json';if(!hit){const pack=await load('matrix/completion/individual.json',()=>legacy.authoredCompletion());if(pack?.preview===true||pack?.locked===true)throw Error('ملحق البرامج المركبة غير كامل.');hit=root.AqeeqMatrixCompletion?.get(pack,'program',g.code);path='matrix/completion/individual.json'}
    if(!hit||hit.code!==g.code||!str(hit.title)||!str(hit.summary)||!['pattern','daily','remedy','reflection_question'].every(k=>str(hit.deep?.[k])))throw Error('النص المطابق للبرنامج '+g.code+' غير متاح؛ لا يُستخدم المعكوس.');
    const b=[{k:'h2',t:hit.title},{k:'p',t:hit.summary},{k:'h2',t:'تفاعل الطبقات'},{k:'p',t:hit.deep.pattern},{k:'h2',t:'في الحياة اليومية'},{k:'p',t:hit.deep.daily},{k:'h2',t:'خطوة عملية'},{k:'p',t:hit.deep.remedy},{k:'q',t:hit.deep.reflection_question}];return {...legacyRecord(path,'program-'+g.code,label,undefined,b,hit),code:g.code};
   }));
  }else if(id==='chakras'){
   result.numbers=s.chakraRows.flat();const jobs=CHAKRA.flatMap((key,i)=>ROLES.map((role,j)=>({key,role,n:s.chakraRows[i][j],label:CHAKRA_LABEL[i]+' · '+ROLE_LABEL[j]})));
   result.records=await Promise.all(jobs.map(async ({key,role,n,label})=>{const position='chakra_'+key+'_'+role,data=await load(MODERN_PATH(position,n),async()=>exact(await chakra.getChakraReading(key,role,n,{signal}),position,n));return newRecord(data,position,n,label)}));
  }else if(id==='forecast'){
   const F=q(out,'#aqm-forecast');if(!F)throw Error('التوقعات الزمنية غير جاهزة.');const specs=[['forecast_year','.aqm-fc-c-year','طاقة السنة'],['forecast_week','.aqm-fc-c-week','الأسبوع الحالي'],['forecast_day','.aqm-fc-c-day','اليوم']];
   const per=specs.map(([position,selector,label])=>{const card=q(F,selector),btn=q(card,'[data-fc-arcana]'),when=str(q(card,'small')?.textContent);if(!btn||!when)throw Error('تعذّر التحقق من فترة التوقعات.');return {position,n:num(btn.dataset.fcArcana),label:label+' · '+when,period:when}});
   const months=qa(F,'.aqm-fc-month');if(months.length!==12)throw Error('الأشهر الاثنا عشر غير مكتملة.');for(let i=0;i<months.length;i++){const card=months[i],btn=q(card,'[data-fc-arcana]'),when=str(q(card,'.aqm-fc-mdate')?.textContent);if(!btn||!when)throw Error('تعذّر التحقق من دورة الشهر.');per.push({position:'forecast_month',n:num(btn.dataset.fcArcana),label:'الشهر '+(i+1)+(card.classList.contains('is-now')?' · الشهر الحالي':'')+' · '+when,period:when})}
   const current=q(F,'.aqm-fc-c-month [data-fc-arcana]'),currentArchive=months.find(c=>c.classList.contains('is-now'));if(!current||!currentArchive||num(q(currentArchive,'[data-fc-arcana]').dataset.fcArcana)!==num(current.dataset.fcArcana))throw Error('الشهر الحالي لا يطابق دورة الأشهر.');
   result.numbers=per.map(x=>x.n);result.records=await Promise.all(per.map(x=>modern(x.position,x.n,x.label,{period:x.period})));
  }else if(id==='repetition'){
   const groups=new Map();for(const [key,n] of s.positions){if(!groups.has(n))groups.set(n,[]);groups.get(n).push(POS[key])}
   const repeated=[...groups].filter(([,keys])=>keys.length>1).sort((a,b)=>b[1].length-a[1].length||a[0]-b[0]);result.numbers=repeated.map(([n])=>n);
   result.records=await Promise.all(repeated.map(async([n,positions])=>{const r=await modern('repetition',n,'شفرة التكرار',{positions});return r}));if(!result.records.length)result.noRepeat=true;
  }
  if(!result.records.length&&!result.noRepeat)throw Error('القسم غير مكتمل: '+result.title);checkCurrent(s,signal);return result;
 }
 // Preserve order chosen by the owner; concurrency is bounded at the library requests.
 const chapters=await Promise.all(ids.map(chapter));await authorize(ownerCheck,signal);checkCurrent(s,signal);
 return {name:s.name,date:s.date,gender:s.gender,chartSvg:s.chartSvg,summary:[['الجوهر والمركز',s.positions.get('core')],['الشخصية',s.positions.get('personal_A')],['المواهب',s.positions.get('talents_B')],['خط المال',s.positions.get('money')],['خط الحب',s.positions.get('love')],['خط الأب',s.positions.get('father_top')+' · '+s.positions.get('father_bottom')],['خط الأم',s.positions.get('mother_top')+' · '+s.positions.get('mother_bottom')]],chapters,missingLegacy,isCurrent:s.isCurrent};
}
const PRINT_STYLE=`
:root{color-scheme:light;background:#fff;color:#302a27;--wine:#74263d;--gold:#bc9b5a;--ink:#302a27;--mute:#77695d}
*{box-sizing:border-box}body{margin:0;padding:0;background:#fff;color:var(--ink);font-family:'Noto Sans Arabic',Tahoma,Arial,sans-serif;direction:rtl}
.aqxr-document{background:#fff;color:var(--ink);max-width:920px;margin:auto;padding:22px;text-align:right;font-family:'Noto Sans Arabic',Tahoma,Arial,sans-serif;font-weight:400;line-height:1.8;overflow-wrap:break-word}
.aqxr-document p,.aqxr-document li{font-weight:400;font-size:1rem;line-height:1.9;margin:.65em 0;color:var(--ink);white-space:pre-wrap}
.aqxr-document h1,.aqxr-document h2,.aqxr-document h3,.aqxr-document h4{font-family:'Noto Sans Arabic',Tahoma,Arial,sans-serif;line-height:1.55;font-weight:750;color:var(--wine);overflow-wrap:break-word;text-align:right}
.aqxr-document h1{font-size:2rem}.aqxr-document h2{font-size:1.55rem}.aqxr-document h3{font-size:1.25rem}.aqxr-document h4{font-size:1.1rem}
.aqxr-cover{border:2px solid #bc9b5a;background:#fffdf7;padding:clamp(20px,7vw,56px);text-align:center;min-height:430px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}
.aqxr-cover h1{font-size:clamp(1.6rem,6vw,2.75rem);text-align:center;margin:14px 0 0}
.aqxr-brand{color:#74263d;font-size:1.5rem;font-weight:800;letter-spacing:.02em}.aqxr-brand-en{font-size:.8rem;font-weight:750;color:#977740;letter-spacing:.18em;direction:ltr;text-align:center}
.aqxr-emblem{width:90px;height:90px;color:var(--wine)}.aqxr-cover-rule{width:70px;border:0;border-block-start:2px solid #bc9b5a;margin:8px 0}
.aqxr-cover-client{font-size:1.35rem;font-weight:700;color:var(--ink);text-align:center}.aqxr-cover-date{display:inline-flex;align-items:center;gap:7px;border:1px solid #dfcda6;border-radius:20px;background:#fff;padding:5px 14px;color:var(--mute);font-size:.95rem}
.aqxr-cover-foot{font-size:.85rem;color:var(--mute);margin-top:14px;text-align:center}.aqxr-chart-page,.aqxr-toc,.aqxr-chapter,.aqxr-notes{margin:36px 0 0;padding:25px 0 0;border-block-start:1px solid #d4ba84}
.aqxr-chart-page h2,.aqxr-toc h2,.aqxr-chapter h2,.aqxr-notes h2{margin:0 0 14px;text-align:right}.aqxr-chart{width:100%;max-width:600px;margin:0 auto;background:#faf7f0;border-radius:16px;overflow:hidden}
.aqxr-chart svg{display:block!important;width:100%!important;height:auto!important;max-width:100%;opacity:1!important;transform:none!important;pointer-events:none}
.aqxr-summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:18px 0;padding:0;list-style:none}
.aqxr-summary li{border:1px solid #dbca9f;border-radius:11px;background:#fffdf8;padding:9px 12px;display:flex;align-items:center;justify-content:space-between;gap:4px;margin:0;font-size:.94rem}
.aqxr-summary strong{color:var(--wine);font-weight:750;font-size:1rem;direction:ltr;unicode-bidi:isolate}
.aqxr-toc ol{list-style:none;padding:0!important;counter-reset:aqxr-index}.aqxr-toc li{counter-increment:aqxr-index;border-bottom:1px solid #e0d5c3;padding:7px 1px;margin:0;display:flex;align-items:center;gap:11px}.aqxr-toc li::before{content:counter(aqxr-index,decimal-leading-zero);font-weight:750;color:var(--wine);font-variant-numeric:tabular-nums;direction:ltr}
.aqxr-chapter-number{color:#9a7a43;font-size:.78rem;font-weight:750;letter-spacing:.05em;margin-bottom:5px;display:block}.aqxr-nums{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 16px;padding:0;list-style:none}.aqxr-nums li{border:1px solid #d7bd87;background:#fdf6e8;border-radius:20px;color:#74263d;padding:3px 10px;font-size:.84rem;font-weight:750;margin:0}
.aqxr-record{margin:22px 0;padding:16px 0 2px;border-block-start:1px solid #d9c8a3}.aqxr-record h3{margin:0 0 10px;font-size:1.2rem}.aqxr-record h4{margin:1.15em 0 .4em;padding-inline-start:10px;border-inline-start:3px solid var(--gold);font-size:1.05rem}
.aqxr-record .aqxr-item{padding-inline-start:15px;position:relative}.aqxr-record .aqxr-item::before{content:'◆';position:absolute;inset-inline-start:0;top:.4em;color:#b09155;font-size:.65em}
.aqxr-record .aqxr-cont{padding-inline-start:15px}.aqxr-quote{background:#fcf6e9;border-inline-start:3px solid #bc9b5a;padding:9px 13px;margin:1em 0;font-weight:400;white-space:pre-wrap;color:#4c4038}
.aqxr-pos{font-size:.86rem;color:var(--mute);border:1px solid #e5d8bd;background:#fff9ec;padding:8px 11px;border-radius:8px}.aqxr-muted{color:var(--mute);font-size:.84rem}
.aqxr-table-row{border:1px solid #dbc9a8;display:flex;flex-wrap:wrap;gap:1em;margin:0;padding:5px 8px;font-size:.87rem;background:#fffdf7}.aqxr-table-row span{flex:1 1 100px;min-width:0;overflow-wrap:anywhere}
.aqxr-end{margin-top:30px;padding-top:18px;border-block-start:2px solid #bc9b5a;text-align:center;color:var(--wine);font-size:.85rem;font-weight:700}.aqxr-control,.aqxr-editbox{display:none}
@media(max-width:420px){.aqxr-document{padding:13px}.aqxr-summary{grid-template-columns:1fr}.aqxr-cover{min-height:360px;padding:24px 13px}.aqxr-record h3{font-size:1.05rem}}
@page{size:A4;margin:15mm 17mm}
@media print{html,body{background:#fff!important;padding:0!important;margin:0!important;print-color-adjust:exact;-webkit-print-color-adjust:exact}.aqxr-document{padding:0!important;margin:0!important;max-width:none;font-size:11pt;line-height:1.75}.aqxr-cover{height:260mm;min-height:0;padding:25mm 14mm;background:#fffdf7!important;break-after:page;page-break-after:always}.aqxr-cover h1{font-size:27pt}.aqxr-cover-client{font-size:19pt}.aqxr-chart-page{margin:0;border:0;padding:0;break-after:page;page-break-after:always}.aqxr-chart{max-width:147mm}.aqxr-summary{gap:2mm;margin-top:4mm}.aqxr-summary li{padding:2mm 3mm}.aqxr-toc{margin:0;border:0;padding:0;break-after:page;page-break-after:always}.aqxr-chapter{break-before:page;page-break-before:always;border:0;padding:0;margin:0}.aqxr-notes{break-inside:avoid;page-break-inside:avoid}.aqxr-record{margin-top:5mm;padding-top:3mm}.aqxr-document p,.aqxr-document li{font-size:10.8pt;line-height:1.85;orphans:3;widows:3}.aqxr-document h2,.aqxr-document h3,.aqxr-document h4,.aqxr-chapter-number{break-after:avoid;page-break-after:avoid}.aqxr-nums,.aqxr-quote,.aqxr-chart,.aqxr-summary li{break-inside:avoid;page-break-inside:avoid}.aqxr-toc li{break-inside:avoid}.aqxr-record h3{font-size:14pt}.aqxr-record h4{font-size:12pt}.aqxr-control,.aqxr-editbox{display:none!important}.aqxr-end{break-inside:avoid}}
`;
const SCREEN_STYLE=`
.aqxr-host{font-family:Cairo,Tahoma,Arial,sans-serif;direction:rtl;color:#372b29;min-width:0}.aqxr-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:13px;border:1px solid #c9ad72;border-radius:13px;background:#fffdf8;margin:12px 0}.aqxr-toolbar h3{margin:0;width:100%;line-height:1.5;color:#74263d}.aqxr-btn{min-height:44px;min-width:44px;border:1px solid #c2a267;border-radius:9px;background:#fff;color:#74263d;font:750 .9rem/1.55 Cairo,Tahoma,Arial,sans-serif;padding:7px 12px;cursor:pointer}.aqxr-btn-main{background:#74263d;color:white;border-color:#74263d}.aqxr-btn[disabled]{opacity:.55;cursor:wait}.aqxr-status{display:block;width:100%;font-size:.86rem;color:#716154;margin:0;line-height:1.75}.aqxr-status[role=alert]{color:#8d253f}.aqxr-edit-note{display:block;background:#fffaf0;border:1px solid #d2b87d;border-radius:12px;padding:12px;margin:13px 0;font-size:.9rem;line-height:1.7}.aqxr-edit-note label{display:block;font-weight:750;color:#74263d;margin-bottom:8px}.aqxr-edit-note textarea,.aqxr-editbox textarea{display:block;width:100%;min-height:110px;padding:9px;border:1px solid #d1bd91;border-radius:8px;background:white;color:#332926;font:400 .95rem/1.85 Cairo,Tahoma,Arial,sans-serif;resize:vertical;box-sizing:border-box}.aqxr-preview-shell{border:1px solid #d1bb8e;border-radius:15px;overflow:hidden;background:white;min-width:0}.aqxr-host .aqxr-document{margin:auto}.aqxr-host .aqxr-control{display:inline-flex!important;gap:7px;align-items:center;flex-wrap:wrap;min-height:36px}.aqxr-host .aqxr-control .aqxr-btn{font-size:.75rem;min-height:40px}.aqxr-host .aqxr-editbox:not([hidden]){display:block!important;border:1px solid #d7bf88;padding:12px;border-radius:11px;background:#fffaf0;margin:10px 0}.aqxr-editbox label{display:block;color:#74263d;font-size:.85rem;font-weight:700;line-height:1.7;margin:8px 0 3px}.aqxr-editbox .aqxr-toolbar{margin:8px 0 0;padding:8px}.aqxr-editbox textarea{min-height:80px}.aqxr-edited-mark{font-size:.78rem;color:#527143;display:none}.aqxr-edited-mark:not([hidden]){display:inline}.aqxr-print-frame{position:fixed;left:-10000px;top:0;width:794px;height:1123px;pointer-events:none;border:0}.aqxr-record h3{margin:0 0 9px}
`;
function make(doc,tag,cls,t){const e=doc.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=String(t);return e}
function button(doc,label,fn,primary=false){const b=make(doc,'button','aqxr-btn'+(primary?' aqxr-btn-main':''),label);b.type='button';b.addEventListener('click',fn);return b}
function inline(doc,target,t){const write=(el,text)=>{const chunks=String(text).split(/(\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}(?:\s*[-–]\s*\d{1,2}){1,2})\b)/g);for(const part of chunks){if(!part)continue;if(/^\d{1,4}(?:\s*[-–]\s*\d{1,2}){1,2}$/.test(part)){const bdi=make(doc,'bdi','',part);bdi.dir='ltr';el.append(bdi)}else el.append(doc.createTextNode(part))}};const parts=String(t).split(/(\*\*[^*]+\*\*)/g);for(const p of parts){if(!p)continue;if(p.startsWith('**')&&p.endsWith('**')){const b=make(doc,'strong');write(b,p.slice(2,-2));target.append(b)}else write(target,p)}return target}
function paintBlock(doc,block){const {k,t}=block;if(k==='tr'){const row=make(doc,'div','aqxr-table-row');for(const cell of t.split(' | '))row.append(inline(doc,make(doc,'span'),cell));return row}return inline(doc,make(doc,k==='h1'||k==='h2'?'h4':k==='q'?'blockquote':'p',k==='q'?'aqxr-quote':k==='li'?'aqxr-item':k==='c'?'aqxr-cont':''),t)}
function safeChartNode(doc,xml){const p=new DOMParser().parseFromString(xml,'image/svg+xml');if(p.querySelector('parsererror')||p.documentElement.localName!=='svg')throw Error('تعذّر نقل الرسم الهندسي إلى التقرير.');return doc.importNode(p.documentElement,true)}
function emblem(doc){const img=make(doc,'img','aqxr-emblem');img.src='/assets/images/brand/logo-mark-512.png';img.alt='عقيق أسترو';img.width=108;img.height=108;img.addEventListener('error',()=>img.remove(),{once:true});return img}
function reportTitle(value){return str(value)||'التقرير الشامل لمصفوفة القدر'}
function renderDocument(doc,report,title,{decorate,notes=''}={}){
 const art=make(doc,'article','aqxr-document');art.dir='rtl';art.lang='ar';
 const cover=make(doc,'section','aqxr-cover');cover.append(emblem(doc),make(doc,'div','aqxr-brand','عقيق أسترو'),make(doc,'div','aqxr-brand-en','AQEEQ ASTRO'),make(doc,'hr','aqxr-cover-rule'),inline(doc,make(doc,'h1'),reportTitle(title)),make(doc,'div','aqxr-cover-client',report.name));const date=make(doc,'div','aqxr-cover-date','تاريخ الميلاد: '),bdi=make(doc,'bdi','',report.date);bdi.dir='ltr';date.append(bdi);cover.append(date,make(doc,'div','aqxr-cover-foot','قراءة شخصية وفق منهج مصفوفة القدر · 22 أركانا'),make(doc,'div','aqxr-cover-foot','aqeeqastro.com'));art.append(cover);
 const chart=make(doc,'section','aqxr-chart-page');chart.append(make(doc,'h2','','مصفوفة القدر الخاصة بك'));const chartBox=make(doc,'div','aqxr-chart');chartBox.append(safeChartNode(doc,report.chartSvg));chart.append(chartBox);const sum=make(doc,'ul','aqxr-summary');for(const [label,n] of report.summary){const row=make(doc,'li');row.append(make(doc,'span','',label),make(doc,'strong','',n));sum.append(row)}chart.append(sum,make(doc,'p','aqxr-muted','الأرقام مأخوذة من الخريطة المحسوبة، وليست تقديرًا مستقلاً.'));
 art.append(chart);const toc=make(doc,'section','aqxr-toc');toc.append(make(doc,'h2','','الفهرس'));const list=make(doc,'ol');report.chapters.forEach(c=>list.append(make(doc,'li','',c.title)));if(str(notes))list.append(make(doc,'li','','ملاحظات المختص'));toc.append(list);art.append(toc);
 report.chapters.forEach((chapter,i)=>{
  const section=make(doc,'section','aqxr-chapter');section.append(make(doc,'span','aqxr-chapter-number','الفصل '+String(i+1).padStart(2,'0')),make(doc,'h2','',chapter.title));
  const ns=[...new Set(chapter.numbers||[])];if(ns.length){const badge=make(doc,'ul','aqxr-nums');for(const n of ns)badge.append(make(doc,'li','',n));section.append(badge)}
  if(chapter.id==='chakras')section.append(make(doc,'p','aqxr-muted','تُقرأ هذه المواضع في سياق العادات والانتباه والمشاعر، وليست تشخيصًا للجسم أو الصحة.'));
  if(chapter.id==='karmic_tail')section.append(make(doc,'p','aqxr-muted','ترتيب الذيل من الأعلى إلى الأسفل. هذه القراءة تطرح أنماطًا للتأمل ولا تثبت أحداثًا في الماضي.'));
  if(chapter.id==='composite_programs')section.append(make(doc,'p','aqxr-muted','تُعرض الشفرات بالترتيب المحسوب في الخريطة؛ لا يُستبدل بها ترتيب معكوس.'));
  if(chapter.noRepeat)section.append(make(doc,'p','','لا توجد طاقات متكررة بين المواضع المعروضة في هذه الخريطة.'));
  chapter.records.forEach((r,j)=>{
   const rec=make(doc,'article','aqxr-record'),h=inline(doc,make(doc,'h3'),r.title);rec.append(h);if(r.positions?.length)rec.append(make(doc,'p','aqxr-pos','المواضع التي يظهر فيها الرقم: '+r.positions.join('، ')));
   const content=make(doc,'div','aqxr-record-content');r.blocks.forEach(b=>content.append(paintBlock(doc,b)));rec.append(content);if(decorate)decorate(rec,content,r,i,j);section.append(rec);
  });art.append(section);
 });
 if(str(notes)){const n=make(doc,'section','aqxr-notes');n.append(make(doc,'h2','','ملاحظات المختص'),make(doc,'p','',notes));art.append(n)}
 art.append(make(doc,'footer','aqxr-end','عقيق أسترو · AQEEQ ASTRO · aqeeqastro.com'));return art;
}
function cloneReport(report){return {...report,summary:report.summary.map(x=>[...x]),chapters:report.chapters.map(c=>({...c,numbers:[...c.numbers],records:c.records.map(r=>({...r,blocks:r.blocks.map(b=>({...b})),...(r.positions?{positions:[...r.positions]}:{})}))}))}}
function mountPreview(panel,report,{ownerCheck,title,onBack}={}){
 if(!panel?.isConnected||!report?.isCurrent?.())throw Error('الخريطة أو المعاينة غير متاحة.');if(typeof ownerCheck!=='function')throw Error('يلزم التحقق من حساب الخبير.');
 const doc=panel.ownerDocument,host=make(doc,'div','aqxr-host'),draft=cloneReport(report),heading=reportTitle(title),style=make(doc,'style');style.textContent='.aqxr-host *{box-sizing:border-box}'+PRINT_STYLE.slice(PRINT_STYLE.indexOf('.aqxr-document{'),PRINT_STYLE.indexOf('@page{')).replace('.aqxr-document{background:', '.aqxr-document{--wine:#74263d;--gold:#bc9b5a;--ink:#302a27;--mute:#77695d;background:')+'\n'+SCREEN_STYLE;host.append(style);
 const toolbar=make(doc,'div','aqxr-toolbar'),status=make(doc,'p','aqxr-status','راجع البيانات والفصول قبل التصدير. لا تحفظ المعاينة أي معلومات للعميل.');status.setAttribute('role','status');const editStatus=make(doc,'p','aqxr-status');
 const noteBox=make(doc,'div','aqxr-edit-note'),noteId='aqxr-notes-'+Math.random().toString(36).slice(2),noteLabel=make(doc,'label','','ملاحظات المختص للعميل (اختياري، تظهر في PDF فقط عند إضافتها)'),notes=make(doc,'textarea');notes.id=noteId;notes.placeholder='اكتب ما تريد إضافته إلى هذا التقرير...';notes.maxLength=12000;noteLabel.htmlFor=noteId;noteBox.append(noteLabel,notes);
 const shell=make(doc,'div','aqxr-preview-shell'),openEdits=new Set();let disposed=false,frame=null,printing=false,downloading=false,frameTimer=null;const ownerId=root.AqSession?.user?.id||null;
 const setStatus=(v,error=false)=>{status.textContent=v;status.setAttribute('role',error?'alert':'status')};
 const setEdited=()=>{editStatus.textContent='تم تعديل هذه النسخة فقط؛ النص المعتمد على الموقع محفوظ.'};
 function renderRecordEditor(rec,content,r,i,j){const recordId=i+':'+j;const controls=make(doc,'div','aqxr-control'),edited=make(doc,'span','aqxr-edited-mark','معدّل في هذه النسخة');edited.hidden=true;const edit=button(doc,'تعديل هذا النص',()=>{
   if(openEdits.has(recordId))return;openEdits.add(recordId);edit.disabled=true;syncButtons();const editbox=make(doc,'div','aqxr-editbox');const fields=r.blocks.map((b,k)=>{const lab=make(doc,'label','',''+(b.k==='h1'||b.k==='h2'?'عنوان':'فقرة')+' '+(k+1)),field=make(doc,'textarea');field.value=b.t;field.rows=b.k==='h1'||b.k==='h2'?2:5;field.maxLength=18000;const id='aqxr-edit-'+i+'-'+j+'-'+k;field.id=id;lab.htmlFor=id;editbox.append(lab,field);return field});
   const close=()=>{editbox.remove();edit.disabled=false;openEdits.delete(recordId);syncButtons();edit.focus()};const save=button(doc,'حفظ تعديل النص',()=>{if(fields.some(f=>!str(f.value))){setStatus('لا تترك فقرة أو عنوانًا فارغًا. يمكنك إلغاء التعديل.',true);return}r.blocks=r.blocks.map((b,k)=>({...b,t:fields[k].value}));content.replaceChildren(...r.blocks.map(b=>paintBlock(doc,b)));edited.hidden=false;setEdited();setStatus('تم حفظ التعديل في هذه المعاينة.');close()},true),cancel=button(doc,'إلغاء التعديل',close);const bar=make(doc,'div','aqxr-toolbar');bar.append(save,cancel);editbox.append(bar);rec.append(editbox);fields[0]?.focus();
  });controls.append(edit,edited);rec.insertBefore(controls,content);
 }
 function removeFrame(){if(frame){frame.remove();frame=null}if(frameTimer){clearTimeout(frameTimer);frameTimer=null}}
 async function printReport(){
  if(disposed||printing||downloading||openEdits.size)return;printing=true;syncButtons();setStatus('جارٍ تجهيز نسخة الطباعة…');
  try{await authorize(ownerCheck);if(disposed||!report.isCurrent())throw Error('تغيّرت بيانات الخريطة؛ أعد إنشاء التقرير.');removeFrame();frame=make(doc,'iframe','aqxr-print-frame');frame.title='نسخة التقرير للطباعة';frame.setAttribute('aria-hidden','true');doc.body.append(frame);const fd=frame.contentDocument;if(!fd)throw Error('متعذر إنشاء نافذة الطباعة.');fd.documentElement.lang='ar';fd.documentElement.dir='rtl';fd.title=heading+' - '+draft.name;const charset=make(fd,'meta');charset.setAttribute('charset','utf-8');const css=make(fd,'style');css.textContent=PRINT_STYLE;fd.head.replaceChildren(charset,css);fd.body.replaceChildren(renderDocument(fd,draft,heading,{notes:notes.value}));await Promise.race([Promise.allSettled([fd.fonts?.ready,...[...fd.images].map(img=>img.decode())]),new Promise(r=>setTimeout(r,2500))]);if(disposed||!report.isCurrent())throw Error('تغيّرت بيانات الخريطة؛ أعد إنشاء التقرير.');await authorize(ownerCheck);if(disposed||!report.isCurrent()||!frame)throw Error('أُلغيت المعاينة.');
    frame.contentWindow.addEventListener('afterprint',()=>{removeFrame();setStatus('راجع ملف PDF في خيار الحفظ قبل إرساله للعميل.')},{once:true});frame.contentWindow.focus();frame.contentWindow.print();frameTimer=setTimeout(removeFrame,300000);setStatus('اختر «حفظ بتنسيق PDF» في نافذة الطباعة، ثم راجع الملف قبل تسليمه.');
  }catch(e){removeFrame();if(!disposed)setStatus(e.message||'تعذّر إعداد نسخة الطباعة.',true)}finally{printing=false;if(!disposed)syncButtons()}
 }
 async function downloadReport(){if(disposed||printing||downloading||openEdits.size)return;downloading=true;syncButtons();setStatus('جارٍ تجهيز ملف PDF للتنزيل…');try{await authorize(ownerCheck);if(disposed||!report.isCurrent())throw Error('تغيّرت بيانات الخريطة؛ أعد إنشاء التقرير.');if(!root.AqMatrixExpertPDF?.download)await import('/assets/js/matrix-expert-pdf.js?v=studio-v1');if(!root.AqMatrixExpertPDF?.download)throw Error('وحدة تنزيل PDF غير متاحة الآن.');await root.AqMatrixExpertPDF.download(draft,heading,{notes:notes.value,ownerCheck,isCurrent:()=>!disposed&&report.isCurrent(),onProgress:(v)=>{if(!disposed)setStatus(typeof v==='string'?v:'جارٍ تجهيز ملف PDF · '+v+' صفحة')}});if(!disposed)setStatus('تم إعداد الملف للتنزيل؛ راجعه قبل تسليمه.') }catch(e){if(!disposed)setStatus((e.message||'تعذّر تنزيل PDF.')+' يمكنك استخدام خيار الطباعة البديل.',true)}finally{downloading=false;if(!disposed)syncButtons()}}
 function syncButtons(){const busy=printing||downloading||openEdits.size>0;print.disabled=busy;download.disabled=busy}
 const print=button(doc,'طباعة / حفظ PDF',printReport),download=button(doc,'تنزيل PDF',downloadReport,true),back=button(doc,'العودة لاختيار التقرير',()=>{dispose();onBack?.()});toolbar.append(make(doc,'h3','','معاينة التقرير بالفصحى البيضاء'),download,print,back,status,editStatus);host.append(toolbar,noteBox,shell);
 if(report.missingLegacy?.length){const p=make(doc,'p','aqxr-status','ملحوظة: '+report.missingLegacy.length+' موضعًا لم يتوفر له النص القديم في هذه المعاينة. القراءة الموسعة المطابقة مكتملة لكل موضع. إذا كنت تتوقع نصًا قديمًا إضافيًا، أعد المحاولة قبل تسليم التقرير.');toolbar.append(p)}
 shell.append(renderDocument(doc,draft,heading,{decorate:renderRecordEditor}));panel.replaceChildren(host);
 const stop=()=>{if(!report.isCurrent()||root.AqSession?.known&&(!root.AqSession.user||(ownerId&&root.AqSession.user.id!==ownerId))){dispose()}};const sessionChanged=()=>{stop();if(!disposed)setTimeout(()=>{if(!disposed)authorize(ownerCheck).catch(dispose)},0)};const observer=new MutationObserver(stop);observer.observe(reportRoot(panel),{childList:true,subtree:true});doc.addEventListener('aq:session',sessionChanged);doc.addEventListener('aq:admin',sessionChanged);
 function dispose(){if(disposed)return;disposed=true;observer.disconnect();doc.removeEventListener('aq:session',sessionChanged);doc.removeEventListener('aq:admin',sessionChanged);removeFrame();notes.value='';for(const c of draft.chapters)c.records.length=0;host.remove()}
 return dispose;
}
function reportRoot(panel){return panel.closest('#mresult')||panel.ownerDocument.body}
return {collectReport,chapterCatalog,mountPreview,renderDocument,checkedAdult,sourceBlocks,templates:CATALOG.map(([id,title])=>({id,title}))};
});
