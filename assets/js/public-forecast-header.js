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
