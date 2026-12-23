/* Aqeeq Matrix public workspace preview. Presentation only: no new calculations,
 * score, access override, server storage or paid interpretation extraction. */
(()=>{
 'use strict';
 const q=(n,s)=>n?.querySelector(s),qa=(n,s)=>n?[...n.querySelectorAll(s)]:[];
 const mk=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const btn=(txt,fn,cls='aqmx-btn')=>{const b=mk('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b};
 const clean=v=>String(v||'').replace(/\s+/gu,' ').trim();
 const chapterCount=n=>n===1?'فصل واحد':n===2?'فصلان':n<=10?n+' فصول':n+' فصلًا';
 const slots={
  core:'الجوهر والمركز',personal_A:'الشخصية',talents_B:'المواهب والروح',year_C:'طاقة المادة',
  tail_entry:'الذيل الكارمي · المدخل',tail_D3:'الذيل الكارمي · النقطة الوسطى',tail_D2:'الذيل الكارمي · النقطة الداخلية',
  love:'خط الحب',money:'خط المال',balance:'التوازن بين الحب والمال',
  father_top:'خط الأب · الطرف العلوي',father_bottom:'خط الأب · الطرف السفلي',
  mother_top:'خط الأم · الطرف العلوي',mother_bottom:'خط الأم · الطرف السفلي',
  father_diag_F_outer:'خط الأب العلوي · الخارجية',father_diag_F_inner:'خط الأب العلوي · الداخلية',
  father_diag_H_outer:'خط الأب السفلي · الخارجية',father_diag_H_inner:'خط الأب السفلي · الداخلية',
  mother_diag_G_outer:'خط الأم العلوي · الخارجية',mother_diag_G_inner:'خط الأم العلوي · الداخلية',
  mother_diag_I_outer:'خط الأم السفلي · الخارجية',mother_diag_I_inner:'خط الأم السفلي · الداخلية',
  axis_left_outer:'محور الشخصية · الخارجية',axis_left_mid:'محور الشخصية · الوسطى',axis_left_inner:'محور الشخصية · الداخلية',
  axis_right_outer:'محور المال · الخارجية',axis_right_mid:'محور المال · الوسطى',
  axis_top_outer:'محور المواهب · الخارجية',axis_top_mid:'محور المواهب · الوسطى',axis_top_inner:'محور المواهب · الداخلية',
  ancestral_center:'مركز الأجداد',common_center:'المركز المشترك'
 };
 const states=new WeakMap();
 const tabs=[['read','التفسيرات'],['chak','الشاكرات'],['lines','الخطوط'],['fc','التوقعات'],['code','الشفرة'],['quiz','الاختبار'],['expert','وضع الخبير']];
 const originals={read:'#aqm-readings',chak:'#aqm-chakras',lines:'.aqm-lines',fc:'#aqm-forecast'};
 function arcana(n){try{return (window.AqeeqMatrixMethodAdapter||window.MatrixMethodAdapter)?.getArcanaInfo(n)?.name||''}catch{return ''}}
 function chartPositions(out){
  const svg=q(out,'svg.aqm-svg');const found=new Map();
  for(const node of qa(svg,'[data-position][data-arcana]')){
   const key=node.dataset.position,n=Number(node.dataset.arcana);
   if(!slots[key]||!Number.isInteger(n)||n<1||n>22||found.has(key))continue;
   found.set(key,{key,n,section:node.dataset.section,label:slots[key],name:arcana(n)});
  }
  return [...found.values()];
 }
 function badge(p){return mk('span','aqmx-badge',String(p.n)+(p.name?' · '+p.name:''))}
 function head(title,lead){const h=mk('header','aqmx-intro');h.append(mk('h3','',title),mk('p','',lead));return h}
 function note(t){return mk('p','aqmx-note',t)}
 function getSections(out){
  return qa(out,'#aqm-readings .aqm-acc-item').map(n=>{
   const title=clean(q(n,'.aqm-acc-title')?.textContent);
   const nums=qa(n,'.aqm-acc-badges > span').map(x=>clean(x.textContent).replace(/^(\d+)(?=\p{L})/u,'$1 · ')).filter(Boolean);
   return {id:n.id.replace(/^aqm-sec-/,''),title,nums};
  }).filter(x=>x.id&&x.title);
 }
 function scrollBelowHeader(node,extra=12){
  const header=q(document,'body > header.aqh-header'),clearance=(header?.getBoundingClientRect().bottom||116)+extra;
  const delta=node.getBoundingClientRect().top-clearance;
  const sec=node.closest('section.sec');
  if(sec&&getComputedStyle(sec).position==='fixed'&&sec.scrollHeight>sec.clientHeight)sec.scrollTop+=delta;
  else window.scrollBy({top:delta,behavior:'instant'});
 }
 function openReading(state,id){
  setTab(state,'read');
  const item=q(state.out,'#aqm-sec-'+id),header=q(item,'.aqm-acc-header');if(!header)return;
  if(!item.classList.contains('open'))header.click();
  scrollBelowHeader(item,state.row.getBoundingClientRect().height+12);
 }
 function codePanel(state,panel){
  const positions=chartPositions(state.out),groups=new Map();
  for(const p of positions){if(!groups.has(p.n))groups.set(p.n,[]);groups.get(p.n).push(p)}
  const repeated=[...groups].filter(([,p])=>p.length>1).sort((a,b)=>b[1].length-a[1].length||a[0]-b[0]);
  panel.append(head('شفرة التكرار','رقم واحد قد يظهر في أكثر من موضع. هنا ترى الروابط الفعلية بين مواضع خريطتك، لا قراءات منفصلة للرقم.'));
  const stats=mk('div','aqmx-stats');
  for(const [v,l] of [[positions.length,'موضعًا في الخريطة'],[groups.size,'طاقة مختلفة'],[repeated.length,'طاقة متكررة']]){
   const card=mk('div');card.append(mk('strong','',v),mk('span','',l));stats.append(card)
  }panel.append(stats);
  if(!repeated.length){panel.append(note('لا توجد طاقات متكررة بين المواضع المعروضة.'));return}
  for(const [n,places] of repeated){
   const d=mk('details','aqmx-card'),s=mk('summary','aqmx-card-title');
   const title=mk('span');title.append(mk('strong','',('الطاقة '+n+(arcana(n)?' · '+arcana(n):''))),mk('small','',places.length===2?'موضعان':places.length+' مواضع'));
   s.append(title,mk('span','aqmx-more','عرض التفاصيل'));d.append(s);
   const body=mk('div','aqmx-card-body');
   for(const p of places){
    const row=mk('div','aqmx-position');row.append(mk('span','',p.label),badge(p));
    if(p.section&&q(state.out,'#aqm-sec-'+p.section))row.append(btn('قراءة الموضع',()=>openReading(state,p.section),'aqmx-link'));body.append(row);
   }
   body.append(note('تكرار الرقم يربط هذه المواضع في الرسم؛ لا يعني أن لها التفسير نفسه.'));d.append(body);panel.append(d);
  }
 }
 const questions=[
  {key:'core',section:'center',title:'القرارات',question:'حين تتعقّد الأمور، ما الذي تفعله غالبًا؟',options:['أتحرّك وأحسم الموقف','أحتاج إلى وقت حتى أفهم ما أشعر به','أبحث عن رأي شخص أثق به']},
  {key:'love',section:'love_line',title:'العاطفة',question:'عند الاختلاف مع شخص مقرّب، ما الذي تحتاجه أكثر؟',options:['حديثًا واضحًا ومباشرًا','مساحة أهدأ فيها قبل الكلام','تطمينًا وشعورًا بالاهتمام']},
  {key:'money',section:'money_line',title:'المال والعمل',question:'ما الذي يحمّسك أكثر في العمل؟',options:['حرية المبادرة واتخاذ القرار','الأمان والاستقرار في الدخل','التعلم وتجربة فرص مختلفة']},
  {key:'talents_B',section:'talents',title:'المواهب',question:'حين تتعلم شيئًا جديدًا، أي طريقة تشبهك؟',options:['أجرّبه بنفسي حتى أتقنه','أفهم التفاصيل قبل البدء','أتعلّم بالحوار وتبادل الخبرة']},
  {key:'balance',section:'love_line',title:'التوازن',question:'حين تتزاحم مسؤولياتك، ما الذي تحتاج إلى مراجعته؟',options:['الحدود بين العمل والحياة الشخصية','ترتيب الأولويات والاستراحة','طريقة طلب المساعدة من الآخرين']}
 ];
 function quizPanel(state,panel){
  panel.append(head('اختبر نفسك','اختر الإجابة الأقرب لطريقتك في الحياة، ثم قارن اختياراتك بالمواضع المقابلة في خريطتك.'));
  const stage=mk('div','aqmx-card aqmx-quiz'),answers=[];let i=0;
  panel.append(stage);
  function paint(){
   stage.replaceChildren();
   if(i===questions.length){
    stage.append(mk('h4','','مرآة اختياراتك'),note('هذه مقارنة للتأمل في اختياراتك، وليست درجة أو اختبار شخصية علميًا.'));
    const positions=chartPositions(state.out);
    questions.forEach((question,j)=>{
     const p=positions.find(x=>x.key===question.key),item=mk('div','aqmx-quiz-result');
     item.append(mk('h5','',question.title),mk('p','','اختيارك: '+question.options[answers[j]]));
     if(p)item.append(mk('p','','موضع الخريطة: '+p.label+' · '+p.n+(p.name?' '+p.name:'')));
     item.append(btn('قراءة الموضع',()=>openReading(state,question.section),'aqmx-link'));stage.append(item);
    });
    stage.append(btn('إعادة الاختبار',()=>{answers.length=0;i=0;paint()}));return;
   }
   const question=questions[i],progress=mk('p','aqmx-progress','السؤال '+(i+1)+' من '+questions.length);
   const bar=mk('progress','aqmx-progressbar');bar.max=questions.length;bar.value=i+1;bar.setAttribute('aria-label','تقدم الاختبار');
   stage.append(progress,bar,mk('h4','',question.question));
   const opts=mk('div','aqmx-options');opts.setAttribute('role','group');opts.setAttribute('aria-label','خيارات السؤال');
   question.options.forEach((a,j)=>{const b=btn(a,()=>{answers[i]=j;for(const [k,n] of [...opts.children].entries())n.setAttribute('aria-pressed',String(k===j));next.disabled=false},'aqmx-option');b.setAttribute('aria-pressed',String(answers[i]===j));opts.append(b)});
   stage.append(opts);
   const controls=mk('div','aqmx-controls');
   const prev=btn('السابق',()=>{i--;paint()},'aqmx-outline');prev.disabled=i===0;
   const next=btn(i===questions.length-1?'عرض المقارنة':'التالي',()=>{if(answers[i]!=null){i++;paint()}});
   next.disabled=answers[i]==null;controls.append(prev,next);stage.append(controls);
  }paint();
 }
 const templates=[
  ['التقرير الشامل لمصفوفة القدر','كل فصول المصفوفة في قراءة واحدة',null],
  ['تقرير الذيل الكارمي','الطاقات الثلاث والأنماط المرتبطة بها',['karmic_tail']],
  ['تقرير المال والعمل','خط المال والوفرة والاتجاه المهني',['money_line','talents','purposes']],
  ['تقرير الحب والزواج','العلاقات والاحتياجات والأنماط العاطفية',['love_line','center','personal']],
  ['تقرير الأجداد والسلالة','خط الأب وخط الأم والجذور العائلية',['father_line','mother_line','ancestral_programs']],
  ['تقرير الشخصية والجوهر','الهوية والمركز والمواهب',['center','personal','talents']],
  ['تقرير الغاية والمواهب','المهمة والطاقات التي تتصل بالقدرات',['purposes','talents']],
  ['تقرير الشاكرات','مراكز الطاقة ودلالاتها في الخريطة',['chakras']],
  ['تقرير البرامج المركبة','البرامج التي يجمعها نظام المصفوفة',['composite_programs']],
  ['تقرير الأبناء والأسرة','الأبناء والجذور والأنماط الأسرية',['children_line','father_line','mother_line']],
  ['تقرير دورات العمر','المراحل والطاقات الزمنية',['age_cycles']],
  ['تقرير التحوّل','الجوهر والأنماط ومسارات المراجعة',['transformation_rx','center','karmic_tail']]
 ];
 function expertPanel(state,panel){
  const sections=getSections(state.out);
  panel.append(head('وضع الخبير','اختر قالب التقرير، وحدّد الفصول التي تريد تضمينها بناءً على بيانات الخريطة الحالية.'));
  panel.append(note('معاينة عامة لهيكل القوالب فقط. التفسيرات الكاملة وتصدير PDF والحماية الخاصة بالخبير تُستكمل لاحقًا. اختيارات هذه المعاينة لا تُرسل إلى الخادم.'));
  for(const [index,[title,desc,ids]] of templates.entries()){
   const selected=ids?ids.map(id=>sections.find(s=>s.id===id)).filter(Boolean):sections;
   if(!selected.length)continue;
   const d=mk('details','aqmx-card aqmx-template'),summary=mk('summary','aqmx-card-title');
   const h=mk('span');h.append(mk('strong','',title),mk('small','',desc+' · '+chapterCount(selected.length)));summary.append(h,mk('span','aqmx-more','عرض الفصول'));d.append(summary);
   d.addEventListener('toggle',()=>{
    if(!d.open||d.dataset.ready)return;d.dataset.ready='true';
    const body=mk('div','aqmx-card-body'),choices=mk('div','aqmx-choices'),fields=[];
    for(const s of selected){
     const label=mk('label','aqmx-choice'),input=mk('input');input.type='checkbox';input.checked=true;
     label.append(input,mk('span','',s.title));choices.append(label);fields.push([s,input]);
    }
    const toolbar=mk('div','aqmx-controls'),toggle=btn('إلغاء تحديد الكل',()=>{const flag=fields.some(([,n])=>!n.checked);for(const [,n] of fields)n.checked=flag;update()},'aqmx-outline');
    const preview=mk('div','aqmx-draft');preview.hidden=true;
    const generate=btn('معاينة هيكل التقرير',()=>{
     const chosen=fields.filter(([,n])=>n.checked).map(([s])=>s);if(!chosen.length)return;
     preview.replaceChildren(mk('p','aqmx-draft-mark','عقيق أسترو · مسودة'),mk('h4','',title),note('فهرس التقرير · '+chapterCount(chosen.length)));
     const list=mk('ol','aqmx-index');
     for(const s of chosen){const item=mk('li');item.append(mk('strong','',s.title));if(s.nums.length)item.append(mk('span','',s.nums.join(' · ')));list.append(item)}
     preview.append(list,note('الملخص يعرض الطاقات من الخريطة الحالية، ولا يفتح المحتوى المدفوع أو يصدّر تقريرًا نهائيًا.'));preview.hidden=false;
    });
    function update(){const all=fields.every(([,n])=>n.checked);toggle.textContent=all?'إلغاء تحديد الكل':'تحديد الكل';generate.disabled=!fields.some(([,n])=>n.checked);preview.hidden=true}
    choices.addEventListener('change',update);toolbar.append(toggle,generate);body.append(choices,toolbar,preview);d.append(body);
   });
   panel.append(d);
  }
 }
 function setTab(state,key){
  if(!state.panels.has(key))return;
  state.out.setAttribute('data-mtab',key);
  for(const [k,tab] of state.buttons){const active=k===key;tab.classList.toggle('is-active',active);tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1}
  for(const [k,panel] of state.panels)panel.hidden=k!==key;
  const activeTab=state.buttons.get(key),a=activeTab.getBoundingClientRect(),r=state.row.getBoundingClientRect();
  if(a.left<r.left)state.row.scrollBy({left:a.left-r.left-5,behavior:'instant'});else if(a.right>r.right)state.row.scrollBy({left:a.right-r.right+5,behavior:'instant'});
  const panel=state.panels.get(key);
  if(!panel.dataset.aqWorkspaceBuilt&&['code','quiz','expert'].includes(key)){
   panel.dataset.aqWorkspaceBuilt='true';
   ({code:codePanel,quiz:quizPanel,expert:expertPanel})[key](state,panel);
  }
 }
 function prepare(out){
  if(out?.id!=='mresult')return;
  const row=q(out,'.aqm-shell > .aqm-tabs'),read=q(out,'#aqm-readings');if(!row||!read||states.has(row)||!chartPositions(out).length)return;
  let panels=q(out,'.aqm-mpanels');
  if(!panels){panels=mk('div','aqm-mpanels');row.after(panels)}
  row.__aqmSheet=true;
  const state={out,row,panels:new Map(),buttons:new Map()};states.set(row,state);
  out.setAttribute('data-aq-workspace','');row.setAttribute('data-aq-workspace-tabs','');row.setAttribute('aria-label','أقسام مصفوفة القدر');
  for(const [key,label] of tabs){
   let panel=q(panels,'.aqm-mp-'+key);
   if(!panel){
    const existing=originals[key]&&q(out,originals[key]);
    if(originals[key]&&!existing)continue;
    panel=mk('div','aqm-mp aqm-mp-'+key);
    if(existing){if(key==='read'){const hint=q(out,'.aqm-hint,[data-aq-matrix-inline-hint]');if(hint)panel.append(hint)}panel.append(existing)}
    panels.append(panel);
   }
   panel.id='aqm-workspace-'+key;panel.setAttribute('data-aq-workspace-panel',key);panel.setAttribute('role','tabpanel');
   let tab=qa(row,'.aqm-tab').find(n=>clean(n.textContent)===label||(key==='lines'&&clean(n.textContent)==='الخريطة'));
   if(!tab){tab=mk('button','aqm-tab',label);tab.type='button'}else tab.textContent=label;
   tab.id='aqm-workspace-tab-'+key;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panel.id);tab.dataset.aqWorkspaceTab=key;
   panel.setAttribute('aria-labelledby',tab.id);state.buttons.set(key,tab);state.panels.set(key,panel);row.append(tab);
  }
  if(!q(out,'.aqm-cue')){const cue=btn('قراءتك بالأسفل',()=>scrollBelowHeader(row),'aqm-cue');cue.setAttribute('aria-label','انتقل إلى القراءة');cue.append(mk('span','','⌄'));row.before(cue)}
  setTab(state,'read');
 }
 window.addEventListener('click',e=>{
  const cue=e.target.closest?.('#mresult[data-aq-workspace] .aqm-cue');
  if(cue){const row=q(cue.closest('#mresult'),'[data-aq-workspace-tabs]');if(row){e.preventDefault();e.stopImmediatePropagation();scrollBelowHeader(row);return}}
  const tab=e.target.closest?.('#mresult .aqm-tabs[data-aq-workspace-tabs] [data-aq-workspace-tab]');if(!tab)return;
  const state=states.get(tab.closest('.aqm-tabs'));if(!state)return;
  e.preventDefault();e.stopImmediatePropagation();setTab(state,tab.dataset.aqWorkspaceTab);
 },true);
 window.addEventListener('keydown',e=>{
  const tab=e.target.closest?.('#mresult [data-aq-workspace-tab]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const state=states.get(tab.closest('.aqm-tabs'));if(!state)return;
  const keys=[...state.buttons.keys()],i=keys.indexOf(tab.dataset.aqWorkspaceTab),next=e.key==='Home'?0:e.key==='End'?keys.length-1:(i+(e.key==='ArrowLeft'?1:-1)+keys.length)%keys.length;
  e.preventDefault();setTab(state,keys[next]);state.buttons.get(keys[next]).focus({preventScroll:true});
 },true);
 window.AqMatrixWorkspace={prepare};
 const css=mk('style');css.id='aq-matrix-workspace-css';css.textContent=`
 @layer aq-calculator-opening {
 html body #mresult#mresult[data-aq-workspace] .aqm-tabs[data-aq-workspace-tabs]{display:flex!important;flex-wrap:nowrap!important;align-items:stretch!important;gap:3px!important;padding:5px!important;overflow-x:auto!important;scrollbar-width:thin!important;border-radius:16px!important;background:#fffdf9!important;border:1px solid #e4d7c2!important;box-shadow:inset 0 1px 5px #5e243014!important;max-width:100%!important;min-width:0!important;scroll-behavior:auto!important;scroll-margin-top:calc(132px + env(safe-area-inset-top,0px))!important;top:128px!important}
 html body #mresult#mresult .aqm-tabs[data-aq-workspace-tabs] .aqm-tab {flex:1 0 auto!important;min-width:45px!important;min-height:44px!important;height:auto!important;display:grid!important;place-items:center!important;padding:5px 7px!important;font:750 clamp(.65rem,2.4vw,.9rem)/1.35 Cairo,sans-serif!important;white-space:normal!important;text-align:center!important;letter-spacing:normal!important;text-decoration:none!important;color:#684c49!important;background:transparent!important;border:1px solid transparent!important;box-shadow:none!important;border-radius:10px!important;transform:none!important;animation:none!important;transition:none!important}
 html body #mresult#mresult .aqm-tabs[data-aq-workspace-tabs] .aqm-tab.is-active {color:#fff!important;background:#70263f!important;border-color:#c5a15e!important;box-shadow:0 2px 6px #6d26331a!important}
 html body #mresult#mresult .aqm-tabs[data-aq-workspace-tabs] .aqm-tab:not(.is-active) {color:#684c49!important;background:transparent!important;box-shadow:none!important;border-color:transparent!important}
 html body #mresult#mresult[data-aq-workspace] [data-aq-workspace-panel][hidden]{display:none!important}
 html body #mresult#mresult[data-aq-workspace] [data-aq-workspace-panel]:not([hidden]){display:block!important;animation:none!important;transition:none!important;min-width:0!important}
 html body #mresult[data-aq-workspace] .aqm-acc-item{scroll-margin-top:195px!important}
 @media(max-width:900px){html body #mresult#mresult[data-aq-workspace] .aqm-tabs[data-aq-workspace-tabs],html body #mresult[data-aq-workspace] .aqm-acc-item{scroll-margin-top:calc(116px + env(safe-area-inset-top,0px))!important}}
 html body #mresult .aqmx-intro{padding:9px 3px 14px;text-align:right}
 html body #mresult .aqmx-intro h3{font:850 clamp(1.25rem,5vw,1.65rem)/1.5 Cairo,sans-serif!important;color:#622139;margin:0 0 8px;padding:0 0 10px;border-bottom:1px solid #c5a467}
 html body #mresult .aqmx-intro p,html body #mresult .aqmx-note{font:600 .88rem/1.85 Cairo,sans-serif;color:#68584f;margin:6px 0 13px}
 html body #mresult .aqmx-note{background:#faf5eb;border-inline-start:3px solid #c7a86c;padding:9px 10px;border-radius:8px}
 html body #mresult .aqmx-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:0 0 14px}
 html body #mresult .aqmx-stats>div{background:white;border:1px solid #d8c29a;border-radius:12px;padding:10px 4px;display:grid;text-align:center;gap:4px}
 html body #mresult .aqmx-stats strong{color:#742a42;font:850 1.4rem/1.4 Cairo,sans-serif}
 html body #mresult .aqmx-stats span{color:#634c3c;font:650 .73rem/1.55 Cairo,sans-serif}
 html body #mresult .aqmx-card{box-sizing:border-box;background:#fff!important;border:1px solid #ccb17a!important;border-radius:15px!important;box-shadow:0 5px 13px #6022380d!important;padding:0!important;margin:0 0 13px!important;overflow:hidden}
 html body #mresult .aqmx-card-title{list-style:none;cursor:pointer;min-height:68px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 12px;color:#67243c}
 html body #mresult .aqmx-card-title::-webkit-details-marker{display:none}
 html body #mresult .aqmx-card-title strong{display:block;font:800 clamp(.95rem,3.8vw,1.15rem)/1.6 Cairo,sans-serif;color:#68243b}
 html body #mresult .aqmx-card-title small{display:block;color:#796b60;font:600 .75rem/1.7 Cairo,sans-serif}
 html body #mresult .aqmx-more{flex:none;color:#783047;background:#f8edf0;border:1px solid #e3c9cf;border-radius:8px;padding:6px 8px;font:750 .7rem/1.65 Cairo,sans-serif}
 html body #mresult .aqmx-card-body{border-top:1px solid #e1cfad;padding:12px}
 html body #mresult .aqmx-position{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:7px;padding:10px 0;border-bottom:1px solid #efdfc3;font:700 .85rem/1.6 Cairo,sans-serif;color:#593d36}
 html body #mresult .aqmx-badge{display:inline-block;background:#faf4e5;border:1px solid #dec79a;border-radius:12px;color:#743549;padding:3px 8px;font:750 .73rem/1.5 Cairo,sans-serif}
 html body #mresult .aqmx-btn,html body #mresult .aqmx-outline,html body #mresult .aqmx-option,html body #mresult .aqmx-link{min-height:44px;font:750 .86rem/1.5 Cairo,sans-serif;cursor:pointer;border:1px solid #c6a363;border-radius:11px;padding:8px 12px!important;background:#f5e7c7;color:#65273b;box-shadow:none!important;transform:none!important;transition:none!important;white-space:normal;text-align:center}
 html body #mresult .aqmx-outline,html body #mresult .aqmx-option,html body #mresult .aqmx-link{background:#fff}
 html body #mresult .aqmx-link{min-height:32px;padding:4px 8px!important;font-size:.73rem}
 html body #mresult .aqmx-btn:disabled,html body #mresult .aqmx-outline:disabled{opacity:.45;cursor:default}
 html body #mresult .aqmx-quiz{padding:15px!important}
 html body #mresult .aqmx-quiz h4,html body #mresult .aqmx-draft h4{font:850 1.13rem/1.6 Cairo,sans-serif;color:#602238;margin:10px 0}
 html body #mresult .aqmx-progress{font:700 .85rem/1.5 Cairo,sans-serif;color:#896a30;margin:0 0 6px}
 html body #mresult .aqmx-progressbar{width:100%;height:7px;accent-color:#b9954e}
 html body #mresult .aqmx-options,html body #mresult .aqmx-choices{display:grid;gap:9px;margin:12px 0}
 html body #mresult .aqmx-option[aria-pressed="true"]{background:#742b43;color:white;border-color:#742b43}
 html body #mresult .aqmx-controls{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;padding:8px 0}
 html body #mresult .aqmx-quiz-result{padding:12px 0;border-bottom:1px solid #e7d5b3}
 html body #mresult .aqmx-quiz-result h5{font:800 .95rem/1.5 Cairo,sans-serif;color:#70243c;margin:0}
 html body #mresult .aqmx-quiz-result p{font:600 .85rem/1.8 Cairo,sans-serif;margin:6px 0}
 html body #mresult .aqmx-choice{display:flex;align-items:center;gap:10px;background:#fffaf0;border:1px solid #e4d3b1;border-radius:9px;padding:9px;color:#643344;font:700 .86rem/1.6 Cairo,sans-serif;cursor:pointer}
 html body #mresult .aqmx-choice input{width:18px!important;height:18px!important;min-height:18px!important;accent-color:#742a42;margin:0!important;padding:0!important}
 html body #mresult .aqmx-draft[hidden]{display:none!important}
 html body #mresult .aqmx-draft{padding:12px;background:#fcf8f0;border:1px solid #d8bb80;border-radius:12px;margin:10px 0}
 html body #mresult .aqmx-draft-mark{font:750 .8rem/1.5 Cairo,sans-serif;color:#987746}
 html body #mresult .aqmx-index{padding-inline-start:23px}
 html body #mresult .aqmx-index li{padding:7px 0;border-bottom:1px solid #e4d5ba;font:700 .87rem/1.6 Cairo,sans-serif}
 html body #mresult .aqmx-index li span{display:block;color:#786354;font:600 .77rem/1.8 Cairo,sans-serif}
 }
 `;
 document.head.append(css);
})();
