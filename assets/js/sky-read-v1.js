/* شيت «السماء الآن»: وضوح الكلام — نفس التصميم بالحرف (بانر عنابي + قمر صغير).
   شغال للزوار. ?skyread=0 يرجّع الشكل القديم بالكامل. */
(function () {
  'use strict';
  if (window.__aqSkyRead) return;
  if (/[?&]skyread=0/.test(location.search)) return;
  window.__aqSkyRead = true;

  var CSS = [
    /* بلوك واحد مظلل: السطر العلوي + العنوان + الشرائح + شريط الدرجة + جملة الدخول */
    '#sky-panel .aqr-block{background:#FBF4E8!important;background-image:none!important;border:1px solid rgba(176,138,62,.42)!important;border-radius:18px!important;padding:12px 14px 10px!important;margin:0 0 16px!important;box-shadow:0 4px 12px rgba(90,24,40,.06)!important}',
    '#sky-panel .aqr-block .swp-hero{background:#6A2038!important;background-image:none!important;border:1.4px solid rgba(232,204,142,.85)!important;border-radius:14px!important;padding:12px 14px!important;margin:0 0 10px!important;box-shadow:none!important}',
    '#sky-panel .aqr-block .swp-deg{background:#fff!important;background-image:none!important;border:1px solid rgba(210,174,108,.55)!important;margin:0 0 10px!important}',
    '#sky-panel .aqr-block .swp-ingwrap{margin:0!important}',
    '#sky-panel .aqr-block .swp-ing,#sky-panel .aqr-block .swp-ing *{color:#14110F!important;-webkit-text-fill-color:#14110F!important;font:700 15px/1.85 Cairo,sans-serif!important}',
    '#sky-panel .swp-ht small{font:700 12.5px/1.5 Cairo,sans-serif!important;letter-spacing:.02em!important;color:#F7E4C4!important;-webkit-text-fill-color:#F7E4C4!important;text-shadow:none!important}',
    '#sky-panel .swp-ht h3{font:700 22px/1.35 Cairo,sans-serif!important;color:#fff!important;-webkit-text-fill-color:#fff!important;letter-spacing:0!important;white-space:nowrap!important;text-shadow:none!important;margin:2px 0 6px!important}',
    '#sky-panel .swp-ht{display:flex!important;flex-direction:column!important;justify-content:center!important;min-width:0!important;gap:0!important}',
    '#sky-panel .swp-hero{display:grid!important;grid-template-columns:minmax(0,1fr) 44px!important;align-items:center!important;column-gap:10px!important;row-gap:0!important}',
    '#sky-panel .swp-med{justify-self:end!important;align-self:center!important;flex:none!important}',
    '#sky-panel .swp-pills{display:flex!important;flex-wrap:wrap!important;gap:6px!important;max-width:100%!important}',
    '#sky-panel .swp-pill{max-width:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '#sky-panel .swp-pill{font:700 13px/1.4 Cairo,sans-serif!important;padding:5px 12px!important;border-radius:999px!important;background:#fff!important;border:1px solid #E7C98E!important;color:#5E2234!important;-webkit-text-fill-color:#5E2234!important}',
    '#sky-panel .swp-pill.is-retro{background:#A8362E!important;border-color:#A8362E!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    '#sky-panel .swp-pill.is-direct{background:#EAF2E3!important;border-color:#B6CFA9!important;color:#2F5638!important;-webkit-text-fill-color:#2F5638!important}',
    '#sky-panel .swp-deg p{font:600 15px/1.85 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-deg p b{color:#6A2038!important;-webkit-text-fill-color:#6A2038!important}',
    '#sky-panel .swp-deg .swp-scale span{font:600 12px/1 Cairo,sans-serif!important;color:#6B5B4C!important;-webkit-text-fill-color:#6B5B4C!important}',
    '#sky-panel .trm-lead,#sky-panel .swp-read,#sky-panel .swp-full,#sky-panel .swp-full p,#sky-panel .trm-tl p,#sky-panel .trm-full p{font:400 16px/2 Cairo,sans-serif!important;color:#14110F!important;-webkit-text-fill-color:#14110F!important;text-align:right!important}',
    '#sky-panel .trm-lead{font-weight:700!important}',
    '#sky-panel .swp-mv b{font:700 15px/1.8 Cairo,sans-serif!important;color:#14110F!important}',
    '#sky-panel .swp-mv p{font:400 15.5px/1.95 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-h2,#sky-panel .swp-q h4{font:700 16px/1.6 Cairo,sans-serif!important;color:#6A2038!important;-webkit-text-fill-color:#6A2038!important}',
    '#sky-panel .swp-q p{font:400 15.5px/1.95 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-hero *{text-shadow:none!important}',
    /* نقطة اللون: الكلام بيشاور على لون، فاللون يبان جنبه */
    '#sky-panel .aqr-c{display:inline-block!important;width:12px!important;height:12px!important;border-radius:50%!important;margin:0 5px!important;vertical-align:-1px!important;border:1px solid rgba(20,17,15,.28)!important;box-shadow:none!important}'
  ].join('');

  var COLORS = [
    ['الأخضر', '#3E7A46'], ['أخضر', '#3E7A46'],
    ['الأحمر', '#B23A32'], ['أحمر', '#B23A32'],
    ['الأزرق', '#2F5E9E'], ['أزرق', '#2F5E9E'],
    ['الأصفر', '#D9A62E'], ['أصفر', '#D9A62E'],
    ['الذهبي', '#B08A3E'], ['ذهبي', '#B08A3E'],
    ['البنفسجي', '#6A4C93'], ['بنفسجي', '#6A4C93'],
    ['البرتقالي', '#D2742A'], ['برتقالي', '#D2742A'],
    ['الوردي', '#C4657F'], ['وردي', '#C4657F'],
    ['الأبيض', '#FFFFFF'], ['أبيض', '#FFFFFF'],
    ['الأسود', '#1A1A1A'], ['أسود', '#1A1A1A'],
    ['الفضي', '#B9B9B9'], ['فضي', '#B9B9B9']
  ];

  function inject() {
    var st = document.getElementById('aq-skyread');
    if (!st) { st = document.createElement('style'); st.id = 'aq-skyread'; document.head.appendChild(st); }
    if (st.textContent !== CSS) st.textContent = CSS;
  }

  /* كل الكلام العلوي في بلوك واحد مظلل قبل الرسالة */
  function group() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var hero = p.querySelector('.swp-hero'), deg = p.querySelector('.swp-deg'), ing = p.querySelector('.swp-ingwrap') || p.querySelector('.swp-ing');
    if (!hero || !deg) return;
    var block = p.querySelector('.aqr-block');
    if (!block) { block = document.createElement('div'); block.className = 'aqr-block'; p.insertBefore(block, hero); }
    if (block.previousElementSibling !== null) p.insertBefore(block, p.firstElementChild);
    if (hero.parentNode !== block) block.appendChild(hero);
    if (deg.parentNode !== block) block.appendChild(deg);
    if (ing && ing.parentNode !== block) block.appendChild(ing);
    if (ing) {
      var src = ing.classList.contains('swp-ing') ? ing : ing.querySelector('.swp-ing');
      if (src) src.style.setProperty('display', 'block', 'important');
    }
  }

  function swatches() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null, false), n, jobs = [];
    while ((n = tw.nextNode())) {
      var t = n.nodeValue || '';
      if (!t || t.length < 3) continue;
      if (n.parentElement && (n.parentElement.classList.contains('aqr-c') || n.parentElement.tagName === 'SCRIPT' || n.parentElement.tagName === 'STYLE')) continue;
      for (var i = 0; i < COLORS.length; i++) { if (t.indexOf(COLORS[i][0]) > -1) { jobs.push(n); break; } }
    }
    jobs.forEach(function (node) {
      var t = node.nodeValue, frag = document.createDocumentFragment(), rest = t, guard = 0;
      while (guard++ < 12) {
        var best = null, at = -1;
        for (var i = 0; i < COLORS.length; i++) {
          var k = rest.indexOf(COLORS[i][0]);
          if (k > -1 && (at < 0 || k < at)) { at = k; best = COLORS[i]; }
        }
        if (!best || at < 0) { frag.appendChild(document.createTextNode(rest)); break; }
        if (at > 0) frag.appendChild(document.createTextNode(rest.slice(0, at)));
        var dot = document.createElement('span');
        dot.className = 'aqr-c'; dot.setAttribute('aria-hidden', 'true');
        dot.style.setProperty('background', best[1], 'important');
        frag.appendChild(dot);
        rest = rest.slice(at + best[0].length);
      }
      node.parentNode.replaceChild(frag, node);
    });
  }

  function harden() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var t = p.querySelector('.swp-ht h3'); if (t) {
      t.style.setProperty('color', '#ffffff', 'important');
      t.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
      t.style.setProperty('font-size', '22px', 'important');
      t.style.setProperty('line-height', '1.35', 'important');
      t.style.setProperty('white-space', 'nowrap', 'important');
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
  }

  function build() { group(); swatches(); harden(); }

  function boot() {
    inject(); build();
    var n = 0, t = setInterval(function () { inject(); build(); if (++n > 1200) clearInterval(t); }, 300);
    document.addEventListener('click', function () { setTimeout(build, 150); setTimeout(build, 600); }, true);
    if (window.MutationObserver) {
      var pend = false;
      new MutationObserver(function () { if (pend) return; pend = true; setTimeout(function () { pend = false; build(); }, 150); })
        .observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
