(() => {
 'use strict';
 const way=document.querySelector('[data-aq-sign-page-v2]'),section=document.querySelector('[data-aq-zr-sky]');
 if(!way||!section)return;
 const slugs=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
 const index=slugs.indexOf(way.dataset.waySign);if(index<0)return;
 const params=new URLSearchParams(location.search);
 const fmt=new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const clock=new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'});
 const date=way.querySelector('[data-aq-zr-date]');
 const at=params.get('at')||'',historical=way.dataset.wayPeriod==='today'&&/^\d{13}$/.test(at)&&+at>=Date.UTC(2001,8,9)&&+at<Date.UTC(2101,0,1)?+at:null;
 function renderDate(){const ms=historical||Date.now();date.textContent=(way.dataset.wayPeriod==='today'?'':'بتاريخ ') +fmt.format(ms);date.dateTime=new Date(ms).toISOString();}
 renderDate();
 const jump=document.createElement('a');
 jump.className='aq-zr-sky-jump';jump.href='#aq-zr-sky-title';jump.textContent='العبورات والزوايا الحالية ↓';
 way.append(jump);
 const rail=way.querySelector('.aq-zr-rail'),selected=rail.querySelector('[aria-current]');
 if(selected)requestAnimationFrame(()=>{const r=rail.getBoundingClientRect(),s=selected.getBoundingClientRect();rail.scrollLeft+=(s.left+s.width/2)-(r.left+r.width/2);});
 let start=null,dragged=false,suppress=false;
 rail.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;start={x:e.clientX,scroll:rail.scrollLeft,id:e.pointerId};dragged=false;});
 rail.addEventListener('pointermove',e=>{if(!start||e.pointerId!==start.id)return;const dx=e.clientX-start.x;if(!dragged&&Math.abs(dx)>5){dragged=true;rail.classList.add('dragging');rail.setPointerCapture(e.pointerId);}if(dragged){e.preventDefault();rail.scrollLeft=start.scroll-dx;}});
 function stop(){if(dragged){suppress=true;setTimeout(()=>suppress=false,300);}start=null;dragged=false;rail.classList.remove('dragging');}
 rail.addEventListener('pointerup',stop);rail.addEventListener('pointercancel',stop);window.addEventListener('pointerup',stop);
 rail.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false;}},true);
 rail.addEventListener('dragstart',e=>e.preventDefault());
 const status=section.querySelector('[data-aq-zr-status]'),host=section.querySelector('[data-aq-zr-cards]'),retry=section.querySelector('[data-aq-zr-retry]');
 let worker=null,timer=null,last=0;
 function err(){clearTimeout(timer);worker?.terminate();worker=null;host.replaceChildren();status.textContent='تعذّر حساب السماء الحالية الآن. لا نعرض بيانات غير مؤكدة.';retry.hidden=false;}
 function refresh(){
  clearTimeout(timer); if(document.hidden)return;worker?.terminate();worker=null;retry.hidden=true;
  const now=Date.now();renderDate();
  if(!last)status.textContent='جارٍ حساب مواقع الكواكب والزوايا الحالية…';
  try{
   worker=new Worker('/assets/js/zodiac-reading-sky-worker.js?v=1');
   timer=setTimeout(err,18000);
   worker.onerror=err;
   worker.onmessage=e=>{
    clearTimeout(timer);if(e.data.error||!Array.isArray(e.data.cards)||!e.data.cards.length){err();return;}
    last=e.data.stamp;
    const fragment=document.createDocumentFragment();
    for(const c of e.data.cards){
     const article=document.createElement('article'),h=document.createElement('h3'),meta=document.createElement('small'),p=document.createElement('p');
     h.textContent=c.title;meta.textContent=[c.badge,c.meta].filter(Boolean).join(' · ');p.textContent=c.lead;article.append(h,meta,p);fragment.append(article);
    }
    host.replaceChildren(fragment);status.textContent='حُسبت في '+clock.format(last)+' · بتوقيت القاهرة · تحديث كل 15 دقيقة.';
    worker?.terminate();worker=null;
   };
   worker.postMessage({stamp:now,index});
  }catch(_){err();}
 }
 retry.addEventListener('click',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>60000)refresh();});
 const startRefresh=()=>{refresh();setInterval(refresh,15*60*1000);};
 // Defer the extra calculation until the reader reaches its own sky section.
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){observer.disconnect();startRefresh();}},{rootMargin:'400px'});observer.observe(section);}
 else startRefresh();
})();

/* Approved Aqeeq burgundy reader: presentation only, on the 48 existing forecast routes.
 * Uses the existing reader's rendered data, percentages and live sky engine; no new
 * forecast calculations, network calls, or URLs. A working old reading is retained
 * if its markup is unavailable. */
(() => {
  'use strict';
  const w=document.querySelector('[data-aq-sign-page-v2]'), main=document.querySelector('main.sgt-main'), editor=document.getElementById('sg-editorial');
  const q=new URLSearchParams(location.search);
  if(!w||!main||!editor||q.has('item')||!/^\/signs\/[a-z]+\/(today|week|month|year)\/(?:index\.html)?$/.test(location.pathname))return;
  // Do not reorganize a specialized historical reader (kind/event/period are used by the original reader).
  if(q.has('kind')||q.has('event')||q.has('period'))return;
  const slugs=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const names=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const period=w.dataset.wayPeriod,index=slugs.indexOf(w.dataset.waySign);
  const titleSuffix={today:'اليوم',week:'هذا الأسبوع',month:'هذا الشهر',year:'هذه السنة'};
  const periodNoun={today:'اليوم',week:'الأسبوع',month:'الشهر',year:'السنة'};
  if(index<0||!Object.hasOwn(titleSuffix,period))return;
  const name=names[index], daily=period==='today';
  const legacy=editor.querySelector('#np-card'), h1=main.querySelector(':scope > h1'),heading=w.querySelector('.aq-zr-heading'), meta=w.querySelector('.aq-zr-meta'), rail=w.querySelector('.aq-zr-rail'), nav=w.querySelector('.af-period-nav'), date=w.querySelector('[data-aq-zr-date]'), sky=editor.querySelector('[data-aq-zr-sky]');
  if(!legacy||!h1||!heading||!meta||!rail||!nav||!date||!sky)return;
  const el=(tag,cls,text)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(text!=null)a.textContent=text;return a;};
  const link=(text,href,cls='aq-zrg-link')=>{const a=el('a',cls,text);a.href=href;return a;};
  const txt=node=>node?.textContent?.trim()||'';
  const section=(title,cls='')=>{const a=el('section','aq-zrg-card '+cls);a.append(el('h2','aq-zrg-section-title',title));return a;};
  const profileColors=[
    ['الأحمر والقرمزي','#b83b42','#85283e'],['الأخضر والوردي','#7a9a79','#d7a1b4'],
    ['الأصفر والأزرق الفاتح','#e1bf58','#a4c8db'],['الأبيض والفضي','#f6f1e9','#bfc9cd'],
    ['الذهبي والبرتقالي','#c99a45','#d88843'],['الزيتي والكريمي','#849268','#e6dac4'],
    ['الوردي والأزرق الفاتح','#dbaec0','#bfd5e3'],['العنابي والقرمزي','#701e39','#ad4554'],
    ['البنفسجي والأزرق','#9985b1','#637fae'],['البني والرمادي','#927356','#b2b1ad'],
    ['الأزرق والتركواز','#7c9dcf','#7bbdbe'],['الأخضر البحري والبنفسجي','#89b9b1','#b09ac8']
  ];
  // A traditional palette for the actual Moon sign, not an outcome probability.
  const lunarColors=[
    ['القرمزي','#ae3546'],['الأخضر الهادئ','#88a584'],['الأصفر الفاتح','#e0c168'],['الفضي','#c8d0d5'],
    ['الذهبي','#cda25a'],['الزيتي','#8e9a6e'],['الوردي الهادئ','#dbaec0'],['العنابي','#731e3b'],
    ['البنفسجي','#a08fc0'],['البني الترابي','#a98b72'],['الأزرق الفاتح','#9abde0'],['الأخضر البحري','#91beb7']
  ];
  const glyphs=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
  const metaRows=[...meta.querySelectorAll(':scope > div')];
  const vals=metaRows.map(n=>({label:txt(n.querySelector('dt')),value:txt(n.querySelector('dd'))}));
  const stone=vals.find(v=>/حجر/.test(v.label))?.value||'';
  // Reuse the current artwork and actual birth range, with a transparent gold-toned medallion.
  const headCopy=heading.querySelector(':scope > div'), art=heading.querySelector(':scope > img');
  if(!headCopy||!art)return;
  const birth=headCopy.querySelector('span'), nameLabel=headCopy.querySelector('strong');
  if(!birth||!nameLabel)return;
  nameLabel.textContent='برج '+name;
  const heroFacts=el('div','aq-zrg-hero-facts');
  vals.slice(0,3).forEach(v=>{const d=el('div');d.append(el('small','',v.label),el('b','',v.value));heroFacts.append(d);});
  headCopy.append(heroFacts);
  const artWrap=el('div','aq-zrg-art');artWrap.append(art);heading.append(artWrap);
  art.alt='رمز برج '+name;art.width=180;art.height=180;art.decoding='async';
  // Rail has original links (including pinned timestamps) and icons, retained as-is.
  rail.setAttribute('aria-label','اختيار البرج');
  // Forecast title remains the existing SEO H1; move it into the new header.
  const layout=el('div','aq-zrg-layout'),left=el('div','aq-zrg-maincol'),aside=el('aside','aq-zrg-aside');
  const forecast=el('section','aq-zrg-card aq-zrg-forecast');forecast.setAttribute('aria-labelledby','aq-zrg-h1');
  const head=el('div','aq-zrg-reading-head');h1.id='aq-zrg-h1';h1.textContent='توقعات برج '+name+' '+titleSuffix[period];head.append(h1);
  const dateLine=el('div','aq-zrg-date');
  const oldPeriodLabel=txt(legacy.querySelector(':scope > h2'));
  if(daily){dateLine.append(date);}else{dateLine.textContent=oldPeriodLabel||txt(date);date.hidden=true;}
  head.append(dateLine);forecast.append(head,nav);
  const indicators=el('div','aq-zrg-indicators'); indicators.hidden=true;
  const indHead=el('div','aq-zrg-ind-head');indHead.append(el('h2','','مؤشرات اليوم'),el('small','','مؤشرات قراءة فلكية'));
  const scoreGrid=el('div','aq-zrg-score-grid');
  const dailyDetails=el('div','aq-zrg-daily-details');
  indicators.append(indHead,scoreGrid,dailyDetails);forecast.append(indicators);
  const tabs=el('div','aq-zrg-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','مجالات التوقع');
  const tabKeys=['overview','love','work','money','energy'];
  const tabNames={overview:'توقع '+periodNoun[period],love:'الحب',work:'العمل',money:'المال',energy:'الطاقة'};
  const topicTitles={love:'الحب والعلاقات',work:'العمل والمهنة',money:'المال والموارد',energy:'الطاقة والعناية بالنفس'};
  const buttons={};for(const k of tabKeys){const b=el('button','',tabNames[k]);b.type='button';b.id='aq-zrg-tab-'+k;b.dataset.topic=k;b.setAttribute('role','tab');b.setAttribute('aria-controls','aq-zrg-panel');tabs.append(b);buttons[k]=b;}
  forecast.append(tabs);
  const panel=el('div','aq-zrg-panel');panel.id='aq-zrg-panel';panel.setAttribute('role','tabpanel');panel.tabIndex=0;
  const overview=el('div','aq-zrg-overview'), tabBody=el('div','aq-zrg-topic');
  const status=el('p','aq-zrg-status');status.setAttribute('role','status');
  const overviewHeading=el('h2','aq-zrg-panel-title','توقع '+periodNoun[period]);overview.append(overviewHeading,status,legacy);
  status.hidden=true;tabBody.hidden=true;panel.append(overview,tabBody);forecast.append(panel);
  left.append(forecast,sky);
  sky.classList.add('aq-zrg-card','aq-zrg-sky-card');
  // Place the original static guides and genuine internal links after the live context.
  for(const child of [...editor.children]){
    if(child.classList.contains('af-period-nav')){child.remove();continue;}
    child.classList.add('aq-zrg-extra');left.append(child);
  }
  // Existing stone/metal and other profile metadata are preserved, not re-authored.
  const profile=section('لمحة عن برج '+name,'aq-zrg-profile');
  profile.append(meta);
  const palette=el('div','aq-zrg-profile-color');palette.append(el('span','aq-zrg-profile-label','الألوان التقليدية المقترحة'));
  const paletteValue=el('div','aq-zrg-palette-value');
  for(const c of profileColors[index].slice(1)){const sw=el('i','aq-zrg-swatch');sw.style.backgroundColor=c;sw.setAttribute('aria-hidden','true');paletteValue.append(sw);}
  paletteValue.append(el('b','',profileColors[index][0]));palette.append(paletteValue);profile.append(palette);
  const tradition=w.querySelector('.aq-zr-tradition');if(tradition)profile.append(tradition);
  profile.append(link('صفات برج '+name+' كاملة','/signs/'+slugs[index]+'/'));
  const compat=section('توافق برج '+name,'aq-zrg-compat');
  compat.append(el('p','aq-zrg-muted','استكشف صفات الأبراج الأخرى، أو احسب التوافق بين خريطتين.'));
  const compatGrid=el('div','aq-zrg-compat-grid');
  slugs.forEach((slug,i)=>{if(i===index)return;const a=link('', '/signs/'+slug+'/','aq-zrg-sign-link');const icon=el('span','aq-zrg-glyph',glyphs[i]+'\uFE0E');icon.setAttribute('aria-hidden','true');a.append(icon,el('span','',names[i]));a.setAttribute('aria-label','صفات برج '+names[i]);compatGrid.append(a);});
  compat.append(compatGrid,link('احسب توافق برجك','/#compat'));
  aside.append(profile,compat);layout.append(left,aside);editor.append(layout);
  // Preserve the live-sky jump as a lightweight in-page text link, not an extra banner.
  const jump=w.querySelector('.aq-zr-sky-jump');if(jump){jump.textContent='المشهد الفلكي';head.append(jump);}
  let active='overview', topicContent={};
  // Keep the entire saved article, while splitting existing editorial paragraphs into topic tabs.
  const periodGroups={love:/الحب|العلاقات|العلاقة العاطفية|الشراكة/,work:/العمل|الشغل|المهنة|الإنجاز/,money:/المال|المصاريف|الدخل/,energy:/الصحة|الجسم|الطاقة|الراحة/};
  const savedParas=[...legacy.querySelectorAll('.np-flow p,.sgf-body p')];
  for(const key of tabKeys.slice(1)){
    topicContent[key]=savedParas.filter(p=>periodGroups[key].test(txt(p.querySelector(':scope > b,:scope > strong')))).map(p=>p.cloneNode(true));
  }
  function select(key,focus=false){
    if(!tabKeys.includes(key))key='overview';active=key;
    for(const k of tabKeys){buttons[k].setAttribute('aria-selected',String(k===key));buttons[k].tabIndex=k===key?0:-1;}
    panel.setAttribute('aria-labelledby',buttons[key].id);
    overview.hidden=key!=='overview';tabBody.hidden=key==='overview';
    for(const b of scoreGrid.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.topic===key));
    if(key!=='overview'){tabBody.replaceChildren(el('h2','aq-zrg-panel-title',topicTitles[key]));const p=topicContent[key]||[];if(p.length)for(const child of p)tabBody.append(child.cloneNode(true));else tabBody.append(el('p','aq-zrg-status','لا تتضمن القراءة الحالية فقرة مستقلة لهذا المجال. يمكنك مراجعة التوقع الكامل في تبويب التوقع.'));}
    if(focus)buttons[key].focus({preventScroll:true});
  }
  tabs.addEventListener('click',e=>{const b=e.target.closest('button[data-topic]');if(b)select(b.dataset.topic);});
  tabs.addEventListener('keydown',e=>{const i=tabKeys.indexOf(active);let n;if(e.key==='ArrowLeft')n=(i+1)%tabKeys.length;else if(e.key==='ArrowRight')n=(i+tabKeys.length-1)%tabKeys.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabKeys.length-1;else return;e.preventDefault();select(tabKeys[n],true);});
  const fromText=raw=>Number(String(raw).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).match(/\d+/)?.[0]??NaN);
  const plainNodes=(origin,selector)=>[...origin.querySelectorAll(selector)].map(n=>el((['H3','H4'].includes(n.tagName))?'h3':n.tagName==='LI'?'li':'p','',txt(n))).filter(n=>txt(n));
  const cardInfo=(root,selector)=>[...root.querySelectorAll(selector)].map(c=>{
    const t=txt(c.querySelector('.dfx-ac-t b'));
    const raw=txt(c.querySelector('.dfx-ac-p,.dfx-rgc b'));
    const s=fromText(raw), lead=txt(c.querySelector('.dfx-ac-t i')), details=plainNodes(c,'.dfx-ac-b p');
    return {title:t,score:Number.isFinite(s)&&s>=0&&s<=100?s:null,lead,details};
  }).filter(c=>c.title);
  function putCard(card,key){
    if(!card||card.score==null){
      if(key!=='money')return;
      const b=el('button','aq-zrg-score aq-zrg-unscored');b.type='button';b.dataset.topic=key;b.setAttribute('aria-pressed','false');
      b.append(el('small','','المال'),el('strong','','—'),el('small','','دون نسبة مستقلة'));
      b.addEventListener('click',()=>select(key,true));scoreGrid.append(b);return;
    }
    const b=el('button','aq-zrg-score');b.type='button';b.dataset.topic=key;b.setAttribute('aria-pressed','false');
    b.append(el('small','',tabNames[key]),el('strong','',new Intl.NumberFormat('ar-EG').format(card.score)+'٪'));
    const meter=el('span','aq-zrg-meter'),fill=el('i');fill.style.width=card.score+'%';meter.setAttribute('aria-hidden','true');meter.append(fill);b.append(meter);
    b.setAttribute('aria-label',tabNames[key]+' '+card.score+' بالمئة، مؤشر القراءة');
    b.addEventListener('click',()=>select(key,true));scoreGrid.append(b);
  }
  function detailCard(item){
    const d=el('div','aq-zrg-topic-block');d.append(el('h3','',item.title));
    if(item.lead)d.append(el('p','aq-zrg-lead',item.lead));
    for(const p of item.details)d.append(p.cloneNode(true));
    return d;
  }
  function mountDaily(){
    if(!daily||forecast.dataset.aqDailyReady)return true;
    const root=document.querySelector('#dfx-sheet[data-reader-kind="daily"]');
    if(!root)return false;
    const body=root.querySelector('.dfx-s-body'),lead=body?.querySelector('.dfx-lead'),more=body?.querySelector('.dfx-more-body');
    if(!body||!txt(lead)||!txt(more))return false;
    // Existing engine emits numeric scores in both domain rings and individual areas.
    // Read text from them before concealing the legacy rendering, never calculate new scores.
    const areas=cardInfo(body,'.dfx-acc:not(.dfx-en) > .dfx-ac');
    const rings=cardInfo(body,'.dfx-en > .dfx-ac');
    const match=(list,re)=>list.find(x=>re.test(x.title));
    const groups={
      love:areas.filter(x=>/الرومانسية|الحب|العلاقات|العاطفة/.test(x.title)),
      work:areas.filter(x=>/المهنة|العمل|الإنجاز/.test(x.title)),
      money:areas.filter(x=>/المال|الموارد/.test(x.title)),
      energy:areas.filter(x=>/الصحة|العناية بالنفس|الروحانية|الطاقة/.test(x.title))
    };
    const scoreSources={love:match(rings,/الحب/)||groups.love[0],work:match(rings,/المهنة|العمل/)||groups.work[0],money:groups.money[0],energy:match(areas,/العناية بالنفس/)||match(rings,/الصحة/)||groups.energy[0]};
    for(const key of tabKeys.slice(1)){
      const cards=groups[key];topicContent[key]=(cards.length?cards:(scoreSources[key]?[scoreSources[key]]:[])).map(detailCard);
      putCard(scoreSources[key],key);
    }
    const info=el('div','aq-zrg-live-text');const originalTitle=txt(root.querySelector('.dfx-s-txt h3'));
    if(originalTitle)info.append(el('h3','aq-zrg-source-title',originalTitle));
    info.append(el('p','aq-zrg-lead',txt(lead)));
    // Keep original paragraphs except internally contradictory same-sign transition notices.
    const transitionRe=/يغادر القمر برج (\S+) إلى برج (\S+)/;
    let skipAfter=false;
    for(const node of plainNodes(more,'h4,h3,p')){
      const t=txt(node),m=t.match(transitionRe);
      if(m&&m[1]===m[2]){skipAfter=true;continue;}
      if(skipAfter&&/^وبعدها يتحول الجو/.test(t)){skipAfter=false;continue;}
      skipAfter=false;info.append(node);
    }
    if(!groups.money.length){
      const ps=[...more.querySelectorAll('p')];
      const related=ps.filter(p=>/المال|الموارد|مصروف|كشف الحساب|مصاريف/.test(txt(p)));
      if(related.length)topicContent.money=related.map(p=>el('p','',txt(p)));
    }
    const advice=body.querySelector('.dfx-adv');
    if(advice){const a=el('div','aq-zrg-advice');a.append(el('h3','','نصيحتك لليوم'),el('p','',txt(advice.querySelector('p'))));info.append(a);}
    const yes=body.querySelector('.dfx-yes');if(yes){const ul=el('ul','aq-zrg-yes');for(const li of plainNodes(yes,'li'))ul.append(li);info.append(el('h3','','نعم لليوم'),ul);}
    // All ten original area readings remain accessible, including the ones outside the primary tabs.
    if(rings.length||areas.length){for(const [label,items] of [['طاقتك حسب المجال',rings],['جوانب يومك',areas]]){if(!items.length)continue;const block=el('section','aq-zrg-all-domains');block.append(el('h3','',label));for(const item of items){const d=el('details','aq-zrg-domain');const summary=el('summary','',item.title);if(item.score!=null)summary.append(el('b','',new Intl.NumberFormat('ar-EG').format(item.score)+'٪'));d.append(summary);if(item.lead)d.append(el('p','aq-zrg-lead',item.lead));for(const p of item.details)d.append(p.cloneNode(true));block.append(d);}info.append(block);}}
    // Date-linked color is based on the Moon sign actually emitted by the current reader.
    const moonFact=[...root.querySelectorAll('.dfx-facts>div')].find(x=>/القمر في/.test(txt(x.querySelector('small'))));
    const moonIndex=names.findIndex(n=>txt(moonFact?.querySelector('b'))===n);
    if(moonIndex>=0){const color=lunarColors[moonIndex],d=el('div','aq-zrg-day-color');const sw=el('i','aq-zrg-swatch');sw.style.backgroundColor=color[1];sw.setAttribute('aria-hidden','true');const c=el('div');c.append(el('small','','لون اليوم'),el('b','',color[0]),el('small','aq-zrg-color-caption','ارتباط تقليدي بالقمر في '+names[moonIndex]));d.append(sw,c);dailyDetails.append(d);}
    if(stone){const d=el('div','aq-zrg-stone');d.append(el('small','','حجر البرج التقليدي'),el('b','',stone));dailyDetails.append(d);}
    indicators.hidden=!(scoreGrid.children.length||dailyDetails.children.length);
    // Only then suppress the old daily presentation, preserving original content in the DOM.
    overviewHeading.after(info);status.hidden=true;legacy.hidden=true;root.hidden=true;
    forecast.dataset.aqDailyReady='true';document.documentElement.classList.add('aq-zrg-live-ready');
    select(active);return true;
  }
  if(daily&&!mountDaily()){
    status.hidden=false;status.textContent='جارٍ تحميل توقع اليوم. تظهر القراءة المحفوظة حتى يكتمل التحميل.';
    const observer=new MutationObserver(()=>{if(mountDaily())observer.disconnect();});
    observer.observe(document.body,{childList:true});
    setTimeout(()=>{observer.disconnect();if(!forecast.dataset.aqDailyReady){status.textContent='القراءة المباشرة غير متاحة الآن؛ أدناه آخر قراءة محفوظة.';}},12000);
  }
  select('overview');
  document.documentElement.classList.add('aq-zrg');
})();
