/* Account-personalized daily feed. No profile persisted or read from a previous browser user's cache. */
(function(root){
'use strict';
const preview=new URLSearchParams(location.search).get('aq_design_preview')==='1';
if(!preview)return;
// The legacy #today overlay only clones a general card; the preview opens one canonical personal feed.
if((location.pathname==='/'||location.pathname==='/index.html')&&location.hash.toLowerCase().startsWith('#today')){location.replace('/today/?aq_design_preview=1');return;}
const SIGN=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
const Z=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
const P={sun:['الشمس','☉','هويتك وحضورك','كيف ترى نفسك عندما لا يصفّق لك أحد؟'],moon:['القمر','☽','احتياجاتك العاطفية','ما الذي يجعلك تشعر بالأمان دون أن تنتظر إذنًا من الآخرين؟'],mercury:['عطارد','☿','تفكيرك وحديثك','لاحظ الفرق بين ما تفكر فيه وما تقوله بالفعل.'],venus:['الزهرة','♀','العلاقات والقيمة','تأمل ما تعطيه بدافع الحب وما تعطيه حتى لا تخسر شخصًا.'],mars:['المريخ','♂','المبادرة والحدود','اسأل نفسك هل تتحرك نحو رغبتك أم تردّ على استفزاز؟'],jupiter:['المشتري','♃','التوسع والتعلّم','فرّق بين فرصة حقيقية ورغبة في التوسع بأي ثمن.'],saturn:['زحل','♄','المسؤولية والحدود','ما الالتزام الذي يستحق وقتك، وما الذي تحمله لمجرد الاعتياد؟'],uranus:['أورانوس','♅','الاستقلال والتغيير','هل التغيير الذي تريده يؤسس لحياة أوسع أم يقطع ما تحتاج إليه؟'],neptune:['نبتون','♆','الخيال والحدس','أعطِ إحساسك مساحة، ثم قارن ما تتخيله بما تعرفه فعلًا.'],pluto:['بلوتو','♇','التحول والقوة','تأمل أين تحاول السيطرة لأنك تخاف فقدان الأمان.']};
const H=[
 ['أعد النظر في صورتك عن نفسك','قد يزداد انتباهك لطريقة حضورك أمام الآخرين. خذ مساحة لتفهم ما تريده قبل أن تستجيب لتوقعاتهم، واحرص على ألا يتحول كل اختلاف إلى امتحان لقيمتك.','اختر تصرفًا صغيرًا يعبّر عن رغبتك الحقيقية، لا عن رد فعلك على الآخرين.'],
 ['قيمتك أبعد من ممتلكاتك','قد تتجه أفكارك نحو المال والموارد والإحساس بالأمان. راقب ما تنفقه وكيف تقيّم وقتك، خصوصًا إذا راودك شعور أنك بحاجة إلى شراء شيء لتتعافى من موقف مزعج.','راجع نفقة واحدة أو اتفاقًا ماليًا بهدوء بدل الاستعجال.'],
 ['كلمة واحدة قد تغيّر مسار الحديث','قد تلتفت إلى رسائل أو أحاديث أو مواعيد صغيرة طال تأجيلها. لا تفترض أن كل صمت يعني رفضًا؛ أحيانًا تحتاج المحادثة إلى سؤال أوضح فقط.','ابدأ الحديث بعبارة تحدد ما تحتاج إليه دون اتهام.'],
 ['مكان للراحة بعيدًا عن توقعات الناس','قد يشدك البيت والأهل والذكريات اليوم. ربما يظهر احتياج قديم للاطمئنان لا علاقة له بالخلاف الحالي؛ امنح نفسك وقتًا لتحديد ما تحتاجه فعلًا.','رتّب مساحة خاصة أو خصص وقتًا هادئًا مع من ترتاح إليه.'],
 ['امنح رغبتك مساحة حقيقية','قد ترغب في شيء ممتع أو إبداعي أو في التواصل مع شخص تحبه. لا تجعل اهتمام الآخرين المقياس الوحيد لجمال اللحظة، ولا تؤجل كل متعتك حتى تنتهي المسؤوليات.','خصص وقتًا قصيرًا لعمل تحبه بلا اختبار أو مقارنة.'],
 ['أعد ترتيب يومك بدل جلد نفسك','قد تصبح التفاصيل اليومية والعادات والعمل المتراكم أكثر وضوحًا. ما تحتاجه ليس إنجاز كل شيء في ساعة، بل ترتيب ما يستحق مجهودك أولًا.','أنهِ مهمة صغيرة واحدة قبل الانتقال إلى التالية.'],
 ['العلاقة ليست سباقًا لإرضاء الطرف الآخر','قد تبرز الشراكة والاتفاقات وحدود الأخذ والعطاء. لاحظ إن كنت تتنازل حتى لا يحدث خلاف، أو تفسر طلب الآخر على أنه مطالبة بأكثر مما تستطيع.','ناقش احتياجًا واحدًا بوضوح واترك للشريك حق الرد.'],
 ['ما الذي تخشى أن تكشفه؟','قد تلتفت إلى الثقة والخصوصية والموارد المشتركة. إن استيقظ قلق قديم، فرّق بين ما يحدث أمامك بالفعل وما تتوقعه بسبب تجربة سابقة.','لا تختبر وفاء أحد بالتخمين؛ اسأل عن الموقف المحدد.'],
 ['وسّع منظورك قبل أن تحسم رأيك','قد تزداد رغبتك في معرفة أو تجربة جديدة، أو إعادة تقييم فكرة كنت تعتبرها مسلّمة. لا تحتاج إلى قلب حياتك كلها حتى تتعلم شيئًا مختلفًا.','اقرأ أو اسأل عن فكرة لم تكن تنظر إليها من هذه الزاوية.'],
 ['النجاح ليس مطلوبًا في كل لحظة','قد تنشغل بالمهنة والمكانة والمسؤوليات وبما يراه الآخرون من تقدمك. انتبه للفرق بين طموحك الحقيقي ومحاولة إثبات أنك لا تخيب ظن أحد.','حدد هدفًا عمليًا يمكنك إنجازه اليوم دون تحميل نفسك مستقبلًا كاملًا.'],
 ['اختر دائرة تدعم ما تريد بناءه','يركز هذا العبور على الصداقات والمجموعات والخطط طويلة الأمد. لاحظ العلاقة التي تمدك بفكرة جديدة وتلك التي يستهلك فيها الانضمام كل طاقتك.','تواصل مع شخص يجعلك أكثر صدقًا مع أهدافك.'],
 ['لا تجعل الراحة مكافأة مؤجلة','قد تحتاج إلى تقليل الضوضاء أو فهم أمر لم تجد له وقتًا من قبل. لا تفسر الحاجة للعزلة باعتبارها فشلًا أو تراجعًا، ولا تغلق باب التواصل إن كنت تحتاج دعمًا.','امنح نفسك وقتًا بلا مشتتات وسجّل سؤالًا واحدًا تريد فهمه.']
];
const EXAMPLES={sun:'قد يظهر هذا الموضوع في تقدير مجهودك في العمل، أو في موقف تجد نفسك فيه تدافع عن صورتك أكثر مما تدافع عن رأيك. اختر ما يعبّر عنك دون محاولة إثبات قيمتك في كل حديث.',moon:'راقب احتياجاتك في التفاصيل اليومية: هل تبحث عن الراحة أو الطمأنينة أو شخص يسمعك؟ حاول تسمية الشعور قبل أن تفسّر تصرّفات الآخرين.',mercury:'قد تجد رسالة تحتاج إلى توضيح، أو نقاشًا يستحق تأجيل الرد حتى تتأكد مما فهمته. دوّن نقطة واحدة تريد إيصالها بلا افتراضات.',venus:'لاحظ الفرق بين القرب الذي تستمتع به والمجاملة التي تستنزفك. عبّر عن تفضيلك أو حاجتك في علاقة أو صداقة دون ربط قيمتك برد الطرف الآخر.',mars:'لو ظهرت رغبة في المبادرة أو رد سريع على شخص ما، اسأل نفسك عن الهدف الذي ترغب في تحقيقه. اختر تصرفًا يخدمه بدل التصرف لمجرد التخلص من التوتر.',jupiter:'قد يبرز موضوع التعلم أو التوسع أو فكرة مشروع. ميّز بين تجربة صغيرة قابلة للتراجع وبين قرار يتطلب موارد ووقتًا لم تحسبهما.',saturn:'قد تشغل بالك مهمة طويلة أو مسؤولية أو حدّ تحتاج إلى وضعه. حاول تقسيمها إلى خطوة ممكنة اليوم، ولا تجعل التأخر وحده سببًا للحكم على نفسك.',uranus:'انتبه إلى الروتين الذي تريد تغييره: هل تحتاج إلى حرية جديدة أم إلى استراحة من التزام قائم؟ جرّب تعديلًا صغيرًا قبل اتخاذ خطوة كبيرة.',neptune:'قد تشعر بأن الحكاية أكبر من التفاصيل التي تراها. إذا راودك حدس أو أمنية، امنحها مساحة ثم افصل بين الاحتمالات وما تؤكده الوقائع.',pluto:'قد يشغلك موضوع النفوذ أو الثقة أو السيطرة. لاحظ ما تستطيع التأثير فيه وما لا تستطيع، ولا تستخدم المعرفة بنقاط ضعف الآخرين لإجبارهم على الاختيار.'};
const toneOf=a=>a?.deg===60||a?.deg===120?'support':a?.deg===90||a?.deg===180?'tension':'neutral';
const toneText=t=>t==='support'?'اتصال داعم نسبيًا':t==='tension'?'زاوية تحتاج انتباهًا':'اتصال مركّب';
const NAK=['أشفيني','بهاراني','كريتيكا','روهيني','مريغاشيرا','أردرا','بونارفاسو','بوشيا','أشليشا','ماغها','بورفا فالغوني','أوتارا فالغوني','هاستا','تشيترا','سواتي','فيشاخا','أنورادها','جيشتا','مولا','بورفا أشادا','أوتارا أشادا','شرافانا','دهانيشتا','شاتابهيشا','بورفا بهادرابادا','أوتارا بهادرابادا','ريفاتي'];
const AS=[{deg:0,g:'☌',name:'اقتران',phrase:'يقترب الموضوعان من بعضهما؛ قد يكون من المفيد أن تميز بين رغبتك الفعلية ورد فعلك الآني.'},{deg:60,g:'⚹',name:'تسديس',phrase:'تتلاقى الدلالتان في اتصال سلس نسبيًا؛ يمكنك تجربة خطوة صغيرة بدل انتظار اللحظة المثالية.'},{deg:90,g:'□',name:'تربيع',phrase:'تظهر هنا حاجة للتوفيق بين دلالتين قد تتزاحمان. لا تتعامل مع التوتر باعتباره دليلًا على حتمية حدوث خلاف.'},{deg:120,g:'△',name:'تثليث',phrase:'يدعو هذا الاتصال إلى استثمار سهولة تدفق الأفكار أو المشاعر، من دون الإفراط في الثقة أو تجاهل التفاصيل.'},{deg:180,g:'☍',name:'مقابلة',phrase:'تأمل التوازن بين احتياجين أو وجهتي نظر، بدل أن تحسم كل شيء لصالح أحدهما.'}];
const PERSONAL=['ابدأ بخطوة تملكها','امنح الحوار وقتًا','عبّر بلا مبالغة','رتب التفاصيل','اترك مساحة للتغيير','أعطِ دون استنزاف','استمع لصمتك','احمِ وقتك وقيمتك','أغلق ما انتهى'];
const ARTICLE=[
 ['am-i-intimidating','حين يصمت الناس حولك: فجوة النية والأثر','https://aqeeqastro.com/articles/am-i-intimidating/'],
 ['always-paying-in-group','لما تبقى أنت اللي بتدفع دايمًا في القعدة','https://aqeeqastro.com/articles/always-paying-in-group/'],
 ['afraid-to-say-i-am-hurt-so-you-say-i-am-tired','بتخاف تقول «أنا زعلان» فبتقول «أنا تعبان»','https://aqeeqastro.com/articles/afraid-to-say-i-am-hurt-so-you-say-i-am-tired/'],
 ['after-fight-repair-not-erasure','اتصالحنا، لكن ماذا تغيّر بعد الخناقة؟','https://aqeeqastro.com/articles/after-fight-repair-not-erasure/'],
 ['ambition-never-enough','الطموح الذي لا يشبع','https://aqeeqastro.com/articles/ambition-never-enough/'],
 ['asking-for-raise','لماذا لا تطلب الزيادة التي تستحقها؟','https://aqeeqastro.com/articles/asking-for-raise/']
];
const KEYS=Object.keys(P),SLOW=['jupiter','saturn','uranus','neptune','pluto'];
const dateFmt=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const fmtNum=new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2});
const norm=x=>((x%360)+360)%360;
const dist=(a,b)=>Math.min(norm(a-b),norm(b-a));
const body=(ch,k)=>ch?.bodies?.find(b=>b.key===k);
const glyph=(k)=>P[k]?.[1]||'';
const planet=(k)=>P[k]?.[0]||k;
const sign=(b)=>SIGN[b.sign]||SIGN[Math.floor(norm(b.lon)/30)];
const z=(b)=>Z[b.sign]||Z[Math.floor(norm(b.lon)/30)];
const dateOnly=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
const reduce=n=>1+((n-1)%9+9)%9;
const personalDay=(birth,d)=>{const a=String(birth||'').split('-').map(Number);return a.length===3&&a.every(Number.isFinite)&&a[1]>0&&a[2]>0?reduce(a[1]+a[2]+d.getFullYear()+d.getMonth()+1+d.getDate()):null};
const orb=(k,a)=>k==='moon'?(a.deg===0||a.deg===180?4:3):SLOW.includes(k)?(a.deg===0||a.deg===180?2:1.5):2.5;
function aspects(natal,transit,keys){
 let out=[];for(const t of transit.bodies.filter(b=>keys.includes(b.key)))for(const n of natal.bodies.filter(b=>KEYS.includes(b.key))){
   for(const a of AS){const delta=Math.abs(dist(t.lon,n.lon)-a.deg),limit=orb(t.key,a);if(delta<=limit)out.push({t,n,a,delta,limit,score:delta/limit});}
 }return out.sort((x,y)=>x.score-y.score||x.delta-y.delta||x.t.key.localeCompare(y.t.key)||x.n.key.localeCompare(y.n.key));
}
function natalPattern(ch, target,idx){
 let a=[];const list=ch.bodies.filter(b=>KEYS.includes(b.key));
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const x=list[i],y=list[j];for(const v of AS){const delta=Math.abs(dist(x.lon,y.lon)-v.deg);if(delta<=3.5)a.push({x,y,a:v,delta});}
 }
 a.sort((a,b)=>a.delta-b.delta);const preferred=a.filter(v=>v.x.key===target||v.y.key===target);
 return preferred[idx%Math.max(1,preferred.length)]||a[idx%Math.max(1,a.length)]||null;
}
function positionAt(profile,place){
 if(!profile.birth_date||profile.birth_time_unknown||!profile.birth_time||!place)return null;
 const [y,m,d]=profile.birth_date.split('-').map(Number),[h,mi]=profile.birth_time.split(':').map(Number);
 try{const utcMs=root.Astro.localToUtcMs(y,m,d,h,mi,place.zone,'reject');const ch=root.Astro.chart({utcMs,lat:place.lat,lon:place.lon,hs:'placidus',known:true});return ch.cusps?.length===12&&ch.cusps.every(Number.isFinite)?ch:null;}catch(_){return null;}
}
function compose(profile,place,now=new Date(),linked=null){
 const natal=positionAt(profile,place),other=linked?positionAt(linked.profile,linked.place):null,days=[],seenPatterns=new Set();
 // Today's card is calculated at the current time. Earlier days use local noon, not fabricated stored readings.
 for(let offset=0;offset<7;offset++){
  const date=offset===0?new Date(now):new Date(now.getFullYear(),now.getMonth(),now.getDate()-offset,12,0);
  const label=dateFmt.format(date),cards=[];const pd=personalDay(profile.birth_date,date);
  const sky=natal?root.Astro.chart({utcMs:date.getTime(),lat:place.lat,lon:place.lon,known:false}):null;
  if(natal&&sky){
    const moon=body(sky,'moon'),house=root.Astro.houseOf(moon.lon,natal.cusps),h=H[house-1],sun=body(natal,'sun'),nm=body(natal,'moon');
    const fast=aspects(natal,sky,['moon','sun','mercury','venus','mars'])[0];
    const slow=aspects(natal,sky,SLOW)[0];
    const lead=fast||slow;
    const overview=h[1]+(lead?' وفي خريطتك الآن، يتصل '+planet(lead.t.key)+' ب'+planet(lead.n.key)+' الميلادي، فيلفت النظر إلى '+P[lead.n.key][2]+'. '+lead.a.phrase:'');
    const deep='خريطتك تجمع الشمس في '+sign(sun)+' (البيت '+sun.house+') والقمر الميلادي في '+sign(nm)+' (البيت '+nm.house+'). لا نقرأ القمر العابر بمعزل عن هذه المواضع؛ فالبيت '+house+' يحدد مجال الانتباه، بينما تدل الاتصالات على الموضوعات التي تستحق التأمل. '+(lead?EXAMPLES[lead.n.key]:'ابدأ بتحديد موقف يومي واحد في هذا المجال قبل أن تحاول تفسير كل ما يحدث حولك.');
    cards.push({kind:'day',label:'رسالة يومك',title:h[0],body:overview,deep,action:h[2],glyph:z(moon)+' '+glyph('moon')+' · '+house,
     source:'القمر العابر في '+sign(moon)+' · البيت '+house+' من خريطتك الميلادية'+(lead?' · '+planet(lead.t.key)+' '+lead.a.name+' '+planet(lead.n.key):''),tone:lead?toneOf(lead.a):null,detail:'نقيس موضع القمر الاستوائي عند '+(offset?'منتصف ذلك اليوم بالتوقيت المحلي':'وقت عرض القراءة')+' داخل حدود بيوتك الميلادية '+(natal.hs==='whole-fallback'?'(البيوت الكاملة عند تعذر بلاسيدوس).':'(بلاسيدوس).'),day:label});
    const addAspect=(c,slowFlag,ended=false,started=false)=>{
      if(!c)return;const kind=slowFlag?'cycle':'transit';
      const title=ended?'ماذا تغيّر في '+P[c.n.key][2]+'؟':started?'مرحلة جديدة في '+P[c.n.key][2]:P[c.n.key][2]+' تحت تأثير '+planet(c.t.key);
      const source=planet(c.t.key)+' '+c.a.name+' '+planet(c.n.key)+' الميلادي · '+sign(c.n)+'، البيت '+c.n.house;
      cards.push({kind,label:ended?'خروج من نطاق عبور':started?'بداية نطاق عبور':slowFlag?'دورة تمر بها':'تأثير فلكي قريب',title,body:(ended?'خرج هذا الاتصال من نطاق الزاوية الذي نستخدمه في القراءة؛ يمكنك مراجعة ما تعلّمته في موضوع '+P[c.n.key][2]+'.':planet(c.t.key)+' العابر يتصل ب'+planet(c.n.key)+' في خريطتك، في سياق '+P[c.n.key][2]+'. '+c.a.phrase),
      tone:ended?null:toneOf(c.a),deep:EXAMPLES[c.n.key]+' وجود '+planet(c.n.key)+' في '+sign(c.n)+' والبيت '+c.n.house+' يحدد مجالًا آخر للتأمل: '+H[c.n.house-1][0]+'. '+H[c.n.house-1][2],action:P[c.n.key][3],glyph:z(c.n)+' '+glyph(c.n.key)+' '+c.a.g+' '+glyph(c.t.key),source,detail:(ended?'ظهر الاتصال داخل النطاق عند منتصف اليوم السابق ولم يعد نشطًا عند وقت قراءة اليوم. ': 'الفارق عن الزاوية الدقيقة '+fmtNum.format(c.delta)+'° من نطاق '+fmtNum.format(c.limit)+'°. ')+(started?'دخل نطاق الزاوية مقارنة بمنتصف اليوم السابق. ':'')+'هذه قراءة لاتصال محسوب، وليست وعدًا بواقعة محددة.',day:label});
    };
    if(fast&&(offset===0||fast.score<=0.55))addAspect(fast,false);
    const prev=new Date(date.getFullYear(),date.getMonth(),date.getDate()-1,12);
    const oldSky=root.Astro.chart({utcMs:prev.getTime(),lat:place.lat,lon:place.lon,known:false});
    const oldSlow=aspects(natal,oldSky,SLOW),currentSlow=aspects(natal,sky,SLOW);
    const id=c=>c.t.key+'|'+c.n.key+'|'+c.a.deg;
    const entering=currentSlow.find(x=>!oldSlow.some(y=>id(y)===id(x))),exiting=oldSlow.find(x=>!currentSlow.some(y=>id(y)===id(x)));
    if(entering)addAspect(entering,true,false,true);
    else if(exiting)addAspect(exiting,true,true);
    else if(offset===0&&slow)addAspect(slow,true);
    if(offset===0||offset%2===0){
      const pattern=natalPattern(natal,fast?.n.key||slow?.n.key,offset);
      if(pattern){
        const x=pattern.x,y=pattern.y,a=pattern.a,patternId=x.key+'|'+y.key+'|'+a.deg;
        if(!seenPatterns.has(patternId)){seenPatterns.add(patternId);cards.push({kind:'pattern',label:'تذكير بنمطك',title:(a.deg===90?'حين يتزاحم ':a.deg===180?'التوازن بين ':a.deg===120?'مساحة قوة في ':a.deg===60?'انسجام بين ':'حين يلتقي ')+P[x.key][2]+' و'+P[y.key][2],body:'في خريطتك الميلادية اتصال بين '+planet(x.key)+' و'+planet(y.key)+'. '+a.phrase+' تذكّر أن هذا النمط ثابت من الميلاد، لكن طريقة تعاملك معه تتغير مع الخبرة.',tone:toneOf(a),deep:EXAMPLES[x.key]+' '+EXAMPLES[y.key],action:P[y.key][3],glyph:z(x)+' '+glyph(x.key)+' '+a.g+' '+glyph(y.key),source:planet(x.key)+' في '+sign(x)+' '+a.name+' '+planet(y.key)+' في '+sign(y),detail:'زاوية ميلادية ثابتة: '+fmtNum.format(dist(x.lon,y.lon))+'°، والفارق عن '+a.deg+'° هو '+fmtNum.format(pattern.delta)+'°.',day:label});}
      }else{
        const b=body(natal,fast?.n.key||'moon')||body(natal,'sun');
        cards.push({kind:'pattern',label:'تذكير بنمطك',title:P[b.key][2],body:planet(b.key)+' الميلادي في '+sign(b)+'، في البيت '+b.house+'. قد تظهر دلالته من خلال '+H[b.house-1][0]+'.',action:P[b.key][3],glyph:z(b)+' '+glyph(b.key),source:planet(b.key)+' · '+sign(b)+' · البيت '+b.house,detail:'موضع ثابت في خريطة ميلادك؛ ليس عبورًا يوميًا.',day:label});
      }
    }
    // An explicitly linked, account-owned compatibility chart only.
    if(other){
      const bondKeys=['moon','mercury','venus','mars'],fastKeys=['moon','venus','mercury','mars'];
      const ac=aspects(natal,sky,fastKeys).filter(x=>bondKeys.includes(x.n.key)),bc=aspects(other,sky,fastKeys).filter(x=>bondKeys.includes(x.n.key));
      const both=ac.map(x=>({a:x,b:bc.find(y=>y.t.key===x.t.key)})).filter(x=>x.b).sort((x,y)=>x.a.score+x.b.score-y.a.score-y.b.score)[0];
      const a=both?.a||ac[0],b=both?.b||bc[0],name=linked.name;
      const descriptions=[a?'عندك '+planet(a.t.key)+' '+a.a.name+' '+planet(a.n.key)+' الميلادي':null,b?'عند '+name+' '+planet(b.t.key)+' '+b.a.name+' '+planet(b.n.key)+' الميلادي':null].filter(Boolean);
      const difficult=[a,b].filter(Boolean).some(c=>toneOf(c.a)==='tension'),supportive=[a,b].filter(Boolean).some(c=>toneOf(c.a)==='support'),t=difficult?'tension':supportive?'support':'neutral';
      cards.push({kind:'relationship',label:'العلاقة',title:descriptions.length?(difficult?'مساحة لفهم ما يثير التوتر':supportive?'فرصة لتواصل أوضح':'تأمل إيقاع العلاقة')+' مع '+name:'مساحة هادئة لقراءة علاقتك مع '+name,
      body:descriptions.length?descriptions.join('، و')+'. '+(difficult?'قد يكون التواصل أكثر حساسية، لذلك لا تستنتج ما يشعر به الطرف الآخر من هذه الزاوية وحدها. خذ وقتًا لتوضيح ما تحتاجه دون اتهام.':supportive?'يمكن استخدام هذا التوقيت للتأمل في فرص التفاهم والمبادرة، لا باعتباره ضمانًا لاستجابة الطرف الآخر.':'الاقتراب من هذه الموضوعات لا يعني أن المشاعر أو القرارات متطابقة لدى الطرفين.'):
      'لم نجد اتصالًا شخصيًا قريبًا ضمن النطاق المحدد لكواكب التواصل والعاطفة لدى الطرفين عند وقت الحساب. لا يدل ذلك على غياب المشاكل أو نجاح العلاقة.',
      tone:descriptions.length?t:null,source:descriptions.join(' · ')||'مقارنة العبور الحالي بخريطتي الميلاد',glyph:[a,b].filter(Boolean).map(c=>z(c.n)+' '+glyph(c.n.key)+' '+c.a.g+' '+glyph(c.t.key)).join(' · '),
      action:'اسأل عن احتياج الطرف الآخر بوضوح، ولا تفترض مشاعره أو قراره بناءً على القراءة.',detail:'نقارن القمر وعطارد والزهرة والمريخ العابرين بمواضع التواصل والعاطفة في خريطتيكما، ونذكر فقط الزوايا الفعلية ضمن النطاق المختار. لا نقيس سلوكًا فعليًا أو مشاعر مؤكدة.',day:label});
    }
    if(offset===0&&root.Astro.siderealLongitudeAt){
      let ml;try{ml=root.Astro.siderealLongitudeAt('moon',date.getTime());}catch(_){}if(Number.isFinite(ml)){const si=Math.floor(norm(ml)/30),nak=Math.floor(norm(ml)/(360/27));
      cards.push({kind:'general',label:'السماء العامة',title:'القمر النجمي في '+SIGN[si],body:'في التقويم الفيدي اليوم، يمر القمر بمنزلة '+NAK[nak]+'. هذه حركة عامة في السماء وفق النظام النجمي ولا تخص خريطتك وحدك. يمكنك مقارنتها بقراءتك الاستوائية الشخصية من دون الخلط بين النظامين.',glyph:Z[si]+' '+glyph('moon'),source:'الفلك الفيدي · لاهيري · منزلة '+NAK[nak],link:'#aq-today',day:label});}
    }
    // One real existing editorial article, clearly separate from computed readings.
    if(offset===0||offset===4){
     const map=[0,1,2,3,3,4,3,2,4,5,1,2],a=ARTICLE[map[(house-1+offset)%12]];
     cards.push({kind:'article',label:'من مكتبة عقيق',title:a[1],body:'قراءة مختارة للتأمل في موضوع '+h[0]+'؛ المقال عام ويمكنك قراءته بصورة مستقلة عن خريطتك.',link:a[2],day:label});
    }
  }
  if(pd&&(offset===0||!natal))cards.push({kind:'number',label:'رقم يومك الشخصي',title:PERSONAL[pd-1],body:'رقم يومك '+pd+' في مدرسة الأرقام. هذه دعوة للتأمل في إيقاع اليوم بصورة مستقلة عن حسابات الكواكب.',glyph:String(pd),source:'من تاريخ ميلادك وتاريخ هذا اليوم',action:'اسأل نفسك: ما خطوة واحدة واقعية تخدم هذا الموضوع اليوم؟',detail:'اختزال مجموع يوم وشهر ميلادك مع سنة وشهر ويوم التاريخ المعروض إلى رقم من ١ إلى ٩.',day:label});
  if(cards.length)days.push({date:dateOnly(date),label,cards,archive:offset>0});
 }
 return {days,complete:!!natal};
}
root.AqPersonalToday={compose,personalDay,aspects,natalPattern,eligibleRelationship};
const css=`
 body.pt-reading-view,body.pt-reading-view main.aqt{background:#fff!important}
 #aq-personal-today{direction:rtl;max-width:780px;width:100%;margin:0 auto 32px;color:#282528;background:#fff;font-family:Cairo,"IBM Plex Sans Arabic",sans-serif!important;box-sizing:border-box;padding:10px 25px 36px}
 #aq-personal-today *{box-sizing:border-box}#aq-personal-today h1,#aq-personal-today h2,#aq-personal-today p,#aq-personal-today summary{font-family:Cairo,"IBM Plex Sans Arabic",sans-serif!important}
 #aq-personal-today .pt-head{text-align:center;padding:14px 0 12px;margin:0;border-bottom:0}#aq-personal-today .pt-brand-row{display:flex;justify-content:center;align-items:center;gap:8px;margin:0 0 6px}
 #aq-personal-today .pt-kicker{font-size:11.5px;font-weight:700;color:#762940;letter-spacing:.015em}
 #aq-personal-today .pt-head h1{font-size:18px!important;font-weight:800!important;line-height:1.55!important;color:#292528!important;margin:0!important;text-align:center!important}
 #aq-personal-today .pt-head p{font:500 12px/1.7 Cairo,sans-serif!important;margin:0;color:#6b6663!important;text-align:center!important}
 #aq-personal-today .pt-day{margin:0}
 #aq-personal-today .pt-day-head{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:24px 0 12px;font-weight:800;font-size:13px;color:#615c59}
 #aq-personal-today .pt-day-head small{font-size:10px;font-weight:600;color:#77726d}
 #aq-personal-today .pt-card{display:flex;flex-direction:column;position:relative;min-height:min(530px,60svh);padding:27px 0 44px;margin:0;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;border-bottom:0!important;overflow:visible;color:#282528!important}
 #aq-personal-today .pt-head .pt-brand-logo{display:block;width:31px;height:31px;object-fit:contain;margin:0;flex:none} #aq-personal-today .pt-tone{font:700 12px/1.8 Cairo,sans-serif!important;align-self:flex-start;margin:0 0 8px}#aq-personal-today .pt-tone.support{color:#2d674b}#aq-personal-today .pt-tone.tension{color:#862b43}#aq-personal-today .pt-tone.neutral{color:#756d65}#aq-personal-today .pt-link-manage{margin:22px 0 18px;text-align:right;border:0;background:none}#aq-personal-today .pt-link-manage select{display:block;width:100%;margin:12px 0;padding:10px;border:1px solid #ddd4c5;border-radius:9px;background:white;color:#30282a;font:500 14px Cairo,sans-serif} #aq-personal-today .pt-meta{display:flex;flex-direction:column;gap:5px;align-items:flex-start;margin:0 0 18px}#aq-personal-today .pt-top{display:flex;justify-content:flex-start;align-items:center;gap:10px;text-align:right;margin:0}#aq-personal-today .pt-gold-rule{width:100%;height:1px;background:linear-gradient(90deg,transparent,#c5aa73 28%,#c5aa73 72%,transparent);opacity:.62;flex:none;margin:5px 0 4px}#aq-personal-today .pt-meta-footer{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;width:100%;gap:5px 10px}#aq-personal-today .pt-meta-footer .pt-tone{margin:0}#aq-personal-today .pt-meta-footer .pt-date{margin:0}
 #aq-personal-today .pt-label{font-size:13px;font-weight:800;color:#762940;letter-spacing:.01em}
 #aq-personal-today .pt-relationship .pt-symbol{font-size:19px!important;white-space:normal!important}#aq-personal-today .pt-symbol{font:500 25px/1.45 "Noto Sans Symbols 2","DejaVu Sans",sans-serif!important;direction:ltr;unicode-bidi:isolate;color:#2f292d;white-space:nowrap;flex:none}
 #aq-personal-today .pt-source{display:block;font:600 12.5px/1.85 Cairo,sans-serif!important;color:#77706d!important;background:transparent!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important}
 #aq-personal-today .pt-content{margin:0;position:relative;padding:2px 0 10px}
 #aq-personal-today .pt-date{display:block;font-size:12px;color:#77706d;font-weight:700;margin:0 0 13px}
 #aq-personal-today .pt-card h2{font-size:clamp(25px,6.2vw,33px)!important;font-weight:850!important;color:#282528!important;line-height:1.43!important;letter-spacing:normal!important;text-align:right!important;margin:0 0 18px!important}
 html body.pt-reading-view main.aqt #aq-personal-today#aq-personal-today .pt-body:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l){font:500 16px/2 Cairo,"IBM Plex Sans Arabic",sans-serif!important;color:#343032!important;text-align:right!important;margin:0 0 20px!important;max-width:66ch}
 #aq-personal-today .pt-more{display:flex!important;align-items:center;justify-content:center;gap:8px;width:max-content;max-width:100%;border:0!important;border-radius:0!important;background:transparent!important;text-align:center;color:#762940!important;padding:9px 2px;font:800 14px/1.7 Cairo,sans-serif!important;text-decoration:none!important;cursor:pointer;margin:18px auto 0;min-height:42px}
 #aq-personal-today .pt-more::after{content:'‹';font-size:24px;line-height:1}
 #aq-personal-today details>summary{list-style:none}#aq-personal-today details>summary::-webkit-details-marker{display:none}#aq-personal-today details[open] summary{margin-bottom:15px}#aq-personal-today details[open] summary::after{transform:rotate(-90deg)}
 #aq-personal-today .pt-detail{border-top:1px solid #e7e3df;padding-top:14px}
 #aq-personal-today .pt-detail p{font:500 14px/1.95 Cairo,sans-serif!important;color:#565052!important;margin:0 0 12px!important}
 #aq-personal-today .pt-invite{margin:16px 0 24px;padding:27px 0 30px;background:transparent;border:0;border-bottom:1px solid #e7e3df;border-radius:0}
 #aq-personal-today .pt-invite h2{font-size:27px!important;color:#292528!important;margin:0 0 12px!important}#aq-personal-today .pt-invite p{font:500 15px/1.95 Cairo,sans-serif!important;color:#605956!important}
 #aq-personal-today .pt-action{display:block;text-decoration:none!important;background:#762940;color:white!important;border:1px solid #762940;border-radius:999px;text-align:center;font:750 14px/1.7 Cairo,sans-serif!important;padding:13px;margin:12px auto;max-width:320px}
 #aq-personal-today .pt-secondary{background:transparent;color:#762940!important;border:0!important;text-decoration:underline!important;text-underline-offset:4px}
 #aq-personal-today .pt-notice{background:transparent;border:0;border-radius:0;padding:14px 0;color:#756c65;font:500 12px/1.9 Cairo,sans-serif!important;margin-bottom:14px}
 #aqn-today[data-pt-on="1"]{overflow-y:auto!important;align-items:stretch!important;justify-content:flex-start!important;background:white!important}
 #aqn-today[data-pt-on="1"] #aq-personal-today{flex:0 0 auto;margin-inline:auto}
 @media(max-width:360px){#aq-personal-today{padding-inline:20px}#aq-personal-today .pt-symbol{font-size:21px!important}}
 @media(min-width:850px){#aq-personal-today{padding-inline:50px}#aq-personal-today .pt-card{padding:30px 0 44px;min-height:425px}}
 `;
const create=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const link=(txt,url,cls='pt-action')=>{const e=create('a',cls,txt);e.href=url;return e};
let host=null,owner=null,generation=0,profile=null,place=null,linked=null,choices=[],linkedId=null,loading=false,client=null,sessionBound=false,loaded=false,stamp='',timer=null;
const onRoot=()=>location.pathname==='/'||location.pathname==='/index.html';
const active=()=>!onRoot()||location.hash.toLowerCase().startsWith('#today');
const accountUrl=()=>onRoot()?'#account':'/#account';
const generalUrl=()=>onRoot()?'/today/':'#aq-today';
function mount(){
 if(!active())return null;
 const target=onRoot()?document.getElementById('aqn-today'):document.querySelector('main.aqt');
 if(!target)return null;
 if(!document.getElementById('pt-css')){const s=create('style');s.id='pt-css';s.textContent=css;document.head.append(s);}
 if(!host||!host.isConnected){document.body.classList.add('pt-reading-view');host=create('section');host.id='aq-personal-today';host.setAttribute('aria-label','يومك الشخصي');if(onRoot()){target.replaceChildren(host);target.dataset.ptOn='1';target.dataset.filled='1';}else target.prepend(host);}
 return host;
}
function header(){const h=create('header','pt-head'),row=create('div','pt-brand-row'),logo=create('img','pt-brand-logo');logo.src='/assets/images/brand/logo-mark-160.png';logo.alt='عقيق أسترو';logo.width=31;logo.height=31;row.append(logo,create('h1','', 'يومك مع عقيق'));h.append(row,create('p','', 'توقعات اليوم الشاملة من خريطتك الفلكية'));return h}
function invite(title,text,cta='انضم أو سجّل الدخول'){
 const h=mount();if(!h)return;h.replaceChildren(header());const c=create('article','pt-invite');c.append(create('h2','',title),create('p','',text),link(cta,accountUrl()),link('تقويم السماء العام',generalUrl(),'pt-action pt-secondary'));h.append(c);
}
function buildCard(c){
 const type=c.kind==='day'?'daycard':c.kind,el=create('article','pt-card pt-'+type);
 el.dataset.readingType=c.kind;const top=create('div','pt-top');if(c.glyph){const gl=create('span','pt-symbol',c.glyph);gl.setAttribute('aria-label',c.source||c.label);top.append(gl);}
 const content=create('div','pt-content');content.append(create('h2','',c.title),create('p','pt-body',c.body));
 if(c.link)content.append(link(c.kind==='general'?'شاهد تقويم السماء العام':'اقرأ المقال',c.link,'pt-more'));else {const d=create('details');d.append(create('summary','pt-more','تعمّق أكثر'));const detail=create('div','pt-detail');if(c.deep)detail.append(create('p','',c.deep));detail.append(create('p','',c.action),create('p','',c.detail));d.append(detail);content.append(d);}
 const meta=create('div','pt-meta');if(c.glyph)meta.append(top);if(c.source)meta.append(create('span','pt-source',c.source));if(c.glyph||c.source){const rule=create('div','pt-gold-rule');rule.setAttribute('aria-hidden','true');meta.append(rule);}const footer=create('div','pt-meta-footer');if(c.tone)footer.append(create('span','pt-tone '+c.tone,toneText(c.tone)));footer.append(create('time','pt-date',c.day));meta.append(footer);el.append(meta,content);return el;
}
function linkManager(){
 const box=create('details','pt-link-manage');box.append(create('summary','pt-more',linked?'إدارة العلاقة المرتبطة':'ربط شخص من خرائط التوافق'));
 const expl=create('p','pt-notice','اختر خريطة توافق محفوظة تخصك أنت وطرفًا آخر. لا نستخدم بيانات أشخاص محفوظة على الجهاز دون إثبات ملكيتها.');
 box.append(expl);
 if(!choices.length){box.append(link('احسب خريطة توافق واحفظها','/synastry/','pt-action pt-secondary'));return box;}
 const sel=create('select');sel.setAttribute('aria-label','الشخص المرتبط');sel.append(new Option('بدون علاقة مرتبطة',''));
 for(const item of choices)sel.append(new Option(item.name,item.id));
 sel.value=linkedId||'';const btn=create('button','pt-action','حفظ الاختيار');btn.type='button';const msg=create('p','pt-notice');msg.setAttribute('role','status');
 btn.addEventListener('click',async()=>{const id=owner,g=generation,selected=choices.find(x=>x.id===sel.value)||null;btn.disabled=true;msg.textContent='جارٍ الحفظ…';try{
 const session=(await client.auth.getSession()).data?.session;if(session?.user?.id!==id||g!==generation)throw Error('session');
 const r=await client.auth.updateUser({data:{aqeeq_today_relationship_v1:selected?.id||null}});if(r.error)throw r.error;if(g!==generation||owner!==id)return;
 linked=selected;linkedId=selected?.id||null;draw();}catch(_){if(g===generation){msg.textContent='تعذر حفظ الربط. حاول مرة أخرى.';btn.disabled=false;}}});
 box.append(sel,btn,msg);return box;
}
function eligibleRelationship(row,p,myPlace,atlas){
 if(!row||row.user_id!==p.id||row.input_data?.form!=='cp-form'||!myPlace)return null;
 const f=row.input_data.fields||{},ps=row.input_data.places||{},time=v=>String(v||'').slice(0,5);
 if(f['cp1-date']!==p.birth_date||time(f['cp1-time'])!==time(p.birth_time)||f['cp1-unknown']||String(ps['cp1-city'])!==String(myPlace.id))return null;
 if(!f['cp2-date']||!f['cp2-time']||f['cp2-unknown']||!ps['cp2-city'])return null;
 const loc=atlas.cities.find(x=>String(x.id)===String(ps['cp2-city']));if(!loc)return null;
 const partner={birth_date:f['cp2-date'],birth_time:time(f['cp2-time']),birth_time_unknown:false};
 if(!positionAt(partner,loc))return null;
 return {id:row.id,name:String(f['cp2-name']||'الشخص الآخر').slice(0,50),profile:partner,place:loc};
}
async function getLinks(p,loc,session,g){
 choices=[];linked=null;linkedId=null;if(!loc||!root.AqBirthAtlas?.load)return;
 try{const r=await client.from('account_saved_charts').select('id,user_id,input_data').eq('user_id',p.id).eq('input_data->>form','cp-form').limit(50);
 if(g!==generation||owner!==p.id||r.error||!Array.isArray(r.data))return;
 const atlas=await root.AqBirthAtlas.load();if(g!==generation||owner!==p.id)return;
 choices=r.data.map(row=>eligibleRelationship(row,p,loc,atlas)).filter(Boolean);linkedId=session.user.user_metadata?.aqeeq_today_relationship_v1||null;linked=choices.find(x=>x.id===linkedId)||null;
 }catch(_){if(g===generation&&owner===p.id){choices=[];linked=null;linkedId=null;}}
}
function draw(now=new Date()){
 const h=mount();if(!h||!profile)return;
 const result=compose(profile,place,now,linked);h.replaceChildren(header());
 if(!result.complete){const n=create('div','pt-notice','أضف تاريخ الميلاد ووقت الميلاد ومدينة الميلاد الصحيحة لتظهر البيوت والعبورات الشخصية. لا نفترض وقتًا أو مكانًا بدل بياناتك.');n.append(link('استكمال البيانات',accountUrl(),'pt-action pt-secondary'));h.append(n);}
 for(const day of result.days){const sec=create('section','pt-day');sec.dataset.date=day.date;sec.append(...day.cards.map(buildCard));if(!day.archive&&result.complete)sec.append(linkManager());h.append(sec);}
 const note=create('p','pt-notice','القراءات الماضية محسوبة عند منتصف كل يوم بتوقيت جهازك، وليست سجلًا لنص سبق عرضه. مواضع الكواكب محسوبة وفق الفلك الاستوائي؛ تُقرأ الدلالات للتأمل.');
 h.append(note);h.append(link('تقويم اليوم العام والساعات الفلكية',generalUrl(),'pt-action pt-secondary'));
}
async function resolvePlace(p){
 if(!p.birth_city||!p.birth_country)return null;
 for(let i=0;i<60&&!root.AqBirthAtlas?.load;i++)await new Promise(r=>setTimeout(r,100));
 if(!root.AqBirthAtlas?.load)return null;try{const a=await root.AqBirthAtlas.load(),norm=root.AqBirthAtlas.norm,c=a.countries.filter(x=>x.terms.includes(norm(p.birth_country)));if(c.length!==1)return null;const v=a.cities.filter(x=>x.country.code===c[0].code&&x.terms.includes(norm(p.birth_city)));return v.length===1?v[0]:null;}catch(_){return null}
}
function updatePublicHeader(signed){
 if(onRoot())return;const a=document.querySelector('header .aqh-join');if(!a)return;const span=a.querySelector('span');if(!span)return;
 a.href=signed?'/?aq_design_preview=1#for-you':'/#account';span.textContent=signed?'أنت':'انضم الآن';span.setAttribute('data-i18n-ar',span.textContent);span.setAttribute('data-i18n-en',signed?'You':'Join now');a.setAttribute('aria-label',signed?'صفحة أنت':'انضم الآن');
}
async function applySession(session,force=false){
 const next=session?.user?.id||null,g=++generation;if(next!==owner){owner=next;profile=null;place=null;linked=null;linkedId=null;choices=[];stamp='';loaded=false;}
 if(!active())return;updatePublicHeader(!!next);
 if(!next){loaded=true;invite('يومك يبدأ من خريطتك','سجّل الدخول لتظهر لك رسالتك اليومية، تذكير بنمطك، والعبورات التي تخصك مع قراءات الأيام الماضية. ويمكنك تصفح تقويم السماء العام بدون حساب.');return;}
 if(!force&&loaded&&profile){draw();return;}
 invite('جارٍ إعداد يومك','نستعيد بيانات الميلاد المحفوظة في حسابك.','تعديل بياناتي');
 try{
 const r=await client.from('profiles').select('id,first_name,birth_date,birth_time,birth_time_unknown,birth_city,birth_country').eq('id',next).maybeSingle();
 if(g!==generation||owner!==next||!active())return;if(r.error)throw r.error;if(!r.data||r.data.id!==next||!r.data.birth_date){loaded=true;invite('أكمل بيانات ميلادك','نحتاج إلى بياناتك حتى لا تظهر لك قراءة عامة باعتبارها شخصية.','استكمال بياناتي');return;}
 const p=r.data,loc=await resolvePlace(p);for(let i=0;i<60&&!root.Astro?.chart;i++)await new Promise(r=>setTimeout(r,100));
 if(g!==generation||owner!==next||!active())return;profile=p;place=loc;if(!root.Astro?.chart)throw Error('engine');await getLinks(p,loc,session,g);if(g!==generation||owner!==next)return;loaded=true;draw();
 }catch(_){if(g===generation&&owner===next){profile=null;place=null;loaded=false;invite('تعذر تجهيز القراءة','أعد فتح الصفحة عند توفر الاتصال. لم نعرض بيانات غير مؤكدة.','فتح حسابي');}}
}
async function getClient(){
 if(root.aqeeqSupabase)return root.aqeeqSupabase;
 if(onRoot())for(let i=0;i<55&&!root.aqeeqSupabase;i++)await new Promise(r=>setTimeout(r,100));
 if(root.aqeeqSupabase)return root.aqeeqSupabase;
 if(!root.supabase?.createClient)await new Promise((ok,no)=>{const s=create('script');s.src='/assets/js/vendor/supabase-umd.js';s.onload=ok;s.onerror=no;document.head.append(s);});
 return (await import('/supabase-client.js')).supabase;
}
async function start(force=false){
 if(!active()||loading)return;const h=mount();if(!h)return;loading=true;
 try{
 client=client||await getClient();if(!sessionBound){sessionBound=true;client.auth.onAuthStateChange((_,s)=>setTimeout(()=>applySession(s,true),0));}
 const r=await client.auth.getSession();if(r.error)throw r.error;await applySession(r.data?.session,force);
 }catch(_){invite('يومك يبدأ من خريطتك','تعذر التأكد من تسجيل الدخول. تستطيع فتح حسابك أو متابعة تقويم السماء العام.');}
 finally{loading=false;}
}
function open(){if(!active())return;let count=0;const attempt=()=>{if(mount())start(true);else if(count++<30)setTimeout(attempt,150);};attempt();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',open);else open();
window.addEventListener('hashchange',open);document.addEventListener('aqeeq:profile-saved',()=>start(true));
document.addEventListener('aq:session',()=>{if(active())start(true)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active()&&profile)draw()});
timer=setInterval(()=>{if(active()&&profile){const now=new Date(),s=dateOnly(now)+'|'+now.getHours()+'|'+Math.floor(now.getMinutes()/15);if(s!==stamp){stamp=s;draw(now);}}},60000);
})(window);
