/* Native Forecast opens the canonical page for other tools. This matches the
 * isolated Sky reader: no partially loaded calculator is exposed on a legacy
 * hash, and opening another tab preserves the browser's normal behavior. */
(function(){
  'use strict';
  if(!/^\/daily-horoscope\/?$/.test(location.pathname))return;
  const direct={home:'/',sky:'/live-sky/',world:'/live-sky/','sign-traits':'/zodiac-traits/',chart:'/natal-chart/',matrix:'/destiny-matrix/',lifepath:'/life-path/',saju:'/saju/',karmic:'/karmic-tail/','vedic-match':'/vedic-marriage-match/','lifepath-compat':'/life-path-compatibility/',year2027:'/vedic-year-2027/'};
  const known=new Set(['account','home','sky','world','sign-traits','chart','matrix','matrix-child','matrix-compat','lifepath','lifepath-compat','saju','compat','individual','astro-maps','featured-content','for-you','invest','year2027','karmic','vedic-match','tarot-chamber','gk','tol','quick','kigaku','ziwei']);
  function destination(hash){
    const id=String(hash||'').slice(1).split(/[/?]/)[0];
    if(!id||id==='signs')return null;
    const section=document.getElementById(id);
    if(!known.has(id)&&!(section&&section.matches('main > section')))return null;
    if(Object.hasOwn(direct,id)) {
      // Preserve legacy subroute/query state where the native route has
      // the same panel root; home/world/traits use their canonical URL.
      return direct[id]+(hash!=='#'+id&&!['home','world','sign-traits'].includes(id)?hash:'');
    }
    return '/'+hash;
  }
  function redirect(){
    const to=destination(location.hash);
    if(to)location.replace(to);
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest?.('a[href^="#"]');
    if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
    const to=destination(a.getAttribute('href'));if(!to)return;
    event.preventDefault();event.stopImmediatePropagation();
    if(a.hasAttribute('data-aqn-signup'))try{sessionStorage.setItem('aq-native-signup','1');}catch(_){}
    location.assign(to);
  },true);
  addEventListener('hashchange',redirect,true);
  redirect();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',redirect,{once:true});
})();
