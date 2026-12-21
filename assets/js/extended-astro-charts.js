(() => {
  'use strict';
  const SIGNS=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const NAMES={sun:'الشمس',moon:'القمر',mercury:'عطارد',venus:'الزهرة',mars:'المريخ',jupiter:'المشتري',saturn:'زحل',uranus:'أورانوس',neptune:'نبتون',pluto:'بلوتو',truenode:'العقدة الحقيقية',node:'العقدة المتوسطة · راهو الفيدي',fortune:'سهم السعادة',chiron:'كيرون'};
  const GLYPHS={sun:'☉',moon:'☽',mercury:'☿',venus:'♀',mars:'♂',jupiter:'♃',saturn:'♄',uranus:'♅',neptune:'♆',pluto:'♇',truenode:'☊',node:'☊',fortune:'⊗'};
  const ASPECTS=[{deg:0,k:'conj',name:'اقتران'},{deg:60,k:'sext',name:'تسديس'},{deg:90,k:'sq',name:'تربيع'},{deg:120,k:'tri',name:'تثليث'},{deg:180,k:'opp',name:'مقابلة'}];
  const PERSONAL=new Set(['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto']);
  const CHART_POINTS=new Set([...PERSONAL,'truenode','node','fortune']);
  const $=(q,r=document)=>r.querySelector(q),norm=x=>((x%360)+360)%360,delta=(a,b)=>((a-b+540)%360)-180;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function fmt(lon){const v=norm(lon),si=Math.floor(v/30);let d=Math.floor(v-si*30),m=Math.round((v-si*30-d)*60);if(m===60){d++;m=0;if(d===30)return '00°00′ '+SIGNS[(si+1)%12];}return String(d).padStart(2,'0')+'°'+String(m).padStart(2,'0')+'′ '+SIGNS[si];}
  const dateStamp=d=>new Date(d).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'});
  const mapKey=k=>String(k||'').toLowerCase()==='truenode'?'truenode':String(k||'').toLowerCase();
  function chartBodies(ch){return(ch.bodies||[]).filter(b=>CHART_POINTS.has(mapKey(b.key))).map(b=>({...b,key:mapKey(b.key),lon:norm(b.lon)}));}
  function chartAspects(ch,orb=7){
    const bodies=chartBodies(ch).filter(b=>b.key!=='fortune'),out=[];
    for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
      const a=bodies[i],b=bodies[j],diff=Math.abs(delta(a.lon,b.lon));
      let best=null;for(const asp of ASPECTS){const distance=Math.abs(diff-asp.deg);if(!best||distance<best.orb)best={...asp,orb:distance};}
      const limit=(a.key==='sun'||a.key==='moon'||b.key==='sun'||b.key==='moon')?orb:6;
      if(best&&best.orb<=limit)out.push({...best,a:a.key,b:b.key,angle:diff});
    }
    return out.sort((a,b)=>a.orb-b.orb);
  }
  function aspectLines(list,heading='الاتصالات الرئيسية'){
    const lines=list.map(a=>'<li><strong>'+esc(NAMES[a.transit||a.a]||a.transit||a.a)+' '+esc(a.name||a.asp?.name||'')+' '+esc(NAMES[a.natal||a.b]||a.natal||a.b)+'</strong><span>الزاوية '+Number(a.angle||0).toFixed(1)+'° · الأورب '+Number(a.orb||0).toFixed(2)+'°</span></li>').join('');
    return '<section class="eam-card"><h4>'+heading+'</h4><ul class="eam-aspects">'+(lines||'<li>لا توجد اتصالات رئيسية ضمن الأورب المحدد.</li>')+'</ul></section>';
  }
  function planetRows(ch){
    return chartBodies(ch).map(b=>'<tr><th>'+esc(GLYPHS[b.key]||'')+' '+esc(NAMES[b.key]||b.key)+'</th><td>'+esc(fmt(b.lon))+'</td><td>'+(ch.known&&Number.isInteger(b.house)?'البيت '+b.house:'غير محدد')+'</td><td>'+(b.retro?'راجع ℞':'مباشر')+'</td></tr>').join('');
  }
  function chartTable(ch){return '<div class="eam-table-wrap"><table class="eam-table"><thead><tr><th>الكوكب</th><th>البرج والدرجة</th><th>البيت</th><th>الحركة</th></tr></thead><tbody>'+planetRows(ch)+'</tbody></table></div>';}
  function chartSummary(ch){
    const angles=ch.known?'<p class="eam-angles"><span>الطالع <b>'+esc(fmt(ch.asc))+'</b></span><span>وسط السماء <b>'+esc(fmt(ch.mc))+'</b></span></p>':'<p class="eam-note">وقت الميلاد غير متاح؛ لا يمكن إظهار الطالع والبيوت بدقة.</p>';
    return angles;
  }
  function mountCopy(host,title){
    if(!host)return;
    host.querySelector('.aq-copy-map-btn')?.remove();
    const b=document.createElement('button');b.type='button';b.className='aq-copy-map-btn';b.textContent='نسخ بيانات الخريطة بالكامل';
    b.addEventListener('click',async()=>{
      const clone=host.cloneNode(true);clone.querySelectorAll('.aq-copy-map-btn,button').forEach(x=>x.remove());if(host.id==='result')clone.querySelector('#aqeek-personal-transits')?.remove();
      const svgTitles=[...clone.querySelectorAll('svg title')].map(x=>x.textContent.trim()).filter(Boolean);
      const text=title+'\n\n'+clone.textContent.replace(/\s+/g,' ').trim()+(svgTitles.length?'\n\nتفاصيل العجلة: '+svgTitles.join(' · '):'');
      try{await navigator.clipboard.writeText(text);b.textContent='تم نسخ بيانات الخريطة';}
      catch(_){const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();try{document.execCommand('copy');b.textContent='تم نسخ بيانات الخريطة';}catch(__){b.textContent='تعذر النسخ؛ حدد النص يدوياً.';}area.remove();}
      setTimeout(()=>b.textContent='نسخ بيانات الخريطة بالكامل',2200);
    });
    host.append(b);
  }
  window.AqeeqCopyMap={attach:mountCopy};

  const attachTransitCopy=()=>{const host=$('#aqeek-personal-transits');if(host){window.AqeeqGender?.apply(host,context()?.gender);if(!host.querySelector('.aq-copy-map-btn')&&host.querySelector('.aqt-shell'))mountCopy(host,'خريطة العبور الشخصي');}};
  attachTransitCopy();new MutationObserver(attachTransitCopy).observe(document.documentElement,{childList:true,subtree:true});
  const section=$('#astro-maps'),content=$('#eam-content');
  if(!section||!content)return;
  let mode='transit';
  const OPEN=new Set(['eclipses','nodes','sidereal']);
  const gchart=ms=>Astro.chart({utcMs:ms,lat:30,lon:31,known:false});
  const nowLocal=()=>{const d=new Date(),local=new Date(d.getTime()-d.getTimezoneOffset()*60000);return local.toISOString().slice(0,16);};
  function context(){return window.AqeeqChartContext?.getNatal?.()||window.AqeeqChartContext?.getOrPrefill?.()||null;}
  function readyMessage(){return '<p class="eam-hint">هذا القسم يعتمد على بياناتك. اكتبها في النموذج بالأعلى ثم اعرض خريطتك.</p>';}
  const EX={
    sidereal:{t:'ما الخريطة الفيدية؟',a:'تقرأ السماء كما هي في مكانها الحقيقي بين النجوم، فتختلف مواضع كواكبك عن الخريطة الغربية بدرجات قليلة، وتكشف لك صورة أخرى من نفسك.',h:'ماذا ستجد فيها؟',s:[['الطالع','البرج الصاعد لحظة ميلادك، ويصف طريقتك في مقابلة الناس والحياة.'],['المنزل القمري','موضع القمر بين سبعة وعشرين منزلًا، ويرسم طبعك الداخلي وما يريحك.'],['الداشا','فترات العمر التي يحكم كل منها كوكب، فتعرف أي طاقة تحيط بك الآن.']]},
    transit:{t:'ما العبور؟',a:'هو حركة الكواكب في السماء الآن فوق خريطة ميلادك. تقارن مكانها بمكان كواكبك لترى أي مجال من حياتك يتحرك.',h:'كيف تقرأ النتيجة؟',s:[['الحلقة الخارجية','مواضع الكواكب في اللحظة التي اخترتها.'],['البيت المُنشَّط','البيت الذي يمر فيه كل كوكب من خريطتك، فتعرف ما الذي يشغلك.'],['الاتصالات','الزوايا بين كواكب العبور وكواكب ميلادك، وهي أوضح ما تحسه في يومك.']]},
    solar:{t:'ما العودة الشمسية؟',a:'في كل عام تعود الشمس إلى الدرجة نفسها التي كانت فيها يوم ميلادك. خريطة تلك اللحظة تصف طابع سنتك حتى ميلادك القادم.',h:'كيف تقرأ النتيجة؟',s:[['لحظة العودة','الوقت الدقيق الذي ترجع فيه الشمس إلى موضعها الأصلي.'],['خريطة السنة','خريطة تُرسم لتلك اللحظة وتبين ما يغلب على سنتك.'],['البيوت','أين تقع كواكب السنة من خريطتك، فتعرف أين يتركز اهتمامك.']]},
    profections:{t:'ما التوجيهات السنوية؟',a:'نظام قديم ينسب كل سنة من عمرك إلى بيت وبرج بالتسلسل، فيظهر لك كوكب واحد يقود سنتك.',h:'كيف تستعمله؟',s:[['البرج السنوي','البيت والبرج اللذان يوافقان عمرك هذا العام.'],['سيد السنة','الكوكب الحاكم لهذا البرج، وبه تُقرأ السنة.'],['خطوتك','راقب أين يمر سيد السنة في خريطتك وتحرك داخل مجاله.']]},
    eclipses:{t:'ما أثر الكسوف والخسوف؟',a:'هي لحظات تتبدل فيها الأمور بسرعة أكبر من المعتاد. المهم أين يقع الحدث في خريطتك لا الحدث وحده.',h:'ماذا ستجد؟',s:[['الحدث','كسوف شمس أو خسوف قمر، بتاريخه ودرجته.'],['البيت','المجال من حياتك الذي يقع فيه الحدث.'],['المدة','أثره يُقرأ على أشهر لا على يوم واحد، فراقب ما يتغير بهدوء.']]},
    nodes:{t:'ما العقد القمرية؟',a:'نقطتان في السماء ترسمان اتجاه نموك وما اعتدت عليه. تُقرأ معًا كمحور واحد في خريطتك.',h:'كيف تقرأ المحور؟',s:[['العقدة الشمالية','الاتجاه الذي تنمو نحوه وإن كان غير مألوف.'],['العقدة الجنوبية','ما اعتدت عليه من قديم وتميل إلى تكراره.'],['العودة العقدية','مرة كل نحو ثماني عشرة سنة ونصف تعود العقد إلى موضعها يوم ميلادك، فتراجع اتجاهك.']]}
  };
  const PAGE={
    sidereal:{e:'عقيق أسترو · الخريطة الفيدية',h:'خريطتك الفيدية',i:'أي طاقة تحكم فصول عمرك، وماذا تخبئ لك سماء ميلادك؟',b:'اعرض خريطتي الفيدية',p:'الخريطة الفيدية'},
    transit:{e:'عقيق أسترو · العبور الفلكي',h:'العبور فوق خريطتك',i:'أي بيت من حياتك تُنشّطه الكواكب في هذه اللحظة؟',b:'احسب العبور',p:'العبور'},
    solar:{e:'عقيق أسترو · العودة الشمسية',h:'عودتك الشمسية',i:'ما طابع سنتك من لحظة رجوع الشمس إلى درجتها؟',b:'احسب عودتي الشمسية',p:'العودة الشمسية'},
    profections:{e:'عقيق أسترو · التوجيهات السنوية',h:'سيد سنتك',i:'أي كوكب يقود سنتك، وإلى أين تتجه طاقتك هذا العام؟',b:'احسب سيد السنة',p:'التوجيهات السنوية'},
    eclipses:{e:'عقيق أسترو · الكسوف والخسوف',h:'الكسوف والخسوف في خريطتك',i:'أين يقع حدث الكسوف والخسوف في بيوت خريطتك؟',b:'اعرض الكسوف والخسوف',p:'الكسوف والخسوف'},
    nodes:{e:'عقيق أسترو · العقد القمرية',h:'محور العقد القمرية',i:'إلى أين ينمو مسارك، وما الذي اعتدت تكراره؟',b:'احسب محور العقد',p:'العقد القمرية'}
  };
  Object.assign(PAGE,{
    hub:{e:'عقيق أسترو · الخرائط الفلكية الغربية',h:'الخرائط الفلكية الغربية',i:'خرائط من الفلك الغربي تُحسب ببيانات ميلادك. اختر الخريطة التي تريد فتحها.',b:'افتح',p:'الخرائط الفلكية الغربية'},
    lunar:{e:'عقيق أسترو · العودة القمرية',h:'عودتك القمرية',i:'اختر شهراً لترى لحظة رجوع القمر إلى درجته في ميلادك.',b:'احسب عودتي القمرية',p:'العودة القمرية'},
    returns:{e:'عقيق أسترو · عودات الكواكب',h:'عودات الكواكب',i:'متى يرجع الكوكب إلى درجته في ميلادك؟',b:'احسب العودات',p:'عودات الكواكب'},
    progressions:{e:'عقيق أسترو · التقدم الثانوي',h:'تقدمك الثانوي',i:'كيف تتحرك خريطتك الداخلية مع العمر؟',b:'احسب تقدمي',p:'التقدم الثانوي'},
    solararc:{e:'عقيق أسترو · القوس الشمسي',h:'قوسك الشمسي',i:'كيف تتحرك نقاط ميلادك بقوس الشمس؟',b:'احسب القوس الشمسي',p:'القوس الشمسي'},
    draconic:{e:'عقيق أسترو · الخريطة الدراكونية',h:'خريطتك الدراكونية',i:'ماذا تقول خريطتك حين تُقاس من العقدة؟',b:'اعرض الدراكونية',p:'الدراكونية'},
    year:{e:'عقيق أسترو · خريطة السنة',h:'سنة من عمرك',i:'اختر أي سنة وشاهد كل ما يخصها في صفحة واحدة.',b:'اعرض السنة',p:'خريطة السنة'}
  });
  Object.assign(EX,{
    lunar:{t:'ما العودة القمرية؟',a:'القمر يرجع إلى درجته في ميلادك كل 27 يوماً تقريباً. خريطة تلك اللحظة تصف طابع الشهر.',h:'ماذا ستجد؟',s:[['لحظة العودة','الوقت الدقيق لرجوع القمر.'],['البيوت','المجالات التي ينشطها الشهر.'],['الاتصالات','كواكب الشهر مقابل خريطة ميلادك.']]},
    returns:{t:'ما عودة الكوكب؟',a:'حين يرجع كوكب إلى درجته في ميلادك تبدأ دورة جديدة من دوراته.',h:'ماذا ستجد؟',s:[['المرور','قد يمر الكوكب على الدرجة أكثر من مرة بسبب التراجع.'],['الخريطة','خريطة لحظة العودة.']]},
    progressions:{t:'ما التقدم الثانوي؟',a:'يُقابل كل يوم بعد الميلاد سنة من العمر، فتُقرأ خريطة ذلك اليوم على ميلادك.',h:'ماذا ستجد؟',s:[['القمر المتقدم','أسرع الكواكب تحركاً في هذه الطريقة.'],['الاتصالات','تقدمك مقابل خريطة الميلاد.']]},
    solararc:{t:'ما القوس الشمسي؟',a:'تتحرك كل نقاط ميلادك بقدر حركة الشمس المتقدمة منذ ميلادك.',h:'ماذا ستجد؟',s:[['القوس','المسافة بالدرجات.'],['الاتصالات','النقاط المتقدمة مقابل الميلاد.']]},
    draconic:{t:'ما الخريطة الدراكونية؟',a:'خريطة ميلادك مقيسة من العقدة الشمالية بدل برج الحمل.',h:'ماذا ستجد؟',s:[['الكواكب','مواضعها الجديدة.'],['الاتصالات','الدراكونية مقابل الميلاد.']]},
    year:{t:'ما صفحة السنة؟',a:'تجمع عودتك الشمسية والكسوف والخسوف وعودات الكواكب والعودات القمرية للسنة التي تختارها.',h:'ماذا ستجد؟',s:[['الملخص','سيد السنة وتقدمك.'],['الأحداث','كسوف وعودات كبرى.']]}
  });
  function applyPage(m){
    const c=PAGE[m]||PAGE.sidereal;section.dataset.eamPage=m;
    const e=$('.eam-hero .eyebrow'),h=$('.eam-hero h2'),i=$('.eam-hero .intro'),b=$('.eam-form .btn[type="submit"] span'),pl=$('.aq-section-pill.active');
    if(e){e.removeAttribute('dir');e.textContent=c.e;}if(h)h.textContent=c.h;if(i)i.textContent=c.i;if(b)b.textContent=c.b;if(pl)pl.textContent=c.p;const ex=$('#eam-explain');if(ex&&m==='hub')ex.innerHTML='';if(ex&&EX[m])ex.innerHTML='<div class="y27-about"><h3>'+EX[m].t+'</h3><p>'+EX[m].a+'</p></div><h3>'+EX[m].h+'</h3>'+EX[m].s.map((r,i)=>'<div class="y27-ex"><b>'+(i+1)+'</b><div><strong>'+r[0]+'</strong><p>'+r[1]+'</p></div></div>').join('');
  }
  function setMode(next){
    mode=next;applyPage(mode);section.dataset.eamFam=mode==='sidereal'?'vedic':'western';
    section.querySelectorAll('[data-eam-mode]').forEach(b=>{const active=b.dataset.eamMode===mode;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;});
    renderControls();
  }
  function srCityOptions(){try{const h=window.AqeeqChartContext?.cityOptionsHTML?.()||'';const d=document.createElement('select');d.innerHTML=h;d.querySelector('option[value="manual"]')?.remove();[...d.options].forEach(o=>{if(!o.value)o.remove();});return d.innerHTML;}catch(e){return '';}}
  const HS_NAMES={placidus:'بلاسيدوس',whole:'البروج الكاملة',equal:'البيوت المتساوية',porphyry:'بورفيري','whole-fallback':'البروج الكاملة (بديل لخط العرض)'};
  function crossAspects(retCh,natCh,orb){
    const A=chartBodies(retCh).filter(b=>b.key!=='fortune'),B=chartBodies(natCh).filter(b=>b.key!=='fortune'),out=[];
    for(const a of A)for(const b of B){const diff=Math.abs(delta(a.lon,b.lon));let best=null;for(const asp of ASPECTS){const d=Math.abs(diff-asp.deg);if(!best||d<best.orb)best={...asp,orb:d};}
      const lum=a.key==='sun'||a.key==='moon'||b.key==='sun'||b.key==='moon';const limit=lum?orb:orb-1;
      if(best&&best.orb<=limit)out.push({a:b.key,b:a.key,ret:a.key,nat:b.key,asp:{k:best.k,name:best.name},name:best.name,orb:best.orb,angle:diff});}
    return out.sort((x,y)=>x.orb-y.orb);
  }
  function crossLines(list){
    const lines=list.map(a=>'<li><strong>'+esc(NAMES[a.ret])+' (عودة) '+esc(a.name)+' '+esc(NAMES[a.nat])+' (ميلاد)</strong><span>الزاوية '+a.angle.toFixed(1)+'° · الأورب '+a.orb.toFixed(2)+'°</span></li>').join('');
    return '<section class="eam-card"><h4>اتصالات العودة بخريطة الميلاد</h4><ul class="eam-aspects">'+(lines||'<li>لا توجد اتصالات رئيسية ضمن الأورب المحدد.</li>')+'</ul></section>';
  }
  function srControls(){return '<label class="field eam-sr-f"><span>المدينة (أين ستكون وقت العودة)</span><select id="eam-sr-city" aria-label="المدينة"><option value="">نفس مكان الميلاد</option>'+srCityOptions()+'</select></label><label class="field eam-sr-f"><span>نظام البيوت</span><select id="eam-sr-hs" aria-label="نظام البيوت"><option value="">نفس نظام خريطة الميلاد</option><option value="placidus">بلاسيدوس</option><option value="whole">البروج الكاملة</option><option value="equal">البيوت المتساوية</option><option value="porphyry">بورفيري</option></select></label>';}
  const ND_ASP=[{deg:0,k:'conj',t:'n',n:'اقتران'},{deg:60,k:'sext',t:'h',n:'سداسي'},{deg:90,k:'sq',t:'t',n:'تربيع'},{deg:120,k:'tri',t:'h',n:'تثليث'},{deg:180,k:'opp',t:'t',n:'مقابلة'}];
  const ND_KEYS=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
  function ndCross(from,to,lf,lt,orbLum,orbOther){
    const out=[];
    for(const ka of ND_KEYS){const a=(from.bodies||[]).find(b=>mapKey(b.key)===ka);if(!a)continue;
      for(const kb of ND_KEYS){const b=(to.bodies||[]).find(x=>mapKey(x.key)===kb);if(!b)continue;
        const diff=Math.abs(delta(a.lon,b.lon));let best=null;for(const s of ND_ASP){const o=Math.abs(diff-s.deg);if(!best||o<best.o)best={...s,o};}
        const lum=ka==='sun'||ka==='moon'||kb==='sun'||kb==='moon';
        if(best&&best.o<=(lum?orbLum:orbOther))out.push({a:NAMES[ka]+' ('+lf+')',b:NAMES[kb]+' ('+lt+')',k:best.k,t:best.t,n:best.n,orb:best.o});}}
    return out.sort((x,y)=>x.orb-y.orb);
  }
  const fmtLocalMs=(ms,tz)=>{try{const o={day:'numeric',month:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false};return new Date(ms).toLocaleString('en-GB',tz?{...o,timeZone:tz}:{...o,timeZone:'UTC'}).replace(',','')+(tz?'':' UTC');}catch(e){}const o={day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'};try{if(tz)return new Date(ms).toLocaleString('ar-u-nu-latn',{...o,timeZone:tz});}catch(e){}return new Date(ms).toLocaleString('ar-u-nu-latn',{...o,timeZone:'UTC'})+' (UTC)';};
  const fmtDay=(ms,tz)=>{const o={day:'numeric',month:'long',year:'numeric'};try{return new Date(ms).toLocaleDateString('ar-u-nu-latn',tz?{...o,timeZone:tz}:{...o,timeZone:'UTC'});}catch(e){return new Date(ms).toISOString().slice(0,10);}};
  const arDigits=s=>String(s).replace(/[0-9]/g,d=>'\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[d]);
  const arDate=ms=>{const p={};new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).formatToParts(new Date(ms)).forEach(x=>{p[x.type]=x.value;});return '<bdi dir="ltr">'+arDigits(p.day+'/'+p.month+'/'+p.year)+'</bdi>';};
  const arDateTxt=ms=>arDate(ms).replace(/<[^>]+>/g,'');
  const jdeOf=ms=>{const jd=Astro.jdFromMs(ms);return jd+Astro.deltaT(Astro.yearOf(jd))/86400;};
  const lonAtMs=(key,ms)=>Astro.lonOf(key,jdeOf(ms));
  function bisectCross(key,target,lo,hi){let fl=Astro.d180(lonAtMs(key,lo)-target);for(let i=0;i<50;i++){const mid=(lo+hi)/2,fm=Astro.d180(lonAtMs(key,mid)-target);if(Math.sign(fm)===Math.sign(fl)){lo=mid;fl=fm;}else hi=mid;}return(lo+hi)/2;}
  function scanReturns(key,target,fromMs,toMs,stepMs){
    const out=[];let pm=fromMs,pf=Astro.d180(lonAtMs(key,pm)-target);
    for(let ms=fromMs+stepMs;ms<=toMs+stepMs;ms+=stepMs){const f=Astro.d180(lonAtMs(key,ms)-target);
      if(Math.abs(f)<45&&Math.abs(pf)<45&&Math.sign(f)!==Math.sign(pf)&&f!==0){const t=bisectCross(key,target,pm,ms);if(t>=fromMs&&t<=toMs)out.push(t);}
      pm=ms;pf=f;}
    return out;
  }
  const DAY=86400000;
  function srLoc(natal,cityIdx){
    const CX=window.AqeeqChartContext,city=cityIdx!==''&&cityIdx!=null?CX?.cityByIndex?.(cityIdx):null,birthCity=CX?.cityByIndex?.(CX?.cityIndexByName?.(natal.placeName));
    return {lat:city?city.lat:natal.ch.lat,lon:city?city.lon:natal.ch.lon,tz:(city||birthCity)?.tz||'',place:city?city.n:(natal.placeName||'مكان الميلاد'),moved:!!city};
  }
  const srHs=(natal,pick)=>pick||(['placidus','whole','equal','porphyry'].includes(natal.ch.hs)?natal.ch.hs:'placidus');
  function showDash(result,ch,natal,dash,cards){
    result.hidden=false;result.classList.add('nd-on');result.innerHTML='<div class="eam-ndhost"></div>'+(cards||'');
    const S={ch,lat:ch.lat,lon:ch.lon,name:'',placeName:'',y:natal.y,m:natal.m,d:natal.d,hh:natal.hh,mm:natal.mm,known:!!ch.known,dash:Object.assign({noEdit:true},dash)};
    if(!window.AqNatalDash)throw new Error('لوحة الخريطة غير محملة.');
    window.AqNatalDash.render($('.eam-ndhost',result),S);
  }
  const hsLabel=h=>HS_NAMES[h]||h;
  function housesCard(ch,natal,title,col){return transitHouseTable(ch,natal,{title,col});}
  /* ---- العودة الشمسية ---- */
  function renderSolar(result,natal,year,cityIdx,hsPick){
    const utc=solarReturnUtc(natal,year),L=srLoc(natal,cityIdx),hs=srHs(natal,hsPick);
    const ch=Astro.chart({utcMs:utc,lat:L.lat,lon:L.lon,hs,known:!!natal.ch.known});
    const dash={title:'العودة الشمسية '+year,sub:'خريطة اللحظة التي ترجع فيها الشمس إلى درجتها في ميلادك',wheelTitle:'خريطة العودة الشمسية',overview:'خريطة السنة الشخصية: من لحظة رجوع الشمس إلى موضعها الأصلي حتى ميلادك القادم.',chips:[['date','لحظة العودة',fmtLocalMs(utc,L.tz)],['place','مكان العودة',L.place],['time','نظام البيوت',hsLabel(ch.hs)]],cross:ndCross(ch,natal.ch,'عودة','ميلاد',7,6),crossTitle:'اتصالات كواكب العودة بخريطة الميلاد'};
    showDash(result,ch,natal,dash,housesCard(ch,natal,'كواكب العودة داخل بيوت الميلاد','موضع العودة'));
    window.AqAstroTexts?.west(result,'solar',ch);
  }
  /* ---- عودة (قمرية أو كوكبية): خريطة للحظة + قائمة اللحظات ---- */
  function renderReturnChart(result,natal,o){
    const L=srLoc(natal,o.cityIdx),hs=srHs(natal,o.hsPick);
    const ch=Astro.chart({utcMs:o.ms,lat:L.lat,lon:L.lon,hs,known:!!natal.ch.known});
    const age=((o.ms-natal.utcMs)/(365.2425*DAY));
    const dash={title:o.title,sub:o.sub,wheelTitle:o.title,overview:o.overview,chips:[['date','لحظة العودة',fmtLocalMs(o.ms,L.tz)],['place',o.chip2[0],o.chip2[1]],['time','العمر',age.toFixed(2)+' سنة']],cross:ndCross(ch,natal.ch,'عودة','ميلاد',6,5),crossTitle:'اتصالات كواكب العودة بخريطة الميلاد'};
    const rows=o.list.map((it,i)=>'<li'+(it.ms===o.ms?' class="eam-cur"':'')+'><button type="button" class="eam-rt" data-rt="'+i+'"><strong>'+esc(fmtDay(it.ms,L.tz))+'</strong><span>'+esc(it.note)+'</span></button></li>').join('');
    const card='<section class="eam-card"><h4>'+esc(o.listTitle)+'</h4><ul class="eam-aspects eam-rtlist">'+(rows||'<li>لا توجد عودات ضمن النطاق.</li>')+'</ul></section>';
    showDash(result,ch,natal,dash,housesCard(ch,natal,'كواكب العودة داخل بيوت الميلاد','موضع العودة')+card);
    window.AqAstroTexts?.west(result,o.westType||'returns',ch);
    result.querySelectorAll('[data-rt]').forEach(b=>b.addEventListener('click',()=>{const it=o.list[+b.dataset.rt];o.ms=it.ms;renderReturnChart(result,natal,o);try{result.scrollIntoView({block:'start'});}catch(e){}}));
  }
  function renderLunar(result,natal,monthVal,cityIdx,hsPick){
    const nm=natal.ch.bodies.find(b=>mapKey(b.key)==='moon');if(!nm)throw new Error('موضع قمر الميلاد غير متاح.');
    const [y,m]=(monthVal||'').split('-').map(Number);if(!y||!m)throw new Error('اختر الشهر.');
    const start=Date.UTC(y,m-1,1),found=scanReturns('moon',nm.lon,start,start+420*DAY,3600000);
    if(!found.length)throw new Error('تعذر إيجاد العودة القمرية.');
    const L=srLoc(natal,cityIdx),list=found.slice(0,13).map((ms,i)=>{const mm=Astro.chart({utcMs:ms,lat:0,lon:0,known:false}).bodies.find(b=>b.key==='sun');return {ms,note:'عودة القمر رقم '+(i+1)+' بعد '+fmtDay(start,'UTC')};});
    list.forEach((it,i)=>{it.note=i===0?'أول عودة قمرية في الشهر المختار':'العودة التالية رقم '+(i+1);});
    renderReturnChart(result,natal,{ms:found[0],list,cityIdx,hsPick,title:'العودة القمرية',sub:'اللحظة التي يرجع فيها القمر إلى درجته في ميلادك',overview:'خريطة تغطي نحو شهر واحد (27 يوماً تقريباً) من لحظة رجوع القمر إلى موضعه في الميلاد.',chip2:['مكان العودة',L.place],listTitle:'العودات القمرية لاثني عشر شهراً',westType:'lunar'});
  }
  const RET={jupiter:{n:'المشتري',slow:true,step:4*DAY},saturn:{n:'زحل',slow:true,step:6*DAY},uranus:{n:'أورانوس',slow:true,step:15*DAY},mars:{n:'المريخ',slow:false,step:DAY},venus:{n:'الزهرة',slow:false,step:DAY},mercury:{n:'عطارد',slow:false,step:DAY/2}};
  function renderPlanetReturn(result,natal,key,year,cityIdx,hsPick){
    const R=RET[key];if(!R)throw new Error('اختر كوكباً.');
    const nb=natal.ch.bodies.find(b=>mapKey(b.key)===key);if(!nb)throw new Error('موضع الكوكب في الميلاد غير متاح.');
    const from=R.slow?natal.utcMs+60*DAY:Date.UTC(year,0,1),to=R.slow?Math.min(natal.utcMs+105*365.25*DAY,Date.UTC(2099,11,31)):Date.UTC(year+1,0,1);
    const found=scanReturns(key,nb.lon,from,to,R.step);
    if(!found.length)throw new Error(R.slow?'لا توجد عودة لهذا الكوكب ضمن النطاق المحسوب.':'لا توجد عودة لهذا الكوكب في السنة المختارة.');
    const list=found.map((ms,i)=>{const prev=found[i-1],next=found[i+1];const near=(prev&&ms-prev<2*365*DAY)||(next&&next-ms<2*365*DAY);let grp=1,tot=1;if(near){let a=i,b=i;while(a>0&&found[a]-found[a-1]<2*365*DAY)a--;while(b<found.length-1&&found[b+1]-found[b]<2*365*DAY)b++;grp=i-a+1;tot=b-a+1;}
      const sp=lonAtMs(key,ms+3600000)-lonAtMs(key,ms-3600000),retro=Astro.d180(sp)<0;
      return {ms,note:(R.slow?'العمر '+((ms-natal.utcMs)/(365.2425*DAY)).toFixed(1)+' · ':'')+(tot>1?'مرور '+grp+' من '+tot+' · ':'')+(retro?'راجع ℞':'مباشر')};});
    const now=Date.now();let pick=list[0].ms,bd=Infinity;list.forEach(it=>{const d=Math.abs(it.ms-now);if(d<bd){bd=d;pick=it.ms;}});
    const L=srLoc(natal,cityIdx);
    renderReturnChart(result,natal,{ms:pick,list,cityIdx,hsPick,title:'عودة '+R.n,sub:'اللحظة التي يرجع فيها '+R.n+' إلى موضعه في ميلادك',overview:R.slow?'عودة '+R.n+' محطة كبرى في العمر. قد يمر الكوكب على الدرجة ثلاث مرات بسبب التراجع، وكل مرور مذكور في القائمة.':'عودة '+R.n+' خلال السنة المختارة. قد يمر الكوكب على الدرجة أكثر من مرة بسبب التراجع.',chip2:['مكان العودة',L.place],listTitle:'لحظات عودة '+R.n+(R.slow?'':' في '+year),westType:'returns'});
  }
  /* ---- التقدم الثانوي ---- */
  const progMs=(natal,targetMs)=>natal.utcMs+(targetMs-natal.utcMs)/365.2422;
  function renderProgressions(result,natal,dateVal){
    const t=dateVal?new Date(dateVal+'T12:00:00Z').getTime():Date.now();if(!(t>natal.utcMs))throw new Error('اختر تاريخاً بعد الميلاد.');
    const pm=progMs(natal,t),ch=Astro.chart({utcMs:pm,lat:natal.ch.lat,lon:natal.ch.lon,hs:srHs(natal,''),known:!!natal.ch.known});
    const age=(t-natal.utcMs)/(365.2425*DAY),pmoon=ch.bodies.find(b=>b.key==='moon'),psun=ch.bodies.find(b=>b.key==='sun');
    const dash={title:'التقدم الثانوي',sub:'يوم بعد الميلاد يوافق سنة من العمر',wheelTitle:'خريطة التقدم الثانوي',overview:'تُقرأ خريطة اليوم المقابل لعمرك على خريطة ميلادك: كل يوم بعد الولادة يمثل سنة. القمر المتقدم أسرع الكواكب تحركاً فيها.',chips:[['date','تاريخ القراءة',fmtDay(t,'UTC')],['time','العمر',age.toFixed(1)+' سنة'],['place','قمر التقدم',pmoon?fmt(pmoon.lon):'—']],cross:ndCross(ch,natal.ch,'تقدم','ميلاد',1.5,1),crossTitle:'اتصالات التقدم بخريطة الميلاد'};
    const rows=ND_KEYS.map(k=>{const a=natal.ch.bodies.find(b=>mapKey(b.key)===k),b=ch.bodies.find(x=>x.key===k);if(!a||!b)return '';return '<tr><th>'+esc(GLYPHS[k]||'')+' '+esc(NAMES[k])+'</th><td>'+esc(fmt(a.lon))+'</td><td>'+esc(fmt(b.lon))+'</td><td>'+Math.abs(delta(b.lon,a.lon)).toFixed(1)+'°</td></tr>';}).join('');
    const card='<section class="eam-card"><h4>مواضع التقدم مقابل الميلاد</h4><div class="eam-table-wrap"><table class="eam-table"><thead><tr><th>الكوكب</th><th>الميلاد</th><th>التقدم</th><th>المسافة</th></tr></thead><tbody>'+rows+'</tbody></table></div><p class="eam-note">التقدم الثانوي: يوم واحد بعد الميلاد لكل سنة (365.2422 يوماً)، والبيوت لمكان الميلاد.</p></section>';
    showDash(result,ch,natal,dash,card);
    window.AqAstroTexts?.west(result,'progressions',ch);
  }
  /* ---- اتجاهات القوس الشمسي ---- */
  function renderSolarArc(result,natal,dateVal){
    const t=dateVal?new Date(dateVal+'T12:00:00Z').getTime():Date.now();if(!(t>natal.utcMs))throw new Error('اختر تاريخاً بعد الميلاد.');
    const pch=Astro.chart({utcMs:progMs(natal,t),lat:natal.ch.lat,lon:natal.ch.lon,known:false}),ps=pch.bodies.find(b=>b.key==='sun'),ns=natal.ch.bodies.find(b=>mapKey(b.key)==='sun');
    const arc=norm(ps.lon-ns.lon);
    const ch={...natal.ch,bodies:natal.ch.bodies.map(b=>({...b,lon:norm(b.lon+arc)})),asc:natal.ch.known?norm(natal.ch.asc+arc):natal.ch.asc,mc:natal.ch.known?norm(natal.ch.mc+arc):natal.ch.mc,cusps:Array.isArray(natal.ch.cusps)?natal.ch.cusps.map(c=>norm(c+arc)):natal.ch.cusps};
    const age=(t-natal.utcMs)/(365.2425*DAY);
    const d=Math.floor(arc),mi=Math.round((arc-d)*60);
    const dash={title:'القوس الشمسي',sub:'كل نقطة في ميلادك تتحرك بمقدار حركة الشمس المتقدمة',wheelTitle:'خريطة القوس الشمسي',overview:'تتقدم كل الكواكب والزوايا بالقدر نفسه، وهو المسافة التي قطعتها الشمس المتقدمة منذ ميلادك.',chips:[['date','تاريخ القراءة',fmtDay(t,'UTC')],['time','العمر',age.toFixed(1)+' سنة'],['place','قوس الشمس',d+'°'+String(mi).padStart(2,'0')+'′']],cross:ndCross(ch,natal.ch,'قوس','ميلاد',1,1),crossTitle:'اتصالات القوس الشمسي بخريطة الميلاد'};
    showDash(result,ch,natal,dash,'');
    window.AqAstroTexts?.west(result,'solararc',ch);
  }
  /* ---- الخريطة الدراكونية ---- */
  function renderDraconic(result,natal){
    const nn=natal.ch.bodies.find(b=>mapKey(b.key)==='truenode')||natal.ch.bodies.find(b=>mapKey(b.key)==='node');if(!nn)throw new Error('العقدة القمرية غير متاحة.');
    const off=nn.lon,k=!!natal.ch.known;
    const ch={...natal.ch,bodies:natal.ch.bodies.map(b=>({...b,lon:norm(b.lon-off)})),asc:k?norm(natal.ch.asc-off):natal.ch.asc,mc:k?norm(natal.ch.mc-off):natal.ch.mc,cusps:Array.isArray(natal.ch.cusps)?natal.ch.cusps.map(c=>norm(c-off)):natal.ch.cusps};
    const dash={title:'الخريطة الدراكونية',sub:'خريطة الميلاد مقيسة من العقدة الشمالية',wheelTitle:'الخريطة الدراكونية',overview:'تبدأ الخريطة من العقدة القمرية الشمالية بدل برج الحمل، فتظهر علاقة كواكبك بمحور مسارك.',chips:[['date','العقدة الشمالية',fmt(off)],['place','مكان الميلاد',natal.placeName||'—'],['time','نظام البيوت',hsLabel(natal.ch.hs)]],cross:ndCross(ch,natal.ch,'دراكونية','ميلاد',3,2),crossTitle:'اتصالات الخريطة الدراكونية بخريطة الميلاد'};
    showDash(result,ch,natal,dash,'');
    window.AqAstroTexts?.west(result,'draconic',ch);
  }
  /* ---- صفحة السنة ---- */
  function renderYear(result,natal,year,cityIdx,hsPick){
    const utc=solarReturnUtc(natal,year),L=srLoc(natal,cityIdx),hs=srHs(natal,hsPick),known=!!natal.ch.known;
    const ch=Astro.chart({utcMs:utc,lat:L.lat,lon:L.lon,hs,known});
    const age=year-natal.y;
    let prof='';
    if(known&&Number.isFinite(natal.ch.asc)&&age>=0){const house=age%12+1,sign=(Math.floor(norm(natal.ch.asc)/30)+house-1)%12;prof='<article class="eam-pillar"><span>سيد السنة</span><strong>'+esc(SIGN_RULERS[sign])+'</strong><small>البيت '+house+' في '+esc(SIGNS[sign])+' · '+esc(HOUSE_AREAS[house-1])+'</small></article>';}
    const engine=typeof Astronomy!=='undefined'?Astronomy:(window.Astronomy||globalThis.Astronomy);
    let ecl=[];try{ecl=[...eclipseEvents(year,engine,'solar').map(e=>({e,type:'solar'})),...eclipseEvents(year,engine,'lunar').map(e=>({e,type:'lunar'}))].sort((a,b)=>a.e.peak.date-b.e.peak.date);}catch(e){}
    const eclRows=ecl.map(({e,type})=>{const d=e.peak.date,c=engineChart(d.getTime(),natal),b=c.bodies.find(x=>x.key===(type==='solar'?'sun':'moon')),h=b&&natal.ch.known?natalHouseFor(b.lon,natal):null;return '<li><strong>'+(type==='solar'?'كسوف شمسي · ':'خسوف قمري · ')+esc(fmtDay(d.getTime(),'UTC'))+'</strong><span>'+esc(b?fmt(b.lon):'')+(h?' · بيت الميلاد '+h:'')+'</span></li>';}).join('');
    const y0=Date.UTC(year,0,1),y1=Date.UTC(year+1,0,1),big=[];
    for(const k of ['jupiter','saturn','uranus']){const nb=natal.ch.bodies.find(b=>mapKey(b.key)===k);if(nb)scanReturns(k,nb.lon,y0,y1,RET[k].step).forEach(ms=>big.push({ms,n:'عودة '+RET[k].n}));}
    const nn=natal.ch.bodies.find(b=>mapKey(b.key)==='truenode');if(nn)scanReturns('truenode',nn.lon,y0,y1,5*DAY).forEach(ms=>big.push({ms,n:'عودة العقدة القمرية'}));
    big.sort((a,b)=>a.ms-b.ms);
    const bigRows=big.map(b=>'<li><strong>'+esc(b.n)+'</strong><span>'+esc(fmtDay(b.ms,'UTC'))+'</span></li>').join('');
    const nm=natal.ch.bodies.find(b=>mapKey(b.key)==='moon'),lun=nm?scanReturns('moon',nm.lon,y0,y1,3600000):[];
    const lunRows=lun.map((ms,i)=>'<li><strong>'+(i+1)+'. '+esc(fmtDay(ms,L.tz))+'</strong><span>'+esc(fmtLocalMs(ms,L.tz).split(' ').slice(-1)[0])+'</span></li>').join('');
    const mid=Date.UTC(year,note0(natal),natal.d,12),pch=Astro.chart({utcMs:progMs(natal,mid),lat:natal.ch.lat,lon:natal.ch.lon,known:false}),pm=pch.bodies.find(b=>b.key==='moon'),psn=pch.bodies.find(b=>b.key==='sun');
    const summary='<section class="eam-card"><h4>ملخص السنة '+year+'</h4><section class="eam-pillar-grid"><article class="eam-pillar"><span>العمر عند عودة الشمس</span><strong>'+age+'</strong><small>العودة '+esc(fmtDay(utc,L.tz))+'</small></article>'+prof+'<article class="eam-pillar"><span>قمر التقدم</span><strong>'+esc(pm?fmt(pm.lon):'—')+'</strong><small>عند عيد الميلاد</small></article><article class="eam-pillar"><span>شمس التقدم</span><strong>'+esc(psn?fmt(psn.lon):'—')+'</strong><small>عند عيد الميلاد</small></article></section></section>';
    const lst=(t,rows,empty)=>'<section class="eam-card"><h4>'+t+'</h4><ul class="eam-aspects">'+(rows||'<li>'+empty+'</li>')+'</ul></section>';
    const dash={title:'سنة '+year,sub:'عودتك الشمسية وأهم أحداث السنة في مكان واحد',wheelTitle:'خريطة سنة '+year,overview:'خريطة العودة الشمسية لهذه السنة، وتحتها ملخص السنة والكسوف والخسوف وعودات الكواكب الكبرى والعودات القمرية.',chips:[['date','لحظة العودة',fmtLocalMs(utc,L.tz)],['place','مكان العودة',L.place],['time','نظام البيوت',hsLabel(ch.hs)]],cross:ndCross(ch,natal.ch,'عودة','ميلاد',7,6),crossTitle:'اتصالات كواكب العودة بخريطة الميلاد'};
    showDash(result,ch,natal,dash,summary+lst('الكسوف والخسوف في '+year,eclRows,'لا أحداث.')+lst('العودات الكبرى خلال '+year,bigRows,'لا عودات كبرى للمشتري أو زحل أو أورانوس أو العقدة في هذه السنة.')+lst('العودات القمرية في '+year,lunRows,'—')+housesCard(ch,natal,'كواكب العودة داخل بيوت الميلاد','موضع العودة'));
    window.AqAstroTexts?.west(result,'year',ch);
  }
  const note0=natal=>natal.m-1;
  function renderControls(){
    const ctx=context();
    if(!ctx&&!OPEN.has(mode)&&mode!=='hub'){content.innerHTML=readyMessage();return;}
    if(mode==='hub'){const HUB=[['transit','العبور','قارن مواقع الكواكب الآن بخريطة ميلادك.'],['solar','العودة الشمسية','خريطة سنتك الجديدة من يوم ميلادك.'],['year','خريطة السنة','اختر أي سنة لترى عودتك الشمسية وكل ما يخصها في صفحة واحدة.'],['lunar','العودة القمرية','اللحظة التي يرجع فيها القمر إلى درجته في ميلادك، مع خريطتها.'],['returns','عودات الكواكب','لحظات عودة المشتري وزحل وأورانوس والمريخ والزهرة وعطارد إلى درجاتها في ميلادك.'],['progressions','التقدم الثانوي','خريطة اليوم المقابل لعمرك مقروءة فوق خريطة الميلاد.'],['solararc','القوس الشمسي','تقدم كل الكواكب والزوايا بقدر حركة الشمس المتقدمة.'],['draconic','الخريطة الدراكونية','خريطة ميلادك مقيسة من العقدة القمرية الشمالية.'],['profections','التوجيهات السنوية','سيد سنتك والبيت الذي ينشط.'],['eclipses','الكسوف والخسوف','أحداث السنة وأثرها في بيوتك.'],['nodes','العقد القمرية','الشمالية والجنوبية ودرس عمرك.']];
      const HI={transit:'<circle cx="24" cy="24" r="6"/><ellipse cx="24" cy="24" rx="17" ry="7" transform="rotate(-25 24 24)"/>',solar:'<circle cx="24" cy="24" r="8"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4"/>',year:'<rect x="8" y="10" width="32" height="30" rx="5"/><path d="M8 19h32M16 6v8M32 6v8"/><circle cx="24" cy="30" r="3"/>',lunar:'<path d="M31 8a17 17 0 1 0 9 22A14 14 0 0 1 31 8z"/>',returns:'<circle cx="24" cy="24" r="16"/><path d="M24 8a16 16 0 0 1 16 16"/><path d="M36 20l4 4 4-4"/><circle cx="24" cy="24" r="3"/>',progressions:'<path d="M6 34h10l6-12 6 8 6-16 8 20"/><path d="M6 40h36"/>',solararc:'<path d="M8 36a18 18 0 0 1 32 0"/><circle cx="24" cy="12" r="4"/><path d="M24 20v8"/>',draconic:'<path d="M12 34a12 12 0 1 1 24 0"/><circle cx="12" cy="34" r="3"/><circle cx="36" cy="34" r="3"/>',profections:'<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="6"/><path d="M24 7v6M24 35v6M7 24h6M35 24h6"/>',eclipses:'<circle cx="22" cy="24" r="14"/><circle cx="30" cy="24" r="14"/>',nodes:'<path d="M12 34a12 12 0 1 1 24 0"/><circle cx="12" cy="34" r="3"/><circle cx="36" cy="34" r="3"/><path d="M24 22v8"/>'};
      content.innerHTML='<div class="eam-hubgrid">'+HUB.map(h=>'<button type="button" class="eam-hubcard" data-hub="'+h[0]+'"><span class="eam-hubico" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+HI[h[0]]+'</svg></span><h3>'+h[1]+'</h3><p>'+h[2]+'</p><span class="eam-hubgo">افتح ←</span></button>').join('')+'</div>';
      content.querySelectorAll('[data-hub]').forEach(b=>b.addEventListener('click',()=>{setMode(b.dataset.hub);try{section.scrollIntoView({block:'start'});}catch(e){}}));return;}

    const titles={lunar:'العودة القمرية',returns:'عودات الكواكب',progressions:'التقدم الثانوي',solararc:'القوس الشمسي',draconic:'الخريطة الدراكونية',year:'خريطة السنة',transit:'خريطة العبور الحالية',solar:'العودة الشمسية',profections:'التوجيهات السنوية',eclipses:'خريطة الكسوف والخسوف',nodes:'العقد القمرية والعودة العقدية',sidereal:'الخريطة الفيدية · لاهيري'};
    const descriptions={lunar:'اللحظة التي يرجع فيها القمر إلى درجته في ميلادك، مع خريطتها.',returns:'لحظات عودة المشتري وزحل وأورانوس والمريخ والزهرة وعطارد إلى درجاتها في ميلادك.',progressions:'خريطة اليوم المقابل لعمرك مقروءة فوق خريطة الميلاد.',solararc:'تقدم كل الكواكب والزوايا بقدر حركة الشمس المتقدمة.',draconic:'خريطة ميلادك مقيسة من العقدة القمرية الشمالية.',year:'اختر أي سنة لترى عودتك الشمسية وكل ما يخصها في صفحة واحدة.',transit:'قارن مواقع الكواكب الآن بخريطة ميلادك، مع تحديد بيت الميلاد الذي ينشطه كل كوكب.',solar:'لحظة عودة الشمس إلى درجتها الأصلية وخريطة السنة الشخصية الجديدة.',profections:'البرج السنوي وسيد السنة وفق نظام التوجيهات السنوية التقليدي والبيوت الكاملة.',eclipses:'أحداث الكسوف والخسوف العالمية خلال السنة، وموقعها داخل بيوت خريطة الميلاد.',nodes:'موضع العقدتين في الميلاد والعبور، ومواعيد عودة العقدة الشمالية التقريبية.',sidereal:'تُحسب الخريطة باستخدام وقت ومكان الميلاد المسجلين في خريطتك.'};
    const title=titles[mode]||titles.sidereal,description=descriptions[mode]||descriptions.sidereal;
    const nowY=new Date().getFullYear();
    const birthY=(()=>{const v=(document.getElementById('eam-b-date')||{}).value||'';const y=Number(v.slice(0,4));return y>1800?y:nowY-80;})();
    const yearOptions=()=>{const from=Math.min(birthY,nowY-80),to=nowY+30;let h='';for(let y=to;y>=from;y--)h+='<option value="'+y+'" '+(y===nowY?'selected':'')+'>'+y+'</option>';return h;};
    const yearPicker=(label)=>'<div class="field eam-yearpick"><span>'+label+'</span><div class="eam-yp"><button type="button" class="eam-yp-b" data-yp="-1" aria-label="السنة السابقة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><select id="eam-year" aria-label="'+label+'">'+yearOptions()+'</select><button type="button" class="eam-yp-b" data-yp="1" aria-label="السنة التالية"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div><div class="eam-yp-quick"><button type="button" data-yq="-1">السنة الماضية</button><button type="button" data-yq="0">هذه السنة</button><button type="button" data-yq="1">السنة القادمة</button></div></div>';
    let controls='';
    if(mode==='transit')controls='<label class="field"><span>تاريخ ووقت العبور · بتوقيت جهازك</span><span class="eam-dt-wrap"><input id="eam-date" type="datetime-local" value="'+nowLocal()+'"><b class="eam-dt-lbl" aria-hidden="true">'+esc(dateStamp(new Date(nowLocal())))+'</b></span></label><button type="button" class="btn ghost sm" id="eam-now">الآن</button>';
    else if(mode==='solar')controls=yearPicker('سنة العودة الشمسية')+srControls();
    else if(mode==='year')controls=yearPicker('السنة')+srControls();
    else if(mode==='lunar')controls='<label class="field"><span>الشهر</span><input id="eam-date" type="month" value="'+new Date().toISOString().slice(0,7)+'"></label>'+srControls();
    else if(mode==='returns')controls='<label class="field"><span>الكوكب</span><select id="eam-planet" aria-label="الكوكب"><option value="jupiter">المشتري</option><option value="saturn">زحل</option><option value="uranus">أورانوس</option><option value="mars">المريخ</option><option value="venus">الزهرة</option><option value="mercury">عطارد</option></select></label>'+yearPicker('السنة (للمريخ والزهرة وعطارد)')+srControls();
    else if(mode==='progressions'||mode==='solararc')controls='<label class="field"><span>تاريخ القراءة</span><input id="eam-date" type="date" value="'+new Date().toISOString().slice(0,10)+'"></label>';
    else if(mode==='draconic')controls='<p class="eam-method">تُحسب الخريطة الدراكونية من العقدة القمرية الشمالية في ميلادك، وتحتاج بيانات الميلاد فقط.</p>';
    else if(mode==='profections')controls='<label class="field"><span>التاريخ السنوي</span><input id="eam-date" type="date" value="'+new Date().toISOString().slice(0,10)+'"></label>';
    else if(mode==='eclipses')controls=yearPicker('السنة');
    else if(mode==='nodes')controls='<label class="field"><span>تاريخ قراءة العقد</span><input id="eam-date" type="date" value="'+new Date().toISOString().slice(0,10)+'"></label>';
    else controls='<p class="eam-method">النطاق النجمي محسوب بطريقة لاهيري؛ تُطرح قيمة الأيانامشا من المواقع الاستوائية. من غير خريطة ميلاد تعرض السماء النجمية الآن، ومعها خريطتك إن كانت محسوبة.</p>';
    const labels={lunar:'احسب العودة القمرية',returns:'احسب العودات',progressions:'احسب التقدم',solararc:'احسب القوس الشمسي',draconic:'اعرض الخريطة الدراكونية',year:'اعرض السنة',transit:'احسب العبور',solar:'احسب العودة الشمسية',profections:'احسب سيد السنة',eclipses:'اعرض الكسوف والخسوف',nodes:'احسب محور العقد',sidereal:'اعرض الخريطة الفيدية'};
    content.innerHTML='<div class="eam-control"><div><span class="eam-kicker">'+esc(title)+'</span><p>'+esc(description)+'</p></div><div class="eam-controls">'+controls+'<button class="btn" type="button" id="eam-calculate">'+labels[mode]+'</button></div></div><p class="eam-status" id="eam-status" role="status" aria-live="polite"></p><div id="eam-result" class="eam-result" hidden></div>';
    (function(){const ICO={cal:'<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',pin:'<path d="M12 21s-6.500-5.600-6.500-11a6.500 6.500 0 0 1 13 0c0 5.400-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.400"/>',star:'<path d="M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z"/>',home:'<path d="M4 11l8-6 8 6v8H4z"/><path d="M10 19v-5h4v5"/>',user:'<circle cx="12" cy="8.500" r="3.600"/><path d="M5 20c.9-3.600 3.600-5.400 7-5.400s6.100 1.800 7 5.400"/>'};
      const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+ICO[k]+'</svg>';
      const wrap=(sp,k)=>{const lab=document.createElement('label');lab.className='eam-flab';lab.innerHTML='<span class="mxp-fi" aria-hidden="true">'+svg(k)+'</span><span>'+sp.textContent+'</span>';sp.replaceWith(lab);};
      content.querySelectorAll('.eam-controls label.field').forEach(l=>{const sp=l.querySelector(':scope>span');if(!sp)return;const t=sp.textContent;const k=/المدينة/.test(t)?'pin':/البيوت/.test(t)?'home':/الكوكب/.test(t)?'star':'cal';sp.className='eam-flab';sp.innerHTML='<span class="mxp-fi" aria-hidden="true">'+svg(k)+'</span><span>'+t+'</span>';});
      content.querySelectorAll('.eam-controls .eam-yearpick>span').forEach(sp=>wrap(sp,'cal'));
      const cb=content.querySelector('#eam-calculate');if(cb){const t=cb.textContent;cb.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO.star+'</svg><span>'+t+'</span>';}
      const ec=content.querySelector('.eam-control');if(ec)ec.classList.add('eam-mxp');})();
    if(mode!=='sidereal'){const bk=document.createElement('button');bk.type='button';bk.className='eam-backhub';bk.textContent='← الخرائط الفلكية الغربية';bk.addEventListener('click',()=>setMode('hub'));content.insertBefore(bk,content.firstChild);}
    const dtIn=$('#eam-date',content),dtLb=$('.eam-dt-lbl',content);
    if(dtIn&&dtLb){const syncDt=()=>{const d=new Date(dtIn.value);if(!Number.isNaN(d.getTime()))dtLb.textContent=dateStamp(d);};['input','change'].forEach(ev=>dtIn.addEventListener(ev,syncDt));syncDt();}
    $('#eam-now',content)?.addEventListener('click',()=>{const d=$('#eam-date',content);if(!d)return;d.value=nowLocal();d.dispatchEvent(new Event('input',{bubbles:true}));});
    $('#eam-calculate',content)?.addEventListener('click',calculate);
    ['#eam-sr-city','#eam-sr-hs','#eam-planet'].forEach(q=>$(q,content)?.addEventListener('change',()=>calculate()));
    const ysel=$('#eam-year',content);
    if(ysel){
      const setY=(y)=>{if(!ysel.querySelector('option[value="'+y+'"]'))return;ysel.value=String(y);calculate();};
      content.querySelectorAll('[data-yp]').forEach(b=>b.addEventListener('click',()=>setY(Number(ysel.value)+Number(b.dataset.yp))));
      content.querySelectorAll('[data-yq]').forEach(b=>b.addEventListener('click',()=>setY(nowY+Number(b.dataset.yq))));
      ysel.addEventListener('change',()=>calculate());
    }
  }
  function mapAspects(aspects){
    const kinds={conjunction:'conj',sextile:'sext',square:'sq',trine:'tri',opposition:'opp'};return aspects.map(a=>({a:mapKey(a.natal.key),b:mapKey(a.transit.key),asp:{k:kinds[a.key]||a.key,name:a.name},name:a.name,orb:a.orb,angle:Math.abs(delta(a.transit.lon,a.natal.lon))}));
  }
  function engineChart(utcMs,natal){
    return Astro.chart({utcMs,lat:natal.ch.lat,lon:natal.ch.lon,hs:['placidus','whole','equal','porphyry'].includes(natal.ch.hs)?natal.ch.hs:'placidus',known:!!natal.ch.known});
  }
  function natalHouseFor(longitude,natal){
    const cusps=natal?.ch?.cusps;
    if(!Array.isArray(cusps)||cusps.length!==12)return null;
    const lon=norm(longitude);
    for(let i=0;i<12;i++){
      const start=norm(cusps[i]),end=norm(cusps[(i+1)%12]);
      const span=norm(end-start),offset=norm(lon-start);
      if(offset<span||span===0&&offset===0)return i+1;
    }
    return null;
  }
  function transitHouseTable(ch,natal,opt){opt=opt||{};
    const rows=chartBodies(ch).map(b=>{const house=natalHouseFor(b.lon,natal);return '<tr><th>'+esc(GLYPHS[b.key]||'')+' '+esc(NAMES[b.key]||b.key)+'</th><td>'+esc(fmt(b.lon))+'</td><td>'+(house?'البيت '+house:'غير متاح')+'</td><td>'+(b.retro?'راجع ℞':'مباشر')+'</td></tr>';}).join('');
    return '<section class="eam-card"><h4>'+(opt.title||'مواقع العبور داخل بيوت الميلاد')+'</h4><p class="eam-note">'+(natal.ch.known?'توزيع الكواكب العابرة على رؤوس البيوت الأصلية لخريطة الميلاد.':'وقت الميلاد غير متاح؛ تعرض المواقع دون تعيين البيوت.')+'</p><div class="eam-table-wrap"><table class="eam-table"><thead><tr><th>الكوكب</th><th>'+(opt.col||'موضع العبور')+'</th><th>بيت الميلاد</th><th>الحركة</th></tr></thead><tbody>'+rows+'</tbody></table></div></section>';
  }
  const HOUSE_AREAS=['الهوية والبدايات','الموارد والقيم','التعلم والتواصل','المنزل والجذور','الإبداع والمتعة','العمل اليومي والصحة','الشراكات والعقود','المشاركة والتحول','المعرفة والسفر البعيد','المهنة والسمعة','الأصدقاء والمشروعات','الراحة والخلوة'];
  const SIGN_RULERS=['المريخ','الزهرة','عطارد','القمر','الشمس','عطارد','الزهرة','المريخ','المشتري','زحل','زحل','المشتري'];
  function renderProfections(result,natal,value){
    if(!natal.ch.known||!Number.isFinite(natal.ch.asc)){throw new Error('تحتاج التوجيهات السنوية إلى وقت ميلاد ومكانه لحساب الطالع والبيوت.');}
    const target=value?new Date(value+'T12:00:00'):new Date(),birth=new Date(natal.utcMs);
    let age=target.getFullYear()-natal.y;
    if(target.getMonth()+1<natal.m||(target.getMonth()+1===natal.m&&target.getDate()<natal.d))age--;
    if(age<0)throw new Error('اختر تاريخاً يوافق يوم الميلاد أو يأتي بعده.');
    const house=age%12+1,ascSign=Math.floor(norm(natal.ch.asc)/30),sign=(ascSign+house-1)%12,lord=SIGN_RULERS[sign];
    const inner='<section class="eam-pillar-grid"><article class="eam-pillar"><span>العمر السنوي</span><strong>'+age+'</strong><small>السنة '+(age+1)+' من دورة الميلاد</small></article><article class="eam-pillar"><span>البيت المفعّل</span><strong>'+house+'</strong><small>'+esc(HOUSE_AREAS[house-1])+'</small></article><article class="eam-pillar"><span>البرج السنوي</span><strong>'+esc(SIGNS[sign])+'</strong><small>من طالع الميلاد</small></article><article class="eam-pillar"><span>سيد السنة</span><strong>'+esc(lord)+'</strong><small>الحاكم التقليدي للبرج</small></article></section>';
    result.hidden=false;result.innerHTML='<header class="eam-result-head"><span class="eam-kicker">التوجيهات السنوية · '+esc(target.toLocaleDateString('ar-EG'))+'</span><h3>التوجيه السنوي: البيت '+house+' في '+esc(SIGNS[sign])+'</h3><p class="eam-note">طريقة البيوت الكاملة: تنتقل سنة التوجيه عند عيد الميلاد، ويكون حاكم البرج المفعّل سيد السنة.</p></header>'+inner+'<section class="eam-card"><h4>قراءة إرشادية</h4><p class="eam-prose">يضع هذا العام موضوع <b>'+esc(HOUSE_AREAS[house-1])+'</b> في مقدمة الاهتمام، ويشير <b>'+esc(lord)+"</b> إلى الكوكب الذي يُتابع في الخريطة والعبور لفهم توقيتات السنة. </p></section>";
    result.querySelector('.eam-result-head').insertAdjacentHTML('afterend','<div class="eam-wheel" id="eam-wheel"></div>');window.AqeeqAstroWheel?.renderChartWheel($('#eam-wheel',result),natal.ch,[],'التوجيهات السنوية',{highlightHouse:house});window.AqeeqGender?.apply(result,natal.gender);mountCopy(result,'التوجيهات السنوية · سيد السنة '+lord);
  }
  function eclipseKindText(engine,kind,type){
    const table=type==='solar'?{1:'جزئي',2:'حلقي',3:'كلي'}:{0:'شبه ظلي',1:'جزئي',3:'كلي'};
    const label=engine?.EclipseKind?.[kind]||String(kind);
    if(/partial/i.test(label))return 'جزئي';if(/annular/i.test(label))return 'حلقي';if(/total/i.test(label))return 'كلي';if(/penumbral/i.test(label))return 'شبه ظلي';
    return table[Number(kind)]||label;
  }
  function eclipseEvents(year,engine,type){
    const start=new Date(Date.UTC(year,0,1)),end=Date.UTC(year+1,0,1);
    const search=type==='solar'?engine.SearchGlobalSolarEclipse:engine.SearchLunarEclipse;
    const next=type==='solar'?engine.NextGlobalSolarEclipse:engine.NextLunarEclipse;
    if(typeof search!=='function'||typeof next!=='function')throw new Error('دوال الكسوف والخسوف غير متاحة في نسخة Astronomy Engine المحملة.');
    let event=search(start),out=[],guard=0;
    while(event&&event.peak?.date&&event.peak.date.getTime()<end&&guard++<10){
      if(event.peak.date.getTime()>=start.getTime())out.push(event);
      const following=next(event.peak);
      if(!following?.peak?.date||following.peak.date<=event.peak.date)break;
      event=following;
    }
    return out;
  }
  function renderEclipses(result,natal,year){
    const engine=typeof Astronomy!=='undefined'?Astronomy:(window.Astronomy||globalThis.Astronomy);
    if(!engine)throw new Error('مكتبة Astronomy Engine غير محملة.');
    const items=[...eclipseEvents(year,engine,'solar').map(e=>({e,type:'solar'})),...eclipseEvents(year,engine,'lunar').map(e=>({e,type:'lunar'}))].sort((a,b)=>a.e.peak.date-b.e.peak.date);
    if(!items.length)throw new Error('لم تُعثر على أحداث كسوف أو خسوف لهذه السنة.');
    const rows=items.map(({e,type})=>{
      const date=e.peak.date,chart=engineChart(date.getTime(),natal),body=chart.bodies.find(b=>b.key===(type==='solar'?'sun':'moon'));
      const house=body?natalHouseFor(body.lon,natal):null,kind=eclipseKindText(engine,e.kind,type),name=type==='solar'?'كسوف شمسي':'خسوف قمري';
      return '<article class="eam-event"><div><span class="eam-event-date">'+arDate(date.getTime())+'</span><h4>'+name+' · '+kind+'</h4></div><div><b>'+esc(body?fmt(body.lon):'الموضع غير متاح')+'</b><span>بيت الميلاد: '+(house?'البيت '+house+' · '+esc(HOUSE_AREAS[house-1]):'غير متاح لغياب وقت ميلاد دقيق')+'</span></div></article>';
    }).join('');
    result.hidden=false;result.innerHTML='<header class="eam-result-head"><span class="eam-kicker">الكسوف والخسوف · '+year+'</span><h3>الكسوف والخسوف في بيوت الميلاد</h3><p class="eam-note">الأحداث عالمية من محرك فلكي دقيق؛ البيت محسوب من موضع الشمس أو القمر عند الذروة مع رؤوس بيوت ميلادك. هذا لا يحدد الرؤية المحلية.</p></header><div class="eam-event-list">'+rows+'</div>';
    {const markers=items.map(({e,type})=>{const ch=engineChart(e.peak.date.getTime(),natal),b=ch.bodies.find(x=>x.key===(type==='solar'?'sun':'moon'));return b?{lon:b.lon,glyph:type==='solar'?'☉':'☽',title:(type==='solar'?'كسوف شمسي ':'خسوف قمري ')+arDateTxt(e.peak.date.getTime())}:null;}).filter(Boolean);result.querySelector('.eam-result-head').insertAdjacentHTML('afterend','<div class="eam-wheel" id="eam-wheel"></div>');window.AqeeqAstroWheel?.renderChartWheel($('#eam-wheel',result),natal.ch,[],'الكسوف والخسوف '+year,{markers,markerLegend:'مواضع الكسوف والخسوف'});}window.AqeeqGender?.apply(result,natal.gender);mountCopy(result,'الكسوف والخسوف · '+year);
  }
  function nodeLonAt(ms,natal){const jd=Astro.jdFromMs(ms),jde=jd+Astro.deltaT(Astro.yearOf(jd))/86400;return norm(Astro.lonOf('truenode',jde));}
  function findNodalReturn(natal,k,natalNode){
    const target=natal.utcMs+k*6798.383*86400000,step=3*86400000,span=100*86400000;
    let prevMs=target-span,prev=Astro.d180(nodeLonAt(prevMs,natal)-natalNode),bracket=null;
    for(let ms=prevMs+step;ms<=target+span;ms+=step){
      const val=Astro.d180(nodeLonAt(ms,natal)-natalNode);
      if(prev===0||val===0||prev*val<0){bracket=[ms-step,ms];break;}
      prev=val;
    }
    if(!bracket)return new Date(target);
    let [lo,hi]=bracket,fl=Astro.d180(nodeLonAt(lo,natal)-natalNode);
    for(let i=0;i<38;i++){const mid=(lo+hi)/2,fm=Astro.d180(nodeLonAt(mid,natal)-natalNode);if(fl*fm<=0)hi=mid;else{lo=mid;fl=fm;}}
    return new Date((lo+hi)/2);
  }
  function renderNodes(result,natal,value){
    const date=value?new Date(value+'T12:00:00'):new Date(),ch=engineChart(date.getTime(),natal);
    const north=ch.bodies.find(b=>b.key==='truenode'||b.key==='node'),south=north?norm(north.lon+180):null;
    if(!north||!Number.isFinite(natal.utcMs))throw new Error('بيانات العقد القمرية غير مكتملة.');
    const natalNorth=natal.ch.bodies.find(b=>mapKey(b.key)==='truenode'||mapKey(b.key)==='node');
    if(!natalNorth)throw new Error('موضع العقدة الشمالية في خريطة الميلاد غير متاح.');
    const nHouse=natalHouseFor(north.lon,natal),sHouse=natalHouseFor(south,natal),birthNode=norm(natalNorth.lon);
    const elapsed=(date.getTime()-natal.utcMs)/86400000,k=Math.max(1,Math.floor(elapsed/6798.383)+1);
    const returns=[k,k+1].map(i=>findNodalReturn(natal,i,birthNode));
    const fmtHouse=(h)=>h?'البيت '+h+' · '+HOUSE_AREAS[h-1]:'البيوت غير متاحة دون وقت ميلاد دقيق';
    result.hidden=false;result.innerHTML='<header class="eam-result-head"><span class="eam-kicker">العقد القمرية · عودة العقدة</span><h3>محور العقدة الشمالية والجنوبية</h3><p class="eam-note">العقدة الجنوبية مقابلة للشمالية تماماً؛ عودة العقدة تحدث تقريباً كل 18.6 سنة.</p></header><section class="eam-pillar-grid"><article class="eam-pillar"><span>العقدة الشمالية ☊ · عبور</span><strong>'+esc(fmt(north.lon))+'</strong><small>'+esc(fmtHouse(nHouse))+'</small></article><article class="eam-pillar"><span>العقدة الجنوبية ☋ · عبور</span><strong>'+esc(fmt(south))+'</strong><small>'+esc(fmtHouse(sHouse))+'</small></article><article class="eam-pillar"><span>العقدة الشمالية · الميلاد</span><strong>'+esc(fmt(birthNode))+'</strong><small>'+esc(fmtHouse(natalHouseFor(birthNode,natal)))+'</small></article></section><section class="eam-card"><h4>محطات عودة العقدة الشمالية التقريبية</h4><div class="eam-event-list">'+returns.map((d,i)=>'<article class="eam-event"><div><span class="eam-event-date">العودة '+(k+i)+'</span><h4>'+esc(d.toLocaleDateString('ar-EG',{dateStyle:'long'}))+'</h4></div><div><b>توافق محور العقد</b><span>توقيت تقريبي يحسب من حركة العقدة في المحرك.</span></div></article>').join('')+"</div><p class=\"eam-note\"></p></section>";
    result.querySelector('.eam-result-head').insertAdjacentHTML('afterend','<div class="eam-wheel" id="eam-wheel"></div>');window.AqeeqAstroWheel?.renderChartWheel($('#eam-wheel',result),natal.ch,[],'العقد القمرية',{markers:[{lon:north.lon,glyph:'☊',title:'العقدة الشمالية (عبور)'},{lon:south,glyph:'☋',title:'العقدة الجنوبية (عبور)'}],markerLegend:'محور العقد الحالي'});window.AqeeqGender?.apply(result,natal.gender);mountCopy(result,'محور العقد القمرية والعودة العقدية');
  }
  function currentTransit(natal,date){
    const nat=chartBodies(natal.ch).map(b=>({key:b.key[0].toUpperCase()+b.key.slice(1),lon:b.lon,speed:b.speed||0,retro:b.retro}));
    const trans=window.AqeqPersonalTransits?.calculateTransits(nat,date,{lat:natal.ch.lat,lon:natal.ch.lon});
    if(!trans)throw new Error('محرك الترانزيت غير متاح حالياً.');
    return {chart:engineChart(date.getTime(),natal),aspects:mapAspects(trans.aspects),data:trans};
  }
  function solarReturnUtc(natal,year){
    const birthSun=natal.ch.bodies.find(b=>mapKey(b.key)==='sun')?.lon;
    if(!Number.isFinite(birthSun))throw new Error('موضع شمس الميلاد غير متاح.');
    const guess=Date.UTC(year,natal.m-1,natal.d,12),span=8*86400000;
    const lonAt=ms=>{const jd=Astro.jdFromMs(ms),jde=jd+Astro.deltaT(Astro.yearOf(jd))/86400;return Astro.lonOf('sun',jde);};
    const f=ms=>Astro.d180(lonAt(ms)-birthSun);
    let lo=guess-span,hi=guess+span,fl=f(lo),fh=f(hi);
    if(fl===0)return lo;if(fh===0)return hi;
    if(fl*fh>0)throw new Error('تعذر تحديد لحظة العودة الشمسية لهذه السنة.');
    for(let i=0;i<48;i++){const mid=(lo+hi)/2,fm=f(mid);if(Math.abs(fm)<1e-8)return mid;if(fl*fm<=0){hi=mid;fh=fm;}else{lo=mid;fl=fm;}}
    return (lo+hi)/2;
  }
  function ayanamsa(jde){
    return Astro.lahiriAyanamsa(jde);
  }
  function siderealChart(natal){
    // Check the original geocentric positions before deriving any Vedic chart.
    // Chart-only callers carry the same TT instant; recover its UTC instant.
    const jde=natal.ch.jde;
    let jd=jde;
    for(let i=0;i<3;i++)jd=jde-Astro.deltaT(Astro.yearOf(jd))/86400;
    const ms=Number.isFinite(natal.utcMs)?natal.utcMs:Astro.msFromJd(jd);
    const verified=Astro.vedicSky(ms);
    if(Math.abs(verified.jde-jde)>1e-7||verified.bodies.some(b=>{
      const prior=natal.ch.bodies.find(p=>p.key===b.key);
      return !prior||!Number.isFinite(prior.lon)||Math.abs(Astro.d180(prior.lon-b.lon))>1e-5;
    }))throw new Error('تعذر التحقق من دقة مواضع الميلاد. أعد حساب الخريطة بعد تحميل المحرك الفلكي.');
    const offset=ayanamsa(natal.ch.jde),ch={...natal.ch,ayanamsa:offset,sidereal:true};
    ch.bodies=natal.ch.bodies.map(b=>({...b,lon:norm(b.lon-offset),sign:Math.floor(norm(b.lon-offset)/30)}));
    if(ch.known){
      ch.asc=norm(ch.asc-offset);ch.mc=norm(ch.mc-offset);
      if(ch.hs==='whole'||ch.hs==='whole-fallback'){
        // Whole-sign boundaries belong to the new zodiac, not rotated tropical cusps.
        const start=Math.floor(ch.asc/30)*30;
        ch.cusps=Array.from({length:12},(_,i)=>norm(start+30*i));
        ch.bodies.forEach(b=>{b.house=Astro.houseOf(b.lon,ch.cusps);});
      }else ch.cusps=ch.cusps.map(x=>norm(x-offset));
    }
    return ch;
  }
  function renderChart(result,title,subtitle,ch,extraHTML='',aspects=[]){
    result.hidden=false;result.innerHTML='<header class="eam-result-head"><span class="eam-kicker">'+esc(title)+'</span><h3>'+esc(subtitle)+'</h3>'+chartSummary(ch)+'</header><div class="eam-wheel" id="eam-wheel"></div>'+chartTable(ch)+extraHTML+aspectLines(aspects);
    window.AqeeqAstroWheel?.renderChartWheel($('#eam-wheel',result),ch,aspects,title);
    window.AqeeqGender?.apply(result,context()?.gender);
    mountCopy(result,title);
  }
  function renderEclipsesGlobal(result,year){
    const engine=typeof Astronomy!=='undefined'?Astronomy:(window.Astronomy||globalThis.Astronomy);
    if(!engine)throw new Error('مكتبة Astronomy Engine غير محملة.');
    const items=[...eclipseEvents(year,engine,'solar').map(e=>({e,type:'solar'})),...eclipseEvents(year,engine,'lunar').map(e=>({e,type:'lunar'}))].sort((a,b)=>a.e.peak.date-b.e.peak.date);
    if(!items.length)throw new Error('لم تُعثر على أحداث كسوف أو خسوف لهذه السنة.');
    const rows=items.map(({e,type})=>{const d=e.peak.date,b=gchart(d.getTime()).bodies.find(x=>x.key===(type==='solar'?'sun':'moon'));return '<article class="eam-event"><div><span class="eam-event-date">'+arDate(d.getTime())+'</span><h4>'+(type==='solar'?'كسوف شمسي':'خسوف قمري')+' · '+eclipseKindText(engine,e.kind,type)+'</h4></div><div><b>'+esc(b?fmt(b.lon):'غير متاح')+'</b><span>موضع الذروة في البروج</span></div></article>';}).join('');
    result.hidden=false;result.innerHTML='<header class="eam-result-head"><span class="eam-kicker">الكسوف والخسوف · '+year+'</span><h3>الكسوف والخسوف في '+year+'</h3><p class="eam-note">أحداث عالمية من محرك فلكي؛ الموضع هو برج ودرجة الذروة. احسب خريطتك لترى في أي بيت من حياتك يقع كل حدث.</p></header><div class="eam-event-list">'+rows+'</div>';
  }
  function renderNodesGlobal(result,value){
    const date=value?new Date(value+'T12:00:00'):new Date(),ch=gchart(date.getTime()),n=ch.bodies.find(b=>b.key==='truenode'||b.key==='node');
    if(!n)throw new Error('بيانات العقد القمرية غير متاحة.');
    const s=norm(n.lon+180);
    result.hidden=false;result.innerHTML='<header class="eam-result-head"><span class="eam-kicker">العقد القمرية · '+esc(date.toLocaleDateString('ar-EG'))+'</span><h3>محور العقدة الشمالية والجنوبية</h3><p class="eam-note">العقدتان متقابلتان دائماً وتتحركان عكس ترتيب البروج، وتقضيان نحو 18 شهراً في كل برج. احسب خريطتك لتعرف أين يقع المحور في بيوتك.</p></header><section class="eam-pillar-grid"><article class="eam-pillar"><span>العقدة الشمالية ☊ · راهو</span><strong>'+esc(fmt(n.lon))+'</strong><small>اتجاه النمو</small></article><article class="eam-pillar"><span>العقدة الجنوبية ☋ · كيتو</span><strong>'+esc(fmt(s))+'</strong><small>ما اعتدت عليه</small></article></section>';
  }
  function renderSiderealNow(result){
    const now=Date.now(),ch=gchart(now),off=ayanamsa(ch.jde);
    const rows=chartBodies(ch).map(b=>{const l=norm(b.lon-off);return '<tr><th>'+esc(GLYPHS[b.key]||'')+' '+esc(NAMES[b.key]||b.key)+'</th><td>'+esc(fmt(l))+'</td><td>'+(b.retro?'راجع ℞':'مباشر')+'</td></tr>';}).join('');
    result.hidden=false;result.innerHTML='<header class="eam-result-head"><span class="eam-kicker">النطاق النجمي · لاهيري</span><h3>السماء الفيدية الآن</h3><p class="eam-note">أيانامشا لاهيري: '+off.toFixed(4)+'°. هذه مواضع الكواكب الآن بالبروج النجمية؛ احسب خريطتك لتظهر خريطتك الفيدية الكاملة.</p></header><div class="eam-table-wrap"><table class="eam-table"><thead><tr><th>الكوكب</th><th>البرج والدرجة</th><th>الحركة</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  }
  async function calculate(){
    const natal=context(),status=$('#eam-status',content),button=$('#eam-calculate',content),result=$('#eam-result',content);
    if(!natal&&!OPEN.has(mode)){renderControls();return;}
    status.textContent='جارٍ حساب الخريطة…';button.disabled=true;button.setAttribute('aria-busy','true');await new Promise(r=>setTimeout(r,20));
    try{
      result.classList.remove('nd-on');
      if(mode==='transit'){
        const value=$('#eam-date',content).value,date=value?new Date(value):new Date();if(Number.isNaN(date.getTime()))throw new Error('تاريخ ووقت العبور غير صالحين.');
        const t=currentTransit(natal,date),lines=t.aspects;
        result.hidden=false;result.innerHTML='<header class="eam-result-head"><span class="eam-kicker">خريطة العبور · '+esc(dateStamp(date))+'</span><h3>العبور فوق خريطة الميلاد</h3><p class="eam-note">الحلقة الخارجية لمواضع العبور، والداخلية لمواضع الميلاد.</p></header><div class="eam-wheel" id="eam-wheel"></div>'+transitHouseTable(t.chart,natal)+aspectLines(lines,'اتصالات العبور بخريطة الميلاد');
        window.AqeeqAstroWheel?.renderSynastryWheel($('#eam-wheel',result),natal.ch,t.chart,t.aspects);
        result.dataset.ceInstant=String(date.getTime());
        window.dispatchEvent(new CustomEvent('aqeeq:chiron-transits',{detail:{hostId:'eam-result',date:date.getTime(),natal:natal.ch,current:t.chart}}));
        window.AqeeqGender?.apply(result,natal.gender);
        mountCopy(result,'خريطة العبور · '+dateStamp(date));
        window.AqAstroTexts?.transits(result,t.chart,natal,date.getTime());
      }else if(mode==='solar'){
        renderSolar(result,natal,Number($('#eam-year',content).value),$('#eam-sr-city',content)?.value||'',$('#eam-sr-hs',content)?.value||'');
      }else if(mode==='lunar'){
        renderLunar(result,natal,$('#eam-date',content).value,$('#eam-sr-city',content)?.value||'',$('#eam-sr-hs',content)?.value||'');
      }else if(mode==='returns'){
        renderPlanetReturn(result,natal,$('#eam-planet',content).value,Number($('#eam-year',content).value),$('#eam-sr-city',content)?.value||'',$('#eam-sr-hs',content)?.value||'');
      }else if(mode==='progressions'){
        renderProgressions(result,natal,$('#eam-date',content).value);
      }else if(mode==='solararc'){
        renderSolarArc(result,natal,$('#eam-date',content).value);
      }else if(mode==='draconic'){
        renderDraconic(result,natal);
      }else if(mode==='year'){
        renderYear(result,natal,Number($('#eam-year',content).value),$('#eam-sr-city',content)?.value||'',$('#eam-sr-hs',content)?.value||'');
      }else if(mode==='profections'){
        renderProfections(result,natal,$('#eam-date',content).value);
      }else if(mode==='eclipses'){
        if(natal)renderEclipses(result,natal,Number($('#eam-year',content).value));else renderEclipsesGlobal(result,Number($('#eam-year',content).value));
      }else if(mode==='nodes'){
        if(natal)renderNodes(result,natal,$('#eam-date',content).value);else renderNodesGlobal(result,$('#eam-date',content).value);
      }else if(!natal){
        renderSiderealNow(result);
      }else{
        const ch=siderealChart(natal),aspects=chartAspects(ch);
        renderChart(result,'النطاق النجمي · لاهيري','الخريطة الفيدية بالنطاق النجمي',ch,'<p class="eam-note">أيانامشا لاهيري: '+ch.ayanamsa.toFixed(4)+'°. قد تختلف قيم الأيانامشا والتقاليد الفيدية الأخرى.</p>',aspects);
        try{window.AqVedic?.render(result,ch,natal,{saturnSign(){const now=engineChart(Date.now(),natal),s=(now.bodies||[]).find(b=>b.key==='saturn');return s?Math.floor(norm(s.lon-ayanamsa(now.jde))/30):null;}});}catch(e){console.warn(e);}
      }
      status.textContent='اكتمل الحساب. يمكنك نسخ تفاصيل الخريطة من الزر أسفل النتيجة.';
    }catch(error){status.textContent=error?.message||'تعذر حساب الخريطة؛ راجع البيانات وحاول مرة أخرى.';result.hidden=true;}
    finally{button.disabled=false;button.removeAttribute('aria-busy');}
  }
  section.querySelectorAll('[data-eam-mode]').forEach(b=>b.addEventListener('click',()=>{setMode(b.dataset.eamMode);try{b.scrollIntoView({block:'nearest',inline:'center'});}catch(e){}}));
  section.querySelector('.eam-tabs')?.addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight'].includes(event.key))return;event.preventDefault();const buttons=[...section.querySelectorAll('[data-eam-mode]')],current=buttons.indexOf(event.target.closest('[data-eam-mode]'));const step=event.key==='ArrowLeft'?1:-1;buttons[(current+step+buttons.length)%buttons.length].click();buttons[(current+step+buttons.length)%buttons.length].focus();});
  document.addEventListener('aqeeq:natal-ready',renderControls);
  window.addEventListener('hashchange',()=>{if(location.hash==='#astro-maps'&&content.querySelector('.eam-invite'))renderControls();});

  /* منيو الحساب بيفتح أداة محددة: #astro-maps/<mode> — بدل ما كل بند يرمي المستخدم على أول الصفحة. */
  function modeFromHash(){var m=(location.hash||'').match(/^#astro-maps\/([a-z]+)/);return m?m[1]:null;}
  (function(){var m=modeFromHash();if(m&&m!==mode)setMode(m);})();
  window.addEventListener('hashchange',function(){var m=modeFromHash();if(m&&m!==mode)setMode(m);});

  /* نموذج بيانات الميلاد داخل البانر: يفتح الخريطة المختارة فوراً بنفس الصفحة */
  (function(){
    const form=$('#eam-form'),city=$('#eam-b-city'),err=$('#eam-b-err'),ok=$('#eam-b-ok');
    if(!form||!city)return;
    const CTX=()=>window.AqeeqChartContext;
    const loadCities=()=>{if(!CTX()?.cityOptionsHTML)return;const cur=city.value;city.innerHTML=CTX().cityOptionsHTML();city.querySelector('option[value="manual"]')?.remove();if(cur&&city.querySelector('option[value="'+cur+'"]'))city.value=cur;};
    loadCities();setTimeout(loadCities,1200);city.addEventListener('pointerdown',loadCities);
    const unk=$('#eam-b-unknown'),time=$('#eam-b-time');
    unk.addEventListener('change',()=>{time.disabled=unk.checked;});
    const say=(el,t)=>{[err,ok].forEach(x=>{x.hidden=true;});if(t){el.textContent=t;el.hidden=false;}};
    const setDate=v=>{const d=$('#eam-b-date');d.value=v;d.dispatchEvent(new Event('input',{bubbles:true}));d.dispatchEvent(new Event('change',{bubbles:true}));};
    $('#eam-b-fill').addEventListener('click',()=>{
      loadCities();const n=CTX()?.getOrPrefill?.();
      if(!n){say(err,'لا توجد بيانات ميلاد محفوظة في حسابك على هذا الجهاز. اكتبها هنا مرة واحدة.');return;}
      const p=x=>String(x).padStart(2,'0');
      setDate(n.y+'-'+p(n.m)+'-'+p(n.d));
      unk.checked=!n.known;time.disabled=!n.known;time.value=n.known?p(n.hh)+':'+p(n.mm):'';
      const i=CTX().cityIndexByName?.(n.placeName);if(i>=0){city.value=String(i);city.dispatchEvent(new Event('change',{bubbles:true}));}
      const g=$('#eam-b-gender');if(g&&n.gender)g.value=n.gender;
      say(ok,'تمت التعبئة من بياناتك المحفوظة. اضغط «افتح خرائطي».');
    });
    form.addEventListener('submit',e=>{
      e.preventDefault();say(err,'');
      const v=$('#eam-b-date').value;if(!v){say(err,'اكتب تاريخ الميلاد.');return;}
      const [y,m,d]=v.split('-').map(Number);let hh=12,mm=0;
      if(!unk.checked){if(!time.value){say(err,'اكتب وقت الميلاد أو علّم «لا أعرف وقت ميلادي».');return;}[hh,mm]=time.value.split(':').map(Number);}
      try{
        CTX().setFromInput({y,m,d,hh,mm,known:!unk.checked,cityIdx:city.value,gender:$('#eam-b-gender').value});
        say(ok,'تم حفظ البيانات لهذه الجلسة وفتحت الخرائط بالأسفل.');
        setMode(mode);calculate();
        content.scrollIntoView({behavior:'smooth',block:'start'});
      }catch(x){say(err,x.message||'تعذر حساب الخريطة.');}
    });
  })();
  window.AqEam={engineChart,siderealChart,ayanamsa,norm,vedicSky:Astro.vedicSky,siderealLongitudeAt:Astro.siderealLongitudeAt};
  (function(){const m0=modeFromHash();setMode(m0&&PAGE[m0]?m0:'hub');})();
})();
