/* Owner-only entrance to the Life Path Egyptian expert reading.
 * This public entry module contains no private readings. No network access
 * to the private library until the explicitly-authorized owner opens it.
 */
(function(root){
 'use strict';
 if(!root.document||root.AqLifeExpertEntry)return;
 const doc=root.document;
 const q=(r,s)=>r?.querySelector(s),qa=(r,s)=>r?[...r.querySelectorAll(s)]:[];
 const mk=(tag,cls,t)=>{const e=doc.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=String(t);return e};
 const supported=()=>/^\/(life-path|life-path-compatibility)\/?$/.test(root.location.pathname);
 const sessionId=()=>root.AqSession?.isAdmin===true?root.AqSession?.user?.id||'':'';
 const ready=out=>out?.isConnected&&!out.hidden&&out.hasAttribute('data-aq-num-ready')&&!out.hasAttribute('data-aq-num-pending')&&!out.hasAttribute('data-aq-num-resetting');
 const activeResult=()=>{
  if(!supported())return null;
  // Both direct route documents contain the two native calculators; tab
  // switching changes the hash without a document navigation.
  const hash=root.location.hash.slice(1).split(/[/?]/)[0];
  const resultId=hash==='lifepath-compat'?'syn-result':hash==='lifepath'?'lpresult':root.location.pathname.startsWith('/life-path-compatibility')?'syn-result':'lpresult';
  const out=doc.getElementById(resultId);
  const list=q(out,'[data-aq-life-inline]');
  return ready(out)&&list?.isConnected&&root.AqLifeEditorialPlan?.collect&&q(list,':scope > .aqm-acc-item[data-aq-life-key]')?{out,list}:null;
 };
 const clean=v=>String(v??'').trim();
 const hashSnapshot=list=>{
  // Derive only from the same native card planner used by the public reading.
  // No recalculation and no unrelated data from the form or other charts.
  const out=list.closest('#lpresult,#syn-result');
  try{
   return JSON.stringify(qa(list,':scope > .aqm-acc-item[data-aq-life-key]').map(item=>[item.dataset.aqLifeKey,root.AqLifeEditorialPlan.collect(out,item)]));
  }catch{return null;}
 };
 let current=null,revision=0,queued=false,moduleLoad=null,authCheck=null,poll=null;
 function addStyle(){
  if(doc.getElementById('aqlx-css'))return;
  const s=mk('style');s.id='aqlx-css';s.textContent=`
 :is(#lpresult,#syn-result) [data-aq-life-expert-nav]{max-width:680px;margin:14px auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;direction:rtl}
 :is(#lpresult,#syn-result) [data-aq-life-expert-nav] button{min-height:45px;min-width:0;border:1px solid #d8bf8e;border-radius:10px;background:#fff;color:#68243b;font:750 .9rem/1.55 Cairo,sans-serif;padding:7px 12px;cursor:pointer}
 :is(#lpresult,#syn-result) [data-aq-life-expert-nav] button[aria-selected=true]{background:#f9f2e1;border-color:#c6a363;box-shadow:0 2px 7px #5a28321a}
 :is(#lpresult,#syn-result) [data-aq-life-expert-nav] button:focus-visible,:is(#lpresult,#syn-result) [data-aq-life-expert-panel] button:focus-visible{outline:2px solid #74263f;outline-offset:2px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel]{max-width:680px;margin:12px auto;min-width:0;direction:rtl}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel][hidden]{display:none!important}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-intro{padding:12px 14px;margin:0 0 13px;background:#faf7f0;border:1px solid #e6d9bf;border-radius:15px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-intro h3{font:800 1.1rem/1.6 Cairo,sans-serif;color:#68243b;margin:0 0 5px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-intro p{font:600 .9rem/1.85 Cairo,sans-serif;color:#51453d;margin:0}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-list{display:grid;gap:15px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-card{box-sizing:border-box;background:#fff;border:1px solid #c7a56d;border-radius:16px;box-shadow:0 8px 15px -7px #5a283267,inset 0 1px 0 #fff;min-width:0;overflow:hidden}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-summary{border:0;background:#fff;width:100%;text-align:start;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px;min-height:70px;color:#68243b;outline-offset:-4px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-label{min-width:0;flex:1;display:grid;gap:5px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-summary strong{font:800 clamp(.98rem,3.8vw,1.12rem)/1.55 Cairo,sans-serif;color:#68243b;overflow-wrap:anywhere}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-pills{display:flex;flex-wrap:wrap;gap:5px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-pill{display:inline-flex;min-width:24px;justify-content:center;align-items:center;padding:3px 7px;border:1px solid #d4bd89;border-radius:20px;background:#fff7e7;color:#74263f;font:750 .75rem/1.3 Cairo,sans-serif}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-action{display:grid;place-items:center;flex:0 0 auto;min-height:44px;min-width:72px;padding:4px 8px;border:1px solid #e3c9cf;border-radius:9px;background:#f8edf0;color:#783047;font:750 .72rem/1.5 Cairo,sans-serif;white-space:nowrap}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-arrow{display:block;font-size:1rem}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-card[data-open=true] .aqlx-arrow{transform:rotate(180deg)}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-body[hidden]{display:none!important}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-body{background:#fff;border-top:1px solid #e1cfad;padding:14px;overflow-anchor:none;min-width:0}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-status{padding:9px 11px;margin:3px 0 12px;background:#faf5eb;border-inline-start:3px solid #c7a86c;border-radius:8px;color:#61513e;font:600 .86rem/1.7 Cairo,sans-serif}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-status[data-state=ready]{background:#f0f7ee;border-inline-color:#73976e;color:#325d2f}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-status[data-state=missing],:is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-status[data-state=error]{background:#fff4ed;border-inline-color:#c47747;color:#8a4b29}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-reading{min-width:0;margin:10px 0 16px;border-bottom:1px solid #e7dbc3;padding-bottom:12px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-reading h4{font:800 1.05rem/1.65 Cairo,sans-serif;margin:4px 0 10px;color:#682139;overflow-wrap:anywhere}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-reading h5{font:750 .96rem/1.7 Cairo,sans-serif;margin:15px 0 7px;color:#682139;padding-inline-start:7px;border-inline-start:2px solid #c6a363;overflow-wrap:anywhere}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-reading p,:is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-reading blockquote{font:600 .93rem/1.95 Cairo,sans-serif;color:#3f3530;margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-reading blockquote{padding:8px 11px;background:#faf4e6;border-inline-start:3px solid #c6a363;border-radius:6px}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-foot{display:flex;justify-content:center;padding-top:12px;margin-top:12px;border-top:1px solid #e1cfad}
 :is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-close{min-height:44px;min-width:100px;padding:7px 12px;border:1px solid #c6a363;border-radius:9px;background:#fff;color:#682139;font:750 .85rem/1.6 Cairo,sans-serif;cursor:pointer}
 @media(max-width:360px){:is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-summary{gap:6px;padding:9px}:is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-body{padding:10px}:is(#lpresult,#syn-result) [data-aq-life-expert-panel] .aqlx-action{min-width:65px;font-size:.66rem}}
 `;doc.head.append(s);
 }
 function erase(state){
  if(!state)return;
  state.tabEpoch++;
  state.cleanup?.();state.cleanup=null;state.panel?.replaceChildren();
  state.nav?.remove();state.panel?.remove();state.studioLink?.remove();
  if(state.savedDisplay&&state.list?.isConnected){
   const [v,p]=state.savedDisplay;
   if(v)state.list.style.setProperty('display',v,p);else state.list.style.removeProperty('display');
  }
  state.savedDisplay=null;state.active=false;
  if(current===state)current=null;
 }
 function same(state,verifyPlan=true){
  const a=activeResult();
  return current===state&&sessionId()===state.uid&&a?.out===state.out&&a.list===state.list&&(!verifyPlan||hashSnapshot(state.list)===state.signature);
 }
 function selectTab(state,expert){
  if(!same(state))return sync();
  state.pubTab.setAttribute('aria-selected',String(!expert));state.expertTab.setAttribute('aria-selected',String(expert));
  state.panel.hidden=!expert;state.active=expert;
  if(expert&&!state.savedDisplay){state.savedDisplay=[state.list.style.getPropertyValue('display'),state.list.style.getPropertyPriority('display')];state.list.style.setProperty('display','none','important')}
  if(!expert){
   state.tabEpoch++;state.cleanup?.();state.cleanup=null;state.panel.replaceChildren();
   if(state.savedDisplay){const [v,p]=state.savedDisplay;if(v)state.list.style.setProperty('display',v,p);else state.list.style.removeProperty('display');state.savedDisplay=null}
  }
 }
 async function confirmOwner(uid){
  if(!uid||sessionId()!==uid||!root.aqeeqSupabase?.rpc)return false;
  try{const a=await root.aqeeqSupabase.rpc('is_matrix_expert_owner');return !a.error&&a.data===true&&sessionId()===uid}catch{return false}
 }
 async function open(state){
  if(!same(state))return sync();
  selectTab(state,true);
  const epoch=++state.tabEpoch;
  state.cleanup?.();state.cleanup=null;state.panel.replaceChildren(mk('p','aqlx-status','جارٍ التحقق من صلاحية الخبير…'));
  const alive=()=>same(state)&&state.active&&state.tabEpoch===epoch;
  try{
   if(!await confirmOwner(state.uid)||!alive()){if(alive())erase(state);return;}
   // The owner gate is checked before the lazily loaded session UI.
   if(!moduleLoad)moduleLoad=import('/assets/js/life-path-expert-session.js?v=sha256-5fc3b4bed94eb0c1').catch(e=>{moduleLoad=null;throw e});
   await moduleLoad;
   if(!alive())return;
   const cleanup=await root.AqLifeExpertSession.mount(state.panel,{out:state.out,list:state.list,ownerCheck:async()=>alive(),getPlan:(out,item)=>root.AqLifeEditorialPlan.collect(out,item),stillCurrent:alive});
   if(!alive()){cleanup?.();return;}
   state.cleanup=cleanup;
  }catch{
   if(alive()){state.panel.replaceChildren(mk('p','aqlx-status','تعذّر فتح قراءة الخبير. جرّب مرة تانية.'));const retry=mk('button','aqlx-close','إعادة المحاولة');retry.type='button';retry.addEventListener('click',()=>open(state));state.panel.append(retry)}
  }
 }
 function mountGate(a,uid,signature){
  const state={...a,uid,signature,active:false,tabEpoch:0,cleanup:null,savedDisplay:null};
  addStyle();
  const nav=mk('nav','');nav.dataset.aqLifeExpertNav='';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','قراءة مسار الحياة');state.nav=nav;
  const pubTab=mk('button','','التفسيرات'),expertTab=mk('button','','وضع الخبير');state.pubTab=pubTab;state.expertTab=expertTab;
  const panel=mk('section','');panel.dataset.aqLifeExpertPanel='';panel.id=a.out.id+'-aq-life-expert';panel.hidden=true;panel.setAttribute('role','tabpanel');state.panel=panel;
  const listId=a.list.id||(a.list.id=a.out.id+'-aq-life-public');
  for(const [button,id,controls,selected] of [[pubTab,listId+'-tab',listId,true],[expertTab,panel.id+'-tab',panel.id,false]]){
   button.type='button';button.id=id;button.setAttribute('role','tab');button.setAttribute('aria-controls',controls);button.setAttribute('aria-selected',String(selected));nav.append(button);
  }
  panel.setAttribute('aria-labelledby',expertTab.id);
  pubTab.addEventListener('click',()=>selectTab(state,false));expertTab.addEventListener('click',()=>{if(!state.active)open(state)});
  const studioLink=mk('a','aqlx-studio-link','افتح استوديو علم الأعداد • وضع اللايف');studioLink.href='/numerology-studio/';studioLink.setAttribute('style','display:block;text-align:center;margin:10px auto;padding:10px;color:#68243b;font-weight:bold;border:1px solid #d8bf8e;border-radius:10px;max-width:680px;background:#faf7f0');state.studioLink=studioLink;
  current=state;a.list.before(nav,studioLink,panel);
 }
 function sync(force=false){
  if(!supported()){if(current)erase(current);return;}
  const uid=sessionId(),a=activeResult();
  if(!uid||!a){revision++;authCheck=null;if(current)erase(current);return}
  const signature=hashSnapshot(a.list);
  if(!signature){if(current)erase(current);return;}
  if(current&&same(current)){
   if(force){const state=current;confirmOwner(uid).then(ok=>{if(current===state&&!ok)erase(state)})}
   return;
  }
  if(current)erase(current);
  if(authCheck&&authCheck.uid===uid&&authCheck.list===a.list&&authCheck.signature===signature&&!force)return;
  const token={uid,list:a.list,signature,revision:++revision};authCheck=token;
  confirmOwner(uid).then(ok=>{
   if(authCheck!==token||token.revision!==revision)return;
   authCheck=null;
   if(!ok||sessionId()!==uid||activeResult()?.list!==a.list||hashSnapshot(a.list)!==signature)return;
   mountGate(a,uid,signature);
  });
 }
 function schedule(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;sync()})}
 function sessionChanged(){revision++;authCheck=null;if(current)erase(current);sync(true)}
 doc.addEventListener('aq:session',sessionChanged);doc.addEventListener('aq:admin',sessionChanged);
 doc.addEventListener('submit',e=>{if(['lpform','synastry-form'].includes(e.target?.id)&&current){revision++;authCheck=null;erase(current)}},true);
 root.addEventListener('hashchange',()=>{
  // Drop previous private content synchronously even if the other native
  // result is already present from a prior calculation. Never carry data or
  // authorization/UI state over when switching the native route.
  revision++;authCheck=null;if(current)erase(current);schedule();
 });
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden&&current)sync(true)});
 const later=()=>{if(!doc.body)return;new MutationObserver(schedule).observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-aq-num-ready','data-aq-num-pending','data-aq-num-resetting','hidden']});schedule()};
 if(doc.body)later();else doc.addEventListener('DOMContentLoaded',later,{once:true});
 // Avoid leaving private material on-screen following a remote owner revocation.
 poll=root.setInterval(()=>{if(current?.active)sync(true)},30000);
 root.addEventListener('pagehide',()=>{if(current)erase(current);revision++;authCheck=null;},{passive:true});
 root.addEventListener('pageshow',schedule);
 root.AqLifeExpertEntry=Object.freeze({refresh:schedule});
})(window);

