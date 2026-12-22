(function(root){
"use strict";
const S=root.AqJyotishStudio,P=root.AqStudioProvider,E=root.AqStudioEvidence;
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const symbols={orbit:"☉",birth:"☽",person:"♙",heart:"♡",karma:"☊",shield:"◇",coins:"◉",career:"▣",family:"♧",moon:"☽",book:"▤",time:"◷"};
const labelMap={individual:"الخريطة الميلادية",pair:"التوافق والعلاقات",forecast:"التوقعات الشخصية"};
const init=()=>({name:"",date:"",time:"",city:"",lat:"",lon:"",tz:"",offset:"",margin:""});
function mount(host,options={}){
 const engine=options.engine||root, cities=engine.AqStudioNative?.cities||[], cityLabel=c=>c.n+"، "+c.g;
 const address={a:"neutral",b:"neutral"};
 let mode="individual",templateMode=false,profiles={a:init(),b:init()},contexts={},facts={},pairResult=null,periodResult=null,modeReady=false,selection=new Set(),notes=new Map(),periodScopes=new Map(),cache=new Map(),preset="",chartId="1",layout="north",year=String(new Date().getFullYear()),month="",groom="a",relation="romantic",rangeKind="today",rangeStart="",rangeEnd="",query="",reportTitle="",showEvidence=true,showCharts=true,birthDraft={},calcRun=0,calculating=false;
 const $=s=>host.querySelector(s);
 const chapterSelection=new Map(),liveChartMarkup=new WeakMap();let chapterObserver;
 const relationKinds={romantic:"الحب والارتباط",marriage:"الزواج",friends:"الصداقة",family:"العائلة",business:"الشراكة المهنية والتجارية"};
 const rangeKinds={today:"اليوم",tomorrow:"الغد",week:"أسبوع",month:"شهر",quarter:"ثلاثة أشهر",half:"ستة أشهر",year:"سنة",custom:"فترة مخصصة",multi:"نظرة متعددة السنوات"};
 const choices=(obj,selected)=>Object.entries(obj).map(([k,v])=>'<option value="'+k+'" '+(selected===k?"selected":"")+'>'+esc(v)+'</option>').join("");

 host.innerHTML='<header class="jHead"><div class="jBrand">عقيق أسترو <span>·</span> المكتب الفيدي</div><h1>عقيق جيوتيش</h1><p>المكتب الفيدي المتكامل</p></header><div class="jNotice" role="status">نسخة تطوير لاستخدام تجريبي؛ لا تُرسل بيانات العميل ولا تُحفظ خارج هذه الجلسة.</div><nav class="jTabs" aria-label="الأدوات">'+Object.entries(labelMap).map(([k,v])=>'<button type="button" data-mode="'+k+'">'+v+'</button>').join("")+'</nav><div class="jLayout"><main><section class="jPanel jClient"><div class="jTitle"><h2 class="formTitle"></h2><span class="jMuted">لاهيري · البيوت الكاملة</span></div><p class="jFormIntro">أدخل بيانات الميلاد لبناء الخريطة الفيدية.</p><form class="jForm" id="jBirthForm"></form><div class="jFormActions"><button type="submit" form="jBirthForm" class="jPrimary jCalc">احسب خريطتك</button><button type="button" class="jSecondary jTemplateButton" data-action="template" aria-expanded="false" aria-controls="jReading">استعرض القوالب دون حساب</button></div><p class="jMuted jStatus" role="status" aria-live="polite"></p></section><section class="jPanel jChart" hidden><div class="jTitle"><h2>شكل الخرائط</h2><div class="jStyle" role="group" aria-label="شكل الخرائط في الفصول والتقرير"><button data-style="north">شمالي</button><button data-style="south">جنوبي</button></div></div><p class="jMuted jChartHint">تجد الخرائط المناسبة داخل كل فصل، وتظهر مع الفصل عند إضافته إلى التقرير.</p><details class="jAtlas"><summary>استعراض جميع الخرائط</summary><div class="jChips"></div><div class="jChartGrid"><div class="jDiagram"></div><div class="jChartFacts"></div></div><p class="jMuted jChartStatus"></p></details></section><section id="jReading" class="jReading" hidden aria-labelledby="jReadingTitle"><div class="jStage"><span>02</span> الفصول والنتائج</div><div class="jTitle"><h2 id="jReadingTitle" tabindex="-1">ملفات القراءة</h2><span class="jMuted jTotal"></span></div><p class="jReadingHint">افتح الفصل لعرض خرائطه وموضوعاته، ثم اختر ما تريد إدراجه في التقرير.</p><input class="jSearch" type="search" placeholder="ابحث في الفصول والموضوعات…" aria-label="بحث في القراءة"><details class="jSection jGemSection" hidden><summary><span class="jIcon" aria-hidden="true">◇</span><span><strong>الأحجار والمعادن والعناصر</strong><small>قوة الكواكب ومقارنة طرق الاختيار</small></span></summary><div class="jBody jGemBody"></div></details><div class="jSections"></div></section></main><aside class="jReportCol" hidden><section class="jPanel jReport"><div class="jStage"><span>03</span> التجهيز والتصدير</div><h2>إعداد التقرير</h2><label>نوع التقرير<select class="jPresets"></select></label><button data-action="preset" class="jSecondary">اختيار الفصول</button><label>عنوان التقرير (اختياري)<input class="jReportName" type="text" maxlength="120" placeholder="عنوان التقرير المختار"></label><label class="jCheck"><input class="jReportEvidence" type="checkbox" checked> إظهار الأدلة الحسابية في التقرير</label><label class="jCheck"><input class="jReportCharts" type="checkbox" checked> إظهار خرائط الفصول في التقرير</label><p class="jCount"></p><p class="jMuted jDraftStatus" role="status"></p><ol class="jSelected"></ol><button class="jPrimary jReview" data-action="review" disabled>معاينة التقرير</button><button class="jClear" data-action="clear">مسح الاختيار</button><p class="jMuted">يضم الملف الفصول والحقول المكتوبة فقط؛ ملاحظات الخبير الداخلية لا تُطبع.</p></section></aside></div><section class="jPanel jPreview" hidden><div class="jPrintControls"><button class="jSecondary" data-action="close-preview">العودة إلى التحرير</button><button data-action="print" class="jPrimary">حفظ أو طباعة PDF</button></div><p class="jPreviewMeta" role="status"></p><article class="jBook"></article></section>';
 const months=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
 const two=n=>String(n).padStart(2,"0");
 const numbers=(count,start=1)=>Array.from({length:count},(_,i)=>String(start+i));
 const years=Array.from({length:201},(_,i)=>String(2100-i));
 const headings={person:"البيانات الشخصية",date:"تاريخ ووقت الميلاد",place:"مكان الميلاد",settings:"الإعدادات الفلكية"};
 const marks={person:'<circle cx="12" cy="8" r="3.4"/><path d="M5 20a7 7 0 0 1 14 0"/>',date:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4m8-4v4"/>',place:'<path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',settings:'<circle cx="12" cy="12" r="8"/><path d="M12 4c3 4 3 12 0 16m0-16c-3 4-3 12 0 16M4 12h16"/>'};
 const shape=k=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+marks[k]+'</svg>';
 function profileForm(id,title){
 const p=profiles[id], f=(key,label,type="text",extra="")=>'<label><span>'+label+'</span><input '+extra+' type="'+type+'" data-person="'+id+'" data-field="'+key+'" value="'+esc(p[key])+'"></label>';
 const [yr,mo,dy]=p.date.split("-"),[hh,mm]=p.time.split(":");
 const draft=birthDraft[id]||{};
 const part=(key,label,placeholder,values,active)=>'<select required aria-label="'+label+'" data-person="'+id+'" data-birth-part="'+key+'"><option value="">'+placeholder+'</option>'+values.map(v=>{const [code,view]=Array.isArray(v)?v:[v,v];return '<option value="'+code+'" '+(String(draft[key]??active)===String(code)?"selected":"")+'>'+view+'</option>';}).join("")+'</select>';
 const panel=(key,inside)=>'<section class="jNatalPanel jNatal-'+key+'"><h3>'+shape(key)+headings[key]+'</h3>'+inside+'</section>';
 const city='<label>ابحث عن مدينة أو محافظة<input data-person="'+id+'" data-field="city" list="jCities" value="'+esc(p.city)+'" placeholder="مثال: القاهرة، بغداد، جدة" autocomplete="off"></label>';
 const precision='<label>هامش دقة وقت الميلاد<select data-person="'+id+'" data-field="margin">'+[["","غير مؤكد"],["0.5","± نصف دقيقة"],["1","± دقيقة"],["2","± دقيقتين"],["5","± خمس دقائق"],["10","± عشر دقائق"]].map(([v,l])=>'<option value="'+v+'" '+(p.margin===v?"selected":"")+'>'+l+'</option>').join("")+'</select></label>';
 return '<fieldset class="jNatalPerson"><legend>'+title+'</legend><div class="jNatalPanels">'+
  panel("person",f("name","الاسم (اختياري)","text",'autocomplete="off" maxlength="90" placeholder="اكتب الاسم هنا"')+
   '<label><span>صيغة المخاطبة في التقرير</span><select data-address="'+id+'">'+choices({neutral:"محايدة",masculine:"مذكّر",feminine:"مؤنّث"},address[id])+'</select></label>')+
  panel("date",'<div class="jBirthLabel">تاريخ الميلاد</div><div class="jBirthParts jDateParts">'+part("day","اليوم","اليوم",numbers(31),Number(dy))+part("month","الشهر","الشهر",months.map((m,i)=>[String(i+1),m]),Number(mo))+part("year","السنة","السنة",years,yr)+'</div><div class="jBirthLabel">وقت الميلاد</div><div class="jBirthParts jTimeParts">'+part("hour","الساعة","ساعة",numbers(12),hh?Number(hh)%12||12:"")+part("minute","الدقيقة","دقيقة",numbers(60,0).map(two),mm)+part("meridiem","صباحًا أو مساءً","ص / م",[["am","صباحًا"],["pm","مساءً"]],hh?(Number(hh)<12?"am":"pm"):"")+'</div>')+
  panel("place",'<div data-world-place="'+id+'" class="jWorld"></div><p class="jPlaceMeta" data-place-meta="'+id+'" aria-live="polite">'+(p.tz?esc(p.tz):'اختر مدينة من القائمة أو أدخل الإحداثيات يدويًا.')+'</p><details class="jPlace"><summary>إدخال المدينة والإحداثيات يدويًا</summary>'+city+'<div class="jFields">'+f("lat","خط العرض","number",'step="any" min="-89" max="89"')+f("lon","خط الطول","number",'step="any" min="-180" max="180"')+f("tz","المنطقة الزمنية","text",'placeholder="Africa/Cairo"')+f("offset","فرق UTC التاريخي عند الحاجة","number",'step="any" min="-14" max="14"')+'</div></details>')+
  panel("settings",'<div class="jNatalSettings"><div><span>نظام الأبراج</span><strong>النجمي · لاهيري</strong></div><div><span>نظام البيوت</span><strong>البيوت الكاملة</strong></div>'+precision+'</div>')+'</div></fieldset>';
 }
 function syncBirthParts(id){
  const get=k=>host.querySelector('[data-person="'+id+'"][data-birth-part="'+k+'"]');
  const day=get("day"), y=get("year").value, m=get("month").value, v=day.value;
  const days=y&&m?new Date(Date.UTC(Number(y),Number(m),0)).getUTCDate():31;
  day.setCustomValidity(v&&Number(v)>days?"اليوم لا يطابق الشهر والسنة المختارين.":"");
  profiles[id].date=y&&m&&v&&Number(v)<=days?y+"-"+two(m)+"-"+two(v):"";
  const h=get("hour").value, min=get("minute").value, mer=get("meridiem").value;
  profiles[id].time=h&&min&&mer?two(Number(h)%12+(mer==="pm"?12:0))+":"+min:"";
  birthDraft[id]=Object.fromEntries(["year","month","day","hour","minute","meridiem"].map(k=>[k,get(k).value]));
 }
 function renderForm(){
 $(".formTitle").textContent=mode==="pair"?"بيانات ميلاد الطرفين":"بيانات الميلاد";
 $(".jForm").innerHTML=profileForm("a",mode==="pair"?"الطرف الأول":"ملف العميل")+(mode==="pair"?profileForm("b","الطرف الثاني")+'<label>نوع العلاقة<select data-setting="relation">'+choices(relationKinds,relation)+'</select></label><label><span>مَن يُعامل بوصفه العريس في الحساب التقليدي؟</span><select data-setting="groom" aria-describedby="jGroomHelp"><option value="a" '+(groom==="a"?"selected":"")+'>الطرف الأول</option><option value="b" '+(groom==="b"?"selected":"")+'>الطرف الثاني</option></select></label><p class="jFormHelp" id="jGroomHelp">يؤثر هذا الترتيب في بعض بنود التوافق الفيدي التقليدي فقط. لا يحدد جنس أي طرف ولا صيغة خطابه.</p>':"")+(mode==="forecast"?'<div class="jFields"><label>السنة<input type="number" min="1900" max="2100" data-setting="year" value="'+esc(year)+'"></label><label>الفترة<select data-setting="month"><option value="">السنة كاملة</option>'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'" '+(month===String(i+1)?"selected":"")+'>'+new Intl.DateTimeFormat("ar-EG",{month:"long",timeZone:"UTC"}).format(Date.UTC(2026,i,1))+'</option>').join("")+'</select></label></div><fieldset class="jRange"><legend>الفترة الشخصية المحددة</legend><label>نوع الفترة<select data-setting="rangeKind">'+choices(rangeKinds,rangeKind)+'</select></label><div class="jFields jRangeDates"><label>تاريخ البداية<input type="date" data-setting="rangeStart" value="'+esc(rangeStart)+'"></label><label>تاريخ النهاية (شامل)<input type="date" data-setting="rangeEnd" value="'+esc(rangeEnd)+'"></label></div><p class="jMuted">القراءة المحددة تستخدم توقيت ملف العميل؛ السنة والشهر أعلاه للقراءات التقليدية.</p></fieldset><p class="jMuted">العودة الشمسية تستخدم مدينة الميلاد في هذه المعاينة؛ تُراجع مدينة الإقامة قبل تسليم التقرير.</p>':"")+'<datalist id="jCities">'+cities.map(c=>'<option value="'+esc(cityLabel(c))+'"></option>').join("")+'</datalist>';
 for(const id of mode==="pair"?["a","b"]:["a"]){
  syncBirthParts(id);
  const box=host.querySelector('[data-world-place="'+id+'"]'),field=k=>host.querySelector('[data-person="'+id+'"][data-field="'+k+'"]');
  if(root.AqStudioPlace&&box){
   const p=profiles[id],meta=host.querySelector('[data-place-meta="'+id+'"]');
   const picker=root.AqStudioPlace.attach(box,{id,url:options.placeAtlasURL||'../../assets/data/live-sky-places.v1.json',current:()=>p.city,select(place,country){
    const values={city:place.name+'، '+country.name,lat:String(place.lat),lon:String(place.lon),tz:place.tz,offset:''};
    Object.assign(p,values);for(const [k,v] of Object.entries(values))field(k).value=v;
    meta.textContent=values.city+' · '+values.tz;invalidate(id);
   }});
   field('city').addEventListener('input',()=>root.queueMicrotask(picker.refresh));
  }
 }
 syncRangeControls();
 }
 function syncRangeControls(){
 const dates=$(".jRangeDates");if(!dates)return;
 const automatic=["today","tomorrow"].includes(rangeKind),custom=["custom","multi"].includes(rangeKind);
 dates.hidden=automatic;
 const start=dates.querySelector('[data-setting="rangeStart"]'),end=dates.querySelector('[data-setting="rangeEnd"]');
 start.required=custom;end.required=custom;end.closest("label").hidden=!custom;end.disabled=!custom;start.disabled=automatic;
 }
 function clearReport(){selection.clear();notes.clear();periodScopes.clear();cache.clear();host.querySelectorAll("[data-note]").forEach(x=>x.value="");preset="";reportTitle="";$(".jReportName").value="";$(".jPreview").hidden=true;update();}
 function setStage(){
  const shown=modeReady||templateMode;
  $(".jTemplateButton").hidden=modeReady;
  $(".jReading").hidden=!shown;
  $(".jReportCol").hidden=!shown;
  $(".jReading").classList.toggle("is-template",!modeReady);
  const gems=$(".jGemSection");
  gems.hidden=mode!=="individual"||!shown||!root.AqStudioGems;
  if(gems.hidden||!modeReady)gems.open=false;
  $(".jTemplateButton").setAttribute("aria-expanded",String(templateMode&&!modeReady));
  $(".jTemplateButton").textContent=templateMode&&!modeReady?"إخفاء القوالب":"استعرض القوالب دون حساب";
  $("#jReadingTitle").textContent=modeReady?"نتائج القراءة":"قوالب القراءة";
 }
 function resetAtlas(){
  $(".jChart").hidden=true;$(".jAtlas").open=false;
  for(const sel of [".jChips",".jDiagram",".jChartFacts",".jChartStatus"])$(sel).replaceChildren();
 }
 function cancelCalculation(){calcRun++;calculating=false;$(".jCalc").disabled=false;$(".jForm").removeAttribute("aria-busy");}
 function invalidate(id){clearTransitJobs();if(calculating)cancelCalculation();if(id){delete contexts[id];delete facts[id];}
 if(!modeReady&&!templateMode&&!selection.size&&!notes.size&&$(".jPreview").hidden){$(".jStatus").textContent="تغيرت البيانات. احسب القراءة مرة أخرى.";return;}
 modeReady=false;templateMode=false;pairResult=periodResult=null;clearReport();setStage();$(".jStatus").textContent="تغيرت البيانات. احسب القراءة مرة أخرى.";resetAtlas();host.querySelectorAll(".jEvidence").forEach(x=>x.textContent="احسب بيانات العميل أولًا.");host.querySelectorAll("[data-note]").forEach(x=>x.value="");}
 function rows(r){return '<dl class="jFacts">'+r.map(([k,v])=>'<div><dt>'+esc(S.localizeTerm(k))+'</dt><dd>'+esc(S.localizeTerm(v))+'</dd></div>').join("")+'</dl>';}
 const transitTopics=new Set(["annual-3","annual-events","monthly-2","range-events"]);
 const transitJobs=new Map();
 function forecastPeriod(g){return periodResult?.[g.id==="range"?"range":g.id==="monthly"?"monthly":"annual"];}
 function clearTransitJobs(){
  for(const job of transitJobs.values()){job.worker?.terminate();if(job.timer)root.clearTimeout(job.timer);}
  transitJobs.clear();
 }
 function forecastEvidence(g,t){
  const p=forecastPeriod(g), job=transitTopics.has(t.id)&&p?transitJobs.get(p):null;
  return transitTopics.has(t.id)&&p?{...p,transitStatus:job?.error||
   (job&&!job.scan?"جارٍ حساب تغيّرات العبور…":"افتح موضوع العبور لحساب التغيّرات."),transitEvents:()=>job?.scan||null}:p;
 }
 function requestTransits(g,t){
  const p=forecastPeriod(g);
  if(!modeReady||mode!=="forecast"||!transitTopics.has(t.id)||!p||transitJobs.has(p))return;
  const job={};transitJobs.set(p,job);for(const id of transitTopics)cache.delete(id);
  function finish(payload){
   if(job.timer)root.clearTimeout(job.timer);
   job.worker?.terminate();
   if(transitJobs.get(p)!==job)return;
   job.scan=payload?.scan;
   job.error=payload?.error||(!job.scan?"تعذر حساب العبور في هذه الجلسة.":"");
   for(const id of transitTopics)cache.delete(id);
   host.querySelectorAll("[data-topic][open]").forEach(d=>{
    const id=d.dataset.topic, parent=S.catalog.forecast.find(c=>c.topics.some(q=>q.id===id));
    if(!parent||forecastPeriod(parent)!==p||!transitTopics.has(id))return;
    d.querySelector(".jEvidence").innerHTML=rows(evidence(parent,parent.topics.find(q=>q.id===id)).rows);
   });
  }
  try{
   job.worker=new root.Worker(options.transitWorkerURL||"./studio-transits.worker.js");
   job.timer=root.setTimeout(()=>finish({error:"استغرق حساب العبور وقتًا أطول من المتوقع. جرّب فترة أقصر."}),45000);
   job.worker.onmessage=e=>finish(e.data);
   job.worker.onerror=()=>finish({error:"تعذر فتح محرك العبور في هذا المتصفح."});
   job.worker.postMessage({start:p.start,end:p.end,asc:contexts.a.sid.asc});
  }catch(e){finish({error:"تعذر فتح محرك العبور في هذا المتصفح."});}
 }
 function evidence(g,t){
 if(!modeReady)return {rows:[["الحالة","احسب بيانات الميلاد أولًا"]],ok:false};
 if(cache.has(t.id))return cache.get(t.id);
 let result;try{const i=g.topics.findIndex(x=>x.id===t.id);if(mode==="individual"&&g.id==="cycles"&&[1,2].includes(i)&&!periodScopes.has(t.id)){const d=P.lifePeriods(engine,contexts.a,i+1);periodScopes.set(t.id,{majorIndex:d.majorIndex,antarIndex:d.antarIndex});}const a=contexts.a,b=contexts.b,F=facts.a,G=facts.b;const r=mode==="individual"?E.individual(engine,a,g.id,i,F,periodScopes.get(t.id)):mode==="pair"?E.matching(engine,a,b,pairResult,g.id,i,F,G):E.forecast(engine,a,forecastEvidence(g,t),g.id,i,F);result={rows:r,ok:true};}catch(e){result={rows:[["الحالة",e.message||"الحساب غير متاح"]],ok:false};}cache.set(t.id,result);return result;
 }
 function noteKey(id,field="reading"){
  const scope=periodScopes.get(id);
  return (scope?id+":"+scope.majorIndex+":"+scope.antarIndex:id)+":"+field;
 }
 // Future owner-authorized compiler consumes exactly the same topic/field IDs as
 // the editing template. Never auto-fetch client data or use static prose as evidence.
 function draftValue(g,t,f){
  const key=noteKey(t.id,f.id);
  if(notes.has(key))return notes.get(key);
  if(!modeReady||typeof options.resolveReading!=="function")return "";
  try{const value=options.resolveReading({mode,chapterId:g.id,topicId:t.id,fieldId:f.id,contexts,periodScope:periodScopes.get(t.id),periodResult,pairResult,relation,address:{...address}});
   return typeof value==="string"?value:"";
  }catch{return "";}
 }
 function renderEvidence(d,g,t){
 requestTransits(g,t);
 const el=d.querySelector(".jEvidence"),i=g.topics.findIndex(x=>x.id===t.id);
 let controls="";
 if(modeReady&&mode==="individual"&&g.id==="cycles"&&[1,2].includes(i)){
  try{
   const scope=periodScopes.get(t.id)||{},data=P.lifePeriods(engine,contexts.a,i+1,scope.majorIndex,scope.antarIndex);
   periodScopes.set(t.id,{majorIndex:data.majorIndex,antarIndex:data.antarIndex});
   const options=(list,sel)=>list.map((p,j)=>'<option value="'+j+'" '+(j===sel?"selected":"")+'>'+esc(engine.AqVedic.T.LORDS[p.lord]+" · "+P.date(p.s,contexts.a.input.tz))+'</option>').join("");
   controls='<div class="jFields"><label>الماها داشا<select data-life-major="'+t.id+'">'+options(data.major,data.majorIndex)+'</select></label>'+(i===2?'<label>الأنتار داشا<select data-life-antar="'+t.id+'">'+options(data.antars,data.antarIndex)+'</select></label>':"")+'</div>';
  }catch(e){controls="";}
 }
 el.innerHTML=controls+rows(evidence(g,t).rows);
 const editor=d.querySelector(".jEditor");
 editor.innerHTML=S.readingSlots(g,t).map(f=>'<label>'+esc(f.id==="expert"?"ملاحظات الخبير (داخلية)":f.label)+'<textarea data-note="'+esc(t.id)+'" data-slot="'+esc(f.id)+'" rows="'+(f.id==="reading"?4:2)+'" placeholder="مساحة النص المخصص لهذا الجزء">'+esc(draftValue(g,t,f))+'</textarea></label>').join("");

 }
 function chartCards(group,selected=null,report=false){
 if(!modeReady)return '<p class="jMuted">ستظهر الخرائط المرتبطة بهذا الفصل بعد حساب بيانات الميلاد.</p>';
 const people=mode==="pair"?[contexts.a,contexts.b]:[contexts.a], VC=engine.AqVedicChart;
 const cards=S.chapterMaps(group.id,selected).flatMap(n=>people.map((c,i)=>{
  const label=S.chartLabel(n)+(people.length>1?" · الطرف "+(i+1):"");
  try{const map=c.adapter.chart(n),svg=layout==="north"?VC.svg(map,label):VC.svgSouth(map,label);
   return '<figure class="jChapterFigure">'+svg+'<figcaption>'+esc(label)+'</figcaption></figure>';
  }catch(e){if(report)return "";return '<div class="jChartUnavailable"><strong>'+esc(label)+'</strong><p>'+esc(e.message)+'</p></div>';}
 })).join("");
 return cards?'<div class="jChapterChartGrid">'+cards+'</div>'+(mode==="forecast"?'<p class="jMuted">هذه الخرائط ميلادية مرجعية للفترة المختارة؛ العبور والعودة السنوية لهما حساباتهما المنفصلة.</p>':""):"";
 }
 function chapterPanel(g){
  const choices=S.chapterChartChoices(g.id),selected=chapterSelection.get(g.id)??choices[0];
  const pick=choices.length>1?'<div class="jChips jChapterChips" role="group" aria-label="خرائط '+esc(g.title)+'">'+choices.map(n=>'<button type="button" data-chapter-choice="'+esc(n)+'" aria-label="'+esc(n==="return"?S.chartControlLabel(n):S.chartLabel(n))+'" aria-pressed="'+(n===selected)+'" class="'+(n===selected?"on":"")+'">'+esc(S.chartControlLabel(n))+'</button>').join("")+'</div>':"";
  return '<section class="jLiveChapter" data-chapter-map="'+esc(g.id)+'" aria-labelledby="jChapterMapLabel-'+esc(g.id)+'"><h3 id="jChapterMapLabel-'+esc(g.id)+'">خرائط '+esc(S.chapterLabel(g.id))+'</h3>'+pick+'<div class="jChapterMapBody"></div></section>';
 }
 function liveFigure(holder,n,ctx,index,total){
  let cached=liveChartMarkup.get(ctx);
  if(!cached){cached=new Map();liveChartMarkup.set(ctx,cached);}
  const p=periodResult?.annual, annual=n==="return";
  const key=[layout,n,index,total,annual?p?.year:""].join(":");
  if(cached.has(key))return cached.get(key);
  const label=annual?"فارشافالا: خريطة العودة الشمسية · "+(p?.year||""):(S.chartLabel(n)+(total>1?" · الطرف "+(index+1):""));
  let view;
  try{
   const VC=engine.AqVedicChart;
   if(annual&&!p)throw Error("احسب السنة المطلوبة أولًا.");
   const map=annual?VC.build(p.annual().chart,1):ctx.adapter.chart(n);
   const svg=layout==="north"?VC.svg(map,label):VC.svgSouth(map,label);
   view='<figure class="jChapterFigure" data-rendered-map="'+esc(n)+'">'+svg+'<figcaption>'+esc(label)+(S.chartPurpose(n)?'<span class="jMapPurpose">'+esc(S.chartPurpose(n))+'</span>':"")+'</figcaption></figure>';
  }catch(e){view='<div class="jChartUnavailable"><strong>'+esc(label)+'</strong><p>'+esc(e.message)+'</p></div>';}
  cached.set(key,view);return view;
 }
 function renderLiveChapter(holder,force=false){
  if(!holder?.isConnected||!holder.closest(".jSection").open)return;
  const body=holder.querySelector(".jChapterMapBody"),id=holder.dataset.chapterMap;
  if(!modeReady){body.innerHTML='<p class="jMuted">تظهر خريطة الفصل بعد حساب بيانات الميلاد.</p>';return;}
  const n=chapterSelection.get(id)??S.chapterChartChoices(id)[0];
  if(!force&&holder.dataset.chartRendered===layout+":"+n)return;
  holder.dataset.chartRendered=layout+":"+n;
  const people=mode==="pair"?[contexts.a,contexts.b]:[contexts.a];
  body.innerHTML='<div class="jChapterChartGrid'+(people.length===1?" jSoloChart":"")+'">'+people.map((ctx,i)=>liveFigure(holder,n,ctx,i,people.length)).join("")+'</div>'+
   (n==="return"?'<p class="jMuted">العودة الشمسية محسوبة حاليًا على مدينة الميلاد.</p>':mode==="forecast"?'<p class="jMuted">خريطة ميلادية مرجعية؛ ليست خريطة عبور للفترة.</p>':"");
 }
 function activateChapterCharts(autoOpen){
  const holders=[...$(".jSections").querySelectorAll("[data-chapter-map]")];
  for(const h of holders){
   const chapter=h.closest(".jSection");
   chapter.addEventListener("toggle",()=>{
    if(!chapter.open)return;
    if(autoOpen&&chapterObserver)chapterObserver.observe(h);
    else root.requestAnimationFrame(()=>renderLiveChapter(h));
   });
   if(autoOpen&&chapterObserver)chapterObserver.observe(h);
  }
 }
 const methodStatus={linked:"حساب متاح",indicators:"ربط جزئي",pending:"مرجع فقط · غير محسوب",editorial:"عنوان قراءة من عقيق"};
 function methodIndex(g,expanded){
  const methods=S.methodRows(g.id);
  return '<details class="jChapterMaps jMethods" '+(expanded?"open":"")+'><summary>أسماء الطرق الفيدية وحالة الربط · '+methods.length+'</summary><dl class="jFacts">'+methods.map(m=>'<div><dt><bdi>'+esc(m.displayName)+'</bdi></dt><dd><strong>'+esc(methodStatus[m.state])+'</strong> · '+esc(m.displayNote)+'</dd></div>').join("")+'</dl></details>';
 }
 const sourceIndex=()=>'<details class="jChapterMaps jSources"><summary>مراجع المصطلحات التقليدية</summary><ul>'+S.taxonomyRefs.map(([label,url])=>'<li><a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+'</a></li>').join("")+'</ul></details>';
 function renderSections(){
 chapterObserver?.disconnect();
 chapterObserver=typeof root.IntersectionObserver==="function"?new root.IntersectionObserver(items=>{
  for(const e of items)if(e.isIntersecting){renderLiveChapter(e.target);chapterObserver?.unobserve(e.target);}
 },{rootMargin:"0px 0px 100px 0px"}):null;
 const all=S.catalog[mode], norm=S.normalizedSearch,q=norm(query);$(".jTotal").textContent=all.length+" فصول · "+all.reduce((n,g)=>n+g.topics.length,0)+" موضوعًا";
 const groups=all.map(g=>{
  const methodsMatch=!!q&&S.methodRows(g.id).some(m=>norm(m.name+" "+m.note+" "+m.displayName+" "+m.displayNote).includes(q));
  return {...g,methodsMatch,topics:g.topics.filter(t=>!q||norm(g.title).includes(q)||norm([t.title,t.purpose,...t.searchAliases].join(" ")).includes(q))};
 }).filter(g=>g.topics.length||g.methodsMatch);
 $(".jSections").innerHTML=(groups.map(g=>'<details class="jSection" '+(q?"open":"")+'><summary><span class="jIcon">'+symbols[g.icon]+'</span><span><strong>'+esc(g.title)+'</strong><small>'+g.topics.length+' موضوعات تحليلية</small></span></summary><div class="jBody"><p class="jSource">مراجع الفصل: <bdi>'+esc(S.localizeTerm(g.sources))+'</bdi></p>'+methodIndex(g,g.methodsMatch)+chapterPanel(g)+(g.topics.length?'<h3 class="jChapterTopicsTitle">موضوعات '+esc(S.chapterLabel(g.id))+'</h3>':"")+g.topics.map(t=>'<details class="jTopic" data-topic="'+t.id+'"><summary><span class="jDot" aria-hidden="true"></span><span class="jTopicCopy"><span class="jTopicName">'+esc(t.title)+'</span>'+(t.purpose?'<small class="jTopicPurpose">'+esc(t.purpose)+'</small>':"")+'</span></summary><div class="jDetail"><h3>البيانات والدلالات الفلكية</h3><div class="jEvidence"></div><h3>القراءة الشخصية</h3><p class="jMuted">'+esc(E.pending)+'</p><div class="jEditor"></div><label class="jCheck"><input type="checkbox" data-pick="'+t.id+'" '+(selection.has(t.id)?"checked":"")+' '+""+'>إضافة الموضوع للتقرير</label></div></details>').join("")+(g.topics.length?'<button data-group="'+g.id+'" class="jSecondary">إضافة الفصل بالكامل</button>':"")+'</div></details>').join("")||'<p class="jMuted">لا توجد موضوعات مطابقة.</p>')+sourceIndex();
 activateChapterCharts(!!q);
 $(".jSections").querySelectorAll("[data-topic]").forEach(d=>d.addEventListener("toggle",()=>{if(d.open){const g=all.find(g=>g.topics.some(t=>t.id===d.dataset.topic)),t=g.topics.find(t=>t.id===d.dataset.topic);renderEvidence(d,g,t);}}));
 }
 const gemViews=new WeakMap();
 function gemScreen(){
  if(!modeReady||mode!=="individual")return '<p class="jMuted">تظهر مقارنة الكواكب والعناصر بعد حساب بيانات الميلاد.</p>';
  const G=root.AqStudioGems,c=contexts.a;
  if(gemViews.has(c))return gemViews.get(c);
  let strengths=null,issue="";
  try{strengths=c.adapter.shadbala();}catch{issue="تعذّر حساب شادبالا لهذه البيانات. لن يُقترح حجر من القوة أو الضعف.";}
  const result=G.compare(facts.a,strengths),pct=x=>String(Math.round(x*100))+"٪";
  const swatch=(v,text)=>'<span class="jGemColor"><i aria-hidden="true" style="background:'+esc(v)+'"></i>'+esc(text)+'</span>';
  const houseText=arr=>arr.length?arr.join("، "):"غير متاح";
  const strengthRows=result.screen.map(x=>[P.names[x.key],
   (x.ratio===null?"قوة غير متاحة":pct(x.ratio)+(x.ratio>=1?" من حدّه المرجعي · عند الحد أو أعلى":" من حدّه المرجعي · دون الحد"))+
   " · يحكم "+houseText(x.houses)+(x.placement?" · في البيت "+(x.placement.house+1):"")+
   (x.mixed?" · خارج الترشيح الأولي لحاكمية مختلطة":"")]);
  const gemCard=(x)=>{
   const [stone,color,shade,metal]=G.stones[x.key];
   return '<article class="jGemCard"><h4>'+esc(stone)+'</h4><p>'+esc(P.names[x.key])+' · '+pct(x.ratio)+' من حدّه في شادبالا</p><div>'+swatch(shade,color)+'</div><p>معدن التركيب في جدول راو: <b>'+esc(metal)+'</b></p><small>سبب الإدراج: يحكم '+houseText(x.houses)+(x.yoga?"، ومنها بيت زاوي وبيت مثلث.":".")+'</small></article>';
  };
  const entry=(title,body)=>'<details class="jChapterMaps jGemDetail"><summary>'+title+'</summary><div class="jGemResult">'+body+'</div></details>';
  const noCandidate='<p class="jMuted">لا يوجد مرشّح بهذه القاعدة في الخريطة الحالية؛ لا نختار حجرًا بدلًا منه بالتخمين.</p>';
  const palette=(title,list)=>'<section class="jGemPalette"><h4>'+title+'</h4>'+(list.length?list.map(x=>'<p><b>'+x.name+'</b> · '+x.stone+' · '+swatch(x.swatch,x.color)+'</p>').join(""):'<p>لا يوجد عنصر منفرد بهذه الصفة.</p>')+'</section>';
  const elementHTML=result.known?rows(result.elements.map(x=>[x.name,x.count+" من ٧"]))+(result.level?'<p>العناصر في هذه العينة متعادلة.</p>':palette("ألوان تبرز العنصر الغالب",result.highest)+palette("ألوان مستوحاة من العنصر الأقل حضورًا",result.lowest)):'<p>مواضع الكواكب المطلوبة غير مكتملة؛ لا يظهر تفضيل لوني.</p>';
  const reference=[...G.planets,...G.extra].map(key=>{const [stone,color,,metal]=G.stones[key];return [P.names[key],stone+" · "+color+" · "+metal];});
  const body='<p class="jGemIntro">مقارنة لفهم الجيوتيش، مش وصفة شراء أو وسيلة مثبتة لتغيير الصحة أو الحظ.</p>'+
   '<p class="jMuted">في الفحص الأولي ننظر إلى حكام البيوت ١ و٥ و٩، ونستبعد الحاكم الذي يجمعها مع ٢ أو ٦ أو ٧ أو ٨ أو ١٢. هذا فرز محافظ للمراجعة، لا حكم نهائي؛ بعض المدارس تغيّر الاختيار بحسب الموضع والاتصالات والداشا.</p>'+
   (issue?'<p role="status">'+esc(issue)+'</p>':"")+
   entry("قوة الكواكب · شادبالا",'<p>النسبة إلى الحد المرجعي لكل كوكب. القوة شيء، وكون الكوكب داعمًا في الخريطة شيء آخر.</p>'+rows(strengthRows))+
   entry("إبراز كوكب داعم بلغت قوته الحدّ",'<p>يبدأ من الكواكب الداعمة في الفحص الأولي، ثم يعرض ما بلغ حد شادبالا. الأسماء للمقارنة وليست توصية ملزمة.</p>'+(result.strong.length?'<div class="jGemCards">'+result.strong.map(gemCard).join("")+'</div>':noCandidate))+
   entry("مراجعة كوكب داعم دون حد القوة",'<p>نعرض الكوكب فقط إذا اجتاز فحص الحاكمية أولًا. الضعف وحده لا يختار الحجر، وهذه ليست مدرسة معاكسة بالضرورة.</p>'+(result.weak.length?'<div class="jGemCards">'+result.weak.map(gemCard).join("")+'</div>':noCandidate))+
   entry("العناصر والألوان · اختيارات جمالية",'<p>عدّ الأبراج التي تشغلها الكواكب السبعة عند الميلاد، من دون الطالع أو العقدتين. الأقل حضورًا ليس نقصًا يلزم علاجه، والألوان ليست جزءًا من قاعدة الأحجار التسعة.</p>'+elementHTML)+
   entry("مرجع الأحجار التسعة والمعادن",'<p>العقيق هنا اقتراح لوني مستقل، وليس حجرًا أصليًا في جدول الأحجار التسعة. الذهب والفضة والنحاس وغيرها هنا أمثلة من مصدر محدد؛ تختلف المعادن بين الممارسين.</p>'+rows(reference)+
    '<ul>'+G.sources.map(([label,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join("")+'</ul>');
  gemViews.set(c,body);return body;
 }
 $(".jGemSection").addEventListener("toggle",()=>{if($(".jGemSection").open)$(".jGemBody").innerHTML=gemScreen();});
 function renderMode(){
 host.querySelectorAll("[data-mode]").forEach(b=>{const on=b.dataset.mode===mode;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));});
 renderForm();renderSections();$(".jPresets").innerHTML=S.presets(mode).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.title)+'</option>').join("");
 resetAtlas();setStage();$(".jStatus").textContent="أدخل بيانات الميلاد أولًا.";update();
 }
 function update(){const items=S.select(mode,selection);$(".jCount").textContent=items.length+" موضوعًا مختارًا";$(".jSelected").innerHTML=items.map(t=>'<li>'+esc(t.title)+'</li>').join("");$(".jReview").disabled=!items.length;const filled=items.filter(t=>draftValue(S.section(mode,t.group),t,{id:"reading"}).trim()).length;$(".jDraftStatus").textContent=items.length?"نص أساسي مكتوب: "+filled+" من "+items.length+" · الحقول الفارغة لا تظهر في الملف":"يمكن معاينة القالب قبل حساب بيانات العميل.";host.querySelectorAll("[data-pick]").forEach(e=>e.checked=selection.has(e.dataset.pick));}
 $(".jAtlas").addEventListener("toggle",()=>{if($(".jAtlas").open)drawChart();});
 function drawChart(){
 $(".jChart").hidden=!modeReady;
 host.querySelectorAll("[data-style]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.style===layout)));
 if(!modeReady||!$(".jAtlas").open)return;
 $(".jChips").innerHTML=S.maps.map(m=>'<button data-map="'+m+'" class="'+(String(m)===chartId?"on":"")+'">'+esc(S.chartControlLabel(m))+'</button>').join("");
 const n=/^\d+$/.test(chartId)?Number(chartId):chartId;const chart=ctx=>ctx.adapter.chart(n);try{
 const maps=mode==="pair"?[chart(contexts.a),chart(contexts.b)]:[chart(contexts.a)];const VC=engine.AqVedicChart;
 $(".jDiagram").innerHTML=maps.map((m,i)=>'<div><h3>'+esc(mode==="pair"?"الطرف "+(i+1):S.chartLabel(n))+'</h3>'+(layout==="north"?VC.svg(m,"خريطة فيدية"):VC.svgSouth(m,"خريطة فيدية"))+'</div>').join("");
 $(".jChartFacts").innerHTML=maps.map((m,i)=>rows(m.items.map(p=>[mode==="pair"?"طرف "+(i+1)+" · "+p.name:p.name,P.signs[p.sign]+" · البيت "+(p.house+1)+(n===1?" · "+P.degrees(p.lon%30):"")]))).join("");
 $(".jChartStatus").textContent=[27,30,40,45,60].includes(n)?"اجتاز التقسيم عينات استقرار الوقت؛ ليست شهادة دقة مطلقة.":"الأبراج والبيوت من المحرك المعتمد؛ درجات الكواكب الأصلية في D1.";
 }catch(e){$(".jDiagram").innerHTML="";$(".jChartFacts").textContent=e.message;$(".jChartStatus").textContent="لم يُعرض هذا التقسيم.";}
 }
 async function calculate(focus=false){
 if(calculating)return;
 clearTransitJobs();
 const run=++calcRun;calculating=true;
 $(".jStatus").textContent="جاري الحساب…";$(".jCalc").disabled=true;$(".jForm").setAttribute("aria-busy","true");
 // Paint pending status before the local astronomy call; a tab/input change cancels its commit.
 await new Promise(resolve=>root.requestAnimationFrame(()=>root.setTimeout(resolve,0)));
 if(run!==calcRun)return;
 try{
 for(const id of mode==="pair"?["a","b"]:["a"]){const k=JSON.stringify(profiles[id]);if(contexts[id]?.key!==k){contexts[id]=P.build(engine,profiles[id]);facts[id]=P.facts(engine,contexts[id]);}}
 if(mode==="pair")pairResult=P.pair(engine,contexts.a,contexts.b,groom==="a");
 if(mode==="forecast")periodResult={annual:P.period(engine,contexts.a,year,""),monthly:month?P.period(engine,contexts.a,year,month):null,range:P.calendarRange(engine,contexts.a,rangeKind,rangeStart,rangeEnd)};
 modeReady=true;cache.clear();$(".jStatus").textContent="تم الحساب · "+contexts.a.input.date+" · "+contexts.a.input.time+" · "+contexts.a.offsetLabel+" · "+P.revision;setStage();renderSections();update();drawChart();if(focus)$("#jReadingTitle").focus();
 }catch(e){modeReady=false;$(".jStatus").textContent=e.message;resetAtlas();setStage();renderSections();update();}finally{if(run===calcRun)cancelCalculation();}
 }
 function makeReport(){
 const chosen=S.select(mode,selection);if(!chosen.length)return;
 const title=reportTitle.trim()||preset||S.names[mode],a=modeReady?contexts.a:null,b=modeReady&&mode==="pair"?contexts.b:null;
 const person=(c,id)=>c?'<p><b>'+esc(c.input.name||(address[id]==="feminine"?"صاحبة القراءة":address[id]==="masculine"?"صاحب القراءة":"ملف القراءة"))+'</b> · '+esc(c.input.date)+' · '+esc(c.input.time)+' · '+esc(c.input.city)+' <bdi>'+esc(c.input.tz+" · "+c.offsetLabel+(c.manualOffset?" (يدوي)":""))+'</bdi></p>':'<p>بيانات العميل تُضاف بعد الحساب</p>';
 const sections=S.catalog[mode].map(g=>{
   const ts=chosen.filter(t=>t.group===g.id);if(!ts.length)return null;
   const topics=ts.map(t=>{
    const slots=S.readingSlots(g,t).filter(f=>f.id!=="expert").map(f=>{
     const v=draftValue(g,t,f).trim();
     return v?'<section class="jBookSlot"><h4>'+esc(f.label)+'</h4><p class="jProse">'+esc(v)+'</p></section>':"";
    }).join("");
    const r=modeReady&&showEvidence?evidence(g,t):null;
    const table=r&&r.ok&&r.rows.length?rows(r.rows):"";
    // A topic without authored content or calculated evidence is an editor
    // placeholder, not a page in the exported report.
    return slots||table?'<section class="jBookTopic"><h3>'+esc(t.title)+'</h3>'+table+slots+'</section>':"";
   }).join("");
   const charts=modeReady&&showCharts?chartCards(g,ts,true):"";
   return charts||topics?{id:g.id,title:g.title,html:'<section class="jBookChapter" id="jBook-'+g.id+'"><h2>'+esc(g.title)+'</h2>'+charts+topics+'</section>'}:null;
  }).filter(Boolean);
  const blocks=sections.map(x=>x.html).join("");
  const contents=sections.length?'<section class="jContents"><h2>محتويات القراءة</h2><ol>'+sections.map(x=>'<li><a href="#jBook-'+x.id+'">'+esc(x.title)+'</a></li>').join("")+'</ol></section>':"";
  const fullyWritten=chosen.every(t=>draftValue(S.section(mode,t.group),t,{id:"reading"}).trim());
  const exportable=modeReady&&sections.length>0;
  $(".jPreviewMeta").textContent=exportable?"معاينة خاصة قبل التسليم. الحقول الفارغة والملاحظات الداخلية خارج الملف.":"لا توجد نتائج صالحة للتصدير بعد. احسب بيانات الميلاد واختر فصلًا فيه محتوى أو خرائط.";
  $('[data-action="print"]').disabled=!exportable;
  $(".jPreview").classList.toggle("jExportReady",exportable);
 $(".jBook").innerHTML='<header class="jCover"><div class="jCoverBrand">AQEEQ ASTRO · JYOTISH</div><div class="jSeal">☉</div><h1>'+esc(title)+'</h1><p>إعداد عقيق أسترو</p><div class="jGoldLine"></div>'+person(a,"a")+(mode==="pair"?person(b,"b"):"")+(mode==="forecast"?'<p>السنة والشهر: '+esc(year)+(month?" / "+esc(month):"")+'</p><p>الفترة المختارة: '+esc(rangeKinds[rangeKind])+(periodResult?.range?" · "+esc(P.date(periodResult.range.start,periodResult.range.tz))+" — "+esc(P.date(periodResult.range.end,periodResult.range.tz)):"")+'</p>':mode==="pair"?'<p>نوع العلاقة: '+esc(relationKinds[relation])+'</p>':"")+'<small>'+(fullyWritten&&modeReady?"نسخة للمراجعة":"مسودة قبل استكمال النصوص")+'</small></header>'+contents+blocks+'<footer class="jBookFooter">AQEEQ ASTRO · aqeeqastro.com</footer>';
 $(".jPreview").hidden=false;$(".jPreview").scrollIntoView({behavior:"smooth",block:"start"});
 }
 host.addEventListener("submit",e=>{if(e.target!==$(".jForm"))return;e.preventDefault();void calculate(true);});
 host.addEventListener("input",e=>{const t=e.target;if(t.dataset.address){address[t.dataset.address]=t.value;$(".jPreview").hidden=true;update();return;}if(t.dataset.birthPart){syncBirthParts(t.dataset.person);invalidate(t.dataset.person);return;}if(t.dataset.note){notes.set(noteKey(t.dataset.note,t.dataset.slot),t.value);$(".jPreview").hidden=true;update();return}if(t.classList.contains("jSearch")){query=t.value;renderSections();return}if(t.classList.contains("jReportName")){reportTitle=t.value;$(".jPreview").hidden=true;return}if(t.dataset.field){const id=t.dataset.person,k=t.dataset.field;profiles[id][k]=t.value;if(k==="city"){const c=cities.find(x=>cityLabel(x)===t.value);Object.assign(profiles[id],c?{lat:String(c.lat),lon:String(c.lon),tz:c.tz,offset:""}:{lat:"",lon:"",tz:"",offset:""});for(const key of ["lat","lon","tz","offset"]){const x=host.querySelector('[data-person="'+id+'"][data-field="'+key+'"]');if(x)x.value=profiles[id][key];}const meta=host.querySelector('[data-place-meta="'+id+'"]');if(meta)meta.textContent=c?"تم الاختيار · "+cityLabel(c)+" · "+c.tz:"اختر مدينة من القائمة أو أدخل الإحداثيات يدويًا.";}invalidate(id);}if(t.dataset.setting){if(t.dataset.setting==="year")year=t.value;if(t.dataset.setting==="month")month=t.value;if(t.dataset.setting==="groom")groom=t.value;if(t.dataset.setting==="relation")relation=t.value;if(t.dataset.setting==="rangeKind"){rangeKind=t.value;syncRangeControls();}if(t.dataset.setting==="rangeStart")rangeStart=t.value;if(t.dataset.setting==="rangeEnd")rangeEnd=t.value;invalidate();}});
 host.addEventListener("change",e=>{const t=e.target;
 if(t.dataset.lifeMajor||t.dataset.lifeAntar){
  const id=t.dataset.lifeMajor||t.dataset.lifeAntar,d=t.closest("[data-topic]"),g=S.section("individual","cycles"),topic=g.topics.find(x=>x.id===id);
  if(!modeReady||!d||!topic)return;
  const old=periodScopes.get(id)||{},data=P.lifePeriods(engine,contexts.a,topic.id==="cycles-2"?2:3,old.majorIndex,old.antarIndex);
  const scope=t.dataset.lifeMajor?{majorIndex:Number(t.value),antarIndex:0}:{majorIndex:data.majorIndex,antarIndex:Number(t.value)};
  periodScopes.set(id,scope);cache.delete(id);$(".jPreview").hidden=true;renderEvidence(d,g,topic);return;
 }
 if(t.classList.contains("jReportCharts")){showCharts=t.checked;$(".jPreview").hidden=true;return;}
 if(t.classList.contains("jReportEvidence")){showEvidence=t.checked;$(".jPreview").hidden=true;return;}
 if(t.dataset.pick){t.checked?selection.add(t.dataset.pick):selection.delete(t.dataset.pick);preset="";$(".jPreview").hidden=true;update();}});
 host.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.mode){if(mode===b.dataset.mode)return;clearTransitJobs();cancelCalculation();mode=b.dataset.mode;modeReady=false;templateMode=false;query="";$(".jSearch").value="";clearReport();renderMode();return;}if(b.dataset.map){chartId=b.dataset.map;drawChart();return}if(b.dataset.chapterChoice){
 const holder=b.closest("[data-chapter-map]"),value=b.dataset.chapterChoice,n=/^\d+$/.test(value)?Number(value):value;
 if(!holder||!S.chapterChartChoices(holder.dataset.chapterMap).includes(n))return;
 chapterSelection.set(holder.dataset.chapterMap,n);
 holder.querySelectorAll("[data-chapter-choice]").forEach(control=>{const on=control===b;control.classList.toggle("on",on);control.setAttribute("aria-pressed",String(on));});
 renderLiveChapter(holder);return;
 }if(b.dataset.style){layout=b.dataset.style;drawChart();host.querySelectorAll(".jSection[open] [data-chart-rendered]").forEach(d=>renderLiveChapter(d));$(".jPreview").hidden=true;return}if(b.dataset.group){S.section(mode,b.dataset.group).topics.forEach(t=>selection.add(t.id));preset="";$(".jPreview").hidden=true;update();return}
 switch(b.dataset.action){case"template":if(modeReady){$("#jReadingTitle").focus();break;}templateMode=!templateMode;setStage();if(!templateMode)clearReport();else $("#jReadingTitle").focus();break;case"preset":{const k=$(".jPresets").value;selection=new Set(S.presetTopics(mode,k));preset=S.presets(mode).find(p=>p.id===k)?.title||"";update();$(".jPreview").hidden=true;break;}case"clear":clearReport();break;case"review":makeReport();break;case"close-preview":$(".jPreview").hidden=true;break;case"print":if(!$(".jPreview").hidden&&!b.disabled)root.print();break;}
 });
 renderMode();return {loadDemo(personA,personB){if(!options.allowDemo)throw Error("Demo disabled");profiles={a:{...init(),...personA},b:{...init(),...personB}};birthDraft={};contexts={};facts={};invalidate();renderMode();void calculate();},clear(){profiles={a:init(),b:init()};address.a=address.b="neutral";birthDraft={};contexts={};facts={};invalidate();renderMode();}};
}
root.AqJyotishWorkspace={mount};
})(window);
