/* AQEEQ ASTRO - personal calendar adapter. Calculation is delegated to the native life-path engine. */
import {cycleGuide} from './cycles-guide.mjs';
export const CAIRO='Africa/Cairo';
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:CAIRO,year:'numeric',month:'2-digit',day:'2-digit'});
export function cairoISO(now=new Date()){const a=Object.fromEntries(formatter.formatToParts(now).map(x=>[x.type,x.value]));return a.year+'-'+a.month+'-'+a.day}
export function parts(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s||''));if(!m)return null;const y=+m[1],mo=+m[2],d=+m[3];if(y<1||mo<1||mo>12||d<1||d>[31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31][mo-1])return null;return {y,m:mo,d}}
function digits(n){return String(n).split('').reduce((s,x)=>s+Number(x),0)}
function single(n){while(n>9)n=digits(n);return n}
export function universal(date){const a=parts(date);if(!a)return null;const y=single(digits(a.y));return {year:y,month:single(y+a.m),day:single(y+a.m+a.d)}}
export function personal(birth,date,native){const b=parts(birth),a=parts(date);if(!a||!b||birth>date||!native?.calculatePersonalYear||!native?.calculatePersonalMonth||!native?.calculatePersonalDay)return null;
 const ref={getFullYear:()=>a.y,getMonth:()=>a.m-1,getDate:()=>a.d};
 const y=native.calculatePersonalYear(b.d,b.m,a.y),m=native.calculatePersonalMonth(b.d,b.m,a.y,ref),d=native.calculatePersonalDay(b.d,b.m,a.y,ref);return {year:y,month:m,day:d};}
export const themes={1:['بداية جديدة','القرار والمبادرة'],2:['الصبر والشراكة','الهدوء والتنسيق'],3:['التعبير والانتشار','الكلام والإبداع'],4:['البناء والتنظيم','الترتيب والالتزام'],5:['التغيير والمرونة','التجربة والاختيار'],6:['المسؤولية والانسجام','البيت والرعاية'],7:['المراجعة والعمق','البحث والتأمل'],8:['الإنجاز والإدارة','المقابل والمسؤولية'],9:['الإكمال والتحرير','الحصاد وإنهاء المعلّق'],11:['الإلهام والانتباه','توازن الإحساس مع الوقائع'],22:['البناء واسع النطاق','خطوات عملية ورؤية أكبر']};
const universalNotes={1:'اليوم العام مناسب لطرح فكرة أو بدء خطوة صغيرة. خليك واضح في اللي عايزه، من غير ما تستعجل رد الناس أو تعتبر اختلافهم تحدي.',2:'التركيز العام على التعاون والاستماع والاتفاقات. خد مساحة قبل الرد، خصوصًا لو الرسالة اللي وصلتك محتملة أكتر من معنى.',3:'اليوم العام يشجع التعبير والمشاركة. اخرج بفكرة واحدة واضحة بدل ما تشتت الانتباه في كلام كتير. الضحك مش بديل عن الصراحة.',4:'الموضوع العام هو النظام والأساس. رتب حاجة مؤجلة، راجع المواعيد، وسيب مساحة للتغيير لو الظروف اتبدلت.',5:'اليوم العام مرتبط بالحركة والتنوع. جرب طريقة مختلفة، من غير ما تحوّل الفضول لقرار كبير من غير مراجعة.',6:'الاهتمام بالبيت والناس القريبة ممكن يبقى موضوع اليوم العام. الرعاية مش معناها إن حد يلغي احتياجه أو يتحمل مسؤولية التاني.',7:'موضوع اليوم العام المراجعة والهدوء. اسأل، اقرأ، وخد وقت لفهم الكلام؛ متحولش انطباع أول لحقيقة عن شخص.',8:'اليوم العام بيركز على الإدارة والاتفاقات والوقت. احسب الموارد والجهد، ومتشوفش كل اختلاف على إنه صراع قوة.',9:'موضوع اليوم العام إنهاء مهمة أو مراجعة حاجة بتتكرر. التحرر ممكن يكون تغيير عادة بسيطة، مش بالضرورة قرار كبير أو قطيعة.'};
const $=id=>document.getElementById(id);
function node(tag,txt){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e}
const datasets=new Map();
async function dataset(kind){if(!datasets.has(kind)){datasets.set(kind,fetch('/assets/data/life-path-eg/v1/individual/personal_'+kind+'.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('load');return r.json()}).then(d=>{if(!Array.isArray(d.records))throw Error('data');return d.records}).catch(e=>{datasets.delete(kind);throw e}))}return datasets.get(kind)}
const periods=['year','month','day'];
const sectorLabels=['الشغل والمهنة','المال والإدارة','الحب والعلاقات','تنبيه وخطوة عملية'];
const labels={year:'السنة الشخصية',month:'الشهر الشخصي',day:'اليوم الشخصي'};
let following=true,last='',seq=0,activePeriod='day';
const displayNumber=n=>n===11?'11/2':n===22?'22/4':String(n);
const periodDate=(kind,year,month,date)=>kind==='year'?String(year):kind==='month'?month+' '+year:date;
function fold(title,paragraphs){const d=node('details');d.append(node('summary',title));for(const p of paragraphs)d.append(node('p',p));return d}
function appendFormula(box,text){const p=node('p',text);p.className='cycle-formula';box.append(p)}
const periodIntro={"year":{"1":"سنة تأسيس اتجاه جديد: ابدأ بخطوة محددة، وراجع اللي محتاج تنهيه عشان توفر وقت ومجهود للبداية.","2":"سنة بناء التفاهم والصبر: جهّز الأساس وخلّي الاتفاقات واضحة بدل استعجال نتائج تحتاج تعاونًا.","3":"سنة التعبير والظهور: ركّز على فكرة أو مهارة تستحق الانتشار، مع استكمال ما تعد به.","4":"سنة البناء: الأنظمة والجدول والمهارة المتراكمة أهم من القفزة السريعة. اختار أساسًا واحدًا تقويه.","5":"سنة التغيير: اختبر فرصًا جديدة بحجم محسوب. المرونة مفيدة ما دامت مصحوبة بمسؤولية.","6":"سنة الالتزامات والبيت: راجع توزيع المسؤوليات، واطلب احتياجك قبل أن يتحول العطاء إلى استنزاف.","7":"سنة المراجعة والتعلم: اترك وقتًا للفهم والبحث، وفرّق بين التوقف المفيد والتجنب.","8":"سنة النتائج والإدارة: المقابل والحقوق والموارد موضوعات تستحق المراجعة، من غير استعجال مكسب.","9":"سنة الإكمال: اقفل المهام المفتوحة وراجع الأدوار التي تغيرت. النهاية مش بالضرورة خسارة."},"month":{"1":"الشهر ده اختار خطوة تبدأها وتقدر تتابعها، بدل محاولة تغيير كل مجالات حياتك.","2":"الشهر ده التفاهم والمتابعة أهم من الضغط. فرصة محتاجة رد أو تعاون تستحق صبرًا نشيطًا.","3":"شهر عرض الأفكار والتواصل. خليك واضح في اللي عايز تقوله ومتخليش المواعيد تضيع بسبب التشتيت.","4":"شهر ترتيب المهام والحسابات والاتفاقات. ابدأ بتقوية الجزء اللي كان بيتعطل كل شوية.","5":"الشهر ممكن يشجعك على تغيير روتين أو تجربة أسلوب جديد. ابدأ بتجربة بسيطة قبل قرار كبير.","6":"شهر رعاية العلاقات والواجبات. اسأل مين بيشيل إيه، واتفق على مساحة راحة مناسبة.","7":"شهر تعلم ومراجعة. ممكن تفضل وقت هادي عشان تاخد قرار بعد معرفة التفاصيل بدل التخمين.","8":"الشهر ده راجع عائد مجهودك والحقوق والالتزامات. التنظيم والتفاوض أوضح من مطاردة وعد بمكسب.","9":"شهر إكمال وتسليم القديم. اسأل إيه اللي لسه محتاج مجهود وإيه اللي محتاج وداعًا منظمًا.","11":"شهر الانتباه للأفكار والمشاعر. سجل الإلهام واختبره تدريجيًا بدل تحويله لتوقع مؤكد.","22":"شهر تحويل فكرة واسعة لخطة قابلة للتنفيذ. اختار جزءًا صغيرًا وابنِ عليه."},"day":{"1":"النهارده ممكن يساعدك تبدأ كلام أو مهمة كنت بتأجلها. اختار خطوة قابلة للرجوع لو احتجت.","2":"النهارده الأولوية للصبر والاستماع ومتابعة الأمور المشتركة. متفسرش التأخير قبل ما تعرف سببه.","3":"النهارده مساحة للتعبير والتواصل. رتّب فكرة أو رسالة واضحة من غير ما تحول كل كلام لمشروع جديد.","4":"النهارده ركّز على ترتيب مهامك، مراجعة موعد أو ورقة ناقصة، وإنهاء جزئية واقفة بدل التوسع.","5":"النهارده جرب طريق مختلف في حاجة بسيطة. لو ظهر عرض جديد خده كفرصة للدراسة مش أمر بالتغيير.","6":"النهارده راجع احتياجات البيت والشغل والناس القريبة. ساعد من غير ما تلغي أسئلتك وراحتك.","7":"النهارده خذ وقت للمراجعة قبل الرد، واقرأ التفاصيل اللي فاتتك. العزلة القصيرة خيار لو محتاج هدوء.","8":"النهارده راجع اتفاق أو حساب أو مجهودك مقابل نتيجته. اختار تفاوض هادي بدل صراع قوة.","9":"النهارده اقفل موضوع مؤجل أو رتب تسليمه، وسيب وقت للهضم بدل قرار نهائي تحت ضغط لحظي.","11":"النهارده الإلهام والانتباه ممكن يبقوا موضوعك. لو فكرة شدتك اكتبها، ولو موقف ضايقك تحقق قبل ما تفسره.","22":"النهارده اختار خطوة صغيرة تخدم هدف أكبر: تجهيز نموذج، ترتيب مهمة، أو الاتفاق على مسؤولية محددة."}};
const generalSector={1:['ابدأ مهمة واحدة واضحة أو اعرض فكرة محددة؛ بلاش تبدأ معارك جديدة عشان تثبت إنك قادر.','اطلب احتياجك بوضوح وسيب مساحة للرد.'],2:['راجع الاتفاقات والرسائل اللي مستنية رد، واعمل خطوة متابعة بدل الضغط.','استمع قبل ما تفسر نبرة الكلام كرفض.'],3:['اعرض شغلك أو رتّب فكرة قبل نشرها؛ ما تشتتش وقتك بين عشر محادثات.','الكلام الخفيف ممكن يفتح باب، والصراحة أهم من الاستعراض.'],4:['راجع جدولك، الفواتير أو المهمة المتأخرة. لو عندك مشروع، خلّي الأولوية لإنهاء جزئية محددة.','الاتفاق الواضح والمواعيد الملتزم بيها أحسن من وعود كبيرة.'],5:['جرّب طريقة جديدة على نطاق صغير قبل تغيير خطة كاملة؛ احسب تكلفة التجربة.','غيّر الروتين من غير ما تهرب من كلام محتاج يتقال.'],6:['وازن التزامات الشغل والبيت؛ ماتوافقش على مسؤولية مش قادر عليها.','اسأل قبل ما تساعد، وعبّر عن احتياجك زي ما بتسمع غيرك.'],7:['خصص وقت للمراجعة والبحث بدل سرعة الرد. افصل المعلومة عن التخمين.','لو محتاج هدوء، وضّح ده بدل الاختفاء أو اختبار الطرف التاني.'],8:['راجع الحقوق والتزاماتك ومقابل مجهودك، وخلي التفاوض مبني على أرقام.','متخلّيش الاختلاف يتحول لمسابقة مين له الكلمة الأخيرة.'],9:['اقفل مهمة جاهزة أو رتّب تسليمها، وراجع القديم قبل بداية جديدة.','فك ارتباطك بعتاب متكرر من غير قرارات قطيعة متسرعة.']};
async function render(){if(!$('cycleDate'))return;const today=cairoISO(),date=$('cycleDate').value,birth=$('cycleBirth').value,root=$('cycleResults');const t=++seq;root.replaceChildren();
 const a=parts(date),all=universal(date);$('cycleNotice').textContent='';
 if(!a||!all){$('cycleNotice').textContent='اختار تاريخ قراءة صحيح.';return}
 const month=new Intl.DateTimeFormat('ar-EG',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2024,a.m-1,1)));
 $('cycleWindow').textContent='اليوم: '+date+' • من 00:00 لحد منتصف الليل التالي بتوقيت القاهرة. الشهر '+month+' '+a.y+'؛ السنة من 1 يناير حتى نهاية ديسمبر.';

 const summary=node('article');summary.className='cycle-summary';
 const general=node('p','اليوم العام (لكل الناس): '+all.day+' • '+themes[all.day][0]+' | '+date);general.className='cycle-global';summary.append(general);
 const goodBirth=!!birth&&birth<=today&&!!parts(birth);
 const result=goodBirth?personal(birth,date,globalThis.AqeqNameReadings):null;
 if(birth&&!goodBirth)$('cycleNotice').textContent='اكتب تاريخ ميلاد صالح غير مستقبلي.';
 else if(birth&&!result)$('cycleNotice').textContent='تاريخ القراءة لازم يكون في يوم الميلاد أو بعده.';
 else if(!result)$('cycleNotice').textContent='الرقم العام من تاريخ النهارده. عشان تعرف رقمك الشخصي لازم تدخل تاريخ ميلادك.';
 const upcoming=+today.slice(0,4)+1,next=result?personal(birth,String(upcoming)+'-01-01',globalThis.AqeqNameReadings):null;
 const path=result?globalThis.AqeqLifePathCore?.fromISO(birth):null;
 if(result){summary.prepend(node('h3','قراءة مسار الحياة '+path),node('p','اليوم الشخصي: '+displayNumber(result.day.value)+' • الشهر الشخصي: '+displayNumber(result.month.value)+' • السنة الشخصية '+a.y+': '+displayNumber(result.year.value)+(next&&upcoming!==a.y?' • سنة '+upcoming+': '+displayNumber(next.year.value):'')));const jump=node('button','افتح تفسير مسار الحياة '+path);jump.onclick=()=>document.dispatchEvent(new CustomEvent('aq:cycle-path',{detail:path}));summary.append(jump)}
 root.append(summary);
 const nav=node('nav');nav.className='cycle-nav';nav.setAttribute('aria-label','اختار الفترة');root.append(nav);
 const specs=[];
 if(result){for(const kind of ['day','month','year'])specs.push({id:kind,kind,info:result[kind],year:a.y,preview:false});if(next&&upcoming!==a.y)specs.push({id:'next',kind:'year',info:next.year,year:upcoming,preview:true})}
 specs.push({id:'general',kind:'general',info:{value:all.day},year:a.y,preview:false});
 const panels=new Map();
 if(!specs.some(s=>s.id===activePeriod))activePeriod=result?'day':'general';
 function activate(id){activePeriod=id;for(const [key,panel] of panels){panel.hidden=key!==id;}for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.id===id))}
 const cards=specs.map(({id,kind,info,year,preview})=>{
  const value=info.value,box=node('article');box.className='cycle-card';box.dataset.period=id;panels.set(id,box);
  const title=kind==='general'?'اليوم العام (لكل الناس)':preview?'السنة الشخصية '+year+' (القادمة)':labels[kind];
  const btn=node('button');btn.dataset.id=id;btn.append(node('span',title),node('strong',displayNumber(value)+' • '+themes[value][0]));btn.onclick=()=>activate(id);nav.append(btn);
  box.append(node('h3',title+' '+displayNumber(value)+' • '+themes[value][0]));
  if(kind==='general'){
   const raw=digits(a.y)+digits(a.m)+digits(a.d);
   appendFormula(box,'حساب اليوم العام: '+date+' ← مجموع خانات التاريخ = '+raw+' ← '+all.day+' | من غير تاريخ ميلاد.');
   box.append(node('p',universalNotes[value]),node('p','السنة العامة '+all.year+' • الشهر العام '+all.month+' • اليوم العام '+all.day+'. ده مش اليوم الشخصي لأي شخص.'));
   box.append(fold('الشغل والمال', [generalSector[value][0]]),fold('العلاقات والتصرفات', [generalSector[value][1]]),fold('إزاي تستخدم القراءة؟',['اسأل نفسك إيه الموضوع اللي تقدر تشتغل عليه النهارده. لو عايز تفسير ملائم لتاريخ ميلادك، اختار اليوم الشخصي. اختلاف الرقمين طبيعي؛ الرقم العام خلفية مشتركة، والشخصي دورة مختلفة.']));
   root.append(box);return null;
  }
  const b=parts(birth);
  let formula=kind==='year'?'يوم الميلاد '+b.d+' + شهر الميلاد '+b.m+' + مجموع أرقام سنة '+year+' ('+digits(year)+') = '+info.rawTotal+' ← '+value:
   kind==='month'?'السنة الشخصية '+result.year.value+' + رقم الشهر '+a.m+' = '+info.rawTotal+' ← '+displayNumber(value):
   'الشهر الشخصي '+result.month.value+' + يوم الشهر '+a.d+' = '+info.rawTotal+' ← '+displayNumber(value);
  box.append(node('p',periodDate(kind,year,month,date)));appendFormula(box,formula+(value===11||value===22?' • العدد الرئيسي محفوظ؛ جذره '+single(value)+'.':''));
  box.append(node('p',periodIntro[kind]?.[value]||''));
  const sections=cycleGuide[kind]?.[value];if(sections)for(let i=0;i<sections.length;i++)box.append(fold(sectorLabels[i],[sections[i]]));
  const infoEl=node('p','جاري تحميل باقي القراءة…');box.append(infoEl);root.append(box);
  return {kind,info,box,infoEl};
 }).filter(Boolean);
 activate(activePeriod);
 await Promise.all(cards.map(async ({kind,info,box,infoEl})=>{try{const rows=await dataset(kind);if(t!==seq)return;const k='individual/personal_'+kind+'/'+info.value,r=rows.find(x=>x.reading_key===k&&x.source_version==='life-path-editorial-v1'&&x.payload?.status==='approved'&&x.payload?.readingKey===k);if(!r)throw Error('missing');infoEl.remove();for(const b of r.payload.blocks)box.append(fold(b.heading,b.paragraphs));if(r.payload.questions?.length)box.append(fold('أسئلة للتأمل واللايف',r.payload.questions))}catch{if(t===seq)infoEl.textContent='باقي القراءة غير متاح الآن؛ الرقم والتفسير الأساسي ظاهرين.'}}));
}

export function bindCycles(){const date=$('cycleDate'),birth=$('cycleBirth'),panel=$('cyclesPanel');date.value=cairoISO();birth.max=cairoISO();last=cairoISO();
 $('cycleToday').onclick=()=>{following=true;date.value=cairoISO();activePeriod='day';render()};
 $('cycleNext').onclick=()=>{following=true;date.value=cairoISO();activePeriod='next';render()};
 date.onchange=()=>{following=date.value===cairoISO();render()};birth.onchange=()=>{activePeriod='day';document.dispatchEvent(new CustomEvent('aq:cycle-birth',{detail:birth.value}));render()};
 $('cycleCopy').onclick=async()=>{try{await navigator.clipboard.writeText($('cycleWindow').textContent+'\n'+Array.from($('cycleResults').querySelectorAll('h3,p,summary')).map(e=>e.textContent).join('\n'));$('cycleCopyStatus').textContent='تم نسخ القراءة.'}catch{$('cycleCopyStatus').textContent='تقدر تحدد النص وتنسخه يدويًا.'}};
 document.addEventListener('aq:cycles-show',()=>{if(!birth.value)activePeriod='general';else if(activePeriod==='general')activePeriod='day';render()});
 const tick=()=>{const today=cairoISO();if(today===last)return;last=today;birth.max=today;$('cycleNext').textContent='السنة الجديدة '+(+today.slice(0,4)+1);if(following)date.value=today;if(!panel.hidden)render()};$('cycleNext').textContent='السنة الجديدة '+(+last.slice(0,4)+1);setInterval(tick,15000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
}
export function setCycleBirth(value){if(!$('cycleBirth'))return;$('cycleBirth').value=value||'';activePeriod=value?'day':'general';following=true;$('cycleDate').value=cairoISO();if(!$('cyclesPanel').hidden)render()}
export async function preloadCycles(){return Promise.all(periods.map(dataset))}
