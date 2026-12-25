/* Shared footer and existing-guide styling for verified public page families. */
(() => {
  'use strict';
  if (window.__aqSiteFooterRollout || window.top !== window) return;
  window.__aqSiteFooterRollout = true;
  const path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/');
  const explicitStatic = document.currentScript?.hasAttribute('data-aq-footer-static');
  const extraPublicPage = explicitStatic && document.currentScript?.hasAttribute('data-aq-public-standalone') &&
    (path === '/invest/' || path === '/forecast-reading/');
  const sign = '[a-z]+';
  const signs = new RegExp('^/signs/'+sign+'/$');
  const forecasts = new RegExp('^/signs/'+sign+'/(today|week|month|year)/$');
  const event = new RegExp('^/signs/'+sign+'/events/(?:[0-9]{4}-[0-9]{2}-[0-9]{2}/[a-z0-9-]+/)?$');
  const native = {
    'natal-chart':'chart',
    'karmic-tail':'karmic',
    'vedic-year-2027':'year2027',
    'life-path':'lifepath',
    'destiny-matrix':'matrix',
    'vedic-chart':'astro-maps',
    'saju':'saju',
    'nine-star-ki':'kigaku',
    'zi-wei-dou-shu':'ziwei',
    'destiny-matrix-child':'matrix-child',
    'destiny-matrix-compatibility':'matrix-compat',
    'life-path-compatibility':'lifepath-compat',
    'solar-return':'astro-maps',
    'lunar-return':'astro-maps',
    'vedic-d1-rashi':'astro-maps',
    'vedic-d9-navamsa':'astro-maps',
    'vedic-dasha':'astro-maps',
    'vedic-ashtakavarga':'astro-maps',
    'vedic-d10-dashamsha':'astro-maps',
    'vedic-d11-ekadashamsha':'astro-maps',
    'vedic-d12-dvadashamsha':'astro-maps',
    'vedic-d16-shodashamsha':'astro-maps',
    'vedic-d2-hora':'astro-maps',
    'vedic-d20-vimshamsha':'astro-maps',
    'vedic-d24-siddhamsha':'astro-maps',
    'vedic-d27-bhamsha':'astro-maps',
    'vedic-d3-drekkana':'astro-maps',
    'vedic-d30-trimshamsha':'astro-maps',
    'vedic-d4-chaturthamsha':'astro-maps',
    'vedic-d40-khavedamsha':'astro-maps',
    'vedic-d45-akshavedamsha':'astro-maps',
    'vedic-d5-panchamsha':'astro-maps',
    'vedic-d6-shashthamsha':'astro-maps',
    'vedic-d60-shashtiamsha':'astro-maps',
    'vedic-d7-saptamsha':'astro-maps',
    'vedic-d8-ashtamsha':'astro-maps',
    'vedic-moon-chart':'astro-maps',
    'vedic-nakshatra':'astro-maps',
    'vedic-pratyantar':'astro-maps',
    'vedic-sade-sati':'astro-maps',
    'vedic-shadbala':'astro-maps',
    'vedic-sun-chart':'astro-maps',
    'vedic-varshaphala':'astro-maps',
    'synastry':'compat',
    'planetary-returns':'astro-maps',
    'secondary-progressions':'astro-maps',
    'solar-arc':'astro-maps',
    'draconic-chart':'astro-maps',
    'annual-profections':'astro-maps',
    'eclipses':'astro-maps',
    'lunar-nodes':'astro-maps',
    'vedic-marriage-match':'vedic-match',
    'gene-keys':'gk',
    'tree-of-life':'tol',
    'composite-chart':'compat',
    'name-numerology':'lifepath',
    'vedic-varga-charts':'astro-maps',
    'astrological-transit':'astro-maps',
    'annual-return':'astro-maps'
  };
  const slug = path.split('/')[1];
  const nativeId = path === '/'+slug+'/' && Object.prototype.hasOwnProperty.call(native,slug) ? native[slug] : '';
  // These calculators expose additional panels through hash-based tabs.
  // Each panel keeps its own existing explanation; only the shared footer moves.
  const matrixSections = {
    matrix:'destiny-matrix', 'matrix-compat':'destiny-matrix-compatibility',
    'matrix-child':'destiny-matrix-child'
  };
  const mapSections = {
    lifepath:'life-path', 'lifepath-compat':'life-path-compatibility',
    compat:'synastry', 'vedic-match':'vedic-marriage-match'
  };
  const matrixFamily = Object.values(matrixSections).includes(slug);
  const tabSections = matrixFamily ? matrixSections : mapSections;
  const tabbed = !!nativeId && (matrixFamily || Object.values(mapSections).includes(slug) || slug === 'composite-chart');
  const tabId = () => location.hash.slice(1).split('/')[0] || nativeId;
  const tabGuide = (id) => {
    const owner = document.getElementById(id);
    const name = id === nativeId && slug === 'composite-chart' ? 'composite' : tabSections[id];
    if (!owner || !name) return null;
    const guide = owner.querySelector('.aq-editorial-guide[aria-labelledby="aq-editorial-'+name+'"]');
    return guide?.closest('section.sec') === owner ? guide : null;
  };
  const article = /^\/articles\/[a-z0-9-]+\/$/.test(path);
  const library = /^\/library\/(?:[a-z0-9-]+\/)?$/.test(path);
  const signTraits = signs.test(path), forecast = forecasts.test(path);
  const staticReading = /^\/transits\/(?:[a-z0-9-]+\/)?$/.test(path) || event.test(path) || path === '/signs/forecast-events/';
  const standalone = ['/today/','/all-pages/','/signs/','/vedic-maps/','/relationships/','/planets/'].includes(path);
  const params = new URLSearchParams(location.search);
  if (!(nativeId || article || library || signTraits || forecast || staticReading || standalone || explicitStatic)) return;
  if (['print','pdf','embed','download','checkout','payment','result'].some(key => params.has(key))) return;
  const get = (sel, root=document) => root.querySelector(sel);
  const pageStyles = '/assets/css/public-guide-footer.css?v=1';
  const footerStyles = '/assets/css/home-footer-directory.css?v=6';

  function stylesheet(href, first=false) {
    return new Promise((resolve,reject) => {
      const previous = get('link[rel="stylesheet"][href="'+href+'"]');
      if (previous?.sheet) { resolve(); return; }
      const link = previous || document.createElement('link');
      link.rel = 'stylesheet'; link.href = href;
      link.addEventListener('load',resolve,{once:true});
      link.addEventListener('error',reject,{once:true});
      if (!previous) (first ? document.head.prepend(link) : document.head.append(link));
    });
  }

  function findTarget() {
    if (extraPublicPage && path === '/invest/') return get('#aqv > .aqv-in');
    // The reader replaces #fc-reader-body after loading richer article data.
    if (article) return get('#featured-reader > .fc-wrap');
    if (library) return get('main#libRoot');
    if (tabbed && Object.hasOwn(tabSections,tabId()) && tabGuide(tabId())) return document.getElementById(tabId());
    if (nativeId) return document.getElementById(nativeId) || (slug === 'life-path-compatibility' && get('#lpcompat'));
    if (signTraits) return get('main#signs') || get('section#signs');
    if (forecast) return get('main#signs.sgt-main');
    if (staticReading) return get('main.aq-public-transit, main.aq-event-main') || get('main');
    return get('body > main') || get('main');
  }

  function markGuide(target) {
    const pathGuide = get('.aq-editorial-guide[aria-labelledby="aq-editorial-'+slug+'"]',target);
    let guide;
    if (nativeId) {
      const matchingTabGuide = tabbed && tabGuide(target.id);
      if (matchingTabGuide) {
        // Matrix's short introduction wraps the original long article.
        const wrapper = matchingTabGuide.closest('.mx-route-guide');
        if (wrapper && wrapper.closest('section.sec') === target) wrapper.classList.add('aq-sf-page-guide','aq-sf-tab-intro');
        matchingTabGuide.classList.add('aq-sf-page-guide');
        return true;
      }
      guide = pathGuide ||
        (slug === 'vedic-year-2027' && get('article#aq-editorial-vedic-year-2027',target)) ||
        (slug === 'natal-chart' && get('article.nr-guide',target)) ||
        (slug.startsWith('vedic-') && get('#aq-vedic-specialized-slot > .aq-vedic-specialized, .aq-vedic-ed-wrap > article',target)) ||
        get('.aq-native-context > .aq-editorial-guide',target);
      // Avoid the hidden SEO copies from other tools in the native multi-panel shell.
      if (guide && guide.closest('section.sec') !== target && target.matches('section.sec')) return;
    } else if (forecast) guide = get('.sgt-guide',target);
    else if (staticReading) guide = get('#aq-transit-search-guide',target);
    else if (explicitStatic) guide = get('[data-aq-existing-guide]',target);
    else if (standalone) guide = get('article.aq-editorial-guide,.aq-native-context section',target);
    if (!guide || guide.closest('dialog')) return false;
    if (!guide.classList.contains('aq-sf-page-guide')) guide.classList.add('aq-sf-page-guide');
    return true;
  }

  function orderNativeGuides(target) {
    for (const guide of target.querySelectorAll('.aqpg-guide')) {
      if (guide.closest('dialog,[inert]')) continue;
      const heading = get(':scope > h1, :scope > h2',guide);
      const details = get(':scope > .aqpg-details',guide);
      if (!heading || !details || !(details.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      const lead = heading.nextElementSibling;
      const after = lead && lead.matches('p:not(.aq-ed-kicker)') ? lead : heading;
      after.after(details);
    }
  }
  function redirectMissingTab() {
    const id = tabId();
    if (matrixFamily || id === nativeId || !Object.hasOwn(mapSections,id) ||
        tabGuide(id) || !document.getElementById(id)) return false;
    // Legacy direct fragments still reach their own guide. Do not forward
    // query strings (which can contain selections specific to the old tool).
    location.replace('/'+mapSections[id]+'/#'+id);
    return true;
  }
  async function start() {
    const canonical = get('link[rel="canonical"]');
    if (get('meta[http-equiv="refresh" i]')) return;
    if (!extraPublicPage) {
      if (!canonical || /noindex/i.test(get('meta[name="robots"]')?.content || '')) return;
      try {
        const c = new URL(canonical.href);
        if (c.origin !== 'https://aqeeqastro.com' || c.pathname.replace(/\/?$/,'/') !== path) return;
      } catch { return; }
    }
    if (tabbed && redirectMissingTab()) return;
    if (get('#site-footer')) return;
    const target = findTarget();
    if (!target) return;
    if (nativeId) {
      target.setAttribute('data-aq-sf-native-guide','');
      stylesheet('/assets/css/native-guide-footer.css?v=3',true).catch(() => {});
      orderNativeGuides(target);
      new MutationObserver(records => {
        if (records.some(r => r.target.matches?.('.aqpg-guide') || [...r.addedNodes].some(n => n.matches?.('.aqpg-guide')))) {
          orderNativeGuides(target);
        }
      }).observe(target,{childList:true,subtree:true});
    }
    if (tabbed) {
      // On older shells, a hash shortcut can point to a second calculator
      // without its authored guide. Use that calculator's existing public URL.
      // Leave the Matrix mode switch and its in-place forms/history alone.
      for (const control of document.querySelectorAll('.aq-section-pill[href^="#"]')) {
        const owner = control.closest('section.sec');
        const id = control.getAttribute('href').slice(1);
        if (!owner || !Object.hasOwn(mapSections,owner.id) || !Object.hasOwn(mapSections,id)) continue;
        if (id !== nativeId && !tabGuide(id)) control.href = '/'+mapSections[id]+'/';
      }
    }
    const copyrightOnly = explicitStatic && get('body > footer:not([class]):not([id])');
    const old = get('body > footer.foot') || (copyrightOnly && /^©/.test(copyrightOnly.textContent.trim()) && !get('a,button,form',copyrightOnly) ? copyrightOnly : null);
    try {
      const [response] = await Promise.all([fetch('/assets/partials/live-sky-site-footer.html',{credentials:'same-origin'}),stylesheet(pageStyles),stylesheet(footerStyles)]);
      if (!response.ok) return;
      const fragment = document.createElement('template');
      fragment.innerHTML = await response.text();
      const footer = get('footer#site-footer.aq-home-footer',fragment.content);
      if (!footer || get('#site-footer') || !target.isConnected) return;
      for (const id of ['share-site','install-app']) {
        const previous = old && get('#'+id,old), control = get('#'+id,footer);
        if (!control) continue;
        if (!previous) { control.remove(); continue; }
        control.id = 'public-footer-'+id;
        const sync = () => { control.hidden = previous.hidden; };
        sync();
        control.addEventListener('click',() => previous.click());
        new MutationObserver(sync).observe(previous,{attributes:true,attributeFilter:['hidden']});
      }
      const slot = document.createElement('div');
      slot.className = 'aq-sf-footer-slot';
      if (nativeId && target.matches('section.sec')) slot.classList.add('aq-sf-native-slot');
      slot.append(footer);
      // Some period and Vedic guides render after the route is initialized.
      // Bounded retries avoid coupling the footer to the chart's render cycle.
      if (!markGuide(target) && (nativeId || forecast)) {
        let remaining = 8;
        const tryGuide = () => {
          if (target.isConnected && !markGuide(target) && --remaining) setTimeout(tryGuide,650);
        };
        setTimeout(tryGuide,650);
      }
      if (article) { slot.classList.add('aq-sf-article-slot'); target.append(slot); }
      else if (extraPublicPage && path === '/invest/') target.append(slot);
      else if (nativeId || (signTraits && target.matches('section.sec'))) {
        target.append(slot);
        if (nativeId) {
          // Tabs reuse the same footer node so its IDs and controls stay unique.
          let owner = target;
          const footerOrder = new MutationObserver(() => {
            if (slot.parentElement === owner && owner.lastElementChild !== slot) owner.append(slot);
          });
          footerOrder.observe(owner,{childList:true});
          if (tabbed) {
            const syncTab = () => {
              if (redirectMissingTab()) return;
              const id = tabId();
              const next = Object.hasOwn(tabSections,id) && (tabGuide(id) || id === nativeId) ? document.getElementById(id) : null;
              slot.hidden = !next;
              if (!next) return;
              next.setAttribute('data-aq-sf-native-guide','');
              markGuide(next);
              orderNativeGuides(next);
              if (next === owner) return;
              footerOrder.disconnect();
              owner = next;
              owner.append(slot);
              footerOrder.observe(owner,{childList:true});
            };
            window.addEventListener('hashchange',syncTab);
            syncTab();
          }
        }
      }
      else target.after(slot);
      if (old) {
        const allow = () => !nativeId || (!slot.hidden && slot.parentElement?.id === tabId());
        const sync = () => old.classList.toggle('aq-sf-legacy',allow());
        sync();
        window.addEventListener('hashchange',sync);
      }
      const news = document.createElement('script');
      news.src = '/assets/js/home-footer-newsletter.js?v=1';
      document.head.append(news);
    } catch { /* Do not disturb the previous footer if a shared asset fails. */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();

/* Shared classical astrological symbols. */
(function(){if(window.__aqGlyphLoaderQueued||window.__aqGlyphLoaderStarted)return;window.__aqGlyphLoaderQueued=true;const x=document.createElement('script');x.src='/assets/js/aq-astro-glyph-loader.js?v=sha256-a6561cb3c34be052';x.onerror=()=>{window.__aqGlyphLoaderQueued=false;};(document.head||document.documentElement).append(x);})();
