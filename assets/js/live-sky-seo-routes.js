/* Keep the existing sky UI and its calculations. Only manage public routes. */
(() => {
  'use strict';
  const base='/live-sky/', keys=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
  const signs=['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  const pathFor=k=>base+(k==='moon'?'moon-today/':'planets/'+k+'/');
  const canonical=document.querySelector('link[rel="canonical"]');
  const guide=()=>document.querySelector('article[aria-labelledby="aq-editorial-live-sky"]');
  const valid=p=>p===base||p===base+'planets-today/'||p===base+'aspects/'||keys.some(k=>p===pathFor(k))||signs.some(s=>p===base+'impact/'+s+'/');
  let current=location.pathname, generation=0, initializing=true;
  const cache=new Map();
  function snapshot(doc){return {article:doc.querySelector('article[aria-labelledby="aq-editorial-live-sky"]')?.outerHTML,title:doc.title,description:doc.querySelector('meta[name="description"]')?.content,canonical:doc.querySelector('link[rel="canonical"]')?.href};}
  cache.set(current,snapshot(document));
  async function navigate(path,replace=false){
    if(!valid(path)||path===current)return;
    const id=++generation;
    try{
      let data=cache.get(path);
      if(!data){const res=await fetch(path,{credentials:'same-origin'});if(!res.ok)throw Error('route');data=snapshot(new DOMParser().parseFromString(await res.text(),'text/html'));if(!data.article||!data.canonical?.endsWith(path))throw Error('canonical');cache.set(path,data);}
      if(id!==generation)return;
      current=path;window.AqSkyRouteTitle=data.title;document.title=data.title;
      if(canonical)canonical.href=data.canonical;
      const m=document.querySelector('meta[name="description"]');if(m)m.content=data.description;
      if(guide())guide().outerHTML=data.article;
      if(location.pathname!==path)history[replace?'replaceState':'pushState']({},'',path+location.search+'#sky');
    }catch(e){console.warn('Sky route unavailable',e);}
  }
  function waitFor(predicate,callback){
    let n=0; const t=setInterval(()=>{const value=predicate();if(value){clearInterval(t);callback(value);}else if(++n>=100){clearInterval(t);initializing=false;}},100);
  }
  function activate(path){
    initializing=true;
    const impact=signs.findIndex(s=>path===base+'impact/'+s+'/'), planet=keys.find(k=>path===pathFor(k));
    const tab=impact>=0?'mine':path===base+'aspects/'?'asp':'planets';
    waitFor(()=>document.querySelector('#swt-'+tab),b=>{b.click();
      if(impact>=0){waitFor(()=>document.querySelector('#swc-mine .sky-sg[data-i="'+impact+'"]'),el=>{el.click();initializing=false;});}
      else if(planet){waitFor(()=>document.querySelector('#swc-pgrid [data-k="'+planet+'"]'),el=>{el.click();initializing=false;});}
      else initializing=false;
    });
  }
  document.addEventListener('click',e=>{
    if(initializing)return;
    const sign=e.target.closest('#swc-mine .sky-sg[data-i]');
    if(sign){const key=signs[Number(sign.dataset.i)];if(key)navigate(base+'impact/'+key+'/');return;}
    const planet=e.target.closest('#swc-pgrid [data-k]');
    if(planet&&keys.includes(planet.dataset.k)){navigate(pathFor(planet.dataset.k));return;}
    const tab=e.target.closest('#sky .swt-t');
    if(tab){if(tab.dataset.tab==='asp')navigate(base+'aspects/');else if(tab.dataset.tab==='planets')navigate(base+'planets-today/');else if(tab.dataset.tab==='mine'){const n=window.AqSky?.getSign();if(Number.isInteger(n))navigate(base+'impact/'+signs[n]+'/');}else navigate(base);}
  });
  addEventListener('popstate',()=>{const path=location.pathname;if(valid(path)){navigate(path,true);activate(path);}});
  if(current!==base)activate(current);else initializing=false;
})();
