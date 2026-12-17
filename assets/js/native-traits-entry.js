
(() => {
  'use strict';
  const signs = new Set(["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"]);
  const directory = '/zodiac-traits/';
  const daily = '/daily-horoscope/';
  function signPath(sign) { return signs.has(sign) ? '/signs/' + sign + '/' : directory; }
  function legacy(path, hash) {
    if (hash === '#sign-traits' && ['/', '/index.html', daily, '/daily-horoscope'].includes(path)) return directory;
    if (path === '/signs.html' && hash.startsWith('#signs/') && signs.has(hash.slice(7))) return signPath(hash.slice(7));
    return '';
  }
  const args = new URLSearchParams(location.search);
  const oldMode = [daily,'/daily-horoscope'].includes(location.pathname) && args.get('view') === 'zodiac-traits';
  const moved = oldMode ? signPath(args.get('trait-sign')) : legacy(location.pathname, location.hash);
  if (moved) { location.replace(moved); return; }
  if ([daily, '/daily-horoscope'].includes(location.pathname)) {
    try { sessionStorage.removeItem('aq-signs-page'); } catch (_) {}
  }
  addEventListener('hashchange', () => {
    const next = legacy(location.pathname, location.hash);
    if (next) location.replace(next);
  });
  document.addEventListener('click', event => {
    const a = event.target.closest?.('a[href]');
    if (!a || a.origin !== location.origin) return;
    const target = new URL(a.href);
    const old = [daily,'/daily-horoscope'].includes(target.pathname) && target.searchParams.get('view') === 'zodiac-traits';
    const next = old ? signPath(target.searchParams.get('trait-sign')) : legacy(a.pathname, a.hash);
    if (!next) return;
    a.href = next;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(next);
  }, true);
})();
