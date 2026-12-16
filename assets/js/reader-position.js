(function(){
  var key='aqReaderPositionV6';
  function save(){
    var curr=history.state;
    if(curr!==null&&(typeof curr!=='object'||Array.isArray(curr)))return;
    try{history.replaceState(Object.assign({},curr||{},{
      [key]:{url:location.pathname+location.search+location.hash,y:window.scrollY,x:window.scrollX,rail:document.querySelector('#dfx .dfx-trk')?.scrollLeft ?? null}
    }), '');}catch(e){}
  }
  window.addEventListener('pagehide',save);
  window.addEventListener('pageshow',function(event){
    if(event.persisted)return; // A cached page keeps its exact scroll and open panels.
    var n=performance.getEntriesByType('navigation')[0];
    var state=history.state && history.state[key];
    if(!n||n.type!=='back_forward'||!state||state.url!==location.pathname+location.search+location.hash||state.y<=0)return;
    var active=true, deadline=performance.now()+2200;
    var opts={capture:true,passive:true};
    function stop(){active=false;['wheel','touchstart','pointerdown','keydown'].forEach(function(k){window.removeEventListener(k,stop,true);});}
    ['wheel','touchstart','pointerdown','keydown'].forEach(function(k){window.addEventListener(k,stop,opts);});
    function apply(now){
      if(!active)return;
      var root=document.scrollingElement, rail=document.querySelector('#dfx .dfx-trk');
      if(root&&((root.scrollHeight-root.clientHeight>=state.y-2&&(state.rail===null||rail))||now>=deadline)){
        if(rail&&Number.isFinite(state.rail))rail.scrollLeft=state.rail;
        window.scrollTo({left:state.x,top:state.y,behavior:'instant'});stop();
      }else requestAnimationFrame(apply);
    }
    requestAnimationFrame(apply);
  });
})();
