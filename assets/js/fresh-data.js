/* Data freshness: JSON data/text files are always revalidated with the server (a cheap 304 when unchanged),
   so a text pushed to main shows up without waiting for the browser cache to expire.
   If the network is down, the cached copy is used instead, so nothing breaks offline. */
(function () {
  if (typeof window === 'undefined' || !window.fetch || window.__aqFreshData) return;
  window.__aqFreshData = 1;
  var orig = window.fetch.bind(window);
  var re = /\.json(?:$|[?#])/i;
  window.fetch = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = (init && init.method) || (input && input.method) || 'GET';
      var u = new URL(url, location.href);
      if (u.origin === location.origin && re.test(u.pathname + u.search) && String(method).toUpperCase() === 'GET' && !(init && init.cache)) {
        var fresh = Object.assign({}, init || {}, { cache: 'no-cache' });
        return orig(input, fresh).catch(function () { return orig(input, Object.assign({}, init || {}, { cache: 'force-cache' })); });
      }
    } catch (e) {}
    return orig(input, init);
  };
})();
