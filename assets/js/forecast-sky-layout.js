/* Page furniture only; no changes to forecasts, period selection, or reading dialogs. */
(() => {
  'use strict';
  if (!/^\/daily-horoscope(?:\/(?:index\.html)?)?$/.test(location.pathname)) return;
  if (new URLSearchParams(location.search).get('view') === 'zodiac-traits') return;
  const section = document.querySelector('#signs[data-aq-horoscope-page]');
  if (!section || document.body.classList.contains('aq-forecast-sky-layout')) return;
  document.body.classList.add('aq-forecast-sky-layout');

  const header = document.querySelector('body > header.aqh-header');
  if (header && 'ResizeObserver' in window) {
    const clearance = () => section.style.setProperty(
      '--aq-forecast-header-bottom', Math.ceil(header.getBoundingClientRect().bottom + 8) + 'px'
    );
    new ResizeObserver(clearance).observe(header);
    clearance();
  }

  async function mountFooter() {
    const old = document.querySelector('body > footer.foot');
    if (!old || document.getElementById('site-footer')) return;
    try {
      const response = await fetch('/assets/partials/live-sky-site-footer.html', {credentials:'same-origin'});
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
        for (const id of ['share-site', 'install-app']) {
          const previous = old.querySelector('#' + id);
          const next = footer.querySelector('#' + id);
          if (!next) continue;
          if (!previous) { next.remove(); continue; }
          next.id = 'forecast-' + id;
          next.hidden = previous.hidden;
          next.addEventListener('click', () => previous.click());
          new MutationObserver(() => { next.hidden = previous.hidden; }).observe(previous,{attributes:true,attributeFilter:['hidden']});
        }
        const slot = document.createElement('div');
        slot.className = 'aq-forecast-footer-slot';
        // Existing section rules otherwise hide internal footers.
        footer.style.setProperty('display','block','important');
        slot.append(footer);
        section.append(slot);
        document.body.classList.add('aq-forecast-sky-footer-ready');
        const news = document.createElement('script');
        news.src = '/assets/js/home-footer-newsletter.js?v=1';
        document.head.append(news);
      }, {once:true});
      document.head.append(css);
    } catch { /* Preserve the existing footer on a failed request. */ }
  }
  mountFooter();
})();
