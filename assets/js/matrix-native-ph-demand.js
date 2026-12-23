/* Matrix native routes: defer unrelated planet-in-house text, preserving the
   exact protected fetch shim and the PH loader's placeholders/auth lifecycle. */
(function(){
  'use strict';
  if (!/^\/destiny-matrix(?:-child|-compatibility)?\/$/.test(location.pathname)) return;
  var previous = window.fetch, pending = [], opened = false;
  if (typeof previous !== 'function') return;
  function matrixMode() {
    var hash = (location.hash || (window.AqNativeRoute && window.AqNativeRoute.hash) || '').replace(/^#/, '').split(/[/?]/)[0];
    return /^(matrix|matrix-child|matrix-compat)$/.test(hash);
  }
  function isPH(input) {
    try {
      var raw = typeof input === 'string' ? input : input && (input.url || String(input));
      var url = new URL(raw, document.baseURI);
      return url.origin === location.origin && url.pathname === '/assets/data/sky-readings/ph.json';
    } catch (_) { return false; }
  }
  function release() {
    if (matrixMode() || opened) return;
    opened = true;
    pending.splice(0).forEach(function(job){job();});
    window.removeEventListener('hashchange', release, true);
    window.removeEventListener('popstate', release, true);
    if (window.fetch === gate) window.fetch = previous;
  }
  function gate(input) {
    if (opened || !matrixMode() || !isPH(input)) return previous.apply(this, arguments);
    var self=this,args=arguments;
    return new Promise(function(resolve,reject){
      pending.push(function(){Promise.resolve().then(function(){return previous.apply(self,args);}).then(resolve,reject);});
    });
  }
  if (!matrixMode()) return;
  window.fetch = gate;
  window.addEventListener('hashchange', release, true);
  window.addEventListener('popstate', release, true);
})();
