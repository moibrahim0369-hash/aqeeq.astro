(function(){'use strict';const $=id=>document.getElementById(id),G=window.AqVedicGems,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let atlas=null,scope=null,selected=null,chart=null,meta=null,searchSerial=0;
const form=$('vg-form'),place=$('vg-place'),list=$('vg-place-list'),placeNote=$('vg-place-note'),name=$('vg-name');
function err(msg){$('vg-error').textContent=msg;$('vg-error').hidden=!msg;if(msg)$('vg-error').focus();}
function showList(on){list.hidden=!on;place.setAttribute('aria-expanded',String(on));}
function clearSelection(){selected=null;placeNote.textContent='اختر مدينة حقيقية من نتائج البحث.';}
function scopeView(){let el=$('vg-place-scope');el.replaceChildren();el.hidden=!scope;if(scope){let b=document.createElement('button');b.type='button';b.textContent=scope.name+' ×';b.addEventListener('click',()=>{scope=null;scopeView();clearSelection();place.value='';$('vg-clear-place').hidden=true;place.focus();search();});el.append(b);}}
function choose(row){
 if(row.kind==='country'){scope=row.country;scopeView();clearSelection();place.value='';$('vg-clear-place').hidden=true;search();place.focus();return;}
 selected=row.place;place.value=selected.name+'، '+selected.country.name;placeNote.textContent='تم اختيار: '+selected.name+' · '+selected.country.name+' · '+selected.zone;
 $('vg-clear-place').hidden=false;showList(false);err('');
}
async function search(){
 const token=++searchSerial;showList(false);const query=place.value;
 if(!query.trim()&&!scope)return;
 placeNote.textContent='جاري البحث في دليل مدن الميلاد…';
 try{atlas=atlas||await window.AqBirthAtlas.load();if(token!==searchSerial)return;
 const rows=window.AqBirthAtlas.search(atlas,query,scope?.code);
 list.replaceChildren();for(const row of rows){const li=document.createElement('li'),button=document.createElement('button'),small=document.createElement('small');button.type='button';button.textContent=row.kind==='country'?row.country.name:row.place.name;
 small.textContent=row.kind==='country'?row.country.en+' · '+row.country.dial.map(d=>'+'+d).join('، '):row.place.en+' · '+row.place.country.name;
 button.append(small);button.addEventListener('click',()=>choose(row));li.append(button);list.append(li);}
 showList(rows.length>0);placeNote.textContent=rows.length?'اختر النتيجة المطابقة لمكان الميلاد.':'لا توجد نتائج مطابقة. تحقّق من الاسم أو ابحث بالدولة.';
 }catch(e){if(token===searchSerial)placeNote.textContent='تعذر تحميل دليل المدن. تحقق من اتصالك وأعد البحث.';}
}
place.addEventListener('input',()=>{clearSelection();$('vg-clear-place').hidden=!place.value;search();});
place.addEventListener('focus',()=>{if(!selected)search();});
place.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&!list.hidden){e.preventDefault();list.querySelector('button')?.focus();}else if(e.key==='Escape')showList(false);else if(e.key==='Enter'&&!selected){e.preventDefault();search();}});
list.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();showList(false);place.focus();}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const buttons=[...list.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);buttons[(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.vg-places'))showList(false);});
$('vg-clear-place').addEventListener('click',()=>{++searchSerial;place.value='';scope=null;scopeView();clearSelection();showList(false);$('vg-clear-place').hidden=true;place.focus();});
name.addEventListener('input',()=>$('vg-clear-name').hidden=!name.value);
$('vg-clear-name').addEventListener('click',()=>{name.value='';$('vg-clear-name').hidden=true;name.focus();});

const status={consider:'يستحق الدراسة',noNeed:'لا يظهر مبرر مباشر للتقوية',review:'لا نتيجة تلقائية',caution:'يحتاج إلى حذر ومراجعة',node:'لا توصية تلقائية للعقدتين'};
const type={support:'دور داعم بحسب حاكمية البيوت',yoga:'يجمع حاكمية بيت زاوي وبيت تثليث',mixed:'دور مزدوج يحتاج مراجعة',caution:'حاكمية تتطلب حذرًا',review:'لا دليل كافٍ لاقتراح التقوية',node:'العقدتان: الحاكمية محل اختلاف'};
const gochar={favorable:'بيت عبور يُعد ملائمًا في المرجع',challenging:'بيت عبور لا يُعد ملائمًا في الجدول',uncertain:'غير محسوم بهذه القواعد'};
const field=(k,v)=>'<div class="vg-row"><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>';
const card=(id,title,subtitle,body,open=false)=>'<details class="vg-card" id="'+id+'"'+(open?' open':'')+'><summary><span>'+esc(title)+'<small>'+esc(subtitle)+'</small></span></summary><div class="vg-card-content">'+body+'<button type="button" class="vg-close">إغلاق القسم</button></div></details>';
const fact=(k,v)=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>';
const pos=(s,l)=>G.SIGNS[s]+' '+(l%30).toFixed(2)+'°';
function reason(p){
 if(p.status==='node')return 'لا تعطي الأداة للعقدتين حكمًا آليًا؛ تختلف حاكميتهما وموقع الشرف والهبوط بين المدارس.';
 const h=p.role.owned.join('، ');
 const t='يحكم هذا الكوكب البيت '+h+'، ويقع فعليًا في البيت '+p.house+' ('+G.SIGNS[p.sign]+'). ';
 if(p.status==='consider')return t+'تظهر حاكمية داعمة مع موضع يستدعي الدراسة؛ '+(p.dignity==='debilitated'?'الكوكب في برج هبوطه.':p.dignity==='enemy'?'الكوكب في برج خصم.':'البيت الذي يشغله من البيوت التي تتطلب قراءة أوسع.')+' لا يكفي ذلك لإقرار ارتداء حجره.';
 if(p.status==='noNeed')return t+'موضعه بالبرج يعطي دلالة تقليدية على التماسك؛ لا يظهر احتياج تلقائي لتقويته بمجرد دوره الداعم.';
 if(p.status==='caution')return t+'حاكمية البيت لا تسمح لنا باعتبار التقوية أمرًا ملائمًا تلقائيًا، حتى لو بدا الموضع ضعيفًا.';
 return t+'لا يثبت موضعه وحده وجود حاجة إلى التقوية. ينبغي قراءة السياق الكامل للخريطة.';
}
function render(c,m){
 const choices=c.known?c.planets.filter(p=>p.status==='consider'):[];
 $('vg-summary').innerHTML='<p class="vg-meta">'+esc([m.name,m.date,m.time,m.place].filter(Boolean).join(' · '))+'</p>'+(c.known?'<div class="vg-summary-grid">'+fact('الطالع النجمي',pos(c.asc,c.ascLongitude))+fact('القمر النجمي',G.SIGNS[c.moon])+fact('الأيانامشا','Lahiri')+fact('الأحجار التي تستحق المراجعة',choices.length)+(c.dasha?fact('ماها داشا',G.PLANETS[c.dasha.maha.lord].name)+fact('أنتر داشا',G.PLANETS[c.dasha.antara.lord].name):'')+'</div><div class="vg-notice"><strong>خلاصة أنوكولا</strong><p>'+esc(choices.length?choices.map(p=>G.PLANETS[p.key].stone).join('، ')+' — اعتبارات للدراسة وليست أمرًا بالشراء.':'لا يظهر حجر يتطلب التقوية تلقائيًا وفق القواعد المحافظة المستخدمة هنا.')+'</p><p>المدرسة الأخرى تدرس التهدئة والعبور بصورة منفصلة. افتح بطاقة الكوكب لترى سبب الاختلاف.</p></div>':'<div class="vg-notice"><strong>دليل عام دون تخصيص</strong><p>وقت الميلاد غير معروف، لذلك لا نحسب الطالع أو البيوت أو دلالة العبور الشخصية، ولا نضع حجرًا في مرتبة أفضل من الآخر.</p></div>')+'<div class="vg-gem-grid">'+c.planets.map(p=>{const a=G.PLANETS[p.key];return '<button type="button" class="vg-gem" data-jump="vg-gem-'+p.key+'"><i style="background:'+a.color+'" aria-hidden="true"></i><span>'+esc(a.name)+'</span><small>'+esc(a.stone)+'</small></button>'}).join('')+'</div>';
 let content=c.planets.map(p=>{
 const a=G.PLANETS[p.key];let body=field('الحجر التقليدي',a.stone+' · '+a.english)+field('المعدن في المرجع',a.metal)+'<p>'+esc(a.alt)+'</p><h3>ماذا يعني هذا الارتباط في التقليد؟</h3><p>'+esc(a.meaning)+'</p>';
 if(c.known)body+='<h3>موضعه الفعلي في خريطتك</h3>'+field('البرج والدرجة',pos(p.sign,p.longitude))+field('البيت المشغول',p.house)+field('البيوت المحكومة',p.role.owned.join('، ')||'لا نحددها للعقدتين')+field('الدور الوظيفي',type[p.role.type])+field('الكرامة بالبرج',G.DIGNITY[p.dignity])+field('النظرات الواردة وفق البيوت الكاملة',G.aspectsTo(c.planets,p).map(a=>G.PLANETS[a.key].name+' ('+a.house+')').join('، ')||'لا تظهر نظرة من الكواكب السبعة بهذه القاعدة')+'<h3>أنوكولا: تقوية الكوكب الداعم</h3>'+field('الخلاصة',status[p.status])+'<p>'+esc(reason(p))+'</p><h3>براتيكولا: المقارنة من العبور</h3>'+field('موضع العبور النجمي',pos(p.transit.sign,p.transit.longitude))+field('البيت من القمر الميلادي',p.transit.house)+field('حالة العبور في الجدول',gochar[p.transit.gochar])+'<p>'+esc(p.transit.gochar==='challenging'?'يربط اتجاه التهدئة هذا الموضع بتحدٍ محتمل في التقليد؛ لا يُستنتج منه أن ارتداء الحجر مناسب أو ضروري.':p.transit.gochar==='favorable'?'لا يظهر في هذا الجدول وحده دافع للتهدئة.':'لا تسمح القواعد المستخدمة هنا بحكم محدد.')+'</p>'+(p.conflict?'<p class="vg-notice">انتبه لاختلاف الاتجاهين: نتيجة التقوية من الخريطة الميلادية ليست نفسها نتيجة قراءة العبور. لا ينبغي الجمع بينهما آليًا.</p>':'')+(c.dasha&&(p.key===c.dasha.maha.lord||p.key===c.dasha.antara.lord)?'<h3>الفترة الكوكبية الحالية</h3><p>'+esc('هذا الكوكب حاكم '+(p.key===c.dasha.maha.lord&&p.key===c.dasha.antara.lord?'الفترتين الكبرى والصغرى':p.key===c.dasha.maha.lord?'الفترة الكبرى':'الفترة الصغرى')+'؛ '+(['support','yoga'].includes(p.role.type)?'قد يزيد ذلك أولوية مراجعته ضمن اتجاه أنوكولا، لكنه لا يوجب ارتداء حجره.':'دخول دورته لا يحوّل الحاكمية المختلطة أو غير المحسومة إلى توصية بالتقوية.'))+'</p>':'');
 return card('vg-gem-'+p.key,a.name+' · '+a.stone,c.known?status[p.status]:'الحجر والمعدن',body);
 }).join('');
 if(c.known){
 const opts=c.planets.map(p=>'<option value="'+p.key+'">'+esc(G.PLANETS[p.key].stone+' ('+G.PLANETS[p.key].name+')')+'</option>').join('');
 content+=card('vg-compare','التضاد والعلاقة بين حجرين','اختيار أي حجرين للمقارنة','<div class="vg-compare"><label for="vg-a">الحجر الأول</label><select id="vg-a">'+opts+'</select><label for="vg-b">الحجر الثاني</label><select id="vg-b">'+opts+'</select><div id="vg-comparison" aria-live="polite"></div></div><p>العلاقة الطبيعية ليست قاعدة منع مطلقة. تراجع الأداة الاتجاهين ودور الكوكبين، وتذكر وجودهما في برج واحد أو برجين متقابلين فقط، دون الحكم على جميع الاتصالات الكوكبية.</p>');
 content+=card('vg-method','تفاصيل الحساب وحدود القراءة','المرجع الفلكي والتوقيت',field('وقت الميلاد UTC',new Date(c.utcMs).toISOString())+field('وقت العبور UTC',new Date(c.nowMs).toISOString())+field('الأيانامشا عند الميلاد',c.ayanamsa.toFixed(6)+'°')+field('البيوت','البرج الكامل')+field('العقدتان','المتوسطة')+(c.dasha?field('الفترة الكبرى حتى',new Date(c.dasha.maha.e).toISOString().slice(0,10))+field('الفترة الصغرى حتى',new Date(c.dasha.antara.e).toISOString().slice(0,10)):'<p>الفترة الكوكبية غير متاحة لهذا التاريخ ضمن الدورة المحسوبة.</p>')+'<p>المواضع النجمية من محرك عقيق؛ الكرامة بالبرج ليست شادبالا. تُحسب الماها والأنتر داشا وفق نفس دورة الموقع (السنة 365.25 يومًا)، لكن نعرض نظرات الكواكب السبعة من خلال البرج (لا الدرجات)، ولا تدخل جميع الاتصالات أو عوائق Vedha في هذا الفرز، ولا نعتبره وصفة شخصية نهائية.</p><p><a href="#vg-guide-title">راجع المصادر والمنهجين بالتفصيل</a>.</p>');
 }
 $('vg-accordions').innerHTML=content;
 if(c.known){$('vg-b').selectedIndex=1;const update=()=>{const a=c.planets.find(p=>p.key===$('vg-a').value),b=c.planets.find(p=>p.key===$('vg-b').value),x=G.compare(a,b);$('vg-comparison').innerHTML=x.kind==='invalid'?'<p>اختر حجرين مختلفين.</p>':field('علاقة الأول بالثاني',G.RELATIONS[x.ab])+field('علاقة الثاني بالأول',G.RELATIONS[x.ba])+field('الدور الوظيفي للأول',type[a.role.type])+field('الدور الوظيفي للثاني',type[b.role.type])+field('الموضعان في الخريطة',x.conjunction?'في البرج نفسه':x.opposition?'في برجين متقابلين':'لا يتقابلان بالبرج')+'<p>'+esc({uncertain:'العقدتان موضع اختلاف؛ لا حكم آلي على الجمع.',review:'تحتاج العلاقة إلى مراجعة، ولا يصح اعتبارها منعًا مطلقًا.',roleReview:'لا يكفي التناغم الطبيعي إذا لم يدعم الكوكبان الطالع وظيفيًا.',conditional:'العلاقة الطبيعية متبادلة والدوران داعمان مبدئيًا، لكن يلزم فحص السياق الكامل قبل أي اختيار.'}[x.kind])+'</p>';};$('vg-a').addEventListener('change',update);$('vg-b').addEventListener('change',update);update();}
}
$('vg-result').addEventListener('click',e=>{const j=e.target.closest('[data-jump]');if(j){const d=$(j.dataset.jump);d.open=true;d.scrollIntoView({block:'start'});d.querySelector('summary').focus({preventScroll:true});}if(e.target.closest('.vg-close')){const d=e.target.closest('details');d.open=false;d.querySelector('summary').focus({preventScroll:true});}});
$('vg-unknown').addEventListener('change',()=>{$('vg-time').disabled=$('vg-unknown').checked;err('');});
form.addEventListener('submit',async e=>{e.preventDefault();err('');const date=$('vg-date').value,time=$('vg-time').value,known=!$('vg-unknown').checked;if(!date){err('أدخل تاريخ الميلاد.');return;}const [y,mo,d]=date.split('-').map(Number);if(y<1900||Date.UTC(y,mo-1,d)>Date.now()){err('اختر تاريخ ميلاد صحيحًا ابتداءً من عام 1900.');return;}if(known&&(!time||!selected?.zone)){err('أدخل وقت الميلاد واختر مدينة من القائمة، أو اختر أن وقت الميلاد غير معروف.');return;}const btn=$('vg-submit');btn.disabled=true;btn.textContent='جاري الحساب…';try{await new Promise(r=>setTimeout(r,30));const [hh,mm]=time.split(':').map(Number),utcMs=known?Astro.localToUtcMs(y,mo,d,hh,mm,selected.zone,'reject'):null;chart=G.compute({Astro:window.Astro,utcMs,lat:selected?.lat,lon:selected?.lon,known});meta={name:name.value.trim(),date,time:known?time:'وقت غير معروف',place:selected?selected.name+'، '+selected.country.name:''};render(chart,meta);form.hidden=true;$('vg-result').hidden=false;$('vg-result-title').scrollIntoView({block:'start'});$('vg-result-title').focus({preventScroll:true});}catch(ex){err(ex?.code==='AMBIGUOUS_LOCAL_TIME'?'هذا الوقت تكرر عند تغيير الساعة؛ تحقق من التوقيت الفعلي لميلادك.':ex?.message||'تعذر الحساب. راجع البيانات.');}finally{btn.disabled=false;btn.textContent='استكشف الأحجار المناسبة وفق التقليد';}});
function toForm(clear){$('vg-result').hidden=true;form.hidden=false;err('');if(clear){form.reset();chart=null;meta=null;scope=null;selected=null;scopeView();clearSelection();showList(false);$('vg-clear-place').hidden=true;$('vg-clear-name').hidden=true;$('vg-time').disabled=false;}$('vg-form').scrollIntoView({block:'start'});name.focus({preventScroll:true});}
$('vg-edit').addEventListener('click',()=>toForm(false));$('vg-new').addEventListener('click',()=>toForm(true));
})();