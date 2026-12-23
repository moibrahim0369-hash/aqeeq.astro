/* Keep the authored native-route header visible exactly once. The shared
 * calculators may create a second generic intro during hydration; suppress
 * only that intro while this route's own static title is displayed. */
(function(){
'use strict';
const route=window.AqNativeRoute;
const target=route&&String(route.hash||'').replace(/^#/,'').split('/')[0];
const sec=target&&document.getElementById(target);
const title=sec&&sec.querySelector('h1.aqhero-title');
if(!sec||!title)return;
const saved=new Map();
const opener=title.closest('.aq-static-secondary-hero')||title.parentElement;
const formResults={
 'astro-maps':['eam-form','eam-result'],
 compat:['cp-form','cp-result','synastry-result'],
 saju:['sj-form','sj-result'],kigaku:['kg-form','kg-result'],ziwei:['zw-form','zw-result'],
 gk:['gk-form','gk-result'],tol:['tol-form','tol-result'],lifepath:['lpform','lpresult'],
 karmic:['kt-form','kt-result'],'vedic-match':['vm-form','vm-result'],year2027:['y27-form','y27-result']
};
let openingDisplay=null;
function inResult(){
 const ids=formResults[target]||[];
 const form=ids[0]&&document.getElementById(ids[0]);
 if(!form||shown(form))return false;
 return /(?:^|\s)\S*view-result(?:\s|$)/.test(sec.className)||ids.slice(1).some(id=>shown(document.getElementById(id)));
}
function hideOpening(){
 if(!openingDisplay)openingDisplay=[opener.style.display,opener.style.getPropertyPriority('display')];
 if(opener.style.display!=='none'||opener.style.getPropertyPriority('display')!=='important')opener.style.setProperty('display','none','important');
}
function restoreOpening(){
 if(!openingDisplay)return;
 const [value,priority]=openingDisplay;openingDisplay=null;
 if(value)opener.style.setProperty('display',value,priority);else opener.style.removeProperty('display');
}
function shown(el){return !!el&&el.isConnected&&el.getClientRects().length>0&&el.getBoundingClientRect().height>0&&getComputedStyle(el).visibility!=='hidden';}
function suppress(el){
 if(!saved.has(el))saved.set(el,[el.style.display,el.style.getPropertyPriority('display')]);
 if(el.style.display!=='none'||el.style.getPropertyPriority('display')!=='important')el.style.setProperty('display','none','important');
}
function restore(){
 for(const [el,[value,priority]] of saved){
  if(!el.isConnected)continue;
  if(value)el.style.setProperty('display',value,priority);else el.style.removeProperty('display');
 }
 saved.clear();
}
function sync(){
 if(inResult()){hideOpening();if(sec.hasAttribute('data-aq-unified-active'))sec.removeAttribute('data-aq-unified-active');if(saved.size)restore();return;}
 restoreOpening();
 // On switched mode/result, authored opener is hidden by its route's own
 // native CSS. Restore generic intros for that state, not the static form.
 if(!shown(title)){
  if(sec.hasAttribute('data-aq-unified-active'))sec.removeAttribute('data-aq-unified-active');
  if(saved.size)restore();
  return;
 }
 if(!sec.hasAttribute('data-aq-unified-active'))sec.setAttribute('data-aq-unified-active','');
 for(const other of sec.querySelectorAll('.aqhero-title')){
  if(other===title)continue;
  const copy=other.closest('.aqhero-copy');
  const el=copy&&!copy.contains(title)?copy:other;
  if(el!==sec&&!el.contains(title))suppress(el);
 }
 for(const el of saved.keys())if(!el.isConnected)saved.delete(el);
}
let busy=false;
const observer=new MutationObserver(()=>{if(busy)return;busy=true;try{sync()}finally{busy=false}});
observer.observe(sec,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','data-eam-page','data-aqhero','data-aqhero-title']});
sync();
window.addEventListener('hashchange',sync);
})();
