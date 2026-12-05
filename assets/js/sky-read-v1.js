/* شيت «السماء الآن»: وضوح الكلام بس — نفس التصميم بالحرف (بانر عنابي + قمر صغير).
   معاينة فقط: ?skyread=1. مفيش أي تغيير في النصوص أو الأرقام أو الهيكل. */
(function () {
  'use strict';
  if (window.__aqSkyRead) return;
  if (!/[?&]skyread=1/.test(location.search)) return;
  window.__aqSkyRead = true;

  var CSS = [
    '#sky-panel .swp-hero{background:#6A2038!important;background-image:none!important;border:1.4px solid rgba(232,204,142,.85)!important;box-shadow:0 8px 18px rgba(92,21,48,.26)!important;border-radius:18px!important;padding:14px 16px!important}',
    '#sky-panel .swp-ht small{font:700 12.5px/1.5 Cairo,sans-serif!important;letter-spacing:.02em!important;color:#F7E4C4!important;-webkit-text-fill-color:#F7E4C4!important;text-shadow:none!important}',
    '#sky-panel .swp-ht h3{font:700 22px/1.35 Cairo,sans-serif!important;color:#fff!important;-webkit-text-fill-color:#fff!important;letter-spacing:0!important;white-space:nowrap!important;text-shadow:none!important;margin:2px 0 6px!important}',
    '#sky-panel .swp-ht{display:flex!important;flex-direction:column!important;justify-content:center!important;min-width:0!important;gap:0!important}',
    '#sky-panel .swp-pill{font:700 13px/1.4 Cairo,sans-serif!important;padding:5px 12px!important;border-radius:999px!important;background:#fff!important;border:1px solid #E7C98E!important;color:#5E2234!important;-webkit-text-fill-color:#5E2234!important}',
    '#sky-panel .swp-pill.is-retro{background:#A8362E!important;border-color:#A8362E!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    '#sky-panel .swp-pill.is-direct{background:#EAF2E3!important;border-color:#B6CFA9!important;color:#2F5638!important;-webkit-text-fill-color:#2F5638!important}',
    '#sky-panel .swp-pill-g .sg-svg{width:15px!important;height:15px!important;color:#6A2038!important}',
    '#sky-panel .swp-deg p{font:600 15px/1.85 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-deg p b{color:#6A2038!important;-webkit-text-fill-color:#6A2038!important}',
    '#sky-panel .swp-deg .swp-scale span{font:600 12px/1 Cairo,sans-serif!important;color:#6B5B4C!important;-webkit-text-fill-color:#6B5B4C!important}',
    '#sky-panel .trm-lead,#sky-panel .swp-read,#sky-panel .swp-ing,#sky-panel .swp-full,#sky-panel .swp-full p,#sky-panel .trm-tl p,#sky-panel .trm-full p{font:400 16px/2 Cairo,sans-serif!important;color:#14110F!important;-webkit-text-fill-color:#14110F!important;text-align:right!important}',
    '#sky-panel .trm-lead{font-weight:700!important}',
    '#sky-panel .swp-ing{font-weight:700!important;color:#14110F!important}',
    '#sky-panel .swp-mv b{font:700 15px/1.8 Cairo,sans-serif!important;color:#14110F!important}',
    '#sky-panel .swp-mv p{font:400 15.5px/1.95 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-h2,#sky-panel .swp-q h4{font:700 16px/1.6 Cairo,sans-serif!important;color:#6A2038!important;-webkit-text-fill-color:#6A2038!important}',
    '#sky-panel .swp-q p{font:400 15.5px/1.95 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-hero *{text-shadow:none!important}'
  ].join('');

  function inject() {
    var st = document.getElementById('aq-skyread');
    if (!st) { st = document.createElement('style'); st.id = 'aq-skyread'; document.head.appendChild(st); }
    if (st.textContent !== CSS) st.textContent = CSS;
  }

  /* بعض قواعد الموقع بتتغلب بالـ!important على الأنماط، فنثبّت الحجم واللون inline */
  function harden() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var h = p.querySelector('.swp-hero'); if (h) {
      h.style.setProperty('background', '#6A2038', 'important');
      h.style.setProperty('background-image', 'none', 'important');
    }
    var t = p.querySelector('.swp-ht h3'); if (t) {
      t.style.setProperty('color', '#ffffff', 'important');
      t.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
      t.style.setProperty('font-size', '22px', 'important');
      t.style.setProperty('line-height', '1.35', 'important');
      t.style.setProperty('white-space', 'nowrap', 'important');
      /* لو العنوان أطول من المساحة، نصغّره بدل ما يتقص */
      if (t.scrollWidth > t.clientWidth + 1) {
        var fs = 22;
        while (fs > 16 && t.scrollWidth > t.clientWidth + 1) { fs -= 1; t.style.setProperty('font-size', fs + 'px', 'important'); }
      }
    }
    var sm = p.querySelector('.swp-ht small'); if (sm) {
      sm.style.setProperty('color', '#F7E4C4', 'important');
      sm.style.setProperty('-webkit-text-fill-color', '#F7E4C4', 'important');
      sm.style.setProperty('font-size', '12.5px', 'important');
    }
    [].forEach.call(p.querySelectorAll('.swp-pill'), function (el) {
      if (el.classList.contains('is-retro') || el.classList.contains('is-direct')) return;
      el.style.setProperty('color', '#5E2234', 'important');
      el.style.setProperty('-webkit-text-fill-color', '#5E2234', 'important');
    });
  }

  function boot() {
    inject(); harden();
    var n = 0, t = setInterval(function () { inject(); harden(); if (++n > 1200) clearInterval(t); }, 300);
    document.addEventListener('click', function () { setTimeout(harden, 150); setTimeout(harden, 600); }, true);
    if (window.MutationObserver) {
      var pend = false;
      new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; harden(); }, 120); })
        .observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
