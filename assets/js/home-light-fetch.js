/* Do not fetch hidden readings or the full article catalog on the home screen.
   Preserve the original fetch/auth path; release its exact requests when needed. */
(function(){
  if(!/^\/(?:index\.html)?$/.test(location.pathname))return;
  var original=window.fetch;if(!original||window.__aqLightFetch)return;window.__aqLightFetch=1;
  function home(){return /^(#|#home)?$/.test(location.hash);}
  var queues={catalog:[],sky:[],signs:[],charts:[]},opened={},running={};
  function flush(kind){
    if(opened[kind])return running[kind]||Promise.resolve();
    opened[kind]=true;
    running[kind]=Promise.allSettled(queues[kind].splice(0).map(function(job){return job();})).then(function(){return new Promise(function(ok){setTimeout(ok,0);});});
    return running[kind];
  }
  function all(){Object.keys(queues).forEach(flush);}
  function type(u){
    var p=String(u||'').split(/[?#]/)[0];
    if(/(^|\/)featured-content\.json$/.test(p))return 'catalog';
    if(/(^|\/)data\/sky-sign-reads\//.test(p))return 'signs';
    if(/(^|\/)data\/(?:sky-readings|sky-live|sky-layer2)\//.test(p))return 'sky';
    if(/(^|\/)data\/(?:interpretations|vedic|western|matrix|patterns|name|synastry|vedic-patterns)\//.test(p))return 'charts';
    return '';
  }
  function route(){if(!home())all();}
  function interaction(e){
    var el=e.target;if(!el||!el.closest)return;
    if(!home()){all();return;}
    var a=el.closest('a[href]');
    if(a){var dest=new URL(a.href,location.href);if(dest.origin===location.origin&&dest.pathname===location.pathname&&dest.search===location.search&&dest.hash&&dest.hash!=='#home'&&dest.hash!=='#')all();}
    // Search and notifications need article data; no other header click starts it.
    if(el.closest('.aq-strip-search,[data-aqh-search],#aq-bell,[data-aqn-notif],.aqh-layer--search'))flush('catalog');
    // Detailed home transit/daily reading uses real sky texts, not natal interpretations.
    if(el.closest('#nowtr .nt-card'))flush('signs');
    if(el.closest('[data-home-main-cta],.dfx-highlight,.dfx-daily,[data-aq-reading],.aq-z-read'))flush('sky');
    if(el.closest('#aq-you-item,.aqh-foryou'))flush('charts');
  }
  window.addEventListener('hashchange',route,true);
  window.addEventListener('popstate',route,true);
  window.addEventListener('click',interaction,true);
  window.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' ')interaction(e);},true);
  // A direct initial legacy route uses its normal network behavior.
  route();
  window.fetch=function(u,o){
    var input=typeof u==='string'?u:u&&u.url,kind=type(input);
    if(!kind||!home()||opened[kind])return original.apply(this,arguments);
    var args=arguments,self=this;
    return new Promise(function(resolve,reject){queues[kind].push(function(){return original.apply(self,args).then(resolve,reject);});});
  };
  window.AqHomeDemand={release:flush};
})();
