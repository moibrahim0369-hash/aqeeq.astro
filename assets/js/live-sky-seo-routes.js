/* Keep the native chart, tabs and reader; associate public routes with their existing interactions. */
(() => {
  'use strict';
  const base='/live-sky/', keys=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
  const signs=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const tabs={planets:'planets-today/',transits:'transits/',mine:'impact/',asp:'aspects/',houses:'houses/',elem:'elements/'};
  const pathFor=k=>base+(k==='moon'?'moon-today/':'planets/'+k+'/');
  const valid=p=>p===base||p===base+'retrogrades/'||Object.values(tabs).some(t=>p===base+t)||keys.some(k=>p===pathFor(k))||signs.some(s=>p===base+'impact/'+s+'/');
  const guide=()=>document.querySelector('article[aria-labelledby="aq-editorial-live-sky"]');
  let current=location.pathname, generation=0, initializing=true, activation=0;
  const cache=new Map();
  function snapshot(doc){return {article:doc.querySelector('article[aria-labelledby="aq-editorial-live-sky"]')?.outerHTML,title:doc.title,description:doc.querySelector('meta[name="description"]')?.content,canonical:doc.querySelector('link[rel="canonical"]')?.href,structured:doc.querySelector('script[type="application/ld+json"]')?.textContent};}
  cache.set(current,snapshot(document));
  async function navigate(path,replace=false){
    if(!valid(path))return;
    const id=++generation;
    if(path===current)return;
    try{
      let data=cache.get(path);
      if(!data){const res=await fetch(path,{credentials:'same-origin'});if(!res.ok)throw Error('route');data=snapshot(new DOMParser().parseFromString(await res.text(),'text/html'));if(!data.article||!data.canonical?.endsWith(path))throw Error('canonical');cache.set(path,data);}
      if(id!==generation)return;
      current=path;window.AqSkyRouteTitle=data.title;document.title=data.title;
      const canonical=document.querySelector('link[rel="canonical"]');if(canonical)canonical.href=data.canonical;
      for(const [selector,value] of [['meta[name="description"]',data.description],['meta[property="og:title"]',data.title],['meta[property="og:description"]',data.description],['meta[property="og:url"]',data.canonical],['meta[name="twitter:title"]',data.title],['meta[name="twitter:description"]',data.description]]){
        const m=document.querySelector(selector);if(m)m.content=value;
      }
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(l=>l.href=data.canonical);
      const structured=document.querySelector('script[type="application/ld+json"]');if(structured&&data.structured)structured.textContent=data.structured;
      if(guide())guide().outerHTML=data.article;
      if(location.pathname!==path)history[replace?'replaceState':'pushState']({},'',path+location.search+'#sky');
    }catch(e){console.warn('Sky route unavailable',e);}
  }
  function waitFor(predicate,callback,id){
    let n=0;const t=setInterval(()=>{if(id!==activation){clearInterval(t);return;}const value=predicate();if(value){clearInterval(t);callback(value);}else if(++n>=100){clearInterval(t);initializing=false;}},100);
  }
  function activate(path){
    initializing=true;const id=++activation;
    // Old reader may be open when using browser Back/Forward.
    document.querySelectorAll('.aqm-sheet:not([hidden]) [data-swpc],.aqm-sheet:not([hidden]) [data-mnc],.aqm-sheet:not([hidden]) [data-axc]').forEach((el,i,arr)=>{if(!arr.slice(0,i).some(e=>e.closest('.aqm-sheet')===el.closest('.aqm-sheet')))el.click();});
    const impact=signs.findIndex(s=>path===base+'impact/'+s+'/'), planet=keys.find(k=>path===pathFor(k));
    const tab=impact>=0?'mine':Object.keys(tabs).find(k=>path===base+tabs[k])||'planets';
    // The old transit reader expects view=transits and #sky. Seed that state
    // on the dedicated landing route, so its tab handler cannot rewrite it to
    // the generic /live-sky/ URL. Retain historic date/event/school parameters.
    if(tab==='transits' && path===base+tabs.transits){
      const query=new URLSearchParams(location.search);
      if(query.get('view')!=='transits'||location.hash!=='#sky'){
        query.set('view','transits');
        history.replaceState(history.state,'',path+'?'+query.toString()+'#sky');
      }
    }
    waitFor(()=>document.querySelector('#swt-'+tab),b=>{b.click();
      if(impact>=0){waitFor(()=>document.querySelector('#swc-mine .sky-sg[data-i="'+impact+'"]'),el=>{el.click();initializing=false;},id);}
      else if(planet){waitFor(()=>document.querySelector('#swc-pgrid [data-k="'+planet+'"]'),el=>{el.click();initializing=false;},id);}
      else initializing=false;
    },id);
  }
  // Capture the native Next label before its existing handler changes it.
  document.addEventListener('click',e=>{
    if(initializing)return;
    const next=e.target.closest('[data-swpn]');
    if(next){const name=next.querySelector('b')?.textContent.trim();const row=[...document.querySelectorAll('#swc-pgrid [data-k]')].find(b=>b.querySelector('.swc-pc-t b')?.textContent.trim()===name);if(row&&keys.includes(row.dataset.k))navigate(pathFor(row.dataset.k));}
  },true);
  document.addEventListener('click',e=>{
    if(initializing)return;
    const sign=e.target.closest('#swc-mine .sky-sg[data-i]');
    if(sign){const key=signs[Number(sign.dataset.i)];if(key)navigate(base+'impact/'+key+'/');return;}
    const planet=e.target.closest('#swc-pgrid [data-k], #swc-svg .swc-pl[data-k]');
    if(planet&&keys.includes(planet.dataset.k)){navigate(pathFor(planet.dataset.k));return;}
    if(e.target.closest('#swc-moon .mn-open,#swc-moon .swc-moon-fig,#swc-moon .swc-moon-svg')){navigate(pathFor('moon'));return;}
    const tab=e.target.closest('#sky .swt-t');
    if(tab&&tabs[tab.dataset.tab]){
      if(tab.dataset.tab==='mine'){const n=window.AqSky?.getSign();navigate(base+(Number.isInteger(n)?'impact/'+signs[n]+'/':tabs.mine));}
      else navigate(base+tabs[tab.dataset.tab]);
    }
  });
  addEventListener('popstate',()=>{const path=location.pathname;if(valid(path)){navigate(path,true);activate(path);}});
  if(current!==base)activate(current);else initializing=false;
})();
