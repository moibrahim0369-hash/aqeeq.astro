/* Public sample pages and the Moon-sign guide; never reads any birth or payment data. */
(function () {
'use strict';
const scope=document.querySelector('#year2027 [data-r27-public]');
if(!scope)return;
const byId=id=>document.getElementById('r27-'+id);
const dialog=byId('book-dialog');
function show(n){scope.querySelectorAll('[data-art]').forEach(x=>x.hidden=x.dataset.art!==n);scope.querySelectorAll('[data-switch]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.switch===n)));dialog.scrollTop=0;}
scope.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>{show(b.dataset.page);dialog.showModal();}));
scope.querySelectorAll('[data-switch]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.switch)));
byId('dismiss').addEventListener('click',()=>dialog.close());
const readings=[
['الحمل','♈','حين تصبح مسؤوليتك أقرب إليك','ربما تُغلق في أول السنة التزامًا يستنزفك من وراء الستار، ثم تظهر مسؤولية لا تستطيع تركها لغيرك.','يتنقل زحل بين الموضع الثاني عشر والأول من القمر. في الحوت تبرز حدود الراحة والانسحاب، ومع دخوله الحمل قد يصبح السؤال: ما المسؤولية التي تختار حملها بنفسك؟','يفتح المشتري تباعًا موضوع البيت والأسرة، ثم الإبداع وما تحب أن تعطيه وقتًا، ثم تفاصيل العمل والروتين قرب نهاية السنة.'],
['الثور','♉','من دائرة الناس إلى وقتك الخاص','قد يملأ مشروع مشترك تقويمك، قبل أن يظهر الفرق بين لقاء يقرّبك من هدفك وموعد تحضره بحكم العادة.','زحل في الحادي عشر من القمر يعيد اختبار التزامات الأصدقاء والجماعات. انتقاله إلى الثاني عشر يسلّط الضوء على ما تحتاج أن تنهيه أو تخفّف حضوره.','يبدأ المشتري من التعلّم والمهارات اليومية، ثم ينتقل إلى البيت والأسرة، ويصل إلى موضع الإبداع والهوايات في آخر السنة.'],
['الجوزاء','♊','عمل يمكنك أن تبني عليه','حين يُطلب منك تحمّل دور أوضح في العمل، قد تكتشف أن جزءًا من المهمة هو اختيار من يكمل الطريق معك.','ينتقل زحل بين العاشر والحادي عشر من القمر: من المسؤولية المهنية والصورة العامة إلى الأهداف بعيدة المدى ودور الأصدقاء والزملاء فيها.','تبدأ القراءة بمواردك وكيف تديرها؛ ثم يلعب التواصل والتعلّم دورًا أكبر، قبل أن يتجه الاهتمام إلى البيت والاستقرار العائلي.'],
['السرطان','♋','حين يُختبر ما تعلّمته','دراسة أو اتجاه فكري قد يشغلك فترة، ثم يأتي موقف في العمل يريك ما تستطيع تطبيقه مما تعلّمته.','زحل في التاسع من القمر يتصل بالتعلّم والرؤية. انتقاله إلى العاشر يبرز التزامات العمل، وما تمنحه وقتًا حين تتعارض مسؤوليتان.','يمرّ المشتري على موضع الذات أولًا، ثم الموارد والكلام داخل الأسرة، ثم مجال المهارة والتواصل اليومي.'],
['الأسد','♌','اتفاقات تستحق مراجعة هادئة','إذا بدا لك اتفاق مالي أو عائلي غامضًا، فقد يكون ترتيب بنوده أهم من اتخاذ قرار سريع بشأنه.','الموضع الثامن من القمر يرتبط بما تتشاركه مع غيرك وتحولاته. ومع عبور زحل إلى التاسع تنتقل القراءة نحو الدراسة أو المعتقدات أو الطريق الذي تريد إكماله.','يمر المشتري أولًا بموضع الراحة وما يجري بعيدًا عن الأنظار، ثم يبرز حضورك الشخصي، ثم طريقة استعمال مواردك وصوتك.'],
['العذراء','♍','ما الذي تتقاسمه فعلًا؟','أحيانًا يبدأ التغيير من حوار بسيط: أيّ جزء من الالتزام يخصني وأيّ جزء يفترض أن نتقاسمه؟','زحل يتحرك بين السابع والثامن من القمر. الأول يبرز حدود الشراكات، والثاني يطلب انتباهًا لما يُدار بصورة مشتركة، من الوقت إلى الالتزامات المالية.','تأتي البداية من شبكة الأصدقاء والأهداف، ثم من فسحة للمراجعة والراحة، قبل أن ينتقل المشتري في نهاية السنة إلى موضع الذات.'],
['الميزان','♎','من ترتيب يومك إلى ترتيب الاتفاق','إذا أخذت منك الأعمال الصغيرة كل المساحة، فقد يكون ضغط اليوم مرتبطًا باتفاق لم يتحدّد فيه دور كل طرف.','زحل في السادس من القمر يركّز على العمل اليومي والواجبات، ودخوله السابع ينقل الثقل إلى الشراكات وما يحتاج فيها إلى شروط واضحة.','يبرز المشتري العمل والاتجاه المهني، ثم العلاقات التي تساعدك على المدى الطويل، ثم ما يمكن تقليله لتستعيد وقتًا لك.'],
['العقرب','♏','ما تحبّه يحتاج إلى مساحة ثابتة','الفكرة التي تعود إليها في أوقات الفراغ قد تحتاج موعدًا في الأسبوع أكثر مما تحتاج دفعة حماس جديدة.','يتحرك زحل من الخامس إلى السادس من القمر ثم يعود. تتبدل الأولوية بين رعاية مشروع إبداعي أو مسؤولية مرتبطة بالأبناء، وبين تنظيم الجهد والمهام اليومية.','المشتري يوسّع موضوع التعلّم أو السفر، ثم يربطه بالمسار المهني، قبل أن يبرز دور الناس والأهداف المشتركة.'],
['القوس','♐','بين البيت وما تصنعه خارجَه','قد تضطر إلى إفساح مكان لهواية أو مشروع شخصي من دون ترك ما يحتاج إليك في البيت.','زحل ينتقل بين الرابع والخامس من القمر: شؤون البيت والاستقرار أولًا، ثم المسؤولية في الإبداع أو متابعة ما يحتاج إلى رعاية مستمرة.','يبدأ المشتري من الموارد المشتركة، ثم يفتح باب الدراسة أو اتساع النظرة، ويصل في آخر السنة إلى موضع العمل والاتجاه المهني.'],
['الجدي','♑','بناء الاستقرار على عادات ملموسة','قد يظهر أثر قرار كبير عن البيت في تفاصيل أصغر: المشوار المتكرر، أو ما تستطيع الالتزام به أسبوعًا وراء أسبوع.','زحل ينتقل من الثالث إلى الرابع من القمر. ينتقل السؤال من المهارة والجهد المتكرر إلى الأساس المنزلي أو العائلي الذي يعتمد عليه يومك.','تبدأ قراءة المشتري من الشراكات، ثم تنتقل إلى ما يتقاسمه الطرفان، وتنتهي في مجال التعلّم والاتجاهات التي توسّع أفقك.'],
['الدلو','♒','من تدبير الموارد إلى صقل مهارة','حين يتضح أمامك ما يمكنك صرفه من وقت ومال، يسهل أن تختار مهارة واحدة تعود إليها بدل توزيع جهدك على كل شيء.','زحل في الثاني من القمر يلفت الانتباه إلى الموارد ومسؤوليات الأسرة. انتقاله إلى الثالث يعيد التركيز على الممارسة المتكررة والتواصل.','يمرّ المشتري أولًا بمجال العمل اليومي، ثم الشراكات، ثم المال أو الأعباء التي تتقاسمها مع الآخرين.'],
['الحوت','♓','إيقاعك الشخصي وما يسانده','قد تبدأ السنة وأنت تعيد النظر في ما تستطيع حمله، ثم يتحول السؤال إلى الميزانية أو الكلام الذي تحتاج أن تقوله داخل البيت.','يتحرك زحل بين الأول والثاني من القمر. يتبدل التركيز بين الحدود والمسؤولية الشخصية وبين الموارد والأسرة وطريقة التعبير.','يبدأ المشتري في موضع الإبداع وما يمنحك المتعة، ثم ينتقل إلى تنظيم المهام، ويصل في نهاية السنة إلى الشراكات والاتفاقات.']
];
const opts=byId('moon-options');
const signSlugs=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
function paintSign(index){
  const [name,,heading,lead,saturn,jupiter]=readings[index];
  byId('sign-label').textContent='القمر في '+name;
  const link=byId('sign-guide-link');link.href='https://aqeeqastro.com/signs/'+signSlugs[index]+'/';link.textContent='افتح دليل '+name+' في عقيق';
  byId('sign-head').textContent=heading;byId('sign-lead').textContent=lead;
  byId('sign-saturn').textContent=saturn;byId('sign-jupiter').textContent=jupiter;
  [...opts.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
}
readings.forEach(([name,symbol],i)=>{
  const button=document.createElement('button');button.type='button';
  button.setAttribute('aria-controls','r27-moon-reading');
  const icon=document.createElement('img');icon.className='r27-zodiac';icon.alt='';icon.width=88;icon.height=88;icon.src='assets/images/report-2027/zodiac/'+(i+1)+'.svg';
  button.append(icon,document.createTextNode(name));opts.append(button);
  button.addEventListener('click',()=>paintSign(i));
});
paintSign(0);
const cycleText={
  'الحمل':'زحل في الحوت يقع قبل قمر الحمل ببرج واحد، وهي المرحلة الأولى. عند عبوره إلى الحمل يصل إلى برج القمر، فتبدأ المرحلة الوسطى، ثم تعود الأولى مع رجوعه إلى الحوت.',
  'الثور':'تبدأ المرحلة الأولى عندما يدخل زحل الحمل، البرج السابق لقمر الثور. تتوقف في هذه السنة عندما يعود زحل إلى الحوت.',
  'الدلو':'زحل في الحوت يقع بعد قمر الدلو ببرج واحد، وهي المرحلة الأخيرة. خروجه إلى الحمل يوقفها مؤقتًا، ورجوعه إلى الحوت يعيدها.',
  'الأسد':'ضايّا الثامن: يقع زحل ثامنًا من قمر الأسد في الحوت. تتوقف هذه المرحلة حين يدخل الحمل وتعود عند رجوعه إلى الحوت.',
  'العذراء':'ضايّا الثامن: يصل زحل إلى الثامن من قمر العذراء عند دخوله الحمل. تتوقف المرحلة عند عودته إلى الحوت.',
  'القوس':'ضايّا الرابع: يقع زحل رابعًا من قمر القوس في الحوت. تتوقف المرحلة مع دخوله الحمل وتعود برجوعه إلى الحوت.',
  'الجدي':'ضايّا الرابع: يصبح زحل رابعًا من قمر الجدي عند دخوله الحمل، ثم تتوقف المرحلة عند رجوعه إلى الحوت.',
  'الحوت':'زحل في الحوت يعبر برج القمر نفسه، وهي المرحلة الوسطى. عبوره إلى الحمل يبدأ المرحلة الأخيرة، ثم تعود الوسطى مع رجوعه إلى الحوت.'
};
function showCycle(){const name=byId('sign-label').textContent.replace('القمر في ','');const text=cycleText[name]||'لا يقع زحل في مواضع ساديه ساتي أو ضايّا لهذا البرج خلال انتقالاته الواردة في الدليل.';byId('sign-cycle').hidden=false;byId('sign-cycle-text').textContent=text;}
opts.addEventListener('click',showCycle);
showCycle();
scope.addEventListener('click',event=>{
  const link=event.target.closest('[data-r27-jump]');
  if(!link||!scope.contains(link))return;
  const target=document.getElementById(link.dataset.r27Jump);
  if(!target)return;
  event.preventDefault();
  target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
  target.focus({preventScroll:true});
});
window.addEventListener('hashchange',()=>{if(location.hash!=='#year2027'&&dialog.open)dialog.close();});

(function () {
  'use strict';
  var section = scope.querySelector('.r27-tool-search');
  if (!section) return;
  var form = section.querySelector('form'), field = section.querySelector('input');
  var panel = section.querySelector('.r27-tool-search-panel'), list = section.querySelector('ul');
  var status = section.querySelector('[role="status"]');
  var base = 'https://aqeeqastro.com';
  var tools = [
    ['الخريطة الفلكية', 'خريطة الميلاد الغربية', base+'/#chart', 'حساب خريطة طالع ميلاد الغربية natal birth chart'],
    ['الخريطة الفيدية', 'خريطة الميلاد وبرجك القمري والطالع', base+'/#astro-maps/sidereal', 'الخريطة الفلكية الفيدية خريطه فلكيه فلك الهندي جيوتيش قمر kundali jyotish birth rashi'],
    ['توافق الزواج الفيدي', 'قراءة العلاقة من خريطتي الميلاد', base+'/#vedic-match', 'توافق زواج الزواج ارتباط علاقات زوج زواجي marriage'],
    ['توافق ٣٦ غونا', 'المقارنة الفيدية التقليدية', base+'/#compat', 'توافق 36 غونا غونة غونه نقاط اش تاكوت أشتاكوت gun milan kundali matching'],
    ['توقعات اليوم', 'الغربي والفيدي والساعات الفلكية حسب المدينة', base+'/today/', 'توقعات اليوم ساعات ساعة نحس سعيدة هورا الوقت الشروق غروب hora اليوم تقويم بانشانغ'],
    ['السماء الآن', 'مواضع الكواكب والخريطة اللحظية', base+'/live-sky/', 'سماء الان احداثيات السماء الكواكب اليوم الخريطة الفلكية الآن live sky'],
    ['الساعات الفلكية', 'افتح جدول الساعات مباشرة', base+'/today/#td-hours', 'ساعه ساعات ساعة زحل هورا تحديد الوقت فلكيه hora planet hour'],
    ['توقعات الأبراج', 'قراءات عامة للأبراج', base+'/#signs', 'برج أبراج الابراج توقع تنبؤات horoscope'],
    ['دليل الأبراج القمرية ٢٠٢٧', 'قراءة زحل والمشتري لكل برج قمري', '#year2027@r27-moon-guide', 'برج قمري القمر الابراج 2027 القمريه زحل مشتري rashifal'],
    ['حساب قراءة ٢٠٢٧', 'بيانات الميلاد لتقرير السنة', '#year2027@y27-form', 'تقرير 2027 تقرير٢٠٢٧ فورم الحساب بيانات ميلاد'],
    ['عينات تقرير ٢٠٢٧', 'شاهد الغلاف ونماذج صفحات التقرير', '#year2027@r27-samples', 'نماذج معاينة مجانا pdf الغلاف شاهد قبل أن تختار'],
    ['الداشا الفيدية', 'الفترات الكوكبية في خريطة الميلاد', base+'/?vedic=dasha#astro-maps/sidereal', 'داشا الداشا فترات كوكبيه فيمشوتاري مها داشا dasha'],
    ['ساديه ساتي', 'عبور زحل بالنسبة إلى القمر', base+'/?vedic=sade#astro-maps/sidereal', 'سادي ساتي زحل ساديساتي sade sati'],
    ['منزل القمر · نكشاترا', 'منازل القمر في الفلك الفيدي', base+'/?vedic=lunar#astro-maps/sidereal', 'ناكشاترا نكشاترا نكشاتره منازل القمر nakshatra'],
    ['العودة الشمسية الفيدية', 'خريطة فارشافالا من عيد ميلاد إلى آخر', base+'/?vedic=varshaphala#astro-maps/sidereal', 'عودة شمسية فارشافالا تاجيكا خريطة سنوية varshaphala'],
    ['خريطة المهنة', 'داشامشا · الخريطة الفيدية العاشرة', base+'/?vedic=c:10#astro-maps/sidereal', 'عمل المهنه شغل العمل المهنة d10 dashamsha'],
    ['خريطة المال', 'هورا · الخريطة الفيدية الثانية', base+'/?vedic=c:2#astro-maps/sidereal', 'مال فلوس موارد ثروة المال d2'],
    ['الكسوف والخسوف', 'تقويم الظواهر الفلكية', base+'/#astro-maps/eclipses', 'كسوف خسوف الشمس القمر eclipse'],
    ['مكتبة عقيق', 'المقالات والأدلة', base+'/library/', 'مكتبه مقالات مكتبة قراءة مكتبة الفلك'],
    ['مسار الحياة', 'حساب رقم مسار الحياة', base+'/#lifepath', 'الأرقام ارقام مسار الحياة life path رقم']
  ];
  function norm(s) {
    return s.normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[٠-٩۰-۹]/g, function (x) { return String(x.charCodeAt(0) & 15); })
      .replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().replace(/\s+/g,' ');
  }
  function search(s) {
    var q = norm(s); if (!q) return [];
    var words = q.split(' ').map(function (w) { return w.length>3 ? w.replace(/^ال/, '') : w; });
    return tools.map(function (entry, i) {
      var title=norm(entry[0]), plain=title.replace(/(^| )ال(?=\S{2})/g,'$1');
      var all=norm(entry[0]+' '+entry[1]+' '+entry[3]);
      var score = title===q ? 1000 : plain===words.join(' ') ? 990 :
        words.every(function (t) { return all.includes(t); }) ?
        30 + words.reduce(function (a,t) { return a+(title.includes(t)?16:0); },0) : 0;
      return {entry:entry,score:score,i:i};
    }).filter(function (x) { return x.score>0; }).sort(function (a,b) { return b.score-a.score || a.i-b.i; })
      .slice(0,6).map(function(x){return x.entry;});
  }
  function close() { panel.hidden=true; }
  function render() {
    var query = field.value.trim(), hits = search(query);
    list.replaceChildren();
    if (!query) { close(); return hits; }
    panel.hidden=false;
    status.textContent=hits.length?'نتائج البحث':'لم نجد أداة بهذا الاسم. جرّب: توافق الزواج أو الخريطة الفلكية.';
    hits.forEach(function (item) {
      var row=document.createElement('li'), a=document.createElement('a'), title=document.createElement('b'), hint=document.createElement('small');
      const [href,jump]=item[2].split('@');a.href=href;if(jump)a.dataset.r27Jump=jump; title.textContent=item[0]; hint.textContent=item[1]; a.append(title,hint);row.append(a);list.append(row);
      a.addEventListener('click',close);
    });
    return hits;
  }
  field.addEventListener('input',render);
  field.addEventListener('focus',function(){ if(field.value.trim()) render(); });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var hits=render(), first=list.querySelector('a');
    if(first && (hits.length===1 || norm(hits[0][0])===norm(field.value))) first.click();
    else if(first) first.focus(); else field.focus();
  });
  section.addEventListener('keydown',function(e){
    if(e.key==='Escape'){ e.preventDefault(); field.focus(); close(); return; }
    if(panel.hidden || (e.key!=='ArrowDown' && e.key!=='ArrowUp')) return;
    var links=Array.from(list.querySelectorAll('a')); if(!links.length) return;
    e.preventDefault();
    var i=links.indexOf(document.activeElement);
    if(e.key==='ArrowDown') links[(i+1)%links.length].focus();
    else if(i<=0) field.focus(); else links[i-1].focus();
  });
  document.addEventListener('pointerdown',function(e){ if(!section.contains(e.target)) close(); });
})();

})();

/* Reuse the site's existing search dialog, including its article results. */
(() => {
  const quick = document.querySelector('.aq-strip-search');
  const native = document.querySelector('[data-aqh-search]');
  if (!quick || !native) return;
  quick.addEventListener('click', () => {
    if (location.hash === '#year2027') {
      const field = document.getElementById('r27-tool-search-input');
      if (field && field.getClientRects().length) {
        field.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        field.focus({preventScroll:true});
        return;
      }
    }
    native.click();
  });
})();
