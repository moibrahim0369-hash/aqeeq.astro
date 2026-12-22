/* Exact existing forecast ingress scans, isolated from the main thread. */
self.window=self;
importScripts('/astronomy.min.js?v=sha256-d1b3ab4b86aa409f','/assets/js/astro-engine.js?v=sha256-234476ec6b12a24d');
(function(){
'use strict';
  const signAt = (key, ms) => Math.floor(Astro.lonOf(key, Astro.jdFromMs(ms) + Astro.deltaT(Astro.yearOf(Astro.jdFromMs(ms))) / 86400) / 30);
  const HORIZON = { moon: 4, sun: 35, mercury: 130, venus: 150, mars: 330, jupiter: 480, saturn: 1100, uranus: 3000, neptune: 6000, pluto: 9500 };
  const _ingMemo = {};
  function nextIngress(key, ms) {
    const dk = key + ':' + Math.floor(ms / 864e5);
    if (dk in _ingMemo) return _ingMemo[dk];
    return (_ingMemo[dk] = _nextIngressRaw(key, ms));
  }
  function _nextIngressRaw(key, ms) {
    const step = key === "moon" ? 0.125 : 1, s0 = signAt(key, ms);
    let t = ms;
    for (let i = 0; i * step <= HORIZON[key]; i++) {
      const t2 = t + step * 864e5;
      if (signAt(key, t2) !== s0) {
        let a = t, b = t2;
        for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (signAt(key, m) === s0) a = m; else b = m; }
        return { ms: b, sign: signAt(key, b) };
      }
      t = t2;
    }
    return null;
  }
  const _prvMemo = {};
  function prevIngress(key, ms) {
    const dk = key + ":" + Math.floor(ms / 864e5);
    if (dk in _prvMemo) return _prvMemo[dk];
    const step = key === "moon" ? 0.125 : ({ uranus: 5, neptune: 5, pluto: 5, saturn: 2, jupiter: 2 }[key] || 1), s0 = signAt(key, ms);
    let t = ms, res = null;
    for (let i = 0; i * step <= HORIZON[key]; i++) {
      const t2 = t - step * 864e5;
      if (signAt(key, t2) !== s0) {
        let a = t2, b = t;
        for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (signAt(key, m) === s0) b = m; else a = m; }
        res = b; break;
      }
      t = t2;
    }
    return (_prvMemo[dk] = res);
  }

self.onmessage=function(e){
 const {id,ms}=e.data;
 try {
  if(!Number.isFinite(ms))throw Error('invalid forecast instant');
  const next={},prev={};
  for(const key of Object.keys(HORIZON)){next[key]=nextIngress(key,ms);prev[key]=prevIngress(key,ms);}
  self.postMessage({id,ms,next,prev});
 }catch(err){self.postMessage({id,error:String(err)});}
};
})();
