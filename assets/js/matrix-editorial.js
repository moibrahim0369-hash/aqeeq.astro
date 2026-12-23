/* Position-specific Aqeeq readings, supplied only through the existing protected
 * Matrix content API. Keep published legacy sources untouched for rollback and
 * for sections that have not yet been editorially completed. */
(()=>{
 'use strict';
 const q=(n,s)=>n?.querySelector(s);
 const mk=(tag,cls,t)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(t!==undefined)n.textContent=t;return n};
 const records=new WeakMap(),watched=new WeakSet();
 const supplement=new Set(['aqm-sec-money_line','aqm-sec-love_line','aqm-sec-talents','aqm-sec-father_line','aqm-sec-mother_line','aqm-sec-ancestral_programs','aqm-sec-purposes','aqm-sec-children_line','aqm-sec-transformation_rx','aqm-sec-age_cycles']);
 const slots={
  'aqm-sec-center':[{position:'core',key:'core',title:'الجوهر ومنطقة الراحة',click:true},{position:'core_intimacy',key:'core',title:'الجسد والرغبة والحميمية لدى البالغين',adultOnly:true,click:false}],
  'aqm-sec-personal':[{position:'personal',key:'personal_A',title:'الشخصية والصورة الخارجية',click:true}],
  'aqm-sec-money_line':[
   {position:'money',key:'money',title:'نقطة المال والعمل',click:true},
   {position:'money_material',key:'axis_right_mid',title:'مدخل المادة · C2',click:true},
   {position:'channel_balance',key:'balance',title:'نقطة التوازن بين الحب والمال',click:false}
  ],
  'aqm-sec-love_line':[
   {position:'love',key:'love',title:'نقطة القلب والعلاقات',click:true,adultOnly:true},
   {position:'love_entry',key:'tail_D2',title:'مدخل القلب · D2',click:false,adultOnly:true},
   {position:'channel_balance',key:'balance',title:'نقطة التوازن بين الحب والمال',click:false,adultOnly:true}
  ],
  'aqm-sec-talents':[
   {position:'talents_sky',key:'talents_B',title:'الموهبة الأساسية · B',click:true},
   {position:'talents_actualization',key:'axis_top_mid',title:'تفعيل الموهبة · B1',click:true},
   {position:'talents_extension',key:'axis_top_outer',title:'امتداد الموهبة · B2',click:true},
   {position:'talents_mother',key:'mother_top',title:'هبات الخط الأمومي · G',click:false},
   {position:'talents_father',key:'father_top',title:'هبات الخط الأبوي · F',click:false}
  ],
  'aqm-sec-father_line':[
   {position:'father_upper',key:'father_top',title:'الجذر الروحي لخط الأب · F',click:true},
   {position:'father_lower',key:'father_bottom',title:'الجذر المادي والسلوكي لخط الأب · H',click:true},
   {position:'father_combined',badgeIndex:2,title:'محصلة خط الأب',click:false}
  ],
  'aqm-sec-mother_line':[
   {position:'mother_upper',key:'mother_top',title:'الجذر الروحي لخط الأم · G',click:true},
   {position:'mother_lower',key:'mother_bottom',title:'الجذر المادي والسلوكي لخط الأم · I',click:true},
   {position:'mother_combined',badgeIndex:2,title:'محصلة خط الأم',click:false}
  ],
  'aqm-sec-ancestral_programs':[
   {position:'ancestry_root',key:'ancestral_center',title:'مركز الأجداد والسلالة',click:true},
   {position:'ancestry_common',key:'common_center',title:'المركز المشترك · السلالة والجوهر',click:true}
  ],
  'aqm-sec-children_line':[
   {position:'children_care',badgeIndex:0,title:'طاقة الأبناء والرعاية',click:false},
   {position:'children_generation',badgeIndex:1,title:'مفتاح التواصل بين الأجيال',click:false}
  ],
  'aqm-sec-transformation_rx':[
   {position:'transformation_balance',badgeIndex:0,title:'التوازن بين العلاقات والموارد',click:false},
   {position:'transformation_sky',badgeIndex:1,title:'محور السماء · القيم والاتجاه الداخلي',click:false},
   {position:'transformation_earth',badgeIndex:2,title:'محور الأرض · التنفيذ في الواقع',click:false}
  ],
  'aqm-sec-age_cycles':[
   {position:'age_00',badgeIndex:0,title:'محطة سن 0 عامًا',click:false},
   {position:'age_10',badgeIndex:1,title:'محطة سن 10 عامًا',click:false},
   {position:'age_20',badgeIndex:2,title:'محطة سن 20 عامًا',click:false},
   {position:'age_30',badgeIndex:3,title:'محطة سن 30 عامًا',click:false},
   {position:'age_40',badgeIndex:4,title:'محطة سن 40 عامًا',click:false},
   {position:'age_50',badgeIndex:5,title:'محطة سن 50 عامًا',click:false},
   {position:'age_60',badgeIndex:6,title:'محطة سن 60 عامًا',click:false},
   {position:'age_70',badgeIndex:7,title:'محطة سن 70 عامًا',click:false}
  ],
  'aqm-sec-purposes':[
   {position:'mission_personal',badgeIndex:0,title:'الرسالة الشخصية · 20–40 عامًا',click:false},
   {position:'mission_social',badgeIndex:1,title:'الرسالة الاجتماعية · 40–60 عامًا',click:false},
   {position:'mission_spiritual',badgeIndex:2,title:'الرسالة العامة · بعد الستين',click:false}
  ]
 };
 const chartSelector=Object.values(slots).flat().filter(x=>x.click).map(x=>'#mresult svg.aqm-svg [data-position='+x.key+']').join(',');
 const allowed=new Set(['core','core_intimacy','forecast_day','forecast_week','forecast_month','forecast_year','personal','money_material','channel_balance','talents','talents_sky','talents_actualization','talents_extension','talents_mother','talents_father','father_line','father_upper','father_lower','father_combined','mother_line','mother_upper','mother_lower','mother_combined','ancestral_programs','ancestry_root','ancestry_common','money','love','love_entry','mission','mission_personal','mission_social','mission_spiritual','age_cycles','age_00','age_10','age_20','age_30','age_40','age_50','age_60','age_70','chakra','children_line','children_care','children_generation','transformation_rx','transformation_balance','transformation_sky','transformation_earth','composite_programs','repetition']);
 const validNumber=n=>Number.isInteger(n)&&n>=1&&n<=22;
 function valid(data,position,number){
  return data&&data.schemaVersion===1&&data.mode==='individual'&&data.position===position&&data.number===number
   &&typeof data.version==='string'&&typeof data.preview==='boolean'&&Array.isArray(data.blocks)&&data.blocks.length>0&&data.blocks.length<=100
   &&data.blocks.every(x=>x&&['h2','p'].includes(x.k)&&typeof x.t==='string'&&x.t.trim()&&x.t.length<18000);
 }
 async function getReading(position,number,{signal,retry=0}={}){
  if(!allowed.has(position)||!validNumber(number))throw Error('invalid position');
  const path='/assets/data/matrix/editorial/individual/'+position+'-'+String(number).padStart(2,'0')+'.json?v=editorial-v1'+(retry?'&retry='+retry:'');
  const r=await fetch(path,{credentials:'same-origin',signal});
  if(!r.ok)throw Error('unavailable');
  const data=await r.json();if(!valid(data,position,number))throw Error('invalid text');
  return data;
 }
 function name(number){try{return (window.AqeeqMatrixMethodAdapter||window.MatrixMethodAdapter)?.getArcanaInfo(number)?.name||''}catch{return ''}}
 // The original engine has no dedicated sexual-energy calculation. This
 // editorial companion uses the same core number, only for adult birth dates.
 function adultChart(out){
  const marks=[...out.querySelectorAll('.aqm-meta-pill')];
  let b=marks.map(n=>n.textContent.match(/(?:^|\s)(\d{4})-(\d{2})-(\d{2})(?:$|\s)/)).find(Boolean);
  if(!b)return false;
  const [y,m,d]=b.slice(1).map(Number),now=new Date();
  const age=now.getFullYear()-y-((now.getMonth()+1<m||(now.getMonth()+1===m&&now.getDate()<d))?1:0);
  return Number.isInteger(age)&&age>=18&&m>=1&&m<=12&&d>=1&&d<=31;
 }
 const poles={
  8:['النور في العدالة ليس مجرد صواب','لماذا يصعب الاعتراف بخطأ صغير أحيانًا؟'],
  9:['قوة المسافة حين تختارها بوعي','حين تحميك الإجابة من أن تخوض التجربة'],
  10:['عجلة الحظ: السكينة داخل الحركة','هل تنتظر الفرصة أم تعفي نفسك من القرار؟'],
  11:['القوة التي ترتاح إليها حين لا يقف شيء في طريقك','متى صار التحمل إثباتًا لقيمتك؟'],
  12:['موهبة المعلّق: رؤية ما غاب عن الآخرين','منح الخدمة ثمنًا للحب'],
  13:['التجدد بوصفه موهبة لا عقوبة','السكوت ثم القطع دفعة واحدة'],
  14:['الاعتدال: الانسجام من غير محو الاختلاف','متى تدفع من صدقك مقابل هدوء الغرفة؟'],
  19:['في منطقة النور: حين يكون الدفء متاحًا دون مقابل','حين يتحول الضوء إلى منافسة']
 };
 function editorialHeading(entry,number,title){
  if(entry.position!=='core')return title;
  const pair=poles[number]||[];
  if(/^(?:قطب )?النور(?:[ |:]|$)/.test(title)||title===pair[0])return 'في الموجب (+) · '+title;
  if(/^(?:قطب )?الظل(?:[ |:]|$)/.test(title)||title===pair[1])return 'في السالب (−) · '+title;
  return title;
 }
 function render(body,entries,numbers,data){
  q(body,':scope > .aqm-editorial-unit')?.remove();
  const reading=mk('section','aqm-editorial-unit');reading.dir='rtl';
  if(body.dataset.aqEditorialMode==='supplement'){reading.append(mk('h4','aqm-slot-title aqm-editorial-overview','قراءة موسعة · التشريح النفسي والطاقي'));}
  entries.forEach((entry,i)=>{
   const number=numbers[i],record=data[i];
   const part=mk('section','aqm-editorial-part');part.dataset.aqEditorialRole=entry.position;
   const heading=mk('h4','aqm-slot-title',entry.title+' · الأركانا '+number+(name(number)?' · '+name(number):''));
   part.append(heading);
   for(const block of record.blocks)part.append(mk(block.k==='h2'?'h5':'p',block.k==='h2'?'aqm-g-h1':'aqm-g-p',block.k==='h2'?editorialHeading(entry,number,block.t.trim()):block.t.trim()));
   if(!record.preview&&typeof record.reflection_question==='string'&&record.reflection_question.trim())part.append(mk('p','aqm-g-p aqm-reflection',record.reflection_question.trim()));
   if(record.preview)part.append(mk('p','aqm-g-p aqm-pending-note','هذه قراءة مختصرة. سجّل الدخول لاستكمال القراءة وفق إتاحة حسابك.'));
   reading.append(part);
  });
  const footer=q(body,':scope > .aqm-inline-footer');if(footer)footer.before(reading);else body.append(reading);
 }
 function prepare(item){
  // Only editorially completed individual slots are managed.
  const allEntries=slots[item?.id];if(!allEntries||!item.closest('#mresult'))return false;
  const out=item.closest('#mresult'),entries=allEntries.filter(e=>!e.adultOnly||adultChart(out)),numbers=entries.map(e=>Number(e.key?q(out,'svg.aqm-svg [data-position='+e.key+']')?.getAttribute('data-arcana'):item.querySelectorAll('.aqm-acc-badges .aqm-bn')[e.badgeIndex]?.textContent));
  const signature=numbers.join(',');
  const body=q(item,':scope > .aqm-acc-body');if(!body||!entries.length||!numbers.every(validNumber))return false;
  const augment=supplement.has(item.id);
  body.setAttribute('data-aq-editorial-managed','');body.dataset.aqEditorialMode=augment?'supplement':'replace';
  let rec=records.get(item);
  if(rec?.signature===signature){
   if(rec.status==='pending'){if(!augment)body.setAttribute('data-aq-reading-pending','');return !augment}
   if(rec.status==='ready'&&!q(body,':scope > .aqm-editorial-unit'))render(body,entries,numbers,rec.data);
   // Keep the approved legacy money reading visible; new content is appended.
   if(!augment)body.removeAttribute('data-aq-reading-pending');return !augment;
  }
  rec={signature,status:'pending'};records.set(item,rec);if(!augment)body.setAttribute('data-aq-reading-pending','');
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  Promise.all(entries.map((e,i)=>getReading(e.position,numbers[i],{signal:controller.signal}))).then(data=>{
   if(records.get(item)!==rec||!item.isConnected)return;
   rec.status='ready';rec.data=data;render(body,entries,numbers,data);if(!augment)body.removeAttribute('data-aq-reading-pending');
  }).catch(()=>{
   if(records.get(item)!==rec||!item.isConnected)return;
   rec.status='failed';
   const reading=mk('section','aqm-editorial-unit');
   reading.append(mk('p','aqm-g-p aqm-pending-note','تعذّر تحميل القراءة المحدّثة الآن. يمكنك إعادة المحاولة.'));
   const retry=mk('button','aqm-inline-close','إعادة المحاولة');retry.type='button';
   retry.addEventListener('click',()=>{records.delete(item);reading.remove();prepare(item)});
   reading.append(retry);const footer=q(body,':scope > .aqm-inline-footer');if(footer)footer.before(reading);else body.append(reading);
   if(!augment)body.removeAttribute('data-aq-reading-pending');
  }).finally(()=>clearTimeout(timeout));
  return !augment;
 }
 // The imported legacy source has 44 headings that contain 3 complete
 // sections separated by Markdown hashes. Split the exact original wording,
 // without rewriting or discarding a paragraph.
 function splitLegacyHeading(value,id){
  const parts=value.split(/\s+#\s+/);if(parts.length!==3||value.length<150)return null;
  let heads;
  if(id==='aqm-sec-karmic_tail'){
   const t0=/^كيف يظهر (?:هذا الذيل في الأيام العادية|هذا الذيل في التفاصيل|الذيل في الحياة اليومية|الذيل في تفاصيل اليوم|الذيل في حياة عادية|الذيل في اليوم العادي)/;
   heads=[parts[0].match(t0)?.[0],parts[1].match(/^أثره على من حوله/)?.[0],parts[2].match(/^(?:ما الذي يحلّ العقدة بهدوء|ما يحل العقدة)/)?.[0]];
  }else if(id==='aqm-sec-purposes'){
   heads=[parts[0].match(/^(.+?) رسالة هذه الطاقة /)?.[1]||parts[0].match(/^كيف تتحول الرسالة إلى عمل يومي/)?.[0],
    parts[1].match(/^(.+?) تتعطل الرسالة /)?.[1]||parts[1].match(/^(?:ما الذي يؤجل الرسالة|ما يعطّل هذه الرسالة)/)?.[0],
    parts[2].match(/^(?:حين يلتقي الصوت بالناس|كيف تؤدَّى الرسالة في الواقع|كيف تبدو في الواقع|كيف تبدو في الحياة)/)?.[0]];
  }else return null;
  if(!heads.every((h,i)=>h&&parts[i].startsWith(h+' ')))return null;
  return heads.map((h,i)=>[h,parts[i].slice(h.length).trim()]);
 }
 function repairLegacy(item){
  const grid=q(item,':scope > .aqm-acc-body > .aqm-content-grid');if(!grid)return;
  for(const heading of grid.querySelectorAll('h5.aqm-g-h1,h6.aqm-g-h2')){
   const parts=splitLegacyHeading(heading.textContent,item.id);if(!parts)continue;
   const frag=document.createDocumentFragment();
   for(const [h,p] of parts){frag.append(mk(heading.tagName.toLowerCase(),heading.className,h),mk('p','aqm-g-p',p));}
   heading.replaceWith(frag);
  }
  if(!['aqm-sec-karmic_tail','aqm-sec-money_line','aqm-sec-love_line'].includes(item.id))return;
  const legacy=q(grid,'[data-slot=gemini]');if(!legacy||!q(legacy,'.aqm-slot-title')||q(legacy,'.aqm-xr-loading')||q(legacy,'.aqm-legacy-context'))return;
  const lead=item.id==='aqm-sec-karmic_tail'
   ?'تعرض القراءة التالية أنماطًا محتملة ضمن منهج المصفوفة، وليست وقائع مؤكدة عن ماضيك أو عائلتك.'
   :item.id==='aqm-sec-love_line'?'تعرض القراءة التالية أنماطًا محتملة في العلاقات، ولا تحدد رغباتك أو اختياراتك الشخصية من الرقم وحده.':'تعرض القراءة التالية دلالات المال والعمل وفق منهج المصفوفة، ولا تعني ضمان الربح أو تحديد موعده.';
  legacy.prepend(mk('p','aqm-g-p aqm-legacy-context',lead));
 }
 const tailCodes=new Set('3-7-22,3-13-10,3-22-19,6-5-17,6-8-20,6-14-8,6-17-11,6-20-14,9-3-21,9-9-18,9-12-3,9-15-6,9-18-9,12-16-4,12-19-7,15-5-8,15-8-11,15-20-5,18-3-12,18-6-6,18-6-15,18-9-9,21-4-10,21-7-13,21-10-7,21-10-16'.split(','));
 const tailRecords=new WeakMap();
 function tailCode(item){
  const out=item?.closest('#mresult');if(!out)return '';
  const nums=['tail_D2','tail_D3','tail_entry'].map(k=>Number(q(out,'svg.aqm-svg [data-position='+k+']')?.getAttribute('data-arcana')));
  return nums.every(validNumber)&&tailCodes.has(nums.join('-'))?nums.join('-'):'';
 }
 function canonicalTail(item){
  const code=tailCode(item);if(!code)return '';
  const values=code.split('-').map(Number),badges=item.querySelectorAll('.aqm-acc-badges .aqm-badge-arcana');
  if(badges.length===3)values.forEach((v,i)=>{const n=q(badges[i],'.aqm-bn'),label=q(badges[i],'.aqm-bl');if(n&&n.textContent!==String(v))n.textContent=String(v);const title=name(v);if(label&&title&&label.textContent!==title)label.textContent=title});
  item.removeAttribute('data-kt-redirect');item.dataset.aqTailCode=code;
  q(item,':scope > .aqm-acc-body')?.setAttribute('data-aq-tail-exact','');return code;
 }
 function validTail(data,code){
  const block=(b,types)=>!!b&&types.includes(b.k)&&typeof b.t==='string'&&b.t.trim()&&b.t.length<18000;
  return data&&data.schemaVersion===1&&data.mode==='individual'&&data.position==='karmic_tail'&&data.code===code&&typeof data.version==='string'&&typeof data.preview==='boolean'&&data.legacy&&typeof data.legacy.title==='string'&&Array.isArray(data.legacy.blocks)&&data.legacy.blocks.length<=100&&data.legacy.blocks.every(b=>block(b,['h2','p','li','c','q']))&&Array.isArray(data.blocks)&&data.blocks.length>0&&data.blocks.length<=100&&data.blocks.every(b=>block(b,['h2','p']));
 }
 async function getTailReading(code,{signal}={}){
  if(!tailCodes.has(code))throw Error('invalid ordered tail');
  const r=await fetch('/assets/data/matrix/editorial/individual/karmic_tail-'+code+'.json?v=editorial-v1',{credentials:'same-origin',signal});
  if(!r.ok)throw Error('unavailable');const data=await r.json();if(!validTail(data,code))throw Error('invalid exact tail');return data;
 }
 function renderTailLegacy(dest,blocks){
  let list=null,li=null;
  blocks.forEach(b=>{
   if(b.k==='li'){if(!list){list=mk('ul','aqm-g-ul');dest.append(list)}li=mk('li','aqm-g-li d0',b.t);list.append(li);return}
   if(b.k==='c'&&li){li.append(mk('p','aqm-g-c',b.t));return}
   list=null;li=null;
   if(b.k==='q'){const quote=mk('blockquote','aqm-g-q');quote.append(mk('p','aqm-g-p',b.t));dest.append(quote)}
   else dest.append(mk(b.k==='h2'?'h5':'p',b.k==='h2'?'aqm-g-h1':'aqm-g-p',b.t));
  });
 }
 function makeTailTitle(code){const head=mk('h4','aqm-slot-title aqm-exact-tail-title','الذيل الكارمي · ');const ordered=mk('bdi','',code);ordered.dir='ltr';head.append(ordered,document.createTextNode(' · '+code.split('-').map(v=>name(Number(v))).filter(Boolean).join('، ')));return head;}
 function renderExactTail(section,code,data){
  section.replaceChildren(makeTailTitle(code));if(data.legacy.label?.trim())section.append(mk('h4','aqm-slot-title aqm-tail-archive-name','الاسم الأرشيفي · '+data.legacy.label.trim()));section.append(mk('p','aqm-g-p aqm-legacy-context','تُقرأ هذه التركيبة من الأعلى إلى الأسفل؛ وهي قراءة تأملية لاحتمالات السلوك، لا إثبات لأحداث أو تجارب سابقة.'));
  if(data.legacy.blocks.length){const prior=mk('section','aqm-editorial-part aqm-tail-original');prior.append(mk('h4','aqm-slot-title','القراءة الأصلية'),mk('p','aqm-g-p aqm-tail-source-title',data.legacy.title.replace(/^عقيق أسترو \|\s*/,'')));renderTailLegacy(prior,data.legacy.blocks);section.append(prior)}
  const part=mk('section','aqm-editorial-part aqm-tail-extension');part.append(mk('h4','aqm-slot-title','القراءة الموسعة · التشريح النفسي والطاقي الكرمي'));
  for(const b of data.blocks)part.append(mk(b.k==='h2'?'h5':'p',b.k==='h2'?'aqm-g-h1':'aqm-g-p',b.t));
  if(!data.preview&&typeof data.reflection_question==='string'&&data.reflection_question.trim())part.append(mk('p','aqm-g-p aqm-reflection',data.reflection_question.trim()));
  if(data.preview)part.append(mk('p','aqm-g-p aqm-pending-note','هذه قراءة مختصرة. سجّل الدخول لاستكمال القراءة وفق إتاحة حسابك.'));
  section.append(part);
 }
 function prepareTail(item){
  const code=canonicalTail(item),body=q(item,':scope > .aqm-acc-body');if(!code||!body)return;
  let rec=tailRecords.get(item);if(rec?.code===code&&rec.section.isConnected)return;
  if(rec)rec.controller.abort();q(body,':scope > .aqm-tail-editorial')?.remove();
  const section=mk('section','aqm-editorial-unit aqm-tail-editorial');section.dir='rtl';section.dataset.aqTailCode=code;
  section.append(makeTailTitle(code),mk('p','aqm-g-p aqm-pending-note','جارٍ تحميل تفسير التركيبة المطابقة…'));
  const footer=q(body,':scope > .aqm-inline-footer');if(footer)footer.before(section);else body.append(section);
  const controller=new AbortController();rec={code,section,controller};tailRecords.set(item,rec);
  if(!adultChart(item.closest('#mresult'))){section.replaceChildren(makeTailTitle(code),mk('p','aqm-g-p','هذه القراءة الموسعة مخصصة للبالغين. لقراءة تناسب مرحلة الطفولة وتدعم النمو، استخدم مصفوفة الطفل.'));const link=mk('a','aqm-inline-close','مصفوفة الطفل');link.href='/destiny-matrix-child/';section.append(link);return}
  const timeout=setTimeout(()=>controller.abort(),15000);
  getTailReading(code,{signal:controller.signal}).then(data=>{if(tailRecords.get(item)===rec&&section.isConnected)renderExactTail(section,code,data)}).catch(()=>{
   if(tailRecords.get(item)!==rec||!section.isConnected)return;section.replaceChildren(makeTailTitle(code),mk('p','aqm-g-p aqm-pending-note','تعذّر تحميل تفسير التركيبة المطابقة الآن. لا نعرض تفسيرًا لتركيبة أخرى.'));
   const retry=mk('button','aqm-inline-close','إعادة المحاولة');retry.type='button';retry.addEventListener('click',()=>{tailRecords.delete(item);section.remove();prepareTail(item)});section.append(retry);
  }).finally(()=>clearTimeout(timeout));
 }
 const missingPrograms=new Set(['6-6-18','18-9-9','11-17-6','7-19-12']);
 const programKinds=[{id:'personal',label:'البرنامج الشخصي',keys:['personal_A','axis_left_mid','core'],context:'اقرأ هذه الطبقات في سياق صورتك الخارجية، وطريقة تعاملك مع الاختيارات الشخصية وما يستقر في جوهرك.'},{id:'spiritual',label:'البرنامج الروحي',keys:['talents_B','axis_top_mid','core'],context:'اقرأها في سياق الإلهام والتعلم والمعنى الذي تمنحه للخبرة، وما تحتاج إليه كي تنعكس في سلوكك.'},{id:'material',label:'البرنامج المادي',keys:['year_C','axis_right_mid','core'],context:'اقرأها في سياق مواردك وعملك والقرارات الواقعية التي تربط ما تنتجه بما يهمك.'}];
 const programRecords=new WeakMap();
 function compositeGroups(item){
  const out=item?.closest('#mresult'),groups=new Map();if(!out)return [];
  for(const kind of programKinds){const nums=kind.keys.map(key=>Number(q(out,'svg.aqm-svg [data-position='+key+']')?.getAttribute('data-arcana')));if(!nums.every(validNumber))return [];
   const code=nums.join('-');if(!groups.has(code))groups.set(code,{code,nums,kinds:[]});groups.get(code).kinds.push(kind)}return [...groups.values()];
 }
 function validProgram(data,code){return data&&data.schemaVersion===1&&data.mode==='individual'&&data.position==='composite_program'&&data.code===code&&typeof data.version==='string'&&typeof data.preview==='boolean'&&Array.isArray(data.blocks)&&data.blocks.length>0&&data.blocks.length<=100&&data.blocks.every(b=>b&&['h2','p'].includes(b.k)&&typeof b.t==='string'&&b.t.trim()&&b.t.length<18000)}
 async function getProgramReading(code,{signal}={}){if(!missingPrograms.has(code))throw Error('invalid exact program');const r=await fetch('/assets/data/matrix/editorial/individual/program-'+code+'.json?v=editorial-v1',{credentials:'same-origin',signal});if(!r.ok)throw Error('unavailable');const data=await r.json();if(!validProgram(data,code))throw Error('invalid exact program');return data}
 function renderProgramHead(card,g){const head=mk('h4','aqm-slot-title aqm-program-title',g.kinds.map(k=>k.label).join(' · ')+' · ');const code=mk('bdi','',g.code);code.dir='ltr';head.append(code);card.append(head);card.append(mk('p','aqm-g-p aqm-legacy-context','الرموز بالترتيب: '+g.nums.map(n=>name(n)||n).join('، ')+'؛ قراءة للتأمل في الأنماط لا وصف حتمي للواقع.'));
  for(const k of g.kinds){const p=mk('p','aqm-g-p aqm-program-context');p.append(mk('strong','',k.label+': '),document.createTextNode(k.context));card.append(p)}
 }
 function renderLegacyProgram(card,entry){if(!entry||typeof entry.title!=='string'||!entry.title.trim()||typeof entry.summary!=='string'||!entry.summary.trim())return false;
  card.append(mk('h5','aqm-g-h1',entry.title),mk('p','aqm-g-p aqm-sec-lead',entry.summary));const deep=entry.deep||{};
  for(const [key,label] of [['pattern','تفاعل الطبقات'],['daily','في الحياة اليومية'],['remedy','خطوة عملية']])if(typeof deep[key]==='string'&&deep[key].trim())card.append(mk('h5','aqm-g-h1',label),mk('p','aqm-g-p',deep[key]));
  if(typeof deep.reflection_question==='string'&&deep.reflection_question.trim())card.append(mk('p','aqm-g-p aqm-reflection',deep.reflection_question));return true;
 }
 function renderNewProgram(card,data){for(const b of data.blocks)card.append(mk(b.k==='h2'?'h5':'p',b.k==='h2'?'aqm-g-h1':'aqm-g-p',b.t));if(!data.preview&&typeof data.reflection_question==='string'&&data.reflection_question.trim())card.append(mk('p','aqm-g-p aqm-reflection',data.reflection_question));if(data.preview)card.append(mk('p','aqm-g-p aqm-pending-note','هذه قراءة مختصرة. سجّل الدخول لاستكمال القراءة وفق إتاحة حسابك.'));}
 function prepareComposite(item){const groups=compositeGroups(item),body=q(item,':scope > .aqm-acc-body');if(!groups.length||!body)return;
  const key=groups.map(g=>g.code+':'+g.kinds.map(k=>k.id).join(',')).join('|');let rec=programRecords.get(item);if(rec?.key===key&&rec.section.isConnected)return;if(rec)rec.controller.abort();q(body,':scope > .aqm-composite-editorial')?.remove();
  const section=mk('section','aqm-editorial-unit aqm-composite-editorial');section.dir='rtl';section.append(mk('h4','aqm-slot-title','البرامج المركبة بترتيبها المحسوب'));const cards=groups.map(g=>{const card=mk('article','aqm-editorial-part aqm-ordered-program');card.dataset.programCode=g.code;card.dataset.programKinds=g.kinds.map(k=>k.id).join(',');renderProgramHead(card,g);card.append(mk('p','aqm-g-p aqm-pending-note','جارٍ تحميل تفسير التركيبة المطابقة…'));section.append(card);return card});
  const footer=q(body,':scope > .aqm-inline-footer');if(footer)footer.before(section);else body.append(section);body.dataset.aqCompositeExact='true';
  const controller=new AbortController();rec={key,section,controller};programRecords.set(item,rec);const timeout=setTimeout(()=>controller.abort(),15000);
  const L=window.AqeeqMatrix,legacy=Promise.allSettled([L?.section('composite_programs'),L?.authoredCompletion()]);
  groups.forEach((g,i)=>{const card=cards[i];const job=missingPrograms.has(g.code)?getProgramReading(g.code,{signal:controller.signal}).then(d=>({kind:'new',data:d})):legacy.then(([base,pack])=>{const a=base.status==='fulfilled'?base.value?.entries?.find(e=>e.code===g.code):null;const b=pack.status==='fulfilled'?window.AqeeqMatrixCompletion?.get(pack.value,'program',g.code):null;return {kind:'old',data:a||b}});
   job.then(result=>{if(programRecords.get(item)!==rec||!card.isConnected)return;card.replaceChildren();renderProgramHead(card,g);if(result.kind==='new')renderNewProgram(card,result.data);else if(!renderLegacyProgram(card,result.data))card.append(mk('p','aqm-g-p aqm-pending-note','تفسير هذه التركيبة المطابقة غير متاح ضمن القراءة الحالية؛ لا نعرض تفسيرًا لتركيبة معكوسة.'))}).catch(()=>{if(programRecords.get(item)!==rec||!card.isConnected)return;card.replaceChildren();renderProgramHead(card,g);card.append(mk('p','aqm-g-p aqm-pending-note','تعذّر تحميل تفسير التركيبة المطابقة.'));
    const retry=mk('button','aqm-inline-close','إعادة المحاولة');retry.type='button';retry.addEventListener('click',()=>{controller.abort();programRecords.delete(item);section.remove();prepareComposite(item)});card.append(retry)});
  });
  setTimeout(()=>clearTimeout(timeout),16000);
 }
 function watch(item){
  if(!item?.closest('#mresult')||watched.has(item))return;
  setupForecastButtons(item.closest('#mresult'));
  const legacy=['aqm-sec-karmic_tail','aqm-sec-purposes','aqm-sec-money_line','aqm-sec-love_line'].includes(item.id);
  const composite=item.id==='aqm-sec-composite_programs';if(!slots[item.id]&&!legacy&&!composite)return;watched.add(item);
  if(composite){const open=()=>{if(item.classList.contains('open'))prepareComposite(item)};new MutationObserver(open).observe(item,{attributes:true,attributeFilter:['class']});open();}
  if(item.id==='aqm-sec-karmic_tail'){canonicalTail(item);new MutationObserver(()=>{if(item.classList.contains('open'))prepareTail(item)}).observe(item,{attributes:true,attributeFilter:['class']});if(item.classList.contains('open'))prepareTail(item);}
  if(slots[item.id])new MutationObserver(()=>{if(item.classList.contains('open'))prepare(item)}).observe(item,{attributes:true,attributeFilter:['class']});
  if(legacy){const body=q(item,':scope > .aqm-acc-body');if(body){new MutationObserver(()=>repairLegacy(item)).observe(body,{childList:true,subtree:true});repairLegacy(item)}}
 }
 function openEditorialFromChart(ev){
  const node=ev.target.closest?.(chartSelector);if(!node)return;
  const id=Object.keys(slots).find(k=>slots[k].some(e=>e.click&&e.key===node.getAttribute('data-position')));if(!id)return;
  if(ev.type==='keydown'&&!['Enter',' '].includes(ev.key))return;
  const out=node.closest('#mresult'),item=q(out,'#'+id),head=q(item,'.aqm-acc-header');if(!head)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  q(out,'[data-aq-workspace-tab=read]')?.click();
  if(!item.classList.contains('open'))head.click();else prepare(item);
  const bottom=q(document,'body > header.aqh-header')?.getBoundingClientRect().bottom||116;
  const tab=q(out,'[data-aq-workspace-tabs]'),extra=(getComputedStyle(tab||item).position==='sticky'?(tab?.getBoundingClientRect().height||0):0)+12;
  window.scrollBy({top:item.getBoundingClientRect().top-bottom-extra,behavior:'instant'});
 }
 // Route each native calculated period to the matching independent reading.
 const forecastSlots=[{key:'forecast_day',selector:'.aqm-fc-c-day',label:'طاقة اليوم'},{key:'forecast_week',selector:'.aqm-fc-c-week',label:'طاقة الأسبوع'},{key:'forecast_month',selector:'.aqm-fc-c-month',label:'طاقة الشهر'},{key:'forecast_month',selector:'.aqm-fc-month',label:'طاقة الشهر'},{key:'forecast_year',selector:'.aqm-fc-c-year',label:'طاقة السنة'}];
 let forecastOpen=null;
 function forecastSpec(btn){return forecastSlots.find(x=>btn.closest(x.selector))}
 function setupForecastButtons(out){
  const section=q(out,'#aqm-forecast');if(!section||section.hasAttribute('data-aq-forecast-editorial-ready'))return;section.setAttribute('data-aq-forecast-editorial-ready','');
  if(forecastOpen&&!forecastOpen.panel.isConnected)closeForecast();
  for(const slot of forecastSlots)for(const btn of out.querySelectorAll(slot.selector+' .aqm-fc-open[data-fc-arcana]')){
   btn.removeAttribute('aria-haspopup');btn.setAttribute('aria-expanded','false');
  }
 }
 function closeForecast(focus=false){
  if(!forecastOpen)return;const {btn,panel,controller}=forecastOpen;
  forecastOpen=null;controller.abort();panel.remove();btn.setAttribute('aria-expanded','false');btn.removeAttribute('aria-controls');
  if(focus&&btn.isConnected){btn.focus({preventScroll:true});requestAnimationFrame(()=>{if(!btn.isConnected)return;const rect=btn.getBoundingClientRect(),clearance=(q(document,'body > header.aqh-header')?.getBoundingClientRect().bottom||116)+12;if(rect.top<clearance||rect.bottom>innerHeight)window.scrollBy({top:rect.top-clearance,behavior:'instant'})})}
 }
 function openForecastReading(ev){
  const btn=ev.target.closest?.('#mresult .aqm-fc-open[data-fc-arcana]');if(!btn)return;
  const slot=forecastSpec(btn);if(!slot)return;
  const number=Number(btn.dataset.fcArcana),card=btn.closest(slot.selector);if(!validNumber(number)||!card)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  if(forecastOpen?.btn===btn){closeForecast(true);return}closeForecast();
  const panel=mk(card.tagName==='LI'?'li':'section','aqm-editorial-unit aqm-forecast-editorial');panel.dir='rtl';panel.id='aqm-forecast-editorial';
  panel.setAttribute('aria-label',slot.label);panel.tabIndex=-1;
  const range=q(card,'small,.aqm-fc-mdate')?.textContent?.trim()||'';
  const heading=mk('h4','aqm-slot-title',slot.label+(range?' · '+range:'')+' · الأركانا '+number+(name(number)?' · '+name(number):''));
  const note=mk('p','aqm-g-p aqm-pending-note','جارٍ تحميل تفسير الفترة…');note.setAttribute('role','status');
  const body=mk('div','aqm-forecast-editorial-body');
  const close=mk('button','aqm-inline-close','إغلاق القراءة');close.type='button';close.addEventListener('click',()=>closeForecast(true));
  panel.append(heading,note,body,close);card.after(panel);
  btn.setAttribute('aria-expanded','true');btn.setAttribute('aria-controls',panel.id);
  const controller=new AbortController(),rec={btn,panel,controller};forecastOpen=rec;
  const timer=setTimeout(()=>controller.abort(),15000);
  getReading(slot.key,number,{signal:controller.signal}).then(data=>{
   if(forecastOpen!==rec||!panel.isConnected)return;note.remove();
   for(const block of data.blocks)body.append(mk(block.k==='h2'?'h5':'p',block.k==='h2'?'aqm-g-h1':'aqm-g-p',block.t.trim()));
   if(!data.preview&&data.reflection_question?.trim())body.append(mk('p','aqm-g-p aqm-reflection',data.reflection_question.trim()));
   if(data.preview)body.append(mk('p','aqm-g-p aqm-pending-note','هذه قراءة مختصرة. سجّل الدخول لاستكمال القراءة وفق إتاحة حسابك.'));
  }).catch(()=>{
   if(forecastOpen!==rec||!panel.isConnected)return;
   note.textContent='تعذّر تحميل تفسير الفترة الآن.';const retry=mk('button','aqm-inline-close','إعادة المحاولة');retry.type='button';
   retry.addEventListener('click',()=>{closeForecast();btn.click()});body.append(retry);
  }).finally(()=>clearTimeout(timer));
  panel.focus({preventScroll:true});
 }
 window.addEventListener('click',openForecastReading,true);
 window.addEventListener('click',openEditorialFromChart,true);window.addEventListener('keydown',openEditorialFromChart,true);
 window.AqMatrixEditorial={getReading,getTailReading,getProgramReading,prepare,watch};
 const css=mk('style');css.id='aq-matrix-editorial-css';css.textContent=`
 @layer aq-calculator-opening {
 html body #mresult :is(#aqm-sec-center,#aqm-sec-personal,#aqm-sec-money_line,#aqm-sec-love_line,#aqm-sec-talents,#aqm-sec-father_line,#aqm-sec-mother_line,#aqm-sec-ancestral_programs,#aqm-sec-purposes,#aqm-sec-children_line,#aqm-sec-transformation_rx,#aqm-sec-age_cycles) > .aqm-acc-body[data-aq-editorial-mode=replace] > :not(.aqm-editorial-unit,.aqm-inline-footer){display:none!important}
 html body #mresult :is(#aqm-sec-center,#aqm-sec-personal,#aqm-sec-money_line,#aqm-sec-love_line,#aqm-sec-talents,#aqm-sec-father_line,#aqm-sec-mother_line,#aqm-sec-ancestral_programs,#aqm-sec-purposes,#aqm-sec-children_line,#aqm-sec-transformation_rx,#aqm-sec-age_cycles) > .aqm-acc-body[data-aq-editorial-managed] .aqm-editorial-unit{display:block;direction:rtl;text-align:right;min-width:0}
 html body #mresult :is(#aqm-sec-center,#aqm-sec-personal,#aqm-sec-money_line,#aqm-sec-love_line,#aqm-sec-talents,#aqm-sec-father_line,#aqm-sec-mother_line,#aqm-sec-ancestral_programs,#aqm-sec-purposes,#aqm-sec-children_line,#aqm-sec-transformation_rx,#aqm-sec-age_cycles) > .aqm-acc-body[data-aq-editorial-managed] .aqm-editorial-unit .aqm-g-p{white-space:normal;overflow-wrap:break-word}
 html body #mresult #aqm-sec-karmic_tail > .aqm-acc-body[data-aq-tail-exact] .aqm-g-tail-title,
 html body #mresult #aqm-sec-karmic_tail > .aqm-acc-body[data-aq-tail-exact] .aqm-g-tail-title ~ *{display:none!important}
 html body #mresult #aqm-sec-composite_programs > .aqm-acc-body[data-aq-composite-exact=true] > .aqm-content-grid{display:none!important}
 html body #mresult .aqm-composite-editorial{display:block;direction:rtl;text-align:right;min-width:0;overflow-wrap:break-word}
 html body #mresult .aqm-tail-editorial{display:block;direction:rtl;text-align:right;min-width:0;overflow-wrap:break-word}
 html body #mresult .aqm-editorial-unit .aqm-editorial-part+.aqm-editorial-part{border-top:1px solid #d6bd82;padding-top:1.2rem;margin-top:1.2rem}
 html body #mresult .aqm-forecast-editorial{list-style:none;grid-column:1/-1;min-width:0;background:#fff;border:1px solid #e6d9bf;border-radius:14px;padding:14px;direction:rtl;text-align:right;overflow-wrap:break-word}
 html body #mresult .aqm-forecast-editorial .aqm-inline-close{display:block;margin:16px auto 0}
 }
 `;
 document.head.append(css);
})();
