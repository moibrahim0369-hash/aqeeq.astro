/* Aqeeq: independent extended numerology details in the existing Life Path result.
 * Reads the original successful result and never mutates its calculation or prose.
 */
(function(){
 'use strict';
 if(!/^\/(?:life-path|life-path-compatibility|name-numerology)\/?$/.test(location.pathname))return;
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
 let enginePromise,observer,host,lastKey='',timer=0,renderToken=0,formSpell='',formName='',asOf='',selectedY=[];
 function load(src){return new Promise((ok,fail)=>{const script=document.createElement('script');script.src=src;script.onload=ok;script.onerror=()=>fail(Error('تعذر تحميل أداة الأرقام المكملة.'));document.head.append(script);});}
 function engine(){if(window.AqeeqIdentityEngine)return Promise.resolve(window.AqeeqIdentityEngine);
  if(!enginePromise)enginePromise=(async()=>{if(!window.AqeqNameEngine)await load('/name_engine.js');if(!window.AqeqLifePathCore)await load('/assets/js/aqeeq-lifepath-core.js');if(!window.AqeqPinnaclesChallenges)await load('/pinnacles_challenges.js');await load('/assets/js/aqeeq-identity-engine.js?v=identity-20261224');return window.AqeeqIdentityEngine})().catch(e=>{enginePromise=null;throw e});return enginePromise;
 }
 function css(){if($('#aq-lp-identity-style'))return;const x=document.createElement('style');x.id='aq-lp-identity-style';x.textContent=`
 #lpresult .aq-lpi{margin:24px 0 16px;padding:0;direction:rtl;font-family:inherit;line-height:1.8;color:#382f2a;max-width:100%;overflow-wrap:anywhere;text-align:right}
 #lpresult .aq-lpi h3{font-size:clamp(19px,4.8vw,25px);color:#63253b;margin:18px 0 5px;font-weight:800}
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
 #lpresult .aq-lpi-link{color:#63253b;font-weight:700;display:inline-block;margin:10px 0}
 #lpresult .aq-lpi-warning{color:#7c2842;background:#fff8e9;border:1px solid #e9d4a8;padding:9px;border-radius:8px;font-size:13px}
 @media(max-width:380px){#lpresult .aq-lpi-quick{grid-template-columns:repeat(2,minmax(0,1fr))}}
 `;document.head.append(x);}
 const tile=(label,value,sub='')=>'<div class="aq-lpi-tile"><b>'+esc(value)+'</b><span>'+esc(label)+'</span>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div>';
 const tiles=(...rows)=>'<div class="aq-lpi-grid">'+rows.map(r=>tile(...r)).join('')+'</div>';
 function card(id,title,val,body){return '<section class="aq-lpi-reading" data-lpi-section="'+id+'" data-open="false"><button type="button" class="aq-lpi-header" aria-expanded="false" aria-controls="aq-lpi-body-'+id+'"><span class="aq-lpi-sum">'+esc(title)+'<small>'+esc(val)+'</small></span><span class="aq-lpi-show">عرض التفاصيل <i aria-hidden="true">⌄</i></span></button><div class="aq-lpi-body" id="aq-lpi-body-'+id+'" hidden><p>'+esc(desc[id])+'</p>'+body+'<button type="button" class="aq-lpi-close">إغلاق التبويب</button></div></section>';}
 const unavailable='<p class="aq-lpi-warning">تحتاج هذه القراءة إلى تهجئة اسم الميلاد باللاتينية. لا نُخمّنها من الكتابة العربية.</p>';
 function grid(x,label){return '<h4>'+esc(label)+'</h4><div class="aq-lpi-squares" role="group" aria-label="'+esc(label)+'">'+x.cells.map(c=>'<div class="aq-lpi-square" data-count="'+c.count+'" data-number="'+c.number+'"><b>'+c.number+'</b><small>'+ (c.count?c.count+' مرة':'فارغة')+'</small></div>').join('')+'</div><p>المحاور:</p>'+x.axes.map(a=>'<div class="aq-lpi-axis" data-axis="'+a.id+'"><bdi dir="ltr">'+a.numbers.join(' · ')+'</bdi><span>'+({full:'مكتمل',empty:'فارغ',partial:'جزئي'}[a.status])+' · '+a.represented+'/3</span></div>').join('');}
function readingLibrary(){
 if(window.AqeeqIdentityReadings)return Promise.resolve(window.AqeeqIdentityReadings);
 if(!window.__aqeeqIdentityReadingsPromise)window.__aqeeqIdentityReadingsPromise=new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src='/assets/js/aqeeq-identity-readings.js?v=20261224-depth2';
  s.onload=()=>window.AqeeqIdentityReadings?resolve(window.AqeeqIdentityReadings):reject(Error('reading library'));
  s.onerror=()=>{window.__aqeeqIdentityReadingsPromise=null;s.remove();reject(Error('reading library'));};document.head.append(s);
 });
 return window.__aqeeqIdentityReadingsPromise;
}
 function readLifePath(item){
  const section=item.closest('#aq-lpi-results');if(!section?.__aqIdentityProfile||!item.isConnected||item.dataset.deepReading)return;
  item.dataset.deepReading='loading';readingLibrary().then(r=>{if(!item.isConnected)return;const list=r.forLifePath(item.dataset.lpiSection,section.__aqIdentityProfile);if(list.length){const s=document.createElement('section');s.className='aq-identity-reading';s.setAttribute('aria-label','قراءة موسعة');s.innerHTML=r.html(list);item.querySelector('.aq-lpi-close').before(s);}item.dataset.deepReading='ready';}).catch(()=>{delete item.dataset.deepReading;});
 }
 function mk(a,err='',opened=[]){
  const b=a.birth,profile=a.names.birth,n=profile&&profile.latin,time=a.timing,bridge=a.bridges,period=b.periodCycles,cur=period.find(x=>x.isCurrent),asof=b.asOf;
  let out='<h3>الأرقام المكملة لخريطة مسارك</h3><p>تفاصيل مستقلة من تاريخ الميلاد واسم الميلاد، بجانب القراءات الأساسية دون استبدالها.</p>';
  out+=tiles(['رقم التوجه',number(b.attitude)],['دورتك العمرية الحالية',cur?cur.value:'—',cur?'الدورة '+cur.index:'لا توجد دورة حالية']);
  if(err)out+='<p class="aq-lpi-warning" role="alert">'+esc(err)+'</p>';
  if(profile){
   out+='<div class="aq-lpi-panel"><strong>اسم الميلاد: '+esc(profile.original)+'</strong>';
   if(profile.abjad){out+='<p>حساب الجُمّل الشرقي: <b data-lpi-abjad>'+profile.abjad.total+'</b> · '+profile.abjad.letters.map(l=>esc(l.letter)+': '+l.value).join('، ')+'</p><p>هذا مجموع الحروف العربية الأصلي؛ لا يطابق بالضرورة نظام عقيق الدوري القديم أو القراءة اللاتينية.</p>';}
   out+='<label for="aq-lpi-latin-result">التهجئة اللاتينية لاسم الميلاد (اختيارية وقابلة للتعديل)</label><input id="aq-lpi-latin-result" type="text" maxlength="110" autocomplete="off" dir="ltr" value="'+esc(formSpell||n?.spelling||'')+'" placeholder="e.g. AHMAD ALI HASAN"><div class="aq-lpi-y" aria-label="حروف Y المتحركة"></div><button type="button" class="aq-lpi-apply" data-lpi-latin-apply>حساب الأرقام المكملة للاسم</button>';
   out+='<p>نستخدم اختيارك للحروف اللاتينية فقط. أي تغيير هنا لا يغيّر القراءة القديمة أو اسم الميلاد الذي أدخلته.</p></div>';
  }else out+='<p class="aq-lpi-warning">لم تدخل اسم الميلاد. يمكنك قراءة أرقام التاريخ بالكامل، وإضافة الاسم من تعديل البيانات لإكمال بقية الأرقام.</p>';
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
  const section=document.createElement('section');section.id='aq-lpi-results';section.className='aq-lpi';section.innerHTML=out;section.__aqIdentityProfile=a;
  qsa('[data-lpi-section]',section).forEach(el=>{if(opened.includes(el.dataset.lpiSection))setOpen(el,true)});
  return section;
 }
 function yChoices(section){const input=$('#aq-lpi-latin-result',section),target=$('.aq-lpi-y',section);if(!input||!target)return;const chars=input.value.normalize('NFD').replace(/\p{M}/gu,'').toUpperCase().replace(/[^A-Z]/g,'').split('');target.replaceChildren();chars.forEach((ch,i)=>{if(ch!=='Y')return;const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=i;c.checked=selectedY.includes(i);l.append(c,document.createTextNode('Y في الحرف '+(i+1)+' متحرك'));target.append(l);});}
 function setOpen(item,open){item.dataset.open=String(open);item.querySelector('.aq-lpi-header').setAttribute('aria-expanded',String(open));item.querySelector('.aq-lpi-body').hidden=!open;if(open)readLifePath(item);}
 function wire(section){qsa('[data-lpi-section][data-open="true"]',section).forEach(readLifePath);yChoices(section);const input=$('#aq-lpi-latin-result',section);if(input)input.addEventListener('input',()=>{selectedY=[];yChoices(section)});
  section.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.matches('.aq-lpi-close')){const d=b.closest('[data-lpi-section]');setOpen(d,false);d.querySelector('.aq-lpi-header').focus({preventScroll:true});return;}
   if(b.matches('[data-lpi-latin-apply]')){formSpell=$('#aq-lpi-latin-result',section).value.trim();selectedY=qsa('.aq-lpi-y input:checked',section).map(x=>Number(x.value));lastKey='';schedule();}
   if(b.matches('[data-lpi-timing-apply]')){asOf=$('#aq-lpi-asof',section).value||'';lastKey='';schedule();}
  });
 }
 function quick(a){const b=a.birth,foot=$('.lpt-foot',host);if(!foot)return;let old=$('.aq-lpi-quick',foot);const key=b.birthDate;if(old?.dataset.key===key)return;
  if(old)old.remove();const q=document.createElement('div');q.className='aq-lpi-quick';q.dataset.key=key;q.setAttribute('aria-label','رقم التوجه ودورات الحياة الثلاث');q.innerHTML=tile('رقم التوجه',b.attitude.value)+b.periodCycles.map(p=>tile('الدورة '+p.index,p.value,p.startAge+'–'+(p.endAge===null?'…':p.endAge))).join('');foot.append(q);}
 async function run(){
  if(!host||host.hidden||!$('.numbadge',host)){lastKey='';$('#aq-lpi-results',host||document)?.remove();return;}
  const dob=$('#lp-date')?.value,name=$('#lp-name')?.value.trim()||'';if(!dob)return;
  if(name!==formName){formName=name;formSpell='';selectedY=[];}
  const key=[dob,name,formSpell,asOf,selectedY.join(',')].join('|'),old=$('#aq-lpi-results',host);
  if(key===lastKey&&old){if(!$('.aq-lpi-quick',host)&&window.AqeeqIdentityEngine){try{quick(window.AqeeqIdentityEngine.analyze({birthDate:dob,asOf:asOf||undefined}));}catch{}}return;}
  const token=++renderToken;lastKey=key;
  try{
   const E=await engine();if(token!==renderToken||host.hidden||$('#lp-date')?.value!==dob||($('#lp-name')?.value.trim()||'')!==name)return;
   let a,err='';try{a=E.analyze({birthDate:dob,birthName:name,latinBirthName:formSpell,yVowels:selectedY,asOf:asOf||undefined});}catch(ex){err=ex.message;try{a=E.analyze({birthDate:dob,asOf:asOf||undefined});}catch{asOf='';a=E.analyze({birthDate:dob});}if(name){try{a.names.birth=E.nameProfile({name});}catch{}}}
   if(!a.birth)return;const oldNow=$('#aq-lpi-results',host),opened=oldNow?qsa('[data-lpi-section][data-open="true"]',oldNow).map(x=>x.dataset.lpiSection):[];
   const section=mk(a,err,opened);if(oldNow)oldNow.replaceWith(section);else host.append(section);wire(section);quick(a);
  }catch(ex){lastKey='';console.warn('Life Path extended details:',ex.message);}
 }
 function schedule(){clearTimeout(timer);timer=setTimeout(run,90);}
 function boot(){css();host=$('#lpresult');if(!host)return;
  // The old Life Path presentation has delegated accordion/sheet handlers.
  // Own only our own details events at window capture, never the old content.
  window.addEventListener('click',e=>{const btn=e.target.closest?.('#aq-lpi-results .aq-lpi-header,#aq-lpi-results .aq-lpi-close');if(!btn)return;const item=btn.closest('[data-lpi-section]');e.preventDefault();e.stopImmediatePropagation();const open=btn.classList.contains('aq-lpi-header')&&item.dataset.open!=='true';setOpen(item,open);if(!open)item.querySelector('.aq-lpi-header').focus({preventScroll:true});},true);observer=new MutationObserver(schedule);observer.observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});document.addEventListener('submit',e=>{if(e.target.id==='lpform'){asOf='';lastKey='';schedule();}},true);
  document.addEventListener('click',e=>{if(e.target.closest('#lpresult [data-aqrb-action="new"],#lpresult [data-lph="new"]')){formName='';formSpell='';asOf='';selectedY=[];lastKey='';}},true);
  window.addEventListener('hashchange',schedule);schedule();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();