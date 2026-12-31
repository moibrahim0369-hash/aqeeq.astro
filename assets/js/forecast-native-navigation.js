/* The public forecast route only mounts forecast controls. Links to the
 * isolated calculators must open the original, fully featured calculator. */
(function(){
  'use strict';
  if(!/^\/daily-horoscope\/?$/.test(location.pathname))return;
  const paths=Object.freeze({
    'karmic':'/karmic-tail/',
    'compat':'/synastry/',
    'vedic-match':'/vedic-marriage-match/',
    'lifepath':'/life-path/',
    'lifepath-compat':'/life-path-compatibility/',
    'year2027':'/vedic-year-2027/',
    'astro-maps':'/'
  });
  function target(hash){
    if(!/^#[a-z][a-z0-9-]*(?:$|[/?])/.test(hash||''))return null;
    const id=hash.slice(1).split(/[/?]/)[0];
    return Object.hasOwn(paths,id)?paths[id]+hash:null;
  }
  function redirect(){
    const to=target(location.hash);
    if(to)location.replace(to);
  }
  redirect();
  addEventListener('hashchange',redirect,true);
  document.addEventListener('click',event=>{
    const a=event.target.closest?.('a[href^="#"]');
    if(!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
    const to=target(a.getAttribute('href'));
    if(!to)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(to);
  },true);
})();
