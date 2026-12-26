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
