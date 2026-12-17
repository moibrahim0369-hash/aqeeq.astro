
(() => {
  'use strict';
  const signs = ["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"];
  const daily = '/daily-horoscope/';
  const view = 'zodiac-traits';
  const pathname = location.pathname;
  function link(sign) {
    return daily + '?view=' + view + (signs.includes(sign) ? '&trait-sign=' + sign : '') + '#signs';
  }
  function legacy(path, hash) {
    if (hash === '#sign-traits' && ['/', '/index.html', daily, '/daily-horoscope'].includes(path)) return link();
    if (path === '/signs.html' && hash.startsWith('#signs/') && signs.includes(hash.slice(7))) return link(hash.slice(7));
    return '';
  }
  const moved = legacy(pathname, location.hash);
  if (moved) { location.replace(moved); return; }
  addEventListener('hashchange', () => {
    const next = legacy(pathname, location.hash);
    if (next) location.replace(next);
  });
  document.addEventListener('click', event => {
    const a = event.target.closest?.('a[href]');
    if (!a || a.origin !== location.origin) return;
    const next = legacy(a.pathname, a.hash);
    if (!next) return;
    a.href = next;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    location.assign(next);
  }, true);
  const args = new URLSearchParams(location.search);
  if (pathname !== daily) return;
  if (args.get('view') !== view) {
    try { sessionStorage.removeItem('aq-signs-page'); } catch (_) {}
    return;
  }
  if (location.hash !== '#signs') history.replaceState(history.state,'',location.pathname+location.search+'#signs');
  const sign = signs.indexOf(args.get('trait-sign'));
  try { if (sign >= 0) localStorage.setItem('aq-sky-sign',String(sign)); } catch (_) {}
  // Use the exact same mode setter and original reading UI as the site's existing shortcut.
  try { sessionStorage.setItem('aq-signs-page','traits'); } catch (_) {}
  function start() {
    const button = document.querySelector('#sg-cur [data-sgtab="traits"]');
    if (!button) return false;
    if (button.getAttribute('aria-selected') !== 'true') button.click();
    const banner = document.querySelector('#signs .center h2');
    if (banner) banner.textContent = 'شخصية وصفات البرج';
    const root = document.querySelector('#signs');
    if (root) root.setAttribute('data-sp','traits');
    return true;
  }
  document.addEventListener('DOMContentLoaded', () => {
    if (start()) return;
    const observer = new MutationObserver(() => { if (start()) observer.disconnect(); });
    observer.observe(document.body,{childList:true,subtree:true});
    setTimeout(() => observer.disconnect(),4000);
  }, {once:true});
  document.addEventListener('click', event => {
    const choice = event.target.closest?.('#picker .sg-pick');
    if (!choice) return;
    if (document.querySelector('#signs')?.getAttribute('data-mode') !== 'traits') return;
    const n = Array.prototype.indexOf.call(document.querySelectorAll('#picker .sg-pick'),choice);
    if (n >= 0 && signs[n]) history.replaceState(history.state,'',link(signs[n]));
  });
})();
