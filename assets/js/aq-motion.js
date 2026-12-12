(() => {
  'use strict';
  const ns='http://www.w3.org/2000/svg';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const paths=[
    ['#home .aqh-title','#home .aqh-articles h2','#home .aq-end-paid h2','#home .aq-end-top h2'],
    ['#year2027 .r27-display','#year2027 .r27-rail-title','#year2027 .r27-sample-band h2'],
    ['.td-hero h1','.sg-wrap h1','.fc-art2 h1','.fc-wrap h1','#sky .swc h2'],
    ['#chart h1','#matrix h1','#lifepath h1','#compat h1','#karmic h1','#vedic-match h1']
  ].flat().join(',');
  const art='.dfx-pk-g button img,.dfx-pk-g button svg,.r27-sign-options .r27-zodiac,.aqh-system-ico svg,.r27-book .r27-thumb,.r27-shelf-cover,.aq-end-paid .aq-book,.sg-hub-grid a svg,.sg-hub-grid a img';
  const signCtrl='.dfx-pk-g button,.r27-sign-options button,#signs [data-sign],.sg-hub-grid a';
  const tabCtrl='[role=tab],.af-period-nav a,[data-dfx-tab],[data-tab],[aria-expanded][aria-controls],details > summary';
  let trace, paint, artQueued=false, lastRoute='', lastHeading=0;
  function showTrace() {
    if(reduced.matches || !trace) return;
    trace.classList.remove('is-drawing');
    cancelAnimationFrame(paint);
    paint=requestAnimationFrame(()=>{trace.classList.add('is-drawing')});
  }
  const obs='IntersectionObserver' in window ? new IntersectionObserver(items=>{
    for(const entry of items) if(entry.isIntersecting){
      if(!reduced.matches) entry.target.classList.add('aqm-seen');
      obs.unobserve(entry.target);
    }
  },{threshold:.18}):null;
  function path(d,cls,normalize){
    const p=document.createElementNS(ns,'path');p.setAttribute('d',d);if(cls)p.setAttribute('class',cls);if(normalize)p.setAttribute('pathLength','100');return p;
  }
  function seal(heading){
    if(heading.querySelector('.aqm-seal') || heading.closest('[hidden]')) return;
    const s=document.createElementNS(ns,'svg');s.setAttribute('class','aqm-seal');s.setAttribute('viewBox','0 0 160 24');s.setAttribute('aria-hidden','true');s.setAttribute('focusable','false');
    s.append(path('M5 12H46Q60 12 70 7M90 17Q100 12 114 12H155','aqm-engraving',true),path('M18 15H46Q61 15 71 19M89 5Q100 9 114 9H142','aqm-engraving',true),path('M80 5l7 7-7 7-7-7Z','aqm-gem'),path('M80 9v6M77 12h6'));
    // Keep headings, layout and line breaks intact: place decoration after text.
    heading.append(s);if(obs)obs.observe(s);
  }
  function refresh(){
    document.querySelectorAll(paths).forEach(seal);
    document.querySelectorAll(art).forEach(el=>el.classList.add('aqm-art'));
    const main=[...document.querySelectorAll('main h1')].find(el=>!el.closest('[hidden]') && el.getClientRects().length);
    if(main && !main.closest('form') && Date.now()-lastHeading>30){seal(main);lastHeading=Date.now()}
  }
  function queue(){
    if(artQueued)return;
    artQueued=true;
    requestAnimationFrame(()=>{artQueued=false;refresh()});
  }
  function click(event){
    if(!(event.target instanceof Element))return;
    const hit=event.target.closest(signCtrl);
    const tab=event.target.closest(tabCtrl);
    const a=event.target.closest('a[href]');
    if(hit&&!reduced.matches){
      const img=hit.querySelector('img,svg');
      if(img){img.classList.add('aqm-art');if(typeof img.getAnimations==='function')img.getAnimations().filter(x=>x.animationName==='aq-art').forEach(x=>x.cancel());img.classList.remove('aqm-hit');requestAnimationFrame(()=>img.classList.add('aqm-hit'));img.addEventListener('animationend',()=>img.classList.remove('aqm-hit'),{once:true})}
      queue();showTrace();
    }
    if(tab&&!reduced.matches){
      const r=tab.getBoundingClientRect();
      if(r.width && r.height){
        const line=document.createElement('span');line.className='aqm-tab-ink';line.setAttribute('aria-hidden','true');line.style.cssText='left:'+r.left+'px;top:'+(r.bottom-2)+'px;width:'+r.width+'px';document.body.append(line);setTimeout(()=>line.remove(),450);
      }
    }
    if(a&&!a.hasAttribute('download')&&a.target!=='_blank'&&event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
      try{const u=new URL(a.href,location.href);if(u.origin===location.origin && (u.pathname!==location.pathname||u.hash!==location.hash))showTrace()}catch(_){}
    }
  }
  function arrived(){
    const route=location.pathname+location.hash;
    if(lastRoute!==route){lastRoute=route;showTrace();queue()}
  }
  function init(){
    trace=document.createElement('span');trace.id='aq-motion-trace';trace.setAttribute('aria-hidden','true');document.body.append(trace);
    document.addEventListener('click',click,{capture:true,passive:true});
    document.addEventListener('animationend',e=>{if(e.target===trace)trace.classList.remove('is-drawing')},{passive:true});
    document.addEventListener('pointerover',e=>{if(e.target instanceof Element && e.target.closest(signCtrl)) queue()},{passive:true});
    document.addEventListener('toggle',queue,{capture:true,passive:true});
    addEventListener('popstate',arrived,{passive:true});
    addEventListener('hashchange',arrived,{passive:true});
    addEventListener('pageshow',e=>{arrived();if(e.persisted)showTrace()},{passive:true});
    arrived();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
