/* شيت «السماء الآن»: خلفية بيضا ونص أسود، وكل الشرح العلوي (بنر الكوكب + شريط الدرجة +
   «منتصف الرحلة» + كارت «متبقٍّ … يومًا») داخل بنر زجاجي واحد. النص التفسيري تحت البنر.
   التعديل على العرض بس — مفيش أي تغيير في النصوص أو الأرقام. */
(function () {
  'use strict';
  if (window.__aqSkyGlass) return;
  /* preview only: runs only with ?skyglass=1 until approved */
  if (!/[?&]skyglass=1/.test(location.search)) return;
  window.__aqSkyGlass = true;

  var CSS = [
    '.aqm-sheet-panel{background:#fff!important;color:#14110f!important}',
    '.aqm-sheet-body.swp-body{background:#fff!important}',
    '#sky-panel{background:#fff!important;color:#14110f!important}',
    '#sky-panel .swp-hero{background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:0!important;margin:0 0 12px!important;display:block!important}',
    '#sky-panel .swp-hero *{color:#14110f!important;-webkit-text-fill-color:#14110f!important;background-image:none!important}',
    '#sky-panel .swp-hero .swp-med,#sky-panel .swp-hero .swp-med *,#sky-panel .swp-hero svg,#sky-panel .swp-hero svg *{color:#B08A3E!important;-webkit-text-fill-color:#B08A3E!important}',
    '#sky-panel .swp-hero .swp-med{background:rgba(255,255,255,.9)!important;border:1px solid rgba(176,138,62,.28)!important;border-radius:999px!important}',
    '#sky-panel .swp-hero small{font:700 10.5px/1 Cairo,sans-serif!important;letter-spacing:.14em;color:#8a7a6a!important;-webkit-text-fill-color:#8a7a6a!important}',
    '#sky-panel .swp-hero h3{font:700 21px/1.35 Cairo,sans-serif!important;letter-spacing:-.2px}',
    '#sky-panel .swp-hero span{border-color:rgba(20,17,15,.14)!important;background:rgba(255,255,255,.85)!important;color:#14110f!important;font:700 11.5px/1 Cairo,sans-serif!important;border-radius:999px!important;padding:5px 9px!important}',
    '#sky-panel .swp-deg{margin:4px 0 10px!important;padding:0!important;background:transparent!important}',
    '#sky-panel .swp-deg *{color:#4a423a!important;-webkit-text-fill-color:#4a423a!important}',
    '#sky-panel .swp-deg .swp-track{background:rgba(20,17,15,.10)!important}',
    '#sky-panel .swp-deg .swp-dot{background:#B08A3E!important;border-color:#fff!important}',
    '#sky-panel .swp-deg p{font:700 13px/1.75 Cairo,sans-serif!important;color:#14110f!important;-webkit-text-fill-color:#14110f!important}',
    '#sky-panel .swp-deg p b{color:#14110f!important;-webkit-text-fill-color:#14110f!important}',
    '.swp-glass{position:relative;margin:0 0 6px;padding:0;border-radius:0;background:transparent;border:0;box-shadow:none}',
    '.swp-banner{position:relative;margin:0 0 14px;padding:16px 15px 12px;border-radius:22px;isolation:isolate;',
    'background:linear-gradient(158deg,rgba(252,249,243,.97) 0%,rgba(243,236,224,.88) 100%);',
    '-webkit-backdrop-filter:blur(18px) saturate(1.25);backdrop-filter:blur(18px) saturate(1.25);',
    'border:1px solid rgba(176,138,62,.22);box-shadow:0 16px 36px rgba(96,74,42,.12),inset 0 1px 0 rgba(255,255,255,.9)}',
    '.swp-banner .swp-hero{margin:0 0 12px!important}',
    '.swp-banner .trm-ring{margin:2px 0 0!important;padding:10px 12px!important;border-radius:16px!important;background:rgba(255,255,255,.66)!important;border:1px solid rgba(20,17,15,.06)!important;display:flex!important;align-items:center!important;gap:12px!important}',
    '.swp-banner .trm-ring-t b{font:700 15px/1.45 Cairo,sans-serif!important;color:#14110f!important;-webkit-text-fill-color:#14110f!important}',
    '.swp-banner .trm-ring-t small{font:400 11.5px/1.6 Cairo,sans-serif!important;color:#6f665c!important;-webkit-text-fill-color:#6f665c!important}',
    '#sky-panel .trm-lead,#sky-panel .trm-tz,#sky-panel .swp-read{color:#14110f!important;-webkit-text-fill-color:#14110f!important;font:400 15px/1.95 Cairo,sans-serif!important}',
    '#sky-panel .trm-lead{font-weight:700!important;margin:0 0 12px!important}',
    '#sky-panel .trm-tl p,#sky-panel .trm-full p,#sky-panel .swp-full p,#sky-panel .swp-full{color:#14110f!important;-webkit-text-fill-color:#14110f!important;font:400 14.5px/1.95 Cairo,sans-serif!important}',
    '#sky-panel .swp-ing-out{display:block!important;margin:0 0 14px!important;color:#14110f!important;-webkit-text-fill-color:#14110f!important;font:400 14.5px/1.95 Cairo,sans-serif!important}',
    '#sky-panel .swp-banner .swp-ing,#sky-panel .swp-glass .swp-ing{display:none!important}',
    '#sky-panel .swp-ing{color:#14110f!important;-webkit-text-fill-color:#14110f!important;font:400 14.5px/1.95 Cairo,sans-serif!important}',
    '.aqm-sheet-foot{background:#fff!important;border-top:1px solid rgba(20,17,15,.07)!important}',
    '.aqm-sheet-foot .aqm-foot-next{background:#14110f!important;color:#fff!important;border-radius:14px!important}'
  ].join('');

  var st = document.createElement('style');
  st.id = 'aq-sky-glass-css';
  st.textContent = CSS;
  (document.head || document.documentElement).appendChild(st);


  /* site CSS wins otherwise, so colours are set inline with !important */
  function set(el, o) { for (var k in o) el.style.setProperty(k, o[k], 'important'); }
  function paint(hero) {
    set(hero, { background: 'transparent', 'background-image': 'none', border: '0', 'border-radius': '0', 'box-shadow': 'none', padding: '0', margin: '0 0 12px', display: 'block' });
    [].forEach.call(hero.querySelectorAll('*'), function (el) {
      set(el, { color: '#14110f', '-webkit-text-fill-color': '#14110f', 'background-image': 'none', 'background-color': 'transparent' });
    });
    [].forEach.call(hero.querySelectorAll('svg, svg *'), function (el) { set(el, { color: '#B08A3E', '-webkit-text-fill-color': '#B08A3E' }); });
    [].forEach.call(hero.querySelectorAll('span'), function (el) {
      set(el, { 'background-color': 'rgba(255,255,255,.85)', border: '1px solid rgba(20,17,15,.14)', 'border-radius': '999px', color: '#14110f', '-webkit-text-fill-color': '#14110f' });
    });
    var med = hero.querySelector('.swp-med');
    if (med) set(med, { 'background-color': 'rgba(255,255,255,.92)', border: '1px solid rgba(176,138,62,.28)' });
    var sm = hero.querySelector('small');
    if (sm) set(sm, { color: '#8a7a6a', '-webkit-text-fill-color': '#8a7a6a' });
    var h = hero.querySelector('h3');
    if (h) set(h, { color: '#14110f', '-webkit-text-fill-color': '#14110f' });
  }

  /* قمر حقيقي: قرص بالطور الحالي حسب النسبة المضيئة فعلياً */
  function moonSVG() {
    var SYN = 29.530588853, NEW = Date.UTC(2000, 0, 6, 18, 14, 0);
    var age = (((Date.now() - NEW) / 86400000) % SYN + SYN) % SYN;
    var p = age / SYN;
    var f = (1 - Math.cos(2 * Math.PI * p)) / 2;
    var waxing = p < 0.5;
    var rx = (50 * Math.abs(1 - 2 * f)).toFixed(2);
    var outer = waxing ? 1 : 0;
    var term = waxing ? (f < 0.5 ? 0 : 1) : (f < 0.5 ? 1 : 0);
    var d = 'M50,2 A48,48 0 0 ' + outer + ' 50,98 A' + rx + ',48 0 0 ' + term + ' 50,2 Z';
    return '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">'
      + '<defs><radialGradient id="aqm-lit" cx="38%" cy="32%" r="72%"><stop offset="0%" stop-color="#fbf6ea"/><stop offset="100%" stop-color="#ddd2bb"/></radialGradient></defs>'
      + '<circle cx="50" cy="50" r="48" fill="#2a2333"/>'
      + '<path d="' + d + '" fill="#f4ecd8"/>'
      + '<circle cx="50" cy="50" r="48" fill="none" stroke="rgba(20,17,15,.18)" stroke-width="1"/></svg>';
  }
  function paintMoon(hero) {
    var h = hero.querySelector('h3');
    if (!h || h.textContent.indexOf('القمر') < 0) return;
    var med = hero.querySelector('.swp-med');
    if (!med) return;
    med.style.setProperty('width', '60px', 'important');
    med.style.setProperty('height', '60px', 'important');
    med.style.setProperty('min-width', '60px', 'important');
    med.style.setProperty('display', 'flex', 'important');
    med.style.setProperty('align-items', 'center', 'important');
    med.style.setProperty('justify-content', 'center', 'important');
    med.style.setProperty('padding', '0', 'important');
    med.style.setProperty('background', 'transparent', 'important');
    med.style.setProperty('border', '0', 'important');
    med.style.setProperty('overflow', 'hidden', 'important');
    med.style.setProperty('border-radius', '50%', 'important');
    med.innerHTML = moonSVG();
  }

  function build() {
    var panel = document.getElementById('sky-panel');
    if (!panel) return;
    var hero = panel.querySelector('.swp-hero');
    if (!hero) return;
    var deg = panel.querySelector('.swp-deg');
    var ring = panel.querySelector('.trm-ring');
    var glass = panel.querySelector('.swp-glass');
    if (!glass) {
      glass = document.createElement('div');
      glass.className = 'swp-glass';
      panel.insertBefore(glass, hero);
    }
    var banner = glass.querySelector('.swp-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'swp-banner';
      glass.appendChild(banner);
    }
    paint(hero);
    paintMoon(hero);
    if (hero.parentNode !== banner) banner.appendChild(hero);
    if (deg && deg.parentNode !== banner) banner.appendChild(deg);
    if (ring && ring.parentNode !== banner) banner.appendChild(ring);
    /* النص التفسيري كله تحت البنر: محتوى الطية يخرج من البنر */
    /* explanatory text must sit below the banner, never inside it */
    ['trm-lead','trm-tl','trm-tz','trm-full','swp-read','swp-ingwrap','swp-full'].forEach(function (cls) {
      [].forEach.call(panel.querySelectorAll('.' + cls), function (el) {
        if (!glass.contains(el)) return;
        panel.insertBefore(el, glass.nextSibling);
      });
    });
    /* الجملة التفسيرية بره البانر دايماً */
    /* الجملة التفسيرية: الأصل بيتخفي، ونسخة منه بتتعرض تحت البانر */
    var src = panel.querySelector('.swp-ing');
    if (src) {
      set(src, { display: 'none' });
      var out = panel.querySelector('.swp-ing-out');
      if (!out) {
        out = document.createElement('div');
        out.className = 'swp-ing-out';
      }
      if (out.parentNode !== panel || out.previousSibling !== glass) {
        panel.insertBefore(out, glass.nextSibling);
      }
      if (out.getAttribute('data-txt') !== src.textContent.trim()) {
        out.innerHTML = src.innerHTML;
        out.setAttribute('data-txt', src.textContent.trim());
      }
    }
    [].forEach.call(panel.children, function (c) {
      if (c === glass) return;
      if (c.classList && (c.classList.contains('swp-fold') || c.classList.contains('trm'))) {
        /* نقل محتوى الطية بعد البنر، وترك الطية فاضية */
        while (c.firstChild) panel.insertBefore(c.firstChild, c);
        c.parentNode.removeChild(c);
      }
    });
  }

  function boot() {
    build();
    if (window.MutationObserver) {
      var pend = false;
      new MutationObserver(function () {
        if (pend) return;
        pend = true;
        setTimeout(function () { pend = false; build(); }, 120);
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
    var n = 0, t = setInterval(function () { build(); if (++n > 1500) clearInterval(t); }, 250);
    document.addEventListener('click', function () { setTimeout(build, 120); setTimeout(build, 500); }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
