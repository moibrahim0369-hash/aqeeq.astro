/* عقيق أسترو: تدوير مقالات الرئيسية. اختيار جديد عند كل تحديث وكل 15 دقيقة والصفحة مفتوحة.
   يختار من نفس المقالات ونفس البطاقات بلا تغيير في النص أو التصميم، ويعرض القليل فقط (والصور lazy).
   منشور بموافقة المالك (ثبت 2 ديسمبر 20:14). */
(function () {
  'use strict';
  if(document.documentElement.hasAttribute('data-aq-native-performance')&&/^\/live-sky(?:\/|$)/.test(location.pathname))return;
  if (window.__aqRotate || document.documentElement.hasAttribute('data-aq-home-stable')) return;
  window.__aqRotate = 1;
  var EVERY = 15 * 60 * 1000, ROW1 = 12, ROW2 = 10, BOLD = 10;
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function card(a) { return '<article class="aqh-article" data-content-id="' + esc(a.id) + '" data-content-type="article" data-slug="' + esc(a.slug) + '" data-category="' + esc(a.category) + '"><img src="' + esc(a.image) + '" alt="' + esc(a.imageAlt || '') + '" loading="lazy" decoding="async" draggable="false"><div class="aqh-article-txt"><time>' + esc(a.category) + '</time><h3><a class="aqh-article-link" href="#featured-content/' + esc(a.slug) + '" data-slug="' + esc(a.slug) + '">' + esc(a.title) + '</a></h3>' + (a.hook ? '<p class="aqh-hook">' + esc(a.hook) + '</p>' : '') + (a.intro ? '<p class="aqh-intro">' + esc(a.intro) + '</p>' : '') + '</div><span class="aqh-go" aria-hidden="true">' + ARROW + '</span></article>'; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(list, n, perCat) {
    var out = [], cnt = {};
    shuffle(list).forEach(function (a) { if (out.length >= n) return; var c = a.category || ''; if ((cnt[c] || 0) >= perCat) return; cnt[c] = (cnt[c] || 0) + 1; out.push(a); });
    return out;
  }
  function featured() {
    var t = document.getElementById('aqh-track'), two = document.getElementById('aqh-track2');
    var all = window.AqhArticles && window.AqhArticles.all && window.AqhArticles.all();
    if (!t || !two || !all || all.length < 30 || t.getAttribute('data-v2') !== '1') return false;
    /* نفضّل المقالات ذات الغلاف الحقيقي؛ الغلاف العام المموّه (placeholder-neutral) يظهر كصورة معطّلة */
    var real = all.filter(function (x) { return x.image && !/placeholder/.test(x.image); });
    if (real.length >= 30) all = real;
    var a1 = pick(all, ROW1, 2), used = {}; a1.forEach(function (x) { used[x.slug] = 1; });
    var rest = all.filter(function (x) { return !used[x.slug]; });
    var a2 = pick(rest, ROW2, 1);
    t.innerHTML = a1.map(card).join(''); two.innerHTML = a2.map(card).join('');
    t.scrollLeft = 0; two.scrollLeft = 0;
    return true;
  }
  var pool = {};
  function bold() {
    var ts = document.getElementById('dfx-tr'), tr = ts && ts.querySelector('.dfx-track'); if (!tr) return false;
    var cs = tr.querySelectorAll('.dfx-card');
    if (cs.length > BOLD) { pool = {}; cs.forEach(function (c) { pool[c.getAttribute('data-i')] = c.outerHTML; }); }
    var keys = Object.keys(pool); if (keys.length < 4) return false;
    tr.innerHTML = shuffle(keys).slice(0, BOLD).map(function (k) { return pool[k]; }).join('');
    tr.scrollLeft = 0;
    return true;
  }
  function all() { featured(); bold(); }
  /* fix: each row rotates once on first readiness (previously featured() re-ran every 500ms until bold() was ready) */
  var doneF = false, doneB = false, tries = 0, w = setInterval(function () { tries++; if (!doneF) doneF = featured(); if (!doneB) doneB = bold(); if ((doneF && doneB) || tries > 120) clearInterval(w); }, 500);
  setInterval(function () { if (!document.hidden) all(); }, EVERY);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - (window.__aqRotLast || 0) > EVERY) { window.__aqRotLast = Date.now(); all(); } });
  window.__aqRotLast = Date.now();
})();
