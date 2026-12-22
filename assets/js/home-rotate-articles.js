/* Home: the transits row and the "اكتشف" row swap to other existing articles every 3 minutes. No new text. */
(function () {
  'use strict';
  if (document.documentElement.hasAttribute('data-aq-home-stable')) return; // This Home uses the visible forecast, transit and article shelves instead.
  if (window.__aqRotArt) return; window.__aqRotArt = true;
  var EVERY = 180000, pool = null, step = 0;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load() {
    if (pool) return Promise.resolve(pool);
    return window.AQ_FC().then(function (j) {
      pool = (j.articles || []).filter(function (a) { return a.slug && a.title && a.coverImage; });
      return pool;
    });
  }
  function pick(list, n, k) { var out = [], L = list.length; if (!L) return out; for (var i = 0; i < Math.min(n, L); i++) out.push(list[(k * n + i) % L]); return out; }
  function swap(el, fn) {
    if (!el) return; el.style.transition = 'opacity .35s'; el.style.opacity = '0';
    setTimeout(function () { fn(); try { el.scrollLeft = 0; } catch (e) {} el.style.opacity = '1'; }, 380);
  }
  function transits(k) {
    var tr = document.querySelector('#hsx-tr .hsx-track'); if (!tr) return;
    var list = pool.filter(function (a) { return a.category === 'العبور' || a.category === 'التراجعات' || /transit/.test(a.id || ''); });
    list.sort(function (a, b) { return (/transit/.test(b.id) ? 1 : 0) - (/transit/.test(a.id) ? 1 : 0) || String(b.publishedAt).localeCompare(String(a.publishedAt)); });
    if (list.length < 3) return;
    var cur = Array.prototype.map.call(tr.querySelectorAll('.hsx-card'), function (c) { return (c.getAttribute('href') || '').split('/').pop(); });
    var sel = pick(list, 6, k);
    swap(tr, function () {
      tr.innerHTML = sel.map(function (a) {
        return '<a class="hsx-card" href="#featured-content/' + esc(a.slug) + '" draggable="false"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt || '') + '" loading="lazy" decoding="async" draggable="false"><span class="hsx-txt"><time>' + esc(a.category) + '</time><h3>' + esc(a.title) + '</h3></span></a>';
      }).join('');
    });
  }
  function discover(k) {
    if (document.documentElement.hasAttribute('data-aq-home-stable')) return;
    var tr = document.getElementById('aqh-track'); if (!tr) return;
    var tpl = tr.querySelector('.aqh-article'); if (!tpl) return;
    var sorted = pool.slice().sort(function (a, b) { return String(b.publishedAt).localeCompare(String(a.publishedAt)); });
    var sel = pick(sorted, 12, k);
    var hc = {}; sel.forEach(function (a) { if (a.hook) hc[a.hook] = (hc[a.hook] || 0) + 1; });
    swap(tr, function () {
      tr.innerHTML = '';
      sel.forEach(function (a) {
        var c = tpl.cloneNode(true);
        c.setAttribute('data-content-id', a.id || ''); c.setAttribute('data-slug', a.slug); c.setAttribute('data-category', a.category || '');
        var im = c.querySelector('img'); if (im) { im.src = a.coverImage; im.alt = a.coverAlt || ''; }
        var tm = c.querySelector('time'); if (tm) tm.textContent = a.category || '';
        var l = c.querySelector('.aqh-article-link'); if (l) { l.href = '#featured-content/' + a.slug; l.setAttribute('data-slug', a.slug); l.textContent = a.title; }
        var h = c.querySelector('.aqh-hook'); if (h) h.parentNode.removeChild(h);
        var it = c.querySelector('.aqh-intro'); if (it) { var tx = a.excerpt || ''; it.textContent = tx; it.style.display = tx.trim() ? '' : 'none'; }
        tr.appendChild(c);
      });
    });
  }
  function tick() {
    if (document.hidden) return;
    load().then(function () { step++; transits(step); discover(step); }).catch(function () {});
  }
  setInterval(tick, EVERY);
})();
