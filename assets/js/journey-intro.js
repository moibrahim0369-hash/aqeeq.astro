(function(){
  var ICO={
    chart:'<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="8"/><path d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l3.5 3.5M32.5 32.5 36 36M36 12l-3.5 3.5M15.5 32.5 12 36"/><circle cx="24" cy="24" r="1.8" fill="currentColor"/>',
    vedic:'<circle cx="24" cy="24" r="16"/><path d="M24 8l16 16-16 16L8 24z"/><path d="M24 15l9 9-9 9-9-9z" stroke-opacity=".55"/>',
    matrix:'<path d="M24 5l19 19-19 19L5 24z"/><path d="M24 14l10 10-10 10-10-10z"/><path d="M24 5v38M5 24h38" stroke-opacity=".55"/><circle cx="24" cy="24" r="2" fill="currentColor"/>',
    child:'<circle cx="24" cy="24" r="16"/><path d="M24 13l9 11-9 11-9-11z"/><path d="M24 19l4 5-4 5-4-5z" stroke-opacity=".55"/>',
    lifepath:'<circle cx="11" cy="38" r="3.5"/><path d="M11 34.5V30a7 7 0 0 1 7-7h12a7 7 0 0 0 7-7v-3"/><circle cx="37" cy="9" r="3.5"/><circle cx="24" cy="23" r="2" fill="currentColor"/>',
    karmic:'<circle cx="24" cy="9" r="4"/><circle cx="24" cy="24" r="4"/><circle cx="24" cy="39" r="4"/><path d="M24 13v7M24 28v7"/><path d="M15 9h-4M33 39h4" stroke-opacity=".6"/>',
    saju:'<rect x="7" y="8" width="7" height="32" rx="1.5"/><rect x="17" y="8" width="7" height="32" rx="1.5"/><rect x="27" y="8" width="7" height="32" rx="1.5"/><path d="M37 8h4v32h-4" stroke-opacity=".55"/>',
    kigaku:'<rect x="9" y="9" width="8" height="8" rx="1.5"/><rect x="20" y="9" width="8" height="8" rx="1.5"/><rect x="31" y="9" width="8" height="8" rx="1.5"/><rect x="9" y="20" width="8" height="8" rx="1.5"/><rect x="20" y="20" width="8" height="8" rx="1.5"/><rect x="31" y="20" width="8" height="8" rx="1.5"/><rect x="9" y="31" width="8" height="8" rx="1.5"/><rect x="20" y="31" width="8" height="8" rx="1.5"/><rect x="31" y="31" width="8" height="8" rx="1.5"/>',
    ziwei:'<rect x="7" y="7" width="34" height="34" rx="4"/><path d="M24 7v34M7 24h34" stroke-opacity=".5"/><circle cx="24" cy="24" r="5"/>',
    compat:'<circle cx="18" cy="24" r="11"/><circle cx="30" cy="24" r="11"/><path d="M24 15v18" stroke-opacity=".45"/>',
    sky:'<path d="M30 9a15 15 0 1 0 9 25 12 12 0 0 1-9-25z"/><path d="M12 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/><path d="M37 34l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    signs:'<circle cx="24" cy="24" r="16"/><path d="M24 8v5M24 35v5M8 24h5M35 24h5M13 13l3.5 3.5M31.5 31.5 35 35M35 13l-3.5 3.5M16.5 31.5 13 35"/>',
    year:'<rect x="8" y="12" width="32" height="28" rx="4"/><path d="M8 21h32M16 8v8M32 8v8"/><path d="M24 26v9M19.5 30.5h9"/>',
    book:'<path d="M24 14c-4-3-9-4-14-4v24c5 0 10 1 14 4 4-3 9-4 14-4V10c-5 0-10 1-14 4z"/><path d="M24 14v24"/>'
  };
  var T=[
   ['chart','الخريطة الفلكية','سماء يوم ميلادك كما كانت: مواقع الكواكب والبيوت والزوايا بينها.'],
   ['vedic','الخرائط الفيدية والداشا','خرائطك في علم الفيدا وفترات الداشا التي تمر بها الآن.'],
   ['matrix','مصفوفة القدر','الدرس الذي يتكرر في حياتك، محسوبًا من تاريخ ميلادك.'],
   ['child','مصفوفة الطفل','المصفوفة نفسها لطفلك، لتفهم طبعه وطريقه.'],
   ['lifepath','مسار الحياة','إلى أين يقودك رقم ميلادك.'],
   ['karmic','الذيل الكارمي','ما الكارما التي تحملها؟ قراءة من ثلاثة أرقام: الجذر والظل والنتيجة.'],
   ['saju','الساجو','الأعمدة الأربعة في التقليد الكوري والصيني.'],
   ['kigaku','تسع النجوم','نجمتك من 1 إلى 9 وسنتك معها.'],
   ['ziwei','زي وي دو شو','النجمة البنفسجية وبيوت حياتك الاثنا عشر.'],
   ['compat','التوافق','ماذا تقول السماء عنكما معًا؟ ثلاث طرق للمقارنة.'],
   ['sky','السماء الآن','حركة الكواكب الحية وأثرها اليوم.'],
   ['signs','الأبراج','صفات كل برج وتوقعاته.'],
   ['year','قراءة سنتك 2027','تقرير سنوي مفصل لسنتك القادمة.'],
   ['book','المحتوى المميز','مقالات تشرح الكواكب والأبراج وأدوات الموقع.']
  ];
  function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
  function build(){
    var d=document.createElement('div');d.className='aqj';d.id='aqj';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','ابدأ رحلتك');
    var h='<div class="aqj-in">'+
     '<div class="aqj-intro"><i class="aqj-emblem" data-r aria-hidden="true"></i><div class="aqj-eyebrow" data-r style="--d:140ms">عقيق أسترو</div>'+
     '<h2 data-r style="--d:280ms">أنت <em>مميز</em>…<br>وصل إليك عقيق</h2>'+
     '<p class="aqj-lead" data-r style="--d:440ms">عقيق يجمع لك خرائط الفلك والأرقام والتقاليد الشرقية في مكان واحد، محسوبةً من تاريخ ميلادك.</p>'+
     '<div class="aqj-hint" data-r style="--d:680ms">مرّر لأسفل</div></div>'+
     '<section class="aqj-blk aqj-b1" data-r><span class="aqj-bn">1</span><h3>كل الخرائط في مكان واحد</h3><p>جمعنا لك أهم خرائط الفلك والأرقام والتقاليد الشرقية في مكان واحد، وكلها تُحسب من تاريخ ميلادك.</p></section>'+
     '<section class="aqj-blk aqj-b2" data-r><span class="aqj-bn">2</span><h3>كل شيء في موضعه</h3><p>أدواتك مرتّبة وواضحة: تنتقل من خريطة إلى أخرى بسهولة، وتعود إلى مكانك متى شئت.</p></section>'+
     '<section class="aqj-blk aqj-b3" data-r><span class="aqj-bn">3</span><h3>اكتشفها بنفسك</h3><p>ابدأ من خريطتك الأولى، ثم تابع ما يشدّك: هنا تعرف نفسك أكثر.</p></section>'+
     '<div class="aqj-end"><p class="aqj-p" data-r>رحلتك تبدأ من هنا.</p><button class="aqj-go" type="button" data-r style="--d:100ms">ابدأ رحلتك</button><button class="aqj-closebtn" type="button" data-r style="--d:200ms">إغلاق</button></div></div>';
    d.innerHTML=h;document.body.appendChild(d);
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{root:d,threshold:.18,rootMargin:'0px 0px -6% 0px'});
    return d;
  }
  var el,io;
  function close(){if(!el)return;el.classList.remove('is-open');document.body.classList.remove('aqj-lock')}
  function open(){if(!el)el=build();el.scrollTop=0;
    /* الحركة تتعاد في كل فتحة: نشيل حالة الظهور ونراقب من جديد */
    io.disconnect();var rs=el.querySelectorAll('[data-r]');rs.forEach(function(x){x.classList.remove('in')});
    document.body.classList.add('aqj-lock');
    requestAnimationFrame(function(){el.classList.add('is-open');requestAnimationFrame(function(){rs.forEach(function(x){if(x.classList.contains('aqj-hint')){x.classList.add('in')}else{io.observe(x)}})})})}
  document.addEventListener('click',function(e){
    var cta=e.target.closest&&e.target.closest('a.aqh-cta[href="#chart"]');
    if(cta){e.preventDefault();e.stopPropagation();open();return}
    if(!el)return;
    if(e.target.closest('.aqj-closebtn')){close();return}
    if(e.target.closest('.aqj-go')){close();location.hash='#individual';return}
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  /* فتح مباشر للمعاينة عبر #aqj-open (مع تمرير اختياري #aqj-open@600) */
  var __aqm=location.hash.match(/^#aqj-open(?:@(\d+))?$/);
  if(__aqm){try{open()}catch(e){} if(__aqm[1])setTimeout(function(){if(el)el.scrollTop=+__aqm[1]},700)}
})();
