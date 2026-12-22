(function(root){
"use strict";
const S=root.AqJyotishStudio,P=root.AqStudioProvider,E=root.AqStudioEvidence;
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const symbols={orbit:"☉",birth:"☽",person:"♙",heart:"♡",karma:"☊",shield:"◇",coins:"◉",career:"▣",family:"♧",moon:"☽",book:"▤",time:"◷"};
const labelMap={individual:"الخريطة الميلادية",pair:"التوافق والعلاقات",forecast:"التوقعات الشخصية"};
const init=()=>({name:"",date:"",time:"",city:"",lat:"",lon:"",tz:"",offset:"",margin:""});
function mount(host,options={}){
 const engine=options.engine||root, cities=engine.AqStudioNative?.cities||[], cityLabel=c=>c.n+"، "+c.g;
 let mode="individual",profiles={a:init(),b:init()},contexts={},facts={},pairResult=null,periodResult=null,modeReady=false,selection=new Set(),notes=new Map(),periodScopes=new Map(),cache=new Map(),preset="",chartId="1",layout="north",year=String(new Date().getFullYear()),month="",groom="a",query="",reportTitle="";
 const $=s=>host.querySelector(s);
 host.innerHTML='<header class="jHead"><div class="jBrand">AQEEQ ASTRO <span>·</span> JYOTISH</div><h1>عقيق جيوتيش</h1><p>المكتب الفيدي المتكامل</p></header><div class="jNotice" role="status">نسخة تطوير لاستخدام تجريبي؛ لا تُرسل بيانات العميل ولا تُحفظ خارج هذه الجلسة.</div><nav class="jTabs" aria-label="الأدوات">'+Object.entries(labelMap).map(([k,v])=>'<button type="button" data-mode="'+k+'">'+v+'</button>').join("")+'</nav><div class="jLayout"><main><section class="jPanel jClient"><div class="jTitle"><h2 class="formTitle"></h2><span class="jMuted">Lahiri · Whole Sign</span></div><form class="jForm"></form><button class="jPrimary jCalc" data-action="calculate">احسب القراءة الفيدية</button><p class="jMuted jStatus" role="status" aria-live="polite"></p></section><section class="jPanel jChart" hidden><div class="jTitle"><h2>الخرائط الفلكية</h2><div class="jStyle"><button data-style="north">شمالي</button><button data-style="south">جنوبي</button></div></div><div class="jChips"></div><div class="jChartGrid"><div class="jDiagram"></div><div class="jChartFacts"></div></div><p class="jMuted jChartStatus"></p></section><div class="jTitle"><h2>ملفات القراءة</h2><span class="jMuted jTotal"></span></div><input class="jSearch" type="search" placeholder="ابحث في الفصول والموضوعات…" aria-label="بحث في القراءة"><div class="jSections"></div></main><aside><section class="jPanel jReport"><h2>إعداد تقرير العميل</h2><label>نوع التقرير<select class="jPresets"></select></label><button data-action="preset" class="jSecondary">اختيار الفصول</button><label>عنوان التقرير (اختياري)<input class="jReportName" type="text" maxlength="120" placeholder="عنوان التقرير المختار"></label><p class="jCount"></p><ol class="jSelected"></ol><button class="jPrimary jReview" data-action="review" disabled>معاينة التقرير</button><button class="jClear" data-action="clear">مسح الاختيار</button><p class="jMuted">القراءة والملاحظات المختارة تُضاف للتقرير نفسه، دون بوابة شراء.</p></section></aside></div><section class="jPanel jPreview" hidden><div class="jPrintControls"><button class="jSecondary" data-action="close-preview">العودة إلى التحرير</button><button data-action="print" class="jPrimary">طباعة / حفظ PDF</button></div><article class="jBook"></article></section>';
 function profileForm(id,title){
 const p=profiles[id], f=(key,label,type="text",extra="")=>'<label>'+label+'<input '+extra+' type="'+type+'" data-person="'+id+'" data-field="'+key+'" value="'+esc(p[key])+'"></label>';
 return '<fieldset><legend>'+title+'</legend><div class="jFields">'+f("name","اسم العميل (اختياري)","text",'autocomplete="off" maxlength="90"')+f("date","تاريخ الميلاد","date",'required min="1900-01-01" max="2100-12-31"')+f("time","وقت الميلاد","time",'required')+'<label class="jWide">مدينة الميلاد<input data-person="'+id+'" data-field="city" list="jCities" value="'+esc(p.city)+'" placeholder="اختر من القائمة أو أدخل الإحداثيات" autocomplete="off" required></label></div><details class="jPlace"><summary>المنطقة الزمنية والإحداثيات</summary><div class="jFields">'+f("lat","خط العرض","number",'step="any" min="-89" max="89"')+f("lon","خط الطول","number",'step="any" min="-180" max="180"')+f("tz","توقيت IANA","text",'placeholder="Africa/Cairo"')+f("offset","فرق UTC التاريخي (فقط عند الحاجة)","number",'step="any" min="-14" max="14"')+'</div></details><label>هامش دقة وقت الميلاد للخرائط الحساسة<select data-person="'+id+'" data-field="margin">'+[["","غير مؤكد — لا تعرض التقسيمات الحساسة"],["0.5","± نصف دقيقة"],["1","± دقيقة"],["2","± دقيقتين"],["5","± خمس دقائق"],["10","± عشر دقائق"]].map(([v,l])=>'<option value="'+v+'" '+(p.margin===v?"selected":"")+'>'+l+'</option>').join("")+'</select></label></fieldset>';
 }
 function renderForm(){
 $(".formTitle").textContent=mode==="pair"?"بيانات ميلاد الطرفين":"بيانات الميلاد";
 $(".jForm").innerHTML=profileForm("a",mode==="pair"?"الطرف الأول":"ملف العميل")+(mode==="pair"?profileForm("b","الطرف الثاني")+'<label>ترتيب التوافق التقليدي<select data-setting="groom"><option value="a" '+(groom==="a"?"selected":"")+'>الطرف الأول مرجع العريس</option><option value="b" '+(groom==="b"?"selected":"")+'>الطرف الثاني مرجع العريس</option></select></label>':"")+(mode==="forecast"?'<div class="jFields"><label>السنة<input type="number" min="1900" max="2100" data-setting="year" value="'+esc(year)+'"></label><label>الفترة<select data-setting="month"><option value="">السنة كاملة</option>'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'" '+(month===String(i+1)?"selected":"")+'>'+new Intl.DateTimeFormat("ar-EG",{month:"long",timeZone:"UTC"}).format(Date.UTC(2026,i,1))+'</option>').join("")+'</select></label></div><p class="jMuted">العودة الشمسية تستخدم مدينة الميلاد في هذه المعاينة؛ تُراجع مدينة الإقامة قبل تسليم التقرير.</p>':"")+'<datalist id="jCities">'+cities.map(c=>'<option value="'+esc(cityLabel(c))+'"></option>').join("")+'</datalist>';
 }
 function clearReport(){selection.clear();notes.clear();periodScopes.clear();cache.clear();preset="";reportTitle="";$(".jReportName").value="";$(".jPreview").hidden=true;update();}
 function invalidate(id){if(id){delete contexts[id];delete facts[id];}modeReady=false;pairResult=periodResult=null;clearReport();$(".jStatus").textContent="تغيرت البيانات. احسب القراءة مرة أخرى.";$(".jChart").hidden=true;host.querySelectorAll(".jEvidence").forEach(x=>x.textContent="احسب بيانات العميل أولًا.");host.querySelectorAll("[data-note]").forEach(x=>x.value="");}
 function rows(r){return '<dl class="jFacts">'+r.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join("")+'</dl>';}
 function evidence(g,t){
 if(!modeReady)return {rows:[["الحالة","احسب بيانات الميلاد أولًا"]],ok:false};
 if(cache.has(t.id))return cache.get(t.id);
 let result;try{const i=g.topics.findIndex(x=>x.id===t.id);if(mode==="individual"&&g.id==="cycles"&&[1,2].includes(i)&&!periodScopes.has(t.id)){const d=P.lifePeriods(engine,contexts.a,i+1);periodScopes.set(t.id,{majorIndex:d.majorIndex,antarIndex:d.antarIndex});}const a=contexts.a,b=contexts.b,F=facts.a,G=facts.b;const r=mode==="individual"?E.individual(engine,a,g.id,i,F,periodScopes.get(t.id)):mode==="pair"?E.matching(engine,a,b,pairResult,g.id,i,F,G):E.forecast(engine,a,g.id==="monthly"?periodResult.monthly:periodResult.annual,g.id,i,F);result={rows:r,ok:true};}catch(e){result={rows:[["الحالة",e.message||"الحساب غير متاح"]],ok:false};}cache.set(t.id,result);return result;
 }
 function noteKey(id){
  const scope=periodScopes.get(id);
  return scope?id+":"+scope.majorIndex+":"+scope.antarIndex:id;
 }
 function renderEvidence(d,g,t){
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
 const field=d.querySelector("[data-note]");if(field)field.value=notes.get(noteKey(t.id))||"";
 }
 function renderSections(){
 const all=S.catalog[mode],q=query.trim().toLowerCase();$(".jTotal").textContent=all.length+" فصول · "+all.reduce((n,g)=>n+g.topics.length,0)+" موضوعًا";
 const groups=all.map(g=>({...g,topics:g.topics.filter(t=>!q||g.title.toLowerCase().includes(q)||t.title.toLowerCase().includes(q))})).filter(g=>g.topics.length);
 $(".jSections").innerHTML=groups.map(g=>'<details class="jSection" '+(q?"open":"")+'><summary><span class="jIcon">'+symbols[g.icon]+'</span><span><strong>'+esc(g.title)+'</strong><small>'+g.topics.length+' موضوعات تحليلية</small></span><span class="jChevron">⌄</span></summary><div class="jBody"><p class="jSource">الحسابات المرتبطة: <bdi>'+esc(g.sources)+'</bdi></p>'+g.topics.map(t=>'<details class="jTopic" data-topic="'+t.id+'"><summary><span class="jDot"></span>'+esc(t.title)+'<span class="jChevron">⌄</span></summary><div class="jDetail"><h3>البيانات والدلالات الفلكية</h3><div class="jEvidence"></div><h3>القراءة الشخصية</h3><p class="jMuted">'+esc(E.pending)+'</p><label>نص القراءة / ملاحظات الخبير<textarea data-note="'+t.id+'" rows="4" placeholder="اكتب ملاحظتك الخاصة بهذا الموضوع">'+esc(notes.get(noteKey(t.id))||"")+'</textarea></label><label class="jCheck"><input type="checkbox" data-pick="'+t.id+'" '+(selection.has(t.id)?"checked":"")+' '+(!modeReady?"disabled":"")+'>إضافة الموضوع للتقرير</label></div></details>').join("")+'<button data-group="'+g.id+'" class="jSecondary">إضافة الفصل بالكامل</button></div></details>').join("")||'<p class="jMuted">لا توجد موضوعات مطابقة.</p>';
 $(".jSections").querySelectorAll("[data-topic]").forEach(d=>d.addEventListener("toggle",()=>{if(d.open){const g=all.find(g=>g.topics.some(t=>t.id===d.dataset.topic)),t=g.topics.find(t=>t.id===d.dataset.topic);renderEvidence(d,g,t);}}));
 }
 function renderMode(){
 host.querySelectorAll("[data-mode]").forEach(b=>{const on=b.dataset.mode===mode;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));});
 renderForm();renderSections();$(".jPresets").innerHTML='<option value="all">'+esc(S.names[mode])+'</option>'+S.catalog[mode].map(g=>'<option value="'+g.id+'">'+esc(S.reportNames[g.id])+'</option>').join("");
 $(".jChart").hidden=true;$(".jStatus").textContent="أدخل بيانات دقيقة لإظهار الحسابات.";update();
 }
 function update(){const items=S.select(mode,selection);$(".jCount").textContent=items.length+" موضوعًا مختارًا";$(".jSelected").innerHTML=items.map(t=>'<li>'+esc(t.title)+'</li>').join("");$(".jReview").disabled=!modeReady||!items.length;host.querySelectorAll("[data-pick]").forEach(e=>e.checked=selection.has(e.dataset.pick));}
 function drawChart(){
 $(".jChart").hidden=!modeReady||mode==="forecast";if($(".jChart").hidden)return;
 $(".jChips").innerHTML=S.maps.map(m=>'<button data-map="'+m+'" class="'+(String(m)===chartId?"on":"")+'">'+(typeof m==="number"?"D"+m:m==="moon"?"Chandra":"Surya")+'</button>').join("");
 const n=/^\d+$/.test(chartId)?Number(chartId):chartId;const chart=ctx=>ctx.adapter.chart(n);try{
 const maps=mode==="pair"?[chart(contexts.a),chart(contexts.b)]:[chart(contexts.a)];const VC=engine.AqVedicChart;
 $(".jDiagram").innerHTML=maps.map((m,i)=>'<div><h3>'+esc(mode==="pair"?"الطرف "+(i+1):"الخريطة "+(typeof n==="number"?"D"+n:n))+'</h3>'+(layout==="north"?VC.svg(m,"خريطة فيدية","studio"+i):VC.svgSouth(m,"خريطة فيدية"))+'</div>').join("");
 $(".jChartFacts").innerHTML=maps.map((m,i)=>rows(m.items.map(p=>[mode==="pair"?"طرف "+(i+1)+" · "+p.name:p.name,P.signs[p.sign]+" · البيت "+(p.house+1)+(n===1?" · "+P.degrees(p.lon%30):"")]))).join("");
 $(".jChartStatus").textContent=[27,30,40,45,60].includes(n)?"اجتاز التقسيم عينات استقرار الوقت؛ ليست شهادة دقة مطلقة.":"الأبراج والبيوت من المحرك المعتمد؛ درجات الكواكب الأصلية في D1.";
 }catch(e){$(".jDiagram").innerHTML="";$(".jChartFacts").textContent=e.message;$(".jChartStatus").textContent="لم يُعرض هذا التقسيم.";}
 }
 function calculate(){
 $(".jStatus").textContent="جاري الحساب…";$(".jCalc").disabled=true;try{
 for(const id of mode==="pair"?["a","b"]:["a"]){const k=JSON.stringify(profiles[id]);if(contexts[id]?.key!==k){contexts[id]=P.build(engine,profiles[id]);facts[id]=P.facts(engine,contexts[id]);}}
 if(mode==="pair")pairResult=P.pair(engine,contexts.a,contexts.b,groom==="a");
 if(mode==="forecast")periodResult={annual:P.period(engine,contexts.a,year,""),monthly:month?P.period(engine,contexts.a,year,month):null};
 modeReady=true;cache.clear();$(".jStatus").textContent="تم الحساب · "+P.date(contexts.a.natal.utcMs,contexts.a.input.tz)+" · "+P.revision;renderSections();update();drawChart();
 }catch(e){modeReady=false;$(".jStatus").textContent=e.message;$(".jChart").hidden=true;renderSections();update();}finally{$(".jCalc").disabled=false;}
 }
 function makeReport(){
 const chosen=S.select(mode,selection);if(!modeReady||!chosen.length)return;
 const title=reportTitle.trim()||preset||S.names[mode],a=contexts.a,b=mode==="pair"?contexts.b:null;
 const person=c=>'<p><b>'+esc(c.input.name||"العميل")+'</b> · '+esc(c.input.date)+' · '+esc(c.input.time)+' · '+esc(c.input.city)+' <bdi>'+esc(c.input.tz)+'</bdi></p>';
 const reportCharts={charts:1,birth:12,identity:1,love:9,karma:12,wealth:2,career:10,family:7,spirit:20,education:24,chemistry:1,emotions:1,commitment:9,pairkarma:1};
 const chartArt=g=>{const n=reportCharts[g.id];if(!n||mode==="forecast")return "";try{return '<div class="jBookMaps">'+(b?[a,b]:[a]).map((c,i)=>'<figure>'+engine.AqVedicChart.svg(c.adapter.chart(n),"D"+n,"D"+n)+'<figcaption>D'+n+(b?" · الطرف "+(i+1):"")+'</figcaption></figure>').join("")+'</div>';}catch(e){return ""}};
 const blocks=S.catalog[mode].map(g=>{const ts=chosen.filter(t=>t.group===g.id);if(!ts.length)return"";return '<section class="jBookChapter"><h2>'+esc(g.title)+'</h2>'+chartArt(g)+ts.map(t=>{const r=evidence(g,t);return '<section class="jBookTopic"><h3>'+esc(t.title)+'</h3>'+rows(r.rows)+(notes.get(noteKey(t.id))?.trim()?'<p class="jProse">'+esc(notes.get(noteKey(t.id)))+'</p>':'<p class="jMissing">القراءة التفسيرية قيد التحرير</p>')+'</section>';}).join("")+'</section>';}).join("");
 $(".jBook").innerHTML='<header class="jCover"><div class="jCoverBrand">AQEEQ ASTRO · JYOTISH</div><div class="jSeal">☉</div><h1>'+esc(title)+'</h1><p>إعداد عقيق أسترو</p><div class="jGoldLine"></div>'+person(a)+(b?person(b):"")+(mode==="forecast"?'<p>الفترة: '+esc(year)+(month?" / "+esc(month):"")+'</p>':"")+'<small>مسودة للمراجعة · '+esc(P.revision)+'</small></header><section class="jContents"><h2>محتويات القراءة</h2><ol>'+S.catalog[mode].filter(g=>chosen.some(t=>t.group===g.id)).map(g=>'<li>'+esc(g.title)+'</li>').join("")+'</ol><p class="jMuted">الحسابات والتفسيرات منفصلة؛ راجع الملاحظات والموضوعات غير المكتملة قبل التسليم.</p></section>'+blocks+'<footer class="jBookFooter">AQEEQ ASTRO · aqeeqastro.com</footer>';
 $(".jPreview").hidden=false;$(".jPreview").scrollIntoView({behavior:"smooth",block:"start"});
 }
 host.addEventListener("submit",e=>{e.preventDefault();calculate()});
 host.addEventListener("input",e=>{const t=e.target;if(t.dataset.note){notes.set(noteKey(t.dataset.note),t.value);$(".jPreview").hidden=true;return}if(t.classList.contains("jSearch")){query=t.value;renderSections();return}if(t.classList.contains("jReportName")){reportTitle=t.value;$(".jPreview").hidden=true;return}if(t.dataset.field){const id=t.dataset.person,k=t.dataset.field;profiles[id][k]=t.value;if(k==="city"){const c=cities.find(x=>cityLabel(x)===t.value);Object.assign(profiles[id],c?{lat:String(c.lat),lon:String(c.lon),tz:c.tz,offset:""}:{lat:"",lon:"",tz:"",offset:""});for(const key of ["lat","lon","tz","offset"]){const x=host.querySelector('[data-person="'+id+'"][data-field="'+key+'"]');if(x)x.value=profiles[id][key];}}invalidate(id);}if(t.dataset.setting){if(t.dataset.setting==="year")year=t.value;if(t.dataset.setting==="month")month=t.value;if(t.dataset.setting==="groom")groom=t.value;invalidate();}});
 host.addEventListener("change",e=>{const t=e.target;
 if(t.dataset.lifeMajor||t.dataset.lifeAntar){
  const id=t.dataset.lifeMajor||t.dataset.lifeAntar,d=t.closest("[data-topic]"),g=S.section("individual","cycles"),topic=g.topics.find(x=>x.id===id);
  if(!modeReady||!d||!topic)return;
  const old=periodScopes.get(id)||{},data=P.lifePeriods(engine,contexts.a,topic.id==="cycles-2"?2:3,old.majorIndex,old.antarIndex);
  const scope=t.dataset.lifeMajor?{majorIndex:Number(t.value),antarIndex:0}:{majorIndex:data.majorIndex,antarIndex:Number(t.value)};
  periodScopes.set(id,scope);cache.delete(id);$(".jPreview").hidden=true;renderEvidence(d,g,topic);return;
 }
 if(t.dataset.pick){t.checked?selection.add(t.dataset.pick):selection.delete(t.dataset.pick);preset="";$(".jPreview").hidden=true;update();}});
 host.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.mode){if(mode===b.dataset.mode)return;mode=b.dataset.mode;modeReady=false;query="";$(".jSearch").value="";clearReport();renderMode();return;}if(b.dataset.map){chartId=b.dataset.map;drawChart();return}if(b.dataset.style){layout=b.dataset.style;drawChart();return}if(b.dataset.group){if(!modeReady){$(".jStatus").textContent="احسب القراءة أولًا.";return}S.section(mode,b.dataset.group).topics.forEach(t=>selection.add(t.id));preset="";update();return}
 switch(b.dataset.action){case"calculate":if($(".jForm").reportValidity())calculate();break;case"preset":{if(!modeReady)return;const k=$(".jPresets").value;selection=new Set((k==="all"?S.catalog[mode]:[S.section(mode,k)]).flatMap(g=>g.topics.map(t=>t.id)));preset=k==="all"?S.names[mode]:S.reportNames[k];update();break;}case"clear":clearReport();break;case"review":makeReport();break;case"close-preview":$(".jPreview").hidden=true;break;case"print":if(!$(".jPreview").hidden)root.print();break;}
 });
 renderMode();return {clear(){profiles={a:init(),b:init()};contexts={};facts={};invalidate();renderMode();}};
}
root.AqJyotishWorkspace={mount};
})(window);
