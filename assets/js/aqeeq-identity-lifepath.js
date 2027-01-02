/* Aqeeq: independent extended numerology details in the existing Life Path result.
 * Reads the original successful result and never mutates its calculation or prose.
 */
(function(){
 'use strict';
 if(!/^\/(?:life-path|life-path-compatibility|name-numerology)\/?$/.test(location.pathname))return;
 const grouped=/^\/life-path\/?$/.test(location.pathname);
 const $=(s,r=document)=>r.querySelector(s),qsa=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const number=x=>x&&x.value!==null&&x.value!==undefined?String(x.value):'—';
 const date=v=>'<bdi dir="ltr">'+esc(v)+'</bdi>';
 const desc={
  attitude:'هذا الرقم يصف طريقة الدخول في المواقف الجديدة، وهو حاصل جمع يوم الميلاد وشهره ثم الاختزال إلى خانة واحدة.',
  periods:'ثلاثة أدوار زمنية مستقلة، من شهر الميلاد ويومه وسنته. الأولى تستمر 36 ناقص جذر مسار الحياة، والثانية 27 عامًا، والثالثة بقية العمر. ليست القمم الأربع.',
  grid:'كل خانة تُظهر تكرار رقمها في تاريخ الميلاد. لا تدخل الأصفار في الخانات؛ هندسة المربع الصيني ليست هي نفسها هندسة مخطط فيليبس.',
  passion:'القيم الأكثر تكرارًا في حروف اسم الميلاد. عند التعادل تظهر جميعها ولا نختار واحدة بالحدس.',
  lessons:'القيم من 1 إلى 9 التي لا تظهر في حروف الاسم اللاتيني. هذه ليست الديون الكرمية، ولا تعني غياب صفة في الواقع.',
  balance:'مجموع قيم الحروف الأولى من كلمات الاسم الكامل، ثم الاختزال إلى رقم واحد.',
  self:'عدد القيم المختلفة الموجودة فعلًا في حروف الاسم من أصل التسع.',
  timing:'كل حرف من اسم الميلاد يشغل عددًا من السنوات يساوي قيمته. يبدأ الحساب من العمر صفر؛ خلاصة الفترة تجمع الحروف السارية في المحاور الثلاثة، من عيد ميلاد إلى عيد ميلاد.',
  pathbridge:'الفرق المطلق بين الجذر المفرد لمسار الحياة وجذر التعبير في الاسم اللاتيني؛ الصفر يعني تساوي الجذرين.',
  soulbridge:'الفرق المطلق بين جذري رغبة الروح والشخصية في الاسم اللاتيني. يُحتسب الصفر إذا تساويا.'
 };
 const captions={physical:'المحور العملي',mental:'المحور الذهني',spiritual:'المحور الداخلي'};
 let enginePromise,observer,host,lastKey='',timer=0,renderToken=0,formSpell='',formName='',asOf='',selectedY=[],currentSpell='';
 function load(src){return new Promise((ok,fail)=>{const script=document.createElement('script');script.src=src;script.onload=ok;script.onerror=()=>fail(Error('تعذر تحميل أداة الأرقام المكملة.'));document.head.append(script);});}
 function engine(){if(window.AqeeqIdentityEngine)return Promise.resolve(window.AqeeqIdentityEngine);
  if(!enginePromise)enginePromise=(async()=>{if(!window.AqeqNameEngine)await load('/name_engine.js');if(!window.AqeqLifePathCore)await load('/assets/js/aqeeq-lifepath-core.js');if(!window.AqeqPinnaclesChallenges)await load('/pinnacles_challenges.js');await load('/assets/js/aqeeq-identity-engine.js?v=identity-20270102-full');return window.AqeeqIdentityEngine})().catch(e=>{enginePromise=null;throw e});return enginePromise;
 }
 function css(){if($('#aq-lp-identity-style'))return;const x=document.createElement('style');x.id='aq-lp-identity-style';x.textContent=`
 #lpresult .aq-lpi{margin:24px 0 16px;padding:0;direction:rtl;font-family:inherit;line-height:1.8;color:#382f2a;max-width:100%;overflow-wrap:anywhere;text-align:right}
 #lpresult .aq-lpi h3{font-size:clamp(19px,4.8vw,25px);color:#63253b;margin:18px 0 5px;font-weight:800}
 #lpresult .aq-lpi.is-grouped{margin:18px 0;padding:0}
 #lpresult .aq-lpi.is-grouped .aq-lpi-reading{box-shadow:none;border:0;border-top:1px solid #e4d8be;border-radius:0;margin:13px 0;padding:8px 0}
 #lpresult .aq-lpi.is-grouped .aq-lpi-header{cursor:auto;padding:6px 0;color:#63253b;font-size:17px}
 #lpresult .aq-lpi.is-grouped .aq-lpi-body{padding:0 0 8px}
 #lpresult .aq-lpi p{margin:9px 0;font-size:14px;line-height:1.9}
 #lpresult .aq-lpi-grid,#lpresult .aq-lpi-quick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0}
 #lpresult .aq-lpi-quick{width:100%;grid-template-columns:repeat(4,minmax(0,1fr));margin:12px 0;color:#432e24}
 #lpresult .aq-lpi-tile{background:#faf7ef;border:1px solid #e3d4b6;border-radius:11px;padding:9px 5px;text-align:center;min-width:0;font-size:12px;line-height:1.5}
 #lpresult .aq-lpi-tile b{display:block;color:#6b263d;font-size:20px;line-height:1.5}
 #lpresult .aq-lpi-tile small{display:block;color:#65594d;font-size:11px}
 #lpresult .aq-lpi-reading{background:white;border:1px solid #d9c4a0;border-radius:14px;margin:13px 0;scroll-margin-top:130px;box-shadow:0 2px 9px #7f65310d;overflow:hidden}
 #lpresult .aq-lpi-reading>.aq-lpi-header{display:flex;align-items:center;justify-content:space-between;gap:7px;cursor:pointer;padding:14px 12px;font-weight:700;color:#542336;list-style:none;line-height:1.6;font-size:14px;width:100%;border:0;background:none;font-family:inherit;text-align:right;box-sizing:border-box}
 
 #lpresult .aq-lpi-reading>.aq-lpi-header .aq-lpi-show{color:#87622f;border:1px solid #d8bf8b;border-radius:8px;padding:5px 8px;font-size:11px;white-space:nowrap;font-weight:650}
 #lpresult .aq-lpi-reading[data-open=true]>.aq-lpi-header .aq-lpi-show i{display:inline-block;transform:rotate(180deg)}
 #lpresult .aq-lpi-reading>.aq-lpi-header .aq-lpi-sum{display:flex;flex-direction:column;gap:2px;min-width:0}
 #lpresult .aq-lpi-reading>.aq-lpi-header .aq-lpi-sum small{font-size:11px;color:#75634c;font-weight:400}
 #lpresult .aq-lpi-body{padding:0 12px 15px}#lpresult .aq-lpi-body[hidden]{display:none!important}#lpresult .aq-lpi-body:not([hidden]){display:block!important;visibility:visible!important}
 #lpresult .aq-lpi-close,#lpresult .aq-lpi-apply{font:inherit;border:1px solid #c4a46a;color:#63253b;padding:8px 13px;background:white;border-radius:8px;cursor:pointer;display:block;margin:12px auto 0;font-size:13px;font-weight:650}
 #lpresult .aq-lpi-apply{background:#f5ead1}
 #lpresult .aq-lpi-panel{border:1px solid #e4d8be;padding:12px;border-radius:13px;background:#fffdf8;margin:10px 0}
 #lpresult .aq-lpi-panel label{display:block;color:#63253b;font-weight:700;font-size:13px}
 #lpresult .aq-lpi-panel input[type=text],#lpresult .aq-lpi-panel input[type=date]{display:block;box-sizing:border-box;background:#fff;color:#382f2a;border:1px solid #cdb481;border-radius:10px;width:100%;padding:10px;font:inherit;direction:ltr}
 #lpresult .aq-lpi-panel .aq-lpi-y label{display:inline-flex;align-items:center;gap:4px;margin:5px;font-size:12px;font-weight:500}
 #lpresult .aq-lpi-panel .aq-lpi-y input{width:16px;height:16px}
 #lpresult .aq-lpi-squares{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;max-width:290px;margin:12px auto;direction:ltr}
 #lpresult .aq-lpi-square{border:1px solid #d6bf91;border-radius:8px;min-height:58px;padding:5px;text-align:center;background:#fcf8ed}
 #lpresult .aq-lpi-square[data-count="0"]{background:white;border-style:dashed;color:#8c8074}
 #lpresult .aq-lpi-square b{font-size:19px;color:#6b263d;display:block;font-weight:600}
 #lpresult .aq-lpi-square small{color:#65594d;display:block}
 #lpresult .aq-lpi-axis{display:flex;align-items:center;justify-content:space-between;padding:4px 2px;border-bottom:1px solid #eee5d7;gap:4px;font-size:12px}
 #lpresult .aq-lpi-axis span{color:#6b263d}
 #lpresult .aq-lpi-period{display:flex;align-items:center;gap:8px;border-bottom:1px solid #eee5d7;padding:6px;font-size:13px}
 #lpresult .aq-lpi-period b{display:inline-block;border:1px solid #d6bf91;background:#fbf4e7;min-width:38px;padding:3px 5px;border-radius:7px;text-align:center;color:#63253b;font-size:18px}
 #lpresult .aq-lpi-period.is-current{border-radius:8px;background:#eff7ee}
 #lpresult .aq-lpi-chronology{border:1px solid #e4d8be;border-radius:14px;padding:12px;background:#fffdf8;margin:12px 0;max-width:100%;box-sizing:border-box}
 #lpresult .aq-lpi-chronology h4{font-size:17px;line-height:1.5;color:#63253b;margin:0 0 4px}
 #lpresult .aq-lpi-chronology .aq-lpi-timeline-input{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end;margin:10px 0}
 #lpresult .aq-lpi-chronology .aq-lpi-timeline-input label{display:block;font-weight:700;color:#63253b;font-size:13px}
 #lpresult .aq-lpi-chronology .aq-lpi-timeline-input input{font:inherit;box-sizing:border-box;display:block;direction:ltr;width:100%;min-width:0;background:white;color:#382f2a;border:1px solid #cdb481;border-radius:10px;padding:9px 5px}
 #lpresult .aq-lpi-chronology .aq-lpi-timeline-input .aq-lpi-apply{margin:0;white-space:normal;text-align:center;padding:10px 8px}
 #lpresult .aq-lpi-chronology .aq-lpi-timeline-reset{font:inherit;font-size:13px;color:#63253b;border:0;background:none;padding:3px 0;text-decoration:underline;cursor:pointer}
 #lpresult .aq-lpi-timeline-bands{list-style:none;margin:10px 0;padding:0;display:grid;gap:8px}
 #lpresult .aq-lpi-timeline-band{background:white;border:1px solid #e4d8be;border-radius:10px;padding:8px;min-width:0;font-size:12px;line-height:1.7}
 #lpresult .aq-lpi-timeline-band[aria-current=step]{border:2px solid #52866a;background:#eff7ee}
 #lpresult .aq-lpi-timeline-band strong{color:#63253b;font-size:14px}
 #lpresult .aq-lpi-timeline-band .aq-lpi-timeline-date{display:block;font-size:12px;color:#65594d}
 #lpresult .aq-lpi-timeline-band .aq-lpi-timeline-current{color:#356a4e;font-weight:800;font-size:12px}
 #lpresult .aq-lpi-timeline-values{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:7px 0 0}
 #lpresult .aq-lpi-timeline-values .aq-lpi-tile{padding:5px 3px;min-width:0}
 #lpresult .aq-lpi-timeline-values .aq-lpi-tile b{font-size:17px}
 #lpresult .aq-lpi-timeline-name{border-top:1px solid #e4d8be;margin-top:12px;padding-top:8px}
 @media(max-width:380px){#lpresult .aq-lpi-chronology{padding:8px} #lpresult .aq-lpi-timeline-band{padding:6px} #lpresult .aq-lpi-timeline-values .aq-lpi-tile{font-size:11px}}
 #lpresult .aq-lpi-link{color:#63253b;font-weight:700;display:inline-block;margin:10px 0}
 #lpresult .aq-lpi-warning{color:#7c2842;background:#fff8e9;border:1px solid #e9d4a8;padding:9px;border-radius:8px;font-size:13px}
 @media(max-width:380px){#lpresult .aq-lpi-quick{grid-template-columns:repeat(2,minmax(0,1fr))}}
 `;document.head.append(x);}
 const tile=(label,value,sub='')=>'<div class="aq-lpi-tile"><b>'+esc(value)+'</b><span>'+esc(label)+'</span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div>';
 const tiles=(...rows)=>'<div class="aq-lpi-grid">'+rows.map(r=>tile(...r)).join('')+'</div>';
 // The chronology is presentation only: compose existing profile intervals without
 // calculating new numerology values. Calendar dates follow the identity engine's
 // Feb-29→Feb-28 rule for an anniversary in a non-leap year.
 function chronology(a){
  const b=a.birth,pc=b.personalCycles,time=a.timing;
  const [birthYear,month,day]=b.birthDate.split('-').map(Number);
  const birthdayAt=age=>{const y=birthYear+age,d=month===2&&day===29&&!(y%4===0&&(y%100!==0||y%400===0))?28:day;return String(y).padStart(4,'0')+'-'+String(month).padStart(2,'0')+'-'+String(d).padStart(2,'0');};
  const inside=(age,start,end)=>age>=start&&(end===null||age<end);
  const at=(items,age,interval)=>items.find(item=>{const t=interval(item);return inside(age,t.startAge,t.endAgeExclusive)});
  const boundaries=[...new Set([...b.pinnacles.map(p=>p.period.startAge),...b.challenges.map(c=>c.period.startAge),...b.periodCycles.map(p=>p.startAge)])].sort((x,y)=>x-y);
  const ordinal=['','الأولى','الثانية','الثالثة','الرابعة'];
  const summary='<div class="aq-lpi-timeline-values" data-timeline-personal>'+tile('السنة الشخصية',pc.year.value,pc.year.year)+tile('الشهر الشخصي',pc.month.value,pc.month.calendarMonth+'/'+pc.month.year)+tile('اليوم الشخصي',pc.day.value,pc.day.calendarDay+'/'+pc.month.calendarMonth)+'</div>';
  const rows=boundaries.map((start,i)=>{
   const end=boundaries[i+1]??null,p=at(b.pinnacles,start,x=>x.period),c=at(b.challenges,start,x=>x.period),period=at(b.periodCycles,start,x=>x);
   if(!p||!c||!period)return '';
   const current=b.age!==null&&inside(b.age,start,end),from=birthdayAt(start),to=end===null?null:birthdayAt(end);
   const range=start===0?'من الميلاد إلى ما قبل إتمام '+end+' عامًا':end===null?'من إتمام '+start+' عامًا فصاعدًا':'من إتمام '+start+' إلى ما قبل إتمام '+end+' عامًا';
   return '<li class="aq-lpi-timeline-band" data-start-age="'+start+'" data-end-exclusive="'+(end??'')+'" data-start-date="'+esc(from)+'" data-end-date="'+esc(to??'')+'" data-pinnacle="'+p.value+'" data-challenge="'+c.value+'" data-period-cycle="'+period.value+'"'+(current?' aria-current="step"':'')+'><strong>'+esc(range)+'</strong>'+(current?' <span class="aq-lpi-timeline-current">· المرحلة عند التاريخ المختار</span>':'')+'<span class="aq-lpi-timeline-date">'+date(from)+(to?' — إلى ما قبل '+date(to):' — بقية الحياة')+'</span><div class="aq-lpi-timeline-values">'+tile('القمة '+ordinal[p.index],p.value)+tile('التحدي '+ordinal[c.index],c.value)+tile('الدورة '+ordinal[period.index],period.value)+'</div></li>';
  }).join('');
  let name='<p>يمكنك إدخال تهجئة اسم الميلاد اللاتينية في تبويب بصمة الاسم لإظهار الحروف السارية وجوهر الفترة هنا. لا نُقدّرها من الاسم العربي.</p>';
  if(time?.transits){
   const t=Object.entries(time.transits).filter(([,v])=>v);
   name='<p>عبور الاسم عند هذا العمر '+(time.essence?'· رقم الجوهر '+number(time.essence):'· الجوهر غير مكتمل')+'</p>'+tiles(...t.map(([k,v])=>[captions[k],v.letter+' · '+v.value]));
   if(time.mentalSpiritualShared)name+='<p>لعدم وجود اسم أوسط، يعرض الاسم الأخير المحورين الذهني والداخلي.</p>';
   if(time.dates)name+='<p>فترة عيد الميلاد: '+date(time.dates.startDate)+' إلى ما قبل '+date(time.dates.endDateExclusive)+'</p>';
  }
  const panel=document.createElement('section');panel.className='aq-lpi-chronology';panel.dataset.timelineDate=b.asOf;
  const ageText=b.age===null?'التاريخ يسبق الميلاد':'العمر المكتمل: '+b.age+' عامًا';
  panel.innerHTML='<h4>الخط الزمني الموحد لمسار الحياة</h4><p>القمة والتحدي ودورة الحياة في كل مرحلة من الميلاد، مع إبراز المرحلة عند تاريخ الاستكشاف. لا تغيّر هذه الخلاصة حسابات الأرقام أو قراءاتها.</p><div class="aq-lpi-timeline-input"><label for="aq-lpi-timeline-asof">تاريخ الاستكشاف<input id="aq-lpi-timeline-asof" type="date" required min="'+esc(b.birthDate)+'" max="2100-12-31" value="'+esc(b.asOf)+'"></label><button type="button" class="aq-lpi-apply" data-lpi-timeline-apply>اعرض الفترة</button></div><button type="button" class="aq-lpi-timeline-reset" data-lpi-timeline-today>العودة إلى اليوم</button><p><strong>'+esc(ageText)+'</strong> · '+date(b.asOf)+'</p>'+summary+'<p>الأرقام الشخصية تتبع التاريخ التقويمي المختار. أما القمم والتحديات والدورات فتتغير عند إتمام عمر الانتقال.</p><ol class="aq-lpi-timeline-bands" aria-label="المراحل العمرية المرتبة">'+rows+'</ol><p>يُعرض التحدي بجوار القمة للتنظيم، وقد يمتد أثر التحدي الثالث (الرئيسي) خارج مرحلته. تاريخ 29 فبراير يُعامل كـ28 فبراير في غير السنة الكبيسة.</p><div class="aq-lpi-timeline-name" data-timeline-name><h4>عبور حروف الاسم عند التاريخ المختار</h4>'+name+'</div>';
  return panel;
 }
 function card(id,title,val,body){if(grouped)return '<section class="aq-lpi-reading" data-lpi-section="'+id+'"><h4 class="aq-lpi-header"><span class="aq-lpi-sum">'+esc(title)+'<small>'+esc(val)+'</small></span></h4><div class="aq-lpi-body"><p>'+esc(desc[id])+'</p>'+body+'</div></section>';return '<section class="aq-lpi-reading" data-lpi-section="'+id+'" data-open="false"><button type="button" class="aq-lpi-header" aria-expanded="false" aria-controls="aq-lpi-body-'+id+'"><span class="aq-lpi-sum">'+esc(title)+'<small>'+esc(val)+'</small></span><span class="aq-lpi-show">عرض التفاصيل <i aria-hidden="true">⌄</i></span></button><div class="aq-lpi-body" id="aq-lpi-body-'+id+'" hidden><p>'+esc(desc[id])+'</p>'+body+'<button type="button" class="aq-lpi-close">إغلاق التبويب</button></div></section>';}
 const unavailable='<p class="aq-lpi-warning">تحتاج هذه القراءة إلى تهجئة اسم الميلاد باللاتينية. لا نُخمّنها من الكتابة العربية.</p>';
 function grid(x,label){return '<h4>'+esc(label)+'</h4><div class="aq-lpi-squares" role="group" aria-label="'+esc(label)+'">'+x.cells.map(c=>'<div class="aq-lpi-square" data-count="'+c.count+'" data-number="'+c.number+'"><b>'+c.number+'</b><small>'+ (c.count?c.count+' مرة':'فارغة')+'</small></div>').join('')+'</div><p>المحاور:</p>'+x.axes.map(a=>'<div class="aq-lpi-axis" data-axis="'+a.id+'"><bdi dir="ltr">'+a.numbers.join(' · ')+'</bdi><span>'+({full:'مكتمل',empty:'فارغ',partial:'جزئي'}[a.status])+' · '+a.represented+'/3</span></div>').join('');}
function readingLibrary(){
 if(window.AqeeqIdentityReadings)return Promise.resolve(window.AqeeqIdentityReadings);
 if(!window.__aqeeqIdentityReadingsPromise)window.__aqeeqIdentityReadingsPromise=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='/assets/js/aqeeq-identity-readings.js?v='+(grouped?'20270102-latin-core':'20261224-depth2');
  s.onload=()=>window.AqeeqIdentityReadings?resolve(window.AqeeqIdentityReadings):reject(Error('reading library'));
  s.onerror=()=>{window.__aqeeqIdentityReadingsPromise=null;s.remove();reject(Error('reading library'));};document.head.append(s);
 });
 return window.__aqeeqIdentityReadingsPromise;
}
 function readLifePath(item){
  const section=item.closest('.aq-lpi');if(!section?.__aqIdentityProfile||!item.isConnected||item.dataset.deepReading)return;
  item.dataset.deepReading='loading';readingLibrary().then(r=>{if(!item.isConnected)return;const list=r.forLifePath(item.dataset.lpiSection||'latinCore',section.__aqIdentityProfile);if(list.length){const s=document.createElement('section');s.className='aq-identity-reading';s.setAttribute('aria-label','قراءة موسعة');s.innerHTML=r.html(list);const close=item.querySelector('.aq-lpi-close');if(close)close.before(s);else (item.querySelector('.aq-lpi-body')||item).append(s);}item.dataset.deepReading='ready';}).catch(()=>{delete item.dataset.deepReading;});
 }
 function mk(a,err='',opened=[]){
  const b=a.birth,profile=a.names.birth,n=profile&&profile.latin,time=a.timing,bridge=a.bridges,period=b.periodCycles,cur=period.find(x=>x.isCurrent),asof=b.asOf;
  let out='<h3>'+ (grouped?'الأرقام الفيثاغورية لاسم الميلاد':'الأرقام المكملة لخريطة مسارك')+'</h3><p>'+ (grouped?'هذه الطبقة من التهجئة اللاتينية المكتوبة للاسم، منفصلة عن القراءة العربية السابقة.':'تفاصيل مستقلة من تاريخ الميلاد واسم الميلاد، بجانب القراءات الأساسية دون استبدالها.')+'</p>';
  if(!grouped)out+=tiles(['رقم التوجه',number(b.attitude)],['دورتك العمرية الحالية',cur?cur.value:'—',cur?'الدورة '+cur.index:'لا توجد دورة حالية']);
  if(err)out+='<p class="aq-lpi-warning" role="alert">'+esc(err)+'</p>';
  if(profile){
   out+='<div class="aq-lpi-panel"><strong>اسم الميلاد: '+esc(profile.original)+'</strong>';
   if(profile.abjad){out+='<p>حساب الجُمّل الشرقي: <b data-lpi-abjad>'+profile.abjad.total+'</b> · '+profile.abjad.letters.map(l=>esc(l.letter)+': '+l.value).join('، ')+'</p><p>هذا مجموع الحروف العربية الأصلي؛ لا يطابق بالضرورة نظام عقيق الدوري القديم أو القراءة اللاتينية.</p>';}
   out+='<label for="aq-lpi-latin-result">التهجئة اللاتينية لاسم الميلاد (اختيارية وقابلة للتعديل)</label><input id="aq-lpi-latin-result" type="text" maxlength="110" autocomplete="off" dir="ltr" value="'+esc(formSpell||n?.spelling||'')+'" placeholder="e.g. AHMAD ALI HASAN"><div class="aq-lpi-y" aria-label="حروف Y المتحركة"></div><button type="button" class="aq-lpi-apply" data-lpi-latin-apply>حساب الأرقام المكملة للاسم</button>';
   out+='<p>الحروف المتحركة A E I O U، وحرف W ساكن في القاعدة المعتمدة هنا. حرف Y ساكن افتراضيًا ما لم تحدد أنه متحرك في نطق اسمك. نستخدم اختيارك للحروف اللاتينية فقط. أي تغيير هنا لا يغيّر القراءة القديمة أو اسم الميلاد الذي أدخلته.</p></div>';
  }else out+='<p class="aq-lpi-warning">لم تدخل اسم الميلاد. يمكنك قراءة أرقام التاريخ بالكامل، وإضافة الاسم من تعديل البيانات لإكمال بقية الأرقام.</p>';
  if(grouped&&n){
    const trace=x=>x?.value==null?'غير متاح':x.steps.join(' ← ');
    const numberInfo=(title,x,explanation)=>'<div class="aq-lpi-panel"><strong>'+esc(title)+'</strong> · <bdi dir="ltr">'+esc(trace(x))+'</bdi><p>'+esc(explanation)+'</p></div>';
    const l=n.specialLetters||{},famil=n.familyName,rt=a.rationalThought;
    const topics={physical:'التعامل مع العمل والتنفيذ والعالم الملموس.',mental:'التفكير والمعلومات وصياغة الأفكار.',emotional:'الاستجابات الشعورية والتواصل معها.',intuitive:'التخيل والانطباعات التي تحتاج إلى مراجعة.'};
    const titles={physical:'المستوى العملي',mental:'المستوى الذهني',emotional:'المستوى العاطفي',intuitive:'المستوى الحدسي'};
    out+='<section class="aq-lpi-core-name" data-lpi-core><h4>طريقة الحساب والأرقام الأساسية</h4><p>جدول الحروف: A J S = 1، B K T = 2، C L U = 3، D M V = 4، E N W = 5، F O X = 6، G P Y = 7، H Q Z = 8، I R = 9. نحفظ الأعداد 11 و22 و33 للأرقام الأساسية عند ظهورها أثناء الاختزال. لا نعامل 44–99 كأعداد سيدة في هذا المنهج.</p>';
    out+=numberInfo('رقم التعبير (المصير)',n.expression,'مجموع جميع حروف الاسم الكامل؛ يُقرأ كإمكانات وأسلوب توظيفها.');
    out+=numberInfo('رقم رغبة الروح',n.soulUrge,'مجموع الحروف المتحركة؛ يُقرأ كدوافعك واحتياجاتك الداخلية.');
    out+=numberInfo('رقم الشخصية الظاهرة',n.personality,'مجموع الحروف الساكنة؛ يُقرأ كانطباع أول لا حكم على حقيقتك.');
    out+=numberInfo('رقم النضج بالتهجئة اللاتينية',a.maturity.latinBirth,'مسار الحياة + التعبير؛ يُقرأ كمحور للتكامل مع الخبرة، ولا يبدأ في تاريخ ثابت.');
    out+='<p>عند اختلاف القيمة اللاتينية عن الرقم المحسوب سابقًا، يظهر تفسيرها المخصص بالأسفل. إذا تساوت القيمة لا نكرر تفسير الرقم.</p>';
    out+='<p>توضح الأسهم المجموع قبل الاختزال ومساره؛ الأعداد المركبة تعرض أصل الحساب، وليس فرقًا مثبتًا في مصير شخصين لهما الرقم نفسه.</p>';
    if(a.latinKarmicDebts?.length){const names={expression:'التعبير',soulUrge:'رغبة الروح',personality:'الشخصية'};out+='<p>مرّ اختزال الاسم بالأعداد التي تسمّيها المدرسة ديونًا كرمية: '+a.latinKarmicDebts.map(d=>esc(names[d.field]+' '+d.debt)).join('، ')+'. هذا وصف لتسلسل حسابي، مختلف عن القيم المفقودة.</p>';}
    out+='<h4>بصمة الحروف وطريقة اتخاذ القرار</h4><p>في الاسم الأول، الحرف الأول يصف مدخلًا لتأمل البدايات، والحرف الأخير طريقة إتمام ما بدأته، وأول حرف متحرك جانبًا داخليًا من التفاعل. ليست هذه قياسات للمواهب.</p>'+tiles(['حجر البداية',l.cornerstone?l.cornerstone.letter+' · '+l.cornerstone.value:'—'],['حجر الختام',l.capstone?l.capstone.letter+' · '+l.capstone.value:'—'],['أول حرف متحرك',l.firstVowel?l.firstVowel.letter+' · '+l.firstVowel.value:'—'],['رقم التفكير المنطقي',number(rt),rt?'مجموع الاسم الأول '+n.firstNameTotal+' + يوم الميلاد '+b.birthday.day:'غير متاح']);
    out+='<p>رقم التفكير المنطقي يطرح سؤالًا عن كيفية تحليل المواقف وحل المشكلات. نحسب مجموع الاسم الأول مع يوم الميلاد ونختزل إلى جذر واحد، بلا أعداد سيدة وفق دليل الحساب المعتمد هنا.</p>';
    if(famil)out+=numberInfo('مجموع اسم العائلة',famil,'مجموع حروف آخر جزء من اسم الميلاد. يُعرض كتفصيل من الاسم، وليس حكمًا على صفات موروثة أو سلوك الأسرة.');
    out+='<h4>مستويات التعبير الأربعة</h4><p>تصنيف مستقل للحروف نفسها وفق جدول ديكوز، لا تصنيف لتاريخ الميلاد. نعرض عدد الحروف في كل مستوى ومجموع قيمها ثم الاختزال؛ غياب حروف في مستوى لا يدل على غياب القدرة في الواقع.</p>';
    for(const [key,plane] of Object.entries(n.planes||{})){out+='<div class="aq-lpi-panel"><strong>'+titles[key]+'</strong><p>'+topics[key]+'</p>'+tiles(['عدد الحروف',plane.letterCount],['مسار الاختزال',trace(plane)])+'<p dir="ltr">'+esc(plane.letters.map(l=>l.letter).join(' · ')||'—')+'</p></div>';}
    // Use each number in its actual chart role. This is not a fixed pair score.
    const themes={1:'المبادرة والاستقلال',2:'التعاون والإصغاء',3:'التعبير والابتكار',4:'التنظيم والبناء',5:'التجربة والتكيف',6:'الرعاية والمسؤولية',7:'التأمل والتحليل',8:'الإدارة والإنجاز',9:'الرؤية الواسعة والخدمة'};
    const theme=x=>x?.root==null?'غير متاح':themes[x.root]||'غير متاح';
    const relation=(a,b,role)=>a?.root==null||b?.root==null?'أكمل البيانات للمقارنة.':a.root===b.root?'الجذران متساويان؛ يتكرر موضوع '+theme(a)+' في '+role+'، لكن لكل رقم وظيفته ولا يعني تساويهما أن السلوك واحد.':'يظهر موضوع '+theme(a)+' بجوار '+theme(b)+' في '+role+'. لا يلزم وجود صدام؛ ابحث عن موقف تحتاج فيه إلى الميزتين معًا.';
    const current=(()=>{try{return currentSpell?window.AqeeqIdentityEngine.latinProfile(currentSpell):null;}catch{return null;}})();
    out+='<div class="aq-lpi-panel"><h4>رقم التعبير الثانوي · اسمك المتداول</h4><p>اكتب الاسم الذي تستخدمه الآن بحروف لاتينية، مع الاسم الأخير. نحسب التعبير بالطريقة نفسها ولا نستبدل اسم الميلاد أو دورته الزمنية.</p><label for="aq-lpi-current-name">الاسم الحالي باللاتينية (اختياري)</label><input id="aq-lpi-current-name" type="text" maxlength="110" autocomplete="off" value="'+esc(currentSpell)+'" placeholder="e.g. AHMAD HASAN"><button type="button" class="aq-lpi-apply" data-lpi-current-apply>قارن باسمي عند الميلاد</button><div aria-live="polite">'+(current?tiles(['تعبير الميلاد',number(n.expression)],['التعبير الثانوي',trace(current.expression)],['فرق الجذر',Math.abs(current.expression.root-n.expression.root)])+(current.expression.root===n.expression.root?'<p>الجذر نفسه في الكتابتين؛ لا يعني هذا أن الاسم الجديد مطابق للميلادي.</p>':'<p>تغير الجذر، ويمكنك تأمل الفرق بين استخدامات الاسمين دون اختيار اسم على أساس الحظ.</p>'):currentSpell?'<p class="aq-lpi-warning">اكتب التهجئة اللاتينية من A إلى Z.</p>':'')+'</div></div>';
    const counts=Array.from({length:9},(_,i)=>{const k=i+1,dateCount=b.birthGrid.digitCounts[k],nameCount=n.frequency[k];return {k,dateCount,nameCount,total:dateCount+nameCount};});
    const max=Math.max(...counts.map(r=>r.total));
    out+='<section data-lpi-cross-frequency><h4>تقاطع التكرار في التاريخ والاسم</h4><p>تجميع وصفي إضافي: نعرض تكرار القيمة في حروف الاسم وتكرار رقم التاريخ كلًا على حدة، ثم المجموع. ليس مؤشرًا فيثاغوريًا أساسيًا ولا قياسًا للقوة أو الضعف الشخصي.</p>'+counts.map(r=>'<div class="aq-lpi-axis"><strong>'+r.k+'</strong><span>التاريخ '+r.dateCount+' · الاسم '+r.nameCount+' · المجموع '+r.total+'</span></div>').join('')+'<p>الأكثر تكرارًا: '+counts.filter(r=>r.total===max).map(r=>r.k).join('، ')+'؛ الغائب من المصدرين: '+(counts.filter(r=>r.total===0).map(r=>r.k).join('، ')||'لا يوجد')+'.</p></section>';
    out+='<h4>تقاطع الأرقام الرئيسية</h4><p>هذه مقارنة بين الأدوار لا بين درجات الحظ أو الذكاء. تُعرض الفروق الحسابية في الجسرين أدناه، بلا نسبة توافق حتمية.</p><div class="aq-lpi-panel"><strong>مسار الحياة والتعبير</strong><p>'+esc(relation(b.lifePath,n.expression,'الاتجاه والقدرة'))+'</p><p>اسأل: كيف توظف قدراتك في هدف تخدم به اتجاهك الشخصي، بدل اختيار الهدف لمجرد أنك تجيد مهارة؟</p></div><div class="aq-lpi-panel"><strong>رغبة الروح والشخصية</strong><p>'+esc(relation(n.soulUrge,n.personality,'الدافع الداخلي والواجهة'))+'</p><p>اسأل: هل الطريقة التي تقدم بها نفسك توصل احتياجك الحقيقي، أم تحتاج إلى التعبير عنه بصورة أوضح؟</p></div><div class="aq-lpi-panel"><strong>يوم الميلاد ومسار الحياة</strong><p>'+esc(relation(b.birthday,b.lifePath,'الموهبة المكملة واتجاه الرحلة'))+'</p><p>اسأل: أين تستطيع استخدام مهارة صغيرة ومتكررة لتقترب من الهدف العام؟</p></div>'+tiles(['مسار الحياة',number(b.lifePath)],['يوم الميلاد الأصلي',b.birthday.day],['التعبير',number(n.expression)],['رغبة الروح',number(n.soulUrge)],['الشخصية الظاهرة',number(n.personality)])+'</section>';
  }
  out+=card('attitude','رقم التوجه (الانطباع ورد الفعل)',number(b.attitude),tiles(['المجموع قبل الاختزال',b.attitude.rawTotal],['رقم التوجه',number(b.attitude)]));
  out+=card('periods','دورات الحياة الثلاث',period.map(p=>p.value).join(' / '),period.map(p=>'<div class="aq-lpi-period'+(p.isCurrent?' is-current':'')+'" data-period="'+p.index+'"><b>'+p.value+'</b><span>الدورة '+p.index+' · العمر '+p.startAge+' إلى '+(p.endAge==null?'بقية الحياة':p.endAge)+(p.isCurrent?' · الحالية':'')+'</span></div>').join(''));
  out+=card('grid','شبكة أرقام الميلاد والمحاور','9 خانات · مدرستان',grid(b.birthGrid.phillips,'مخطط فيليبس · الذهن والعاطفة والعمل')+grid(b.birthGrid.loShu,'مربع لو شو الصيني · ترتيب هندسي مستقل'));
  out+=card('passion','الشغف الخفي',n?n.hiddenPassion.join(' / '):'غير متاح',n?tiles(...n.hiddenPassion.map(k=>['قيمة متكررة',k,n.frequency[k]+' حروف'])):unavailable);
  out+=card('lessons','الدروس الكرمية (القيم غير الممثلة)',n?(n.karmicLessons.join(' / ')||'كل القيم ممثلة'):'غير متاح',n?(n.karmicLessons.length?tiles(...n.karmicLessons.map(k=>['قيمة غير ممثلة',k])):'<p>كل القيم من 1 إلى 9 موجودة في الحروف المكتوبة.</p>'):unavailable);
  out+=card('balance','رقم التوازن',n?number(n.balance):'غير متاح',n?tiles(['الحروف الأولى',n.balance.initials.map(l=>l.letter).join(' · ')],['المجموع',n.balance.rawTotal],['رقم التوازن',number(n.balance)]):unavailable);
  out+=card('self','رقم الذات اللاواعية',n?String(n.subconsciousSelf):'غير متاح',n?tiles(['القيم الممثلة',n.subconsciousSelf+' / 9'],['القيم غير الممثلة',n.karmicLessons.length]):unavailable);
  let timing='<div class="aq-lpi-panel"><label for="aq-lpi-asof">تاريخ استكشاف الدورة</label><input id="aq-lpi-asof" type="date" min="'+esc(b.birthDate)+'" max="2100-12-31" value="'+esc(asof)+'"><button type="button" class="aq-lpi-apply" data-lpi-timing-apply>اعرض الفترة</button></div>';
  if(time?.transits){timing+='<p>العمر المكتمل: '+time.age+' · '+date(time.dates.startDate)+' إلى '+date(time.dates.endDateExclusive)+' (بداية الفترة التالية)</p>'+tiles(...Object.entries(time.transits).filter(([,v])=>v).map(([k,v])=>[captions[k],v.letter+' · '+v.value,'العمر '+v.startAge+'–'+v.endAge]));
    if(time.mentalSpiritualShared)timing+='<p>لعدم وجود اسم أوسط، يعمل الاسم الأخير للمحورين الذهني والداخلي.</p>';
    if(time.essence){timing+=tiles(['جوهر السنة قبل الاختزال',time.essence.rawTotal],['رقم الجوهر',time.essence.value]);timing+='<h4>فترات عيد الميلاد المتقاطعة مع السنة المختارة</h4>'+time.calendarYearEssence.map(r=>'<div class="aq-lpi-period"><b>'+number(r.essence)+'</b><span>'+date(r.startDate)+' إلى '+date(r.endDateExclusive)+'</span></div>').join('');}else timing+='<p class="aq-lpi-warning">أكمل اسم الميلاد الأول والأخير للحصول على جوهر الفترة كاملًا.</p>';
  }else timing+=time?.status==='future_birth'?'<p class="aq-lpi-warning">هذا التاريخ يسبق الميلاد؛ لا يوجد عمر مكتمل.</p>':unavailable;
  out+=card('timing','عبور حروف الاسم وجوهر السنة',time?.essence?'الجوهر '+number(time.essence):'غير متاح',timing);
  out+=card('pathbridge','جسر مسار الحياة والتعبير',bridge.lifePathExpression?number(bridge.lifePathExpression):'غير متاح',bridge.lifePathExpression?tiles(['مسار الحياة (الجذر)',b.lifePath.root],['التعبير (الجذر)',n.expression.root],['رقم الجسر',bridge.lifePathExpression.value]):unavailable);
  out+=card('soulbridge','جسر رغبة الروح والشخصية',bridge.soulPersonality?number(bridge.soulPersonality):'غير متاح',bridge.soulPersonality?tiles(['رغبة الروح (الجذر)',n.soulUrge.root],['الشخصية (الجذر)',n.personality.root],['رقم الجسر',bridge.soulPersonality.value]):n?'<p>يلزم وجود حروف متحركة وساكنة في التهجئة المكتوبة.</p>':unavailable);
  out+='<a class="aq-lpi-link" href="/name-identity/">هندسة الاسم والهوية: مقارنة الاسم الأصلي والحالي والأسماء المقترحة</a>';
  const section=document.createElement('section');section.id='aq-lpi-results';section.className=grouped?'aq-lpi is-grouped':'aq-lpi';section.innerHTML=out;section.__aqIdentityProfile=a;
  qsa('[data-lpi-section]',section).forEach(el=>{if(opened.includes(el.dataset.lpiSection))setOpen(el,true)});
  return section;
 }
 function yChoices(section){const input=$('#aq-lpi-latin-result',section),target=$('.aq-lpi-y',section);if(!input||!target)return;const chars=input.value.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().replace(/[^A-Z]/g,'').split('');target.replaceChildren();chars.forEach((ch,i)=>{if(ch!=='Y')return;const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=i;c.checked=selectedY.includes(i);l.append(c,document.createTextNode('Y في الحرف '+(i+1)+' متحرك'));target.append(l);});}
 function setOpen(item,open){item.dataset.open=String(open);item.querySelector('.aq-lpi-header').setAttribute('aria-expanded',String(open));item.querySelector('.aq-lpi-body').hidden=!open;if(open)readLifePath(item);}
 function readGrouped(){if(!grouped)return;for(const x of qsa('.aq-lpi.is-grouped',host)){if(x.closest('.aqm-acc-item')?.classList.contains('open'))qsa('[data-lpi-section],[data-lpi-core]',x).forEach(readLifePath);}}
 function wire(section){if(!grouped)qsa('[data-lpi-section][data-open="true"]',section).forEach(readLifePath);yChoices(section);const input=$('#aq-lpi-latin-result',section);if(input)input.addEventListener('input',()=>{selectedY=[];yChoices(section)});
  section.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.matches('.aq-lpi-close')){const d=b.closest('[data-lpi-section]');setOpen(d,false);d.querySelector('.aq-lpi-header').focus({preventScroll:true});return;}
   if(b.matches('[data-lpi-latin-apply]')){formSpell=$('#aq-lpi-latin-result',section).value.trim();selectedY=qsa('.aq-lpi-y input:checked',section).map(x=>Number(x.value));lastKey='';schedule();}
   if(b.matches('[data-lpi-current-apply]')){currentSpell=$('#aq-lpi-current-name',section).value.trim();lastKey='';schedule();}
   if(b.matches('[data-lpi-timing-apply]')){asOf=$('#aq-lpi-asof',section).value||'';lastKey='';schedule();}
   if(b.matches('[data-lpi-timeline-apply]')){const input=$('#aq-lpi-timeline-asof',section);if(!input||!input.reportValidity())return;asOf=input.value;lastKey='';schedule();}
   if(b.matches('[data-lpi-timeline-today]')){asOf='';lastKey='';schedule();}
  });
 }
 function quick(a){const b=a.birth,foot=$('.lpt-foot',host);if(!foot)return;let old=$('.aq-lpi-quick',foot);const key=b.birthDate;if(old?.dataset.key===key)return;
  if(old)old.remove();const q=document.createElement('div');q.className='aq-lpi-quick';q.dataset.key=key;q.setAttribute('aria-label','رقم التوجه ودورات الحياة الثلاث');q.innerHTML=tile('رقم التوجه',b.attitude.value)+b.periodCycles.map(p=>tile('الدورة '+p.index,p.value,p.startAge+'–'+(p.endAge===null?'…':p.endAge))).join('');foot.append(q);}
 async function run(){
  if(!host||host.hidden||!$('.numbadge',host)){lastKey='';for(const id of ['aq-lpi-results','aq-lpi-date-results','aq-lpi-cycle-results','aq-lpi-grid-results'])$('#'+id,host||document)?.remove();return;}
  const dob=$('#lp-date')?.value,name=$('#lp-name')?.value.trim()||'';if(!dob)return;
  if(name!==formName){formName=name;formSpell='';currentSpell='';selectedY=[];}
  const key=[dob,name,formSpell,asOf,selectedY.join(','),currentSpell].join('|'),old=$('#aq-lpi-results',host);
  const nameBox=grouped?qsa('[data-aq-life-inline] .aqm-acc-item',host).find(x=>x.dataset.aqLifeKey==='t:name')?.querySelector('.aqm-acc-body'):null;
  const dateBox=grouped?$('.aqm-acc-item[data-aq-life-group="date:basic"] .aqm-acc-body',host):null;
  const cycleBox=grouped?$('.aqm-acc-item[data-aq-life-group="date:cycles"] .aqm-acc-body',host):null;
  const gridBox=grouped?$('.aqm-acc-item[data-aq-life-group="date:grid"] .aqm-acc-body',host):null;
  if(grouped&&(!nameBox||!dateBox||!cycleBox||!gridBox))return;
  if(key===lastKey&&old&&(!grouped||($('#aq-lpi-date-results',dateBox)&&$('#aq-lpi-cycle-results',cycleBox)&&$('#aq-lpi-grid-results',gridBox)))){readGrouped();if(!$('.aq-lpi-quick',host)&&window.AqeeqIdentityEngine){try{quick(window.AqeeqIdentityEngine.analyze({birthDate:dob,asOf:asOf||undefined}));}catch{}}return;}
  const token=++renderToken;lastKey=key;
  try{
   const E=await engine();if(token!==renderToken||host.hidden||$('#lp-date')?.value!==dob||($('#lp-name')?.value.trim()||'')!==name)return;
   let a,err='';try{a=E.analyze({birthDate:dob,birthName:name,latinBirthName:formSpell,yVowels:selectedY,asOf:asOf||undefined});}catch(ex){err=ex.message;try{a=E.analyze({birthDate:dob,asOf:asOf||undefined});}catch{asOf='';a=E.analyze({birthDate:dob});}if(name){try{a.names.birth=E.nameProfile({name});}catch{}}}
   if(!a.birth)return;const oldNow=$('#aq-lpi-results',host),opened=oldNow?qsa('[data-lpi-section][data-open="true"]',oldNow).map(x=>x.dataset.lpiSection):[];
   const section=mk(a,err,opened);
   if(grouped){
     const birthday=a.birth.birthday;
     function datePart(id,topic){const el=document.createElement('section');el.id=id;el.className='aq-lpi is-grouped';el.__aqIdentityProfile=a;const part=qsa('[data-lpi-section]',section).find(x=>x.dataset.lpiSection===topic);if(part)el.append(part);return el;}
     const dateSection=datePart('aq-lpi-date-results','attitude'),cycleSection=datePart('aq-lpi-cycle-results','periods'),gridSection=datePart('aq-lpi-grid-results','grid');
     cycleSection.prepend(chronology(a));
     const raw=document.createElement('p');raw.className='aq-lpi-panel';raw.textContent='يوم الميلاد الأصلي: '+birthday.day+' (من 1 إلى 31) · الاختزال: '+birthday.steps.join(' ← ')+' · الجذر '+birthday.root+'. يظل اليوم الأصلي محفوظًا حتى عند اشتراك يومين في جذر واحد.';dateSection.prepend(raw);
     const cross=$('[data-lpi-cross-frequency]',section);
     if(cross)gridSection.append(cross);else{const note=document.createElement('p');note.textContent='أدخل اسم الميلاد باللاتينية في بصمة الاسم لعرض تقاطع تكرار الاسم والتاريخ بجوار شبكة التاريخ.';gridSection.append(note);}
     // One native accordion per date family; no nested controls or duplicated readings.
     for(const id of ['aq-lpi-date-results','aq-lpi-cycle-results','aq-lpi-grid-results'])$('#'+id,host)?.remove();
     oldNow?.remove();const nest=(box,part)=>{const footer=box.querySelector('[data-aq-matrix-close]')?.parentElement;if(footer?.parentElement===box)footer.before(part);else box.append(part);};
     nest(nameBox,section);nest(dateBox,dateSection);nest(cycleBox,cycleSection);nest(gridBox,gridSection);
     for(const s of [dateSection,cycleSection,gridSection])wire(s);readGrouped();
   }else if(oldNow)oldNow.replaceWith(section);else host.append(section);
   wire(section);quick(a);
  }catch(ex){lastKey='';console.warn('Life Path extended details:',ex.message);}
 }
 function schedule(){clearTimeout(timer);timer=setTimeout(run,90);}
 function boot(){css();host=$('#lpresult');if(!host)return;
  // The old Life Path presentation has delegated accordion/sheet handlers.
  // Own only our own details events at window capture, never the old content.
  window.addEventListener('click',e=>{if(grouped&&e.target.closest?.('#lpresult .aqm-acc-header')){setTimeout(schedule,100);return;}const btn=e.target.closest?.('#aq-lpi-results .aq-lpi-header,#aq-lpi-results .aq-lpi-close');if(!btn||grouped)return;const item=btn.closest('[data-lpi-section]');e.preventDefault();e.stopImmediatePropagation();const open=btn.classList.contains('aq-lpi-header')&&item.dataset.open!=='true';setOpen(item,open);if(!open)item.querySelector('.aq-lpi-header').focus({preventScroll:true});},true);observer=new MutationObserver(schedule);observer.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']});document.addEventListener('submit',e=>{if(e.target.id==='lpform'){asOf='';lastKey='';schedule();}},true);
  document.addEventListener('click',e=>{if(e.target.closest('#lpresult [data-aqrb-action="new"],#lpresult [data-lph="new"]')){formName='';formSpell='';asOf='';selectedY=[];currentSpell='';lastKey='';}},true);
  window.addEventListener('hashchange',schedule);schedule();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();