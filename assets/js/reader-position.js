/* Preserve one position per history entry, including native fixed scroll panels.
   Never force restoration on a new navigation or after the visitor starts interacting. */
(function(){
  if(window.__aqReaderPosition)return;window.__aqReaderPosition=true;
  var key='aqReaderPositionV7',legacy='aqReaderPositionV6',reloadKey='aqHomeReloadPositionV7',timer=0,restoring=false,stopRestore=null,going=false,refreshing=false,dirty=false,interaction=0;
  var rails=['#dfx .dfx-trk','#dfx .aq-hr-signs','#nowtr .nt-track','.aq-strip'];
  function urlKey(){var u=new URL(location.href);u.searchParams.delete('_r');if(/^\/(?:index\.html)?$/.test(u.pathname)&&/^(#|#home)?$/.test(u.hash))u.hash='';return u.pathname+u.search+u.hash;}
  function panels(){
    // The stable public Home uses document scrolling; its horizontal rails
    // are stored separately. Native routes and legacy panels retain full capture.
    var root=document.documentElement;
    if(root.getAttribute('data-aqr')==='home'&&root.hasAttribute('data-aq-home-stable')&&/^\/(?:index\.html)?$/.test(location.pathname)&&/^(#|#home)?$/.test(location.hash)&&!new URLSearchParams(location.search).has('legacy'))return [];
    return [].slice.call(document.querySelectorAll('section.sec[id],main>section[id]')).filter(function(el){return el.getClientRects().length&&el.clientHeight>0&&el.scrollHeight>el.clientHeight+3&&/auto|scroll/.test(getComputedStyle(el).overflowY);});}
  function capture(){
    var current=history.state;
    if(current!==null&&(typeof current!=='object'||Array.isArray(current)))return;
    var p=panels().map(function(el){return {id:el.id,x:el.scrollLeft,y:el.scrollTop};});
    var h=rails.map(function(selector){var el=document.querySelector(selector);return el?{selector:selector,x:el.scrollLeft}:null;}).filter(Boolean);
    var value={url:urlKey(),x:window.scrollX,y:window.scrollY,panels:p,rails:h};
    try{history.replaceState(Object.assign({},current||{},{[key]:value}),'');}catch(e){}
  }
  function save(){clearTimeout(timer);timer=0;if(!restoring)capture();}
  function queue(){if(restoring||going)return;clearTimeout(timer);timer=setTimeout(save,180);}
  window.addEventListener('scroll',queue,{passive:true});
  document.addEventListener('scroll',queue,{capture:true,passive:true});
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;
    var u=new URL(a.href,location.href);if(u.origin!==location.origin||u.href===location.href)return;
    if(stopRestore)stopRestore(false);save();
  },true);
  window.addEventListener('pagehide',function(){going=true;clearTimeout(timer);if(stopRestore)stopRestore(false);if(!refreshing)capture();});
  document.addEventListener('input',function(e){if(e.target.matches&&e.target.matches('input, textarea, select, [contenteditable=true]'))dirty=true;},true);
  ['pointerdown','touchstart','wheel','keydown'].forEach(function(k){window.addEventListener(k,function(){interaction++;},{capture:true,passive:true});});
  function stored(){
    var s=history.state&&(history.state[key]||history.state[legacy]);
    // A real release reload may replace history.state while the new route boots.
    // Keep a short-lived, tab-local fallback solely for that explicit refresh.
    try{var refresh=JSON.parse(sessionStorage.getItem(reloadKey)||'null');if(refresh&&Date.now()-refresh.at<60000&&refresh.url===urlKey())s=refresh.state;}catch(e){}
    if(!s)return null;
    var k=s.url;try{var u=new URL(k,location.origin);u.searchParams.delete('_r');if(/^\/(?:index\.html)?$/.test(u.pathname)&&/^(#|#home)?$/.test(u.hash))u.hash='';k=u.pathname+u.search+u.hash;}catch(e){}
    if(k!==urlKey())return null;
    if(!s.panels)s=Object.assign({},s,{panels:[],rails:Number.isFinite(s.rail)?[{selector:'#dfx .dfx-trk',x:s.rail}]:[]});
    return s;
  }
  function restore(){
    var s=stored();if(!s)return;
    if(stopRestore)stopRestore(false);
    going=false;restoring=true;clearTimeout(timer);var current=urlKey(),start=performance.now(),done=false,stable=0,previous='',tick=0;
    var root=document.documentElement;root.setAttribute('data-aq-restoring-position','');
    var style=document.createElement('style');style.textContent='html[data-aq-restoring-position],html[data-aq-restoring-position] body,html[data-aq-restoring-position] section.sec{overflow-anchor:none!important;scroll-behavior:auto!important}';document.head.appendChild(style);
    var input=['wheel','touchstart','pointerdown','keydown'];
    function stop(commit){if(done)return;done=true;restoring=false;clearTimeout(tick);input.forEach(function(k){window.removeEventListener(k,user,true);});root.removeAttribute('data-aq-restoring-position');style.remove();stopRestore=null;if(commit){capture();try{var refresh=JSON.parse(sessionStorage.getItem(reloadKey)||'null');if(refresh&&refresh.url===urlKey())sessionStorage.removeItem(reloadKey);}catch(e){}}}
    function user(){stop(true);}
    stopRestore=stop;input.forEach(function(k){window.addEventListener(k,user,{capture:true,passive:true});});
    function apply(){
      if(done||urlKey()!==current){stop(false);return;}
      var scroll=document.scrollingElement,ready=!!scroll,metrics=[];
      if(scroll){ready=ready&&scroll.scrollHeight-scroll.clientHeight>=s.y-2;metrics.push(scroll.scrollHeight);if(Math.abs(window.scrollY-s.y)>1||Math.abs(window.scrollX-s.x)>1)window.scrollTo({left:s.x||0,top:s.y||0,behavior:'instant'});}
      (s.panels||[]).forEach(function(v){var el=document.getElementById(v.id);if(!el){ready=false;return;}ready=ready&&el.scrollHeight-el.clientHeight>=v.y-2;metrics.push(el.scrollHeight);if(Math.abs(el.scrollTop-v.y)>1||Math.abs(el.scrollLeft-v.x)>1)el.scrollTo({left:v.x||0,top:v.y||0,behavior:'instant'});});
      (s.rails||[]).forEach(function(v){var el=document.querySelector(v.selector);if(el){if(Math.abs(el.scrollLeft-v.x)>1)el.scrollLeft=v.x;}else ready=false;});
      var fingerprint=metrics.join('|');stable=fingerprint===previous&&ready?stable+1:0;previous=fingerprint;
      var elapsed=performance.now()-start;
      // A late forecast/header/image mount may move the scroll offset again. Reapply
      // for a short stable window, but never fight a real touch or scroll gesture.
      if((elapsed>=1500&&stable>=4&&document.readyState==='complete')||elapsed>=4500){stop(true);return;}
      tick=setTimeout(apply,160);
    }
    requestAnimationFrame(apply);
  }
  function checkHomeBuild(){
    // Only an actual back/forward-cache restoration needs this check. Do not
    // reload a form, an actively used page, or the same build twice.
    var current=document.documentElement.getAttribute('data-aq-home-build');
    if(!current||!/^\/(?:index\.html)?$/.test(location.pathname)||!/^(#|#home)?$/.test(location.hash)||new URLSearchParams(location.search).has('legacy'))return;
    var started=interaction,marker='aq-home-last-back-refresh';
    fetch('/assets/data/home-build.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(data){
      if(!data||typeof data.build!=='string')return;
      if(data.build===current){try{sessionStorage.removeItem(marker);}catch(e){}return;}
      if(dirty||interaction!==started||document.hidden||[].slice.call(document.querySelectorAll('dialog[open],[aria-modal="true"]:not([hidden])')).some(function(el){return el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden';}))return;
      try{if(sessionStorage.getItem(marker)===data.build)return;sessionStorage.setItem(marker,data.build);}catch(e){return;}
      var pending=restoring;if(stopRestore)stopRestore(false);if(!pending)capture();var saved=stored();try{if(saved)sessionStorage.setItem(reloadKey,JSON.stringify({url:urlKey(),at:Date.now(),state:saved}));}catch(e){}refreshing=true;location.reload();
    }).catch(function(){});
  }
  function onShow(e){going=false;var n=performance.getEntriesByType('navigation')[0];var release=false;try{var p=JSON.parse(sessionStorage.getItem(reloadKey)||'null');release=!!(p&&p.url===urlKey()&&Date.now()-p.at<60000);}catch(e){}if(e.persisted||release||n&&(n.type==='back_forward'||n.type==='reload'))restore();if(e.persisted)checkHomeBuild();}
  window.addEventListener('pageshow',onShow);
  window.addEventListener('popstate',function(){if(stored())restore();});
  if(document.readyState==='complete')onShow({persisted:false});
})();
