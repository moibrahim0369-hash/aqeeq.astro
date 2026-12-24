/* Add one sibling to the existing Life Path navigation; native anchor, no hash interception. */
(function(){
 'use strict';
 if(!/^\/(?:life-path|life-path-compatibility|name-numerology)\/?$/.test(location.pathname))return;
 function add(){
  document.querySelectorAll('#lifepath nav.lpm-modes,#lifepath-compat nav.lpm-modes').forEach(nav=>{
   if(nav.querySelector('[data-name-identity-nav]'))return;
   const link=document.createElement('a');link.className='lpm-mode';link.href='/name-identity/';link.dataset.nameIdentityNav='';link.innerHTML='<span class="lpm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M4 9l8-6 8 6M4 15l8 6 8-6"/><circle cx="12" cy="12" r="3"/></svg></span><span class="lpm-mlb">هندسة الاسم والهوية</span>';nav.append(link);nav.classList.add('lpm-has-identity');
  });
 }
 function init(){
  const style=document.createElement('style');style.textContent='nav.lpm-modes.lpm-has-identity{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important}nav.lpm-has-identity .lpm-mode{min-width:0!important;padding-inline:5px!important;white-space:normal!important}nav.lpm-has-identity .lpm-mlb{white-space:normal!important;text-align:center;line-height:1.45;font-size:clamp(10px,2.8vw,14px)!important}';document.head.append(style);
  add();for(const id of ['lifepath','lifepath-compat']){const sec=document.getElementById(id);if(sec)new MutationObserver(add).observe(sec,{childList:true,subtree:true});}
  // If a native shell has no generated navigation, render one at the same location.
  setTimeout(()=>{for(const [id,active] of [['lifepath','/life-path/'],['lifepath-compat','/life-path-compatibility/']]){const sec=document.getElementById(id);if(!sec||sec.querySelector('nav.lpm-modes'))continue;const head=sec.querySelector('.lpx-head');if(!head)continue;const nav=document.createElement('nav');nav.className='lpm-modes';nav.setAttribute('aria-label','نوع الحساب');nav.innerHTML='<a href="/life-path/" class="lpm-mode'+(active==='/life-path/'?' is-on':'')+'"><span class="lpm-mlb">مسارك الفردي</span></a><a href="/life-path-compatibility/" class="lpm-mode'+(active==='/life-path-compatibility/'?' is-on':'')+'"><span class="lpm-mlb">توافق المسارات</span></a>';head.insertAdjacentElement('afterend',nav);}add();},900);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();