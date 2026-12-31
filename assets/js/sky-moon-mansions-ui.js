/* Native Sky-only Moon explorer additions. Runs inside original moon-sheet closure. */
  var MNM_STEP = 360 / 28, MNM_MS = 86400000, mansionPick = null, lastMoonTab = null, moonRefreshTimer = 0, mnmDateChanged=false;
  var mnmCache = new Map();
  function mansionIndex(lon) { return Math.min(27, Math.floor(mod(lon) / MNM_STEP)); }
  function moonNextMansion(Z, ms, lon) {
    var start = mod(lon), target = (mansionIndex(start) + 1) * MNM_STEP - start;
    // Scan forward using unwrapped angular distance from the selected instant.
    // Lunar geocentric longitude increases monotonically over this short window.
    var f = function(t){return mod(Z.EclipticGeoMoon(new Date(t)).lon - start);}, lo = ms, hi = ms + 3 * 36e5;
    while (hi - ms <= 3 * MNM_MS && f(hi) < target) { lo = hi; hi += 3 * 36e5; }
    if (hi - ms > 3 * MNM_MS) return null;
    while (hi - lo > 1000) { var mid = Math.floor((hi+lo)/2); if(f(mid)>=target)hi=mid;else lo=mid; }
    return new Date(hi);
  }
  function mnmState(c) {
    if (mnmCache.has(c.ms)) return mnmCache.get(c.ms);
    var Z=A(), lon=Z.EclipticGeoMoon(c.d).lon, index=mansionIndex(lon), nextM=null,nextP=null;
    try { nextM=moonNextMansion(Z,c.ms,lon); } catch(e) {}
    try { var found=Z.SearchMoonPhase(STARTS[(c.ph+1)%8]%360,c.d,40); if(found&&found.date>c.d)nextP=found.date; } catch(e) {}
    var value={index:index,lon:mod(lon),nextM:nextM,nextP:nextP,phase:c.ph};
    if(mnmCache.size>=32)mnmCache.delete(mnmCache.keys().next().value);
    mnmCache.set(c.ms,value);return value;
  }
  function mnmFmt(d){if(!d)return 'الوقت غير متاح';try{return new Intl.DateTimeFormat('ar-EG-u-ca-gregory-nu-latn',{timeZone:moonZone,day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short',hour12:false}).format(d);}catch(e){return d.toISOString();}}
  function mnmRemaining(d,c){if(!d)return 'المدة غير متاحة';var mins=Math.max(0,Math.ceil((d.getTime()-c.ms)/60000)),days=Math.floor(mins/1440),hours=Math.floor(mins%1440/60),parts=[];if(days)parts.push(days+' يوم');if(hours)parts.push(hours+' ساعة');if(mins%60||!parts.length)parts.push(mins%60+' دقيقة');return 'نحو '+parts.join(' و');}
  function mnmArt(index,frame){
    var pts=MNM_DATA[index][7], shape='';
    if(pts.length>1){var lines=pts.map(function(p){return p[0]+','+p[1];}).join(' ');shape+='<polyline points="'+lines+'" fill="none" stroke="#a07a3a" stroke-width=".65" stroke-opacity=".43" stroke-dasharray="2 2"/>';}
    if(!pts.length)shape+='<path d="M15 73 Q50 7 85 73" stroke="#a07a3a" stroke-opacity=".65" stroke-width=".9" stroke-dasharray="3 3" fill="none"/>';
    pts.forEach(function(p){var x=p[0],y=p[1],r=p[2]||2.2;shape+='<circle cx="'+x+'" cy="'+y+'" r="'+(r*2.1)+'" fill="#d7ac67" opacity=".14"/><path d="M'+x+' '+(y-r*1.6)+' L'+(x+r*.45)+' '+(y-r*.45)+' '+(x+r*1.6)+' '+y+' '+(x+r*.45)+' '+(y+r*.45)+' '+x+' '+(y+r*1.6)+' '+(x-r*.45)+' '+(y+r*.45)+' '+(x-r*1.6)+' '+y+' '+(x-r*.45)+' '+(y-r*.45)+' Z" fill="#9b733d"/>';});
    if(frame)return '<svg class="mnm-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+shape+'</svg>';
    return shape;
  }
  function mnmStatus(c) {
    var st=mnmState(c),row=MNM_DATA[st.index], next=MNM_DATA[(st.index+1)%28];
    return '<div class="mnm-status" data-mnm-index="'+st.index+'" data-mnm-phase="'+c.ph+'" aria-live="polite"><div class="mnm-at"><strong>منزلة '+row[0]+'</strong><span>المنزلة '+(st.index+1)+' من 28 · '+row[1]+'</span><small>عند وقت الرصد: <time datetime="'+c.d.toISOString()+'">'+mnmFmt(c.d)+'</time></small></div><div class="mnm-timing"><span><b>ينتقل إلى '+PH[(c.ph+1)%8][0]+'</b><small>بعد '+mnmRemaining(st.nextP,c)+'</small>'+(st.nextP?'<time datetime="'+st.nextP.toISOString()+'">'+mnmFmt(st.nextP)+'</time>':'')+'</span><span><b>ينتقل إلى '+next[0]+'</b><small>بعد '+mnmRemaining(st.nextM,c)+'</small>'+(st.nextM?'<time datetime="'+st.nextM.toISOString()+'">'+mnmFmt(st.nextM)+'</time>':'')+'</span></div><small class="mnm-note">الأطوار وفق نطاقات البوصلة الحالية؛ لحظة التربيع والبدر والمحاق الدقيقة تختلف عن بداية نطاق الطور. المنازل تقسيم تقويمي متساوٍ (12°51′26″ تقريبًا) يبدأ من 0° الحمل وفق البروج الاستوائية، وليس اقترانًا حرفيًا بنجوم المنزلة. الأزمنة من لحظة الرصد المختارة.</small></div>';
  }
  function moonNav(c){
    return '<div class="mn-date mnx-date"><button type="button" data-mn-step="-1" aria-label="اليوم السابق">السابق</button><span aria-live="polite">'+moonDate(c)+'</span><button type="button" data-mn-step="1" aria-label="اليوم التالي">التالي</button></div><input class="mn-range" id="mn-range" type="range" min="-45" max="45" step="1" value="'+off+'" aria-label="اختيار يوم رصد القمر"><p class="mnx-hint">حرّك الشريط للتنقل بين الأيام</p><button type="button" class="mn-now" data-mn-now'+(off===0&&moonFollowNow?' hidden':'')+'>العودة إلى الآن</button>';
  }
  function mnmPhases(c, selected){
    var out='<section class="mnm-phases"><h4 class="mn-lt">قراءات الأطوار الثمانية</h4>';
    PH.forEach(function(p,i){out+='<details class="mn-acc" data-mnm-acc="phase-'+i+'"'+(selected===i?' open':'')+'><summary>'+p[0]+(i===c.ph?' <span class="mnm-current">في وقت الرصد</span>':'')+'</summary>'+phBody(p,{label:'ماذا يعني هذا الطور لك',title:p[0]})+(i!==c.ph?'<button type="button" class="mn-go" data-mn-go="'+i+'">اعرض أقرب موعد لهذا الطور</button>':'')+'</details>';});
    return out+'</section>';
  }
  function mnmExplorer(c) {
    var st=mnmState(c),chosen=mansionPick==null?st.index:mansionPick,row=MNM_DATA[chosen],out='<section class="mnm-explorer"><h4 class="mn-lt">منازل القمر الـ28</h4><p class="mn-intro">حرّك الشريط لتستكشف المنازل. اختيار اسم يفتح قراءته فقط؛ لا يغيّر وقت الرصد.</p><div class="mnm-rail" aria-label="اختيار منزلة للقراءة">';
    MNM_DATA.forEach(function(v,i){out+='<button type="button" data-mnm-pick="'+i+'" aria-pressed="'+(chosen===i?'true':'false')+'"'+(i===st.index?' aria-current="true"':'')+'><span class="mnm-chip-art">'+mnmArt(i,true)+'</span><small>'+(i+1)+(i===st.index?' · في وقت الرصد':'')+'</small><b>'+v[0]+'</b></button>';});
    var historical=chosen<14?'https://mizanalarab.com/bab/2000025':'https://mizanalarab.com/bab/2000026';
    return out+'</div><details class="mn-acc mnm-reading" data-mnm-acc="mansion" open><summary>منزلة '+row[0]+' · '+row[1]+'</summary><section class="mn-ed"><header class="mn-sh">'+mi('ed')+'<div><small>المنزلة '+(chosen+1)+' من 28'+(chosen===st.index?' · في وقت الرصد':' · قراءة مستكشفة')+'</small><h4>'+row[0]+'</h4></div></header><div class="mnm-reading-art">'+mnmArt(chosen,true)+'<small>رسم تراثي تقريبي، لا خريطة رصد للنجوم</small></div><b class="mn-sub">في التراث العربي</b><p class="mn-lead">'+row[2]+'</p><p class="mnm-note">من أخبار الأنواء والمواسم بحسب <a href="'+historical+'" target="_blank" rel="noopener noreferrer">القزويني، عجائب المخلوقات: فصل منازل القمر</a>. هذه الروايات موسمية وتاريخية لا تعطي توقيت الطقس اليوم ولا تتنبأ بأحداث شخصية.</p></section><section class="mn-rd mn-rd-in"><header class="mn-sh">'+mi('rd')+'<b>ماذا تعني في حياتنا اليوم؟</b></header><p>'+row[3]+'</p></section><section class="mn-act"><div class="mn-act-y"><header class="mn-sh">'+mi('yes')+'<b>تناسبك</b></header><p>'+row[4]+'</p></div><div class="mn-act-n"><header class="mn-sh">'+mi('no')+'<b>تجنّب</b></header><p>'+row[5]+'</p></div></section><section class="mn-q"><ul><li>'+row[6]+'</li></ul></section></details><details class="mn-acc" data-mnm-acc="method"><summary>كيف تُحسب منازل القمر؟</summary><section class="mn-ed"><p>تُستخرج من الطول الكسوفي الجغرافي المركزي للقمر بواسطة نفس محرك الفلك المستخدم في الموقع. نقسم دائرة البروج الاستوائية إلى 28 قسمًا متساويًا، ونحفظ ترتيب الأسماء العربية التاريخية. كانت المنازل المرئية نجومًا أو مجموعات غير متساوية قرب مسار القمر؛ نتيجة التقسيم التقويمي لا تعني أن القمر يقترن بتلك النجوم الآن. ولا نستخدم تقسيم الناكشاترا الهندي إلى 27 منزلة.</p><p>دورة القمر أمام النجوم نحو 27.3 يومًا، أما دورة الإضاءة من محاق إلى محاق فنحو 29.5 يومًا. زمن العبور يحسب بالبحث العددي في حركة القمر، وليس بفرض مدة ثابتة لكل منزلة. الرسم مستلهم من أوصاف النجوم، لا مقياسًا لمواضعها.</p><p>المراجع: <a href="https://ismi.mpiwg-berlin.mpg.de/static/resources/Muiniyya_2020_vol2/010-Muiniyya-vol2-book-2-ch3_EN.pdf" target="_blank" rel="noopener noreferrer">الرسالة المعينية، II.3، ترتيب المنازل</a> · <a href="https://www.ub.edu/arab/suhayl/volums/volum8/paper%204.pdf" target="_blank" rel="noopener noreferrer">دراسة استعمال المنازل في التوقيت، Julio Samsó</a>.</p><p>القراءات المعاصرة مقترحات للتأمل وتنظيم الحياة وليست أسبابًا مثبتة لمشاعرك أو قراراتك.</p></section></details></section>';
  }
  function mnmStyles(){if(document.getElementById('mnm-style'))return;
    var style=document.createElement('style');style.id='mnm-style';
    style.textContent='@layer aqSkyMoonExplorer{.mn-sheet .mnx-glass .mn-stage{position:relative}.mn-sheet .mnx-glass .mn-stage>.mnm-art{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.64}.mn-sheet .mnx-glass .mn-stage>.mn-moon{position:relative;z-index:1}.mn-sheet .mnm-status{margin:8px 0 12px;text-align:center;font:650 .78rem/1.6 Cairo,sans-serif;color:#523b31}.mn-sheet .mnm-at{display:grid;gap:2px;margin:0 0 6px}.mn-sheet .mnm-at strong{color:#561e35;font-size:1rem}.mn-sheet .mnm-at small{font-size:.71rem}.mn-sheet .mnm-timing{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;text-align:start}.mn-sheet .mnm-timing>span{display:grid;gap:2px;padding:7px 8px;background:#fff9;border:1px solid #e7d7b8;border-radius:10px;min-width:0}.mn-sheet .mnm-timing b{font-size:.77rem;color:#61213a;overflow-wrap:anywhere}.mn-sheet .mnm-timing small,.mn-sheet .mnm-timing time{font-size:.7rem}.mn-sheet .mnm-note{display:block;margin:8px 0;color:#695448;font:600 .72rem/1.6 Cairo,sans-serif;text-align:start}.mn-sheet .mnm-phases,.mn-sheet .mnm-explorer{margin-block:13px}.mn-sheet .mnm-current{font-size:.66rem;color:#78582e;font-weight:700;margin-inline-start:5px}.mn-sheet .mnm-rail{display:flex;gap:7px;overflow-x:auto;overscroll-behavior-inline:contain;padding:3px 2px 9px;scroll-snap-type:x proximity;scrollbar-width:thin}.mn-sheet .mnm-rail button{display:grid;align-content:center;justify-items:center;gap:2px;flex:0 0 105px;min-height:91px;white-space:normal;scroll-snap-align:center;border:1px solid #decaa4;background:#fffdf8;color:#61213a;border-radius:11px;padding:5px;font:750 .78rem/1.4 Cairo,sans-serif;text-align:center}.mn-sheet .mnm-rail button[aria-pressed=true]{border-color:#642139;box-shadow:inset 0 0 0 1px #642139;background:#f8edd5}.mn-sheet .mnm-rail small{font-size:.61rem;color:#78582e}.mn-sheet .mnm-chip-art{width:48px;height:33px;display:block}.mn-sheet .mnm-chip-art svg{width:100%;height:100%;display:block}.mn-sheet .mnm-reading-art{max-width:180px;text-align:center;margin:0 auto 7px}.mn-sheet .mnm-reading-art svg{width:100%;height:92px;display:block}.mn-sheet .mnm-reading-art small{font-size:.64rem;color:#78582e}.mn-sheet .mnm-rail button:focus-visible{outline:2px solid #67213b;outline-offset:1px}.mn-sheet .mnm-compass-nav{padding:8px 10px}.mn-sheet .mnm-compass-nav .mn-stage{display:none}.mn-sheet .mnm-compass-nav .mn-range{height:30px!important}.mn-sheet .mnm-compass-nav .mn-now{margin:4px auto 0}.mn-sheet .mnm-circle-name{font-size:9.2px}.mn-sheet .mnm-circle-mid{font-size:9.5px;font-weight:800}.mn-sheet .mnm-explorer a{color:#67213b;text-decoration:underline}@media(max-width:340px){.mn-sheet .mnm-timing{grid-template-columns:1fr}.mn-sheet .mnm-rail button{flex-basis:96px}}}';
    document.head.appendChild(style);
  }
  function mnmFocusRail(s, scroll) {
    var rail=$('.mnm-rail',s),btn=rail&&$('[aria-pressed="true"]',rail);if(!rail||!btn)return;
    if(scroll!=null)rail.scrollLeft=scroll;
    else rail.scrollLeft+=(btn.getBoundingClientRect().left+btn.offsetWidth/2)-(rail.getBoundingClientRect().left+rail.clientWidth/2);
  }
  function mnmUpdatePartial(c){
    var stage=$('.mnx-glass .mn-stage'),art=stage&&$('.mnm-art',stage);if(art)art.outerHTML=mnmArt(mnmState(c).index,true);
    var status=$('.mnm-status');if(status)status.outerHTML=mnmStatus(c);
    var date=$('.mn-date span');if(date)date.innerHTML=moonDate(c);
    var nowBtn=$('[data-mn-now]');if(nowBtn)nowBtn.hidden=off===0&&moonFollowNow;
    var title=$('.aqm-sheet-sub',sheet);if(title)title.textContent=PH[c.ph][0]+' · '+Math.round(c.il*100)+'% · '+MNM_DATA[mnmState(c).index][0];
    var foot=$('[data-mn-next] b',sheet);if(foot)foot.textContent=PH[(c.ph+1)%8][0];
  }
  function resetMnmPick(){pick=null;mansionPick=null;mnmDateChanged=true;}
  // Expose calculation for a small regression harness without altering the active chart.
  if(skyMoon)window.AqeeqMoonMansionAt=function(ms){var d=new Date(ms),el=mod(A().MoonPhase(d)),c={ms:ms,d:d,ph:phIdx(el)};return mnmState(c);};

