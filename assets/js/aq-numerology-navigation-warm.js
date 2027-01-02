/* Low-priority document hints for the six native numeric tools only.
 * No speculative execution, fetch of readings, storage, input serialization,
 * global shell interception or client-side route switching. Normal anchor
 * navigation remains the single authoritative behavior. */
(function(){
 'use strict';
 const paths=new Set(['/life-path/','/life-path-compatibility/','/vedic-numerology/','/name-identity/','/numerology-place/','/numerology-business/']);
 const heavy=new Set(['/life-path/','/life-path-compatibility/']);
 const normalize=p=>p.replace(/\/index\.html$/,'/').replace(/\/?$/,'/');
 const current=normalize(location.pathname);
 if(!paths.has(current))return;
 const probe=document.createElement('link');
 try{if(!probe.relList.supports('prefetch'))return;}catch{return;}
 const net=()=>navigator.connection||navigator.mozConnection||navigator.webkitConnection;
 function allowed(){const n=net();return !document.hidden&&navigator.onLine!==false&&!n?.saveData&&(!n?.effectiveType||n.effectiveType==='4g')&&(typeof n?.downlink!=='number'||n.downlink>=1.5);}
 // Without bandwidth information use only intent, never automatic downloads.
 function idleAllowed(){const n=net();return allowed()&&n?.effectiveType==='4g'&&n.downlink>=3;}
 const navSelector='nav[data-aq-num-nav]';
 const sent=new Set();
 let heavySent=false,idleQueue=null;
 function candidate(a){
  if(!a||!a.closest(navSelector)||a.hasAttribute('download')||a.getAttribute('target')&&a.getAttribute('target')!=='_self'||a.getAttribute('aria-current')==='page')return null;
  try{
   const u=new URL(a.href);if(u.origin!==location.origin||u.search||u.hash||!paths.has(u.pathname)||u.pathname===current)return null;
   return u.pathname;
  }catch{return null;}
 }
 function warm(p){
  if(!p||!allowed()||sent.has(p)||heavy.has(p)&&heavySent)return;
  // Browser controls scheduling/reuse; no script execution or duplicate requests.
  const link=document.createElement('link');link.rel='prefetch';link.as='document';link.href=location.origin+p;link.setAttribute('fetchpriority','low');link.dataset.aqNumWarm='';
  sent.add(p);if(heavy.has(p))heavySent=true;
  document.head.appendChild(link);
 }
 function intent(e){
  if(e.type==='pointerover'&&e.pointerType==='touch')return;
  const a=e.target?.closest?.('a[href]');
  warm(candidate(a));
 }
 for(const type of ['pointerover','pointerdown','focusin'])document.addEventListener(type,intent,{capture:true,passive:true});
 function idle(fn){
  if(typeof requestIdleCallback==='function')requestIdleCallback(fn);
  else setTimeout(fn,300);
 }
 function next(){
  if(!idleAllowed())return;
  const nav=Array.from(document.querySelectorAll(navSelector)).find(n=>n.getClientRects().length>0);
  if(!nav)return;
  if(navigator.scheduling?.isInputPending?.()){setTimeout(()=>idle(next),500);return;}
  if(!idleQueue){
   // Prioritize a return to Life Path, then compatibility; at most one heavy
   // legacy document per page. Small independent tools warm one at a time.
   const candidates=[...new Set(Array.from(nav.querySelectorAll('a[href]')).map(candidate).filter(Boolean))];
   const principal=candidates.find(p=>p==='/life-path/')||candidates.find(p=>heavy.has(p));
   idleQueue=[...candidates.filter(p=>!heavy.has(p)),...(principal?[principal]:[])];
  }
  while(idleQueue.length){
   const p=idleQueue.shift();
   if(sent.has(p)||heavy.has(p)&&heavySent)continue;
   warm(p);break;
  }
  if(idleQueue.length)setTimeout(()=>idle(next),400);
 }
 function begin(){if(idleAllowed())setTimeout(()=>idle(next),1200);}
 // Do not compete with the actual opening or first input.
 if(document.readyState==='complete')begin();else window.addEventListener('load',begin,{once:true});
})();
