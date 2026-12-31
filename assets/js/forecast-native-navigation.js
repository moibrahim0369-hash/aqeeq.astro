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

  // A tab can replace content above the row while leaving scrollTop
  // unchanged. Keep the visual anchor stable through the next two paints.
  document.addEventListener('click',event=>{
    const button=event.target.closest?.('#panel .sgday-tab-row button[role="tab"]');
    const page=document.getElementById('signs');
    if(!button||!page||button.hidden||button.getAttribute('aria-selected')==='true'||(page.scrollTop<=0&&window.scrollY<=0))return;
    const row=button.closest('.sgday-tab-row');
    const top=row.getBoundingClientRect().top;
    const adjust=()=>{
      if(location.hash!=='#signs')return;
      const current=document.querySelector('#panel .sgday-tab-row');
      if(!current||!current.isConnected)return;
      const delta=current.getBoundingClientRect().top-top;
      if(Math.abs(delta)<1)return;
      // Use the reader's actual scrolling surface, never scroll the whole
      // site if the forecast panel itself has room to compensate.
      if(page.scrollHeight>page.clientHeight+1)page.scrollTo({top:page.scrollTop+delta,behavior:'instant'});
      else window.scrollTo({top:window.scrollY+delta,behavior:'instant'});
    };
    requestAnimationFrame(()=>{adjust();requestAnimationFrame(adjust);});
  },true);
})();
