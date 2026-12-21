(() => {
  'use strict';
  const slugs=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const names=['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  const periods={today:'اليوم',week:'الأسبوع',month:'الشهر',year:'السنة'};
  const urlParams=new URLSearchParams(location.search);
  const hub=document.querySelector('[data-aq-forecast-hub-way]');
  if(hub) {
    const picker=document.getElementById('picker'), panel=document.getElementById('panel');
    const crumbs=hub.querySelector('.aq-fw-crumb');
    const end=hub.querySelector('[data-aq-fw-crumb-sign]');
    const root=crumbs.querySelector('[aria-current]');
    const link=hub.querySelector('[data-aq-fw-direct]');
    function sync(){
      const choices=Array.from(picker?.querySelectorAll('.sg-pick')||[]);
      const i=choices.findIndex(x=>x.getAttribute('aria-pressed')==='true');
      const period=panel?.classList.contains('sgf-open')?(Object.hasOwn(periods,urlParams.get('forecast'))&&urlParams.get('forecast')!=='today'?urlParams.get('forecast'):'week'):'today';
      if(i<0||!slugs[i]){end.hidden=link.hidden=true;root.setAttribute('aria-current','page');return;}
      root.removeAttribute('aria-current');end.setAttribute('aria-current','page');
      if(end.textContent!=='‹ برج '+names[i])end.textContent='‹ برج '+names[i];
      const href='/signs/'+slugs[i]+'/'+period+'/';
      if(link.getAttribute('href')!==href){
        link.href=href;link.textContent='صفحة توقعات '+periods[period]+' لبرج '+names[i]+' ‹';
      }
      end.hidden=link.hidden=false;
    }
    for(const el of [picker,panel].filter(Boolean))new MutationObserver(sync).observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','class']});
    addEventListener('hashchange',sync);sync();
  }
  const way=document.querySelector('[data-aq-forecast-way]');
  if(!way)return;
  const picker=way.querySelector('.aq-fw-picker');
  const time=urlParams.get('at')||'';
  if(way.dataset.wayPeriod==='today'&&/^\d{13}$/.test(time)&&Number(time)>=Date.UTC(2001,8,9)&&Number(time)<Date.UTC(2101,0,1)){
    for(const link of picker.querySelectorAll('a[data-aq-fw-sign]')){
      const dest=new URL(link.href);dest.searchParams.set('at',time);link.href=dest.pathname+dest.search;
    }
  }
  document.addEventListener('click',e=>{if(picker.open&&!picker.contains(e.target))picker.open=false;});
  picker.addEventListener('keydown',e=>{if(e.key==='Escape'&&picker.open){picker.open=false;picker.querySelector('summary').focus();}});
  if(way.dataset.wayPeriod!=='today'||urlParams.has('item')||typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return;

  const sheet=document.createElement('dialog');
  sheet.className='aq-fw-sheet';
  sheet.setAttribute('aria-labelledby','aq-fw-sheet-title');
  sheet.innerHTML='<header><div><p>عقيق أسترو · توقعات برجك</p><h2 id="aq-fw-sheet-title"></h2></div><button type="button" aria-label="إغلاق نافذة القراءة">×</button></header><div class="aq-fw-sheet-content" tabindex="0"></div><footer><button type="button">إغلاق</button></footer>';
  document.body.append(sheet);
  const content=sheet.querySelector('.aq-fw-sheet-content');
  let origin;
  sheet.querySelectorAll('button').forEach(el=>el.addEventListener('click',()=>sheet.close()));
  sheet.addEventListener('close',()=>origin?.focus({preventScroll:true}));
  sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return;
    const r=sheet.getBoundingClientRect();
    if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)sheet.close();
  });

  function restyle() {
    const daily=document.querySelector('#dfx-sheet[data-reader-kind="daily"]');
    if(!daily||daily.classList.contains('aq-fw-modern-day'))return;
    daily.classList.add('aq-fw-modern-day');
    for(const card of daily.querySelectorAll('.dfx-acc .dfx-ac')) {
      const button=card.querySelector('.dfx-ac-h'), detail=card.querySelector('.dfx-ac-b');
      if(!button||!detail)continue;
      button.setAttribute('aria-haspopup','dialog');
      const more=document.createElement('span');more.className='aq-fw-more';more.textContent='عرض المزيد';button.append(more);
    }
    const summary=daily.querySelector('.dfx-lead');
    const readLong=daily.querySelector('.dfx-more-body');
    const lastCards=Array.from(daily.querySelectorAll('.dfx-acc')).at(-1);
    if(summary){
      const heading=document.createElement('h2');heading.className='aq-fw-summary';heading.textContent='خلاصة يومك';
      summary.before(heading);
    }
    if(lastCards&&readLong&&readLong.textContent.trim())lastCards.after(readLong);
  }
  // The existing daily script mounts after its sky calculation. End the observer
  // immediately when the reader mounts; keep original accordions if it does not.
  const parent=way.parentElement;
  const observer=new MutationObserver(()=>{restyle();if(parent.querySelector('.aq-fw-modern-day'))observer.disconnect();});
  observer.observe(parent,{childList:true});
  restyle();
  if(parent.querySelector('.aq-fw-modern-day'))observer.disconnect();
  setTimeout(()=>observer.disconnect(),12000);
  document.addEventListener('click',e=>{
    const button=e.target.closest('.aq-fw-modern-day .dfx-ac-h[aria-haspopup="dialog"]');
    if(!button||sheet.open)return;
    const body=button.parentElement.querySelector('.dfx-ac-b');
    if(!body)return;
    e.preventDefault();e.stopPropagation();
    origin=button;
    sheet.querySelector('h2').textContent=button.querySelector('.dfx-ac-t b')?.textContent||'تفاصيل القراءة';
    content.replaceChildren(...[...body.childNodes].map(n=>n.cloneNode(true)));
    sheet.showModal();content.scrollTop=0;sheet.querySelector('header button').focus({preventScroll:true});
  },true);
})();


/* Shared public footer; leave unrelated app routes untouched. */
(() => {
  if (!/^\/signs\/[a-z]+\/(?:today|week|month|year)\/(?:index\.html)?$/.test(location.pathname) || document.querySelector('script[data-aq-site-footer-rollout]')) return;
  const script = document.createElement('script');
  script.defer = true; script.dataset.aqSiteFooterRollout = '';
  script.src = '/assets/js/public-guide-footer.js?v=1';
  document.head.append(script);
})();
