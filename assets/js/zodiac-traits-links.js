
(() => {
  const hub = '/zodiac-traits/';
  const slugs = /^(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)$/;
  function target(path, hash) {
    if ((path === '/' || path === '/index.html' || /^\/daily-horoscope\/?$/.test(path)) && hash === '#sign-traits') return hub;
    if (path === '/signs.html' && hash.startsWith('#signs/')) {
      const id = hash.slice(7);
      if (slugs.test(id)) return '/signs/' + id + '/';
    }
    return '';
  }
  function migrate() {
    const next = target(location.pathname, location.hash);
    if (next) location.replace(next);
  }
  migrate();
  addEventListener('hashchange', migrate);
  document.addEventListener('click', function (event) {
    const a = event.target.closest && event.target.closest('a[href]');
    if (!a || a.origin !== location.origin) return;
    const next = target(a.pathname, a.hash);
    if (!next) return;
    a.setAttribute('href',next);
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(next);
  }, true);
})();
