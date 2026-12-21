
(() => {
  'use strict';
  const signs = ["aries","taurus","gemini","cancer","leo","virgo","libra","scorpio","sagittarius","capricorn","aquarius","pisces"];
  const daily = '/daily-horoscope/';
  const view = 'zodiac-traits';
  const pathname = location.pathname;
  const standalone = document.querySelector('meta[name="aq-traits-sign"]')?.content;
  function link(sign) {
    if (signs.includes(standalone) && signs.includes(sign)) return '/signs/' + sign + '/#signs';
    return '/zodiac-traits/';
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
  if (/^\/zodiac-traits(?:\/(?:index\.html)?)?$/.test(pathname)) {
    const mountDirectoryFooter = async () => {
      const guide = document.querySelector('#signs > .aq-tp-guide');
      const old = document.querySelector('body > footer.foot');
      if (!guide || !old || document.getElementById('site-footer')) return;
      try {
        const response = await fetch('/assets/partials/live-sky-site-footer.html',{credentials:'same-origin'});
        if (!response.ok) return;
        const template = document.createElement('template');
        template.innerHTML = await response.text();
        const footer = template.content.querySelector('footer#site-footer.aq-home-footer');
        if (!footer) return;
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = '/assets/css/home-footer-directory.css?v=6';
        css.addEventListener('load', () => {
          if (document.getElementById('site-footer')) return;
          for (const id of ['share-site','install-app']) {
            const previous = old.querySelector('#'+id), next = footer.querySelector('#'+id);
            if (!next) continue;
            if (!previous) { next.remove(); continue; }
            next.id = 'traits-'+id;
            const sync = () => { next.hidden = previous.hidden; };
            sync();
            next.addEventListener('click',() => previous.click());
            new MutationObserver(sync).observe(previous,{attributes:true,attributeFilter:['hidden']});
          }
          const slot = document.createElement('div');
          slot.className = 'aq-tp-footer-slot';
          footer.style.setProperty('display','block','important');
          slot.append(footer);
          const panel = guide.parentElement;
          panel.append(slot);
          new MutationObserver(() => {
            if (slot.parentElement === panel && panel.lastElementChild !== slot) panel.append(slot);
          }).observe(panel,{childList:true});
          document.body.classList.add('aq-tp-footer-ready');
          const news = document.createElement('script');
          news.src = '/assets/js/home-footer-newsletter.js?v=1';
          document.head.append(news);
        },{once:true});
        document.head.append(css);
      } catch { /* Keep the legacy footer if the shared footer is unavailable. */ }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mountDirectoryFooter,{once:true});
    else mountDirectoryFooter();
    return;
  }
  const args = new URLSearchParams(location.search);
  if (pathname !== daily && !signs.includes(standalone)) return;
  if (args.get('view') !== view && !signs.includes(standalone)) {
    try { sessionStorage.removeItem('aq-signs-page'); } catch (_) {}
    return;
  }
  if (location.hash !== '#signs') history.replaceState(history.state,'',location.pathname+location.search+'#signs');
  const sign = signs.indexOf(standalone || args.get('trait-sign'));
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
    if (n >= 0 && signs[n]) {
      if (standalone && signs[n] !== standalone) location.assign(link(signs[n]));
      else if (!standalone) history.replaceState(history.state,'',link(signs[n]));
    }
  });
  if (!standalone) return;
  const initialSection = args.get('section');
  document.addEventListener('toggle', e => {
    const row = e.target;
    if (!row.matches?.('.aq-tp-fold')) return;
    const url = new URL(location.href);
    const key = row.id.slice(6);
    if (row.open) {
      // Only one long reading stays expanded on a phone.
      for (const other of document.querySelectorAll('.aq-tp-fold[open]')) {
        if (other !== row) other.open = false;
      }
      url.searchParams.set('section', key);
    } else if (url.searchParams.get('section') === key) {
      url.searchParams.delete('section');
    }
    if (url.href !== location.href) history.replaceState(history.state,'',url);
  }, true);
  if (initialSection && /^[a-z-]+$/.test(initialSection)) {
    document.addEventListener('DOMContentLoaded', () => {
      const row = document.getElementById('trait-' + initialSection);
      if (row?.open) {
        const toSection = () => row.scrollIntoView({block:'start',behavior:'instant'});
        if (document.readyState === 'complete') requestAnimationFrame(toSection);
        else window.addEventListener('load',() => requestAnimationFrame(toSection),{once:true});
      }
    }, {once:true});
  }
})();