(() => {
  'use strict';
  const header=document.querySelector('.aq-public-forecast-header');if(!header)return;
  let pending;
  const getArticles=()=>pending||(pending=fetch('/assets/data/featured-content.json').then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(j=>Array.isArray(j)?j:j.articles||[]).catch(e=>{pending=null;throw e;}));
  const link=(title,href)=>{const a=document.createElement('a');a.textContent=title;a.href=href;return a;};
  const articles=a=>a.filter(x=>x&&x.title&&/^[a-z0-9-]+$/.test(x.slug||''));
  const bell=header.querySelector('.aq-public-bell'),menu=header.querySelector('.aq-public-menu');
  let feed=null,bellTask=null;const bellBadge=bell&&document.createElement('i');
  function seedBell(){if(!bellBadge)return;const d=new Date(),id='forecast:'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');let prior={};try{prior=JSON.parse(localStorage.getItem('aq_bell_seen_general_v2')||'{}')||{};}catch(_){}bellBadge.textContent='1';bellBadge.hidden=!!prior[id];}
  if(bellBadge){bellBadge.className='aq-public-bell-badge';bellBadge.style.cssText='position:absolute;top:-3px;right:-3px;min-width:17px;height:17px;padding:0 4px;border-radius:99px;background:#8B1F3A;color:white;font:700 10px/17px Cairo,sans-serif;text-align:center;font-style:normal;pointer-events:none';bell.querySelector('summary')?.append(bellBadge);seedBell();document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(feed)feed.badge();else seedBell();}});}
  bell?.addEventListener('toggle',()=>{if(!bell.open){feed?.close();return;}if(menu)menu.open=false;const host=bell.querySelector('[data-public-bell-items]');if(!host)return;if(feed){feed.open();return;}if(bellTask)return;host.replaceChildren(document.createTextNode('جارٍ تحميل إشعارات السماء…'));
    const load=window.AqeeqBellFeed?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='/assets/js/bell-notifications.js?v=sha256-80bd395bf3576d50';s.async=true;s.onload=ok;s.onerror=no;document.head.append(s);});bellTask=load.then(()=>{if(!window.AqeeqBellFeed)throw Error('feed unavailable');feed=window.AqeeqBellFeed.attach({host,badgeEl:bellBadge,isOpen:()=>bell.open,onClose:()=>{bell.open=false;}});if(bell.open)feed.open();}).catch(()=>host.replaceChildren(document.createTextNode('تعذر تحميل الإشعارات؛ أعد فتح الجرس.'),link('تقويم السماء','/live-sky/transits/'),link('توقعات الأبراج','/daily-horoscope/'))).finally(()=>{bellTask=null;});});
  menu?.addEventListener('toggle',()=>{if(menu.open&&bell)bell.open=false;});
  document.addEventListener('click',e=>{if(!header.contains(e.target)){if(menu)menu.open=false;if(bell)bell.open=false;}});
  const search=header.querySelector('.aq-strip-search');
  const signs=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const keys=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const destinations=[['توقعات الأبراج','/daily-horoscope/'],['السماء الآن','/live-sky/'],['الخريطة الفلكية','/natal-chart/'],['الخريطة الفيدية','/vedic-chart/'],['مصفوفة القدر','/destiny-matrix/'],['مسار الحياة','/life-path/'],['التوافق الفيدي','/vedic-marriage-match/'],['المكتبة','/library/'],['كل الخرائط والأدوات','/all-pages/'],...signs.map((s,i)=>['توقعات برج '+s,'/signs/'+keys[i]+'/today/'])];
  const normalize=s=>String(s||'').normalize('NFKD').replace(/[\u064b-\u065f]/g,'').replace(/[أإآ]/g,'ا').toLowerCase().trim();
  let dialog;
  search?.addEventListener('click',()=>{if(menu)menu.open=false;if(bell)bell.open=false;if(!dialog){dialog=document.createElement('dialog');dialog.className='aq-public-search-dialog';dialog.setAttribute('aria-label','بحث في الموقع');const close=document.createElement('button');close.type='button';close.textContent='إغلاق';close.addEventListener('click',()=>dialog.close());const title=document.createElement('h2');title.textContent='بحث في الموقع';const input=document.createElement('input');input.type='search';input.placeholder='ابحث عن برج أو خريطة أو مقال';input.setAttribute('aria-label','بحث في عقيق أسترو');const results=document.createElement('div');let catalog=[];function render(){const q=normalize(input.value);const rows=destinations.concat(catalog).filter(x=>!q||normalize(x[0]).includes(q)).slice(0,12);results.replaceChildren(...rows.map(x=>link(x[0],x[1])));if(!rows.length)results.textContent='لا توجد نتائج مطابقة.';}input.addEventListener('input',render);dialog.append(close,title,input,results);document.body.append(dialog);dialog.addEventListener('close',()=>search.focus());render();getArticles().then(a=>{catalog=articles(a).map(x=>[x.title,'/articles/'+x.slug+'/']);render();}).catch(()=>{});}if(!dialog.open){dialog.showModal();dialog.querySelector('input').focus();}});
})();


/* aq-centered-masthead-label-v1 */
(function(){
  var hint='aqeeq_header_signed_in_hint_v1';
  function update(){
    var label=document.querySelector('header.aqh-header .aqh-join span');if(!label)return;
    var signed=false;try{signed=localStorage.getItem(hint)==='1';}catch(_){}
    if(window.AqSession&&window.AqSession.known)signed=!!window.AqSession.user;
    var ar=document.documentElement.dir!=='ltr';
    label.textContent=ar?(signed?'حسابي':'دخول'):(signed?'My account':'Sign in');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});else update();
  document.addEventListener('aq:session',update);
  window.addEventListener('storage',function(e){if(e.key===hint||e.key===null)update();});
})();


/* aq-approved-drawer-v2 */
(function(){
  const menu=document.querySelector('header.aqh-header .aq-public-menu');
  const header=menu?.closest('header'), nav=menu?.querySelector('nav');
  if(!menu||!nav||menu.dataset.dv2Public)return;
  menu.dataset.dv2Public='1';
  const retained=[...nav.querySelectorAll('a[href]')].map(a=>({href:a.getAttribute('href'),label:a.textContent.trim()}));
  const groups=[
    ['الخرائط الشخصية',[['/natal-chart/','الخريطة الفلكية'],['/destiny-matrix/','مصفوفة القدر'],['/destiny-matrix-child/','مصفوفة الطفل'],['/life-path/','مسار الحياة'],['/saju/','الساجو · الأعمدة الأربعة']]],
    ['الخرائط الغربية والفيدية',[['/#individual','دليل الخرائط الغربية'],['/transits/','العبور الفلكي'],['/solar-return/','العودة الشمسية'],['/annual-profections/','التوجيهات السنوية'],['/eclipses/','الكسوف والخسوف'],['/lunar-nodes/','العقد القمرية'],['/vedic-maps/','دليل الخرائط الفيدية'],['/vedic-dasha/','فترات الداشا']]],
    ['التوافق والعلاقات',[['/#relationships','الروابط والعلاقات'],['/synastry/','خريطة التوافق الفلكية'],['/destiny-matrix-compatibility/','توافق مصفوفة القدر'],['/life-path-compatibility/','توافق مسار الحياة'],['/vedic-marriage-match/','توافق الزواج الفيدي · ٣٦ غونا']]],
    ['السماء والتوقعات',[['/live-sky/','السماء الآن'],['/daily-horoscope/','توقعات الأبراج'],['/#for-you','لك · نافذتك اليومية']]],
    ['القراءات والتقارير',[['/invest/','التقارير المدفوعة'],['/vedic-year-2027/','قراءة سنتك 2027'],['/karmic-tail/','الذيل الكارمي'],['/library/','مكتبة عقيق']]],
    ['عن عقيق',[['/#about','من نحن'],['/#contact','التواصل'],['/#terms','الشروط'],['/#privacy','سياسة الخصوصية'],['/#disclaimer','إخلاء المسؤولية']]]
  ];
  const quick=[['/all-pages/','كل الخرائط والأدوات'],['/daily-horoscope/','توقعات الأبراج']];
  // Preserve any old public-only destinations (including future generator additions).
  const destinations=new Set(groups.flatMap(x=>x[1].map(y=>y[0])).concat(quick.map(y=>y[0]),['/','/#account']));
  retained.filter(x=>!destinations.has(x.href)).forEach(x=>groups[5][1].push([x.href,x.label]));
  const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
  const a=(href,label,cls)=>{const n=el('a',cls);n.href=href;n.append(el('span','',label));return n;};
  const arrow=()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','aqn-acc-chev');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('aria-hidden','true');s.innerHTML='<path d="m6 9 6 6 6-6" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>';return s;};
  nav.className='aqh-menu aq-editorial-drawer aq-public-drawer-v2';nav.setAttribute('aria-label','قائمة الموقع');nav.setAttribute('role','dialog');nav.setAttribute('aria-modal','true');nav.replaceChildren();
  const head=el('div','aqn-dr-head dr-mast'),brand=el('div','dr-brand'),img=el('img');img.src='/assets/images/brand/logo-mark-160.png';img.width=36;img.height=36;img.alt='';const titles=el('div');titles.append(el('strong','','عقيق أسترو'),el('small','','دليل الموقع'));brand.append(img,titles);const close=el('button','aqn-dr-close','×');close.type='button';close.setAttribute('aria-label','إغلاق القائمة');head.append(brand,close);
  const body=el('div','aqn-dr-body'),quickRow=el('div','dr-quick');body.append(el('p','dr-kicker','وصول سريع'));quick.forEach(([href,label],i)=>quickRow.append(a(href,label,i===0?'dr-primary':'')));body.append(quickRow,el('p','dr-kicker dr-groups-heading','تصفّح الأقسام'));
  groups.forEach(([name,links],i)=>{
    const block=el('div','aqn-acc'),button=el('button','aqn-acc-btn'),label=el('span','dr-section-name'),dummy=arrow();dummy.setAttribute('class','dr-icon');label.append(dummy,el('span','',name));button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','aq-public-dr-'+i);button.append(label,arrow());
    const panel=el('div','aqn-acc-panel');panel.id='aq-public-dr-'+i;panel.hidden=true;links.forEach(([href,text])=>panel.append(a(href,text)));block.append(button,panel);body.append(block);
    button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';body.querySelectorAll('.aqn-acc-btn').forEach(b=>{const on=b===button&&open;b.setAttribute('aria-expanded',String(on));const p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.hidden=!on;});});
  });
  const account=el('div','dr-account'),signIn=a('/#account','تسجيل الدخول','aqn-web-account'),signup=a('/#account','إنشاء حساب','aqn-web-signup'),home=a('/','الرئيسية','dr-home');
  account.append(signIn,signup,home);body.append(account);signup.addEventListener('click',()=>{try{sessionStorage.setItem('aq-native-signup','1');}catch(_){}});
  const footer=el('div','aqn-dr-foot'),search=el('button','aqn-dr-btn','بحث'),directory=a('/all-pages/','دليل الموقع','aqn-dr-btn');search.type='button';footer.append(search,directory);nav.append(head,body,footer);
  const overlay=el('span','aq-public-drawer-scrim');overlay.setAttribute('aria-hidden','true');menu.append(overlay);
  const summary=menu.querySelector('summary');function shut(){menu.open=false;summary?.focus({preventScroll:true});}
  close.addEventListener('click',shut);overlay.addEventListener('click',shut);search.addEventListener('click',()=>{shut();header.querySelector('.aq-strip-search')?.click();});
  menu.addEventListener('toggle',()=>{document.documentElement.classList.toggle('aq-public-drawer-lock',menu.open);if(menu.open){window.aqDrawerStudioV2?.();close.focus({preventScroll:true});}});
  document.addEventListener('keydown',e=>{if(!menu.open)return;if(e.key==='Escape'){e.preventDefault();shut();}else if(e.key==='Tab'){const nodes=[...nav.querySelectorAll('button,a[href]')].filter(n=>n.getClientRects().length&&!n.hidden);if(nodes.length&&(e.shiftKey&&document.activeElement===nodes[0]||!e.shiftKey&&document.activeElement===nodes[nodes.length-1])){e.preventDefault();(e.shiftKey?nodes[nodes.length-1]:nodes[0]).focus();}}});
  nav.addEventListener('click',e=>{if(e.target.closest('a[href]'))menu.open=false;});
  function sync(){let signed=false;try{signed=localStorage.getItem('aqeeq_header_signed_in_hint_v1')==='1';}catch(_){}if(window.AqSession?.known)signed=!!window.AqSession.user;signIn.querySelector('span').textContent=signed?'حسابي':'تسجيل الدخول';signup.hidden=signed;}
  window.addEventListener('storage',sync);document.addEventListener('aq:session',sync);sync();
})();

(function(){
  const icons={
    wheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6m0 6v6M3 12h6m6 0h6"/>',
    matrix:'<rect x="4.5" y="4.5" width="15" height="15" rx="1.5"/><path d="m12 3 9 9-9 9-9-9 9-9Z"/><circle cx="12" cy="12" r="1.5"/>',
    child:'<circle cx="12" cy="10" r="5.5"/><path d="M5 20c.9-2.9 3.4-4.5 7-4.5s6.1 1.6 7 4.5M10 10h.01m4 0h.01m-4 2.5q2 1.5 4 0M12 4.5c3-3 5 0 3 2"/>',
    path:'<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18c5 0 3-7 8-7s2-5 2-5"/>',
    pillars:'<path d="M3 5h18M5 8v10m4-10v10m6-10v10m4-10v10M3 19h18"/>',
    planet:'<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(-25 12 12)"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2m10-10 2-2"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h2m4 0h2"/>',
    eclipse:'<circle cx="10" cy="12" r="7"/><path d="M15 5a7 7 0 0 1 0 14 7 7 0 0 0 0-14Z"/>',
    nodes:'<circle cx="12" cy="10" r="5"/><path d="M7.5 13.5 4 18m12.5-4.5L20 18"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="18" r="2"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l4 2"/>',
    heart:'<path d="M20 9c0 4-8 10-8 10S4 13 4 9c0-5 6-6 8-2.5C14 3 20 4 20 9Z"/>',
    connection:'<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
    two:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.5-4 2-6 5-6s4.5 2 5 6m-1-5c3-2 7 0 8 5"/>',
    moon:'<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/>',
    chart:'<path d="M3 18 8 12l5 3 7-9M3 20h18M3 4v16"/><circle cx="20" cy="6" r="1.3"/>',
    spark:'<path d="M12 3 14.5 9.5 21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
    book:'<path d="M3 5h5a4 4 0 0 1 4 4v11a4 4 0 0 0-4-4H3V5Zm18 0h-5a4 4 0 0 0-4 4v11a4 4 0 0 1 4-4h5V5Z"/>',
    document:'<path d="M6 3h8l4 4v14H6V3Zm8 0v5h4M9 12h6m-6 4h6"/>',
    gem:'<path d="M7 4h10l4 6-9 11-9-11 4-6Zm-4 6h18M9 4 7 10l5 11 5-11-2-6"/>',
    spiral:'<path d="M12 4a8 8 0 1 1-8 8c0-3 2-5 5-5s5 2 5 5-2 4-4 4-3-1-3-3"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
    chat:'<path d="M4 5h16v11h-9l-5 4v-4H4V5Zm4 5h8m-8 3h5"/>',
    shield:'<path d="M12 3 19 6v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Zm-3 9 2 2 4-4"/>',
    lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    warning:'<path d="M12 3 22 20H2L12 3Zm0 6v5m0 3h.01"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3-6 8-6s8 2 8 6"/>',
    login:'<path d="M14 4h6v16h-6M3 12h12m-4-4 4 4-4 4"/>',
    home:'<path d="m3 11 9-8 9 8v9h-6v-6H9v6H3v-9Z"/>',
    search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
    grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>'
  };
  const group=['wheel','planet','heart','moon','book','info'];
  const byHref={
    '/natal-chart/':'wheel','/destiny-matrix/':'matrix','/destiny-matrix-child/':'child','/life-path/':'path','/saju/':'pillars',
    '/#individual':'grid','/all-pages/':'grid','/daily-horoscope/':'chart','/transits/':'planet','/solar-return/':'sun','/annual-profections/':'calendar','/eclipses/':'eclipse','/lunar-nodes/':'nodes','/vedic-maps/':'wheel','/vedic-dasha/':'clock',
    '/#relationships':'two','/synastry/':'connection','/destiny-matrix-compatibility/':'matrix','/life-path-compatibility/':'path','/vedic-marriage-match/':'heart',
    '/live-sky/':'moon','/#signs':'chart','/#for-you':'clock','/invest/':'document','/vedic-year-2027/':'calendar','/karmic-tail/':'spiral','/library/':'book','/#about':'info','/#contact':'chat','/#terms':'document','/#privacy':'lock','/#disclaimer':'warning'
  };
  function svg(key,cls){const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('class',cls);el.setAttribute('viewBox','0 0 24 24');el.setAttribute('fill','none');el.setAttribute('stroke','currentColor');el.setAttribute('stroke-linecap','round');el.setAttribute('stroke-linejoin','round');el.setAttribute('stroke-width','1.6');el.setAttribute('aria-hidden','true');el.innerHTML=icons[key]||icons.document;return el;}
  function styleDrawer(){
    const body=document.querySelector('nav.aqh-menu .aqn-dr-body');if(!body||!body.querySelector('.dr-quick')||!body.querySelector('.dr-account'))return false;if(body.dataset.dv2)return true;body.dataset.dv2='1';
    [...body.querySelectorAll('.dr-quick a')].forEach((a,i)=>a.prepend(svg(i?'chart':'grid','aq-dv2-quick-icon')));
    [...body.querySelectorAll('.aqn-acc')].forEach((section,i)=>{
      const btn=section.querySelector('.aqn-acc-btn'),icon=btn.querySelector('.dr-icon'),panel=section.querySelector('.aqn-acc-panel');
      if(icon)icon.replaceWith(svg(group[i],'dr-icon'));
      const count=document.createElement('small');count.className='aq-dv2-count';count.textContent=panel.querySelectorAll('a').length.toLocaleString('ar-EG')+' روابط';
      const chev=btn.querySelector('.aqn-acc-chev');if(chev)btn.insertBefore(count,chev);
      panel.querySelectorAll('a').forEach(a=>a.prepend(svg(byHref[a.getAttribute('href')],'aq-dv2-child-icon')));
    });
    const publicFoot=body.closest('.aq-public-drawer-v2')?.querySelector('.aqn-dr-foot');if(publicFoot){const [search,dir]=publicFoot.children;if(search)search.prepend(svg('search','aq-dv2-child-icon'));if(dir)dir.prepend(svg('grid','aq-dv2-child-icon'));}
    const direct=[...body.querySelectorAll('.dr-account > a')];
    if(direct.length){const heading=document.createElement('p');heading.className='aq-dv2-account-heading';heading.textContent='الحساب والتنقّل';direct[0].before(heading);direct.forEach((a,i)=>a.prepend(svg(i===0?'user':i===1?'login':'home','aq-dv2-child-icon')));}
    function syncAccount(){
      const account=body.querySelector('.dr-account .aqn-web-account'),signup=body.querySelector('.dr-account .aqn-web-signup');
      if(!account)return;
      let signed=window.AqSession&&window.AqSession.known?!!window.AqSession.user:(document.documentElement.getAttribute('data-auth')==='in'||document.querySelector('header .aqh-join span')?.textContent.trim()==='حسابي');if(body.closest('.aq-public-drawer-v2')&&!(window.AqSession&&window.AqSession.known)){try{signed=localStorage.getItem('aqeeq_header_signed_in_hint_v1')==='1';}catch(_){}}
      // Preserve existing link nodes/route and signup controller, update visible names only.
      function label(a,text){if(!a)return;const el=a.querySelector('span:not(.aq-dv2-child-icon)');if(el){if(el.textContent!==text)el.textContent=text;}else{const n=[...a.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(n)n.textContent=text;}}
      label(account,signed?'حسابي':'تسجيل الدخول');label(signup,'إنشاء حساب');if(signup)signup.hidden=signed;
    }
    syncAccount();document.addEventListener('aq:session',()=>queueMicrotask(syncAccount));
    new MutationObserver(syncAccount).observe(document.documentElement,{attributes:true,attributeFilter:['data-auth','data-auth-known']});
    return true;
  }
  window.aqDrawerStudioV2=styleDrawer;
  if(!styleDrawer())new MutationObserver((entries,obs)=>{if(styleDrawer())obs.disconnect();}).observe(document.body||document.documentElement,{childList:true,subtree:true});
})();

/* Shared classical astrological symbols. */
(function(){if(window.__aqGlyphLoaderQueued||window.__aqGlyphLoaderStarted)return;window.__aqGlyphLoaderQueued=true;const x=document.createElement('script');x.src='/assets/js/aq-astro-glyph-loader.js?v=sha256-a6561cb3c34be052';x.onerror=()=>{window.__aqGlyphLoaderQueued=false;};(document.head||document.documentElement).append(x);})();
