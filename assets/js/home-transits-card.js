/* Home: transits & retrogrades row in the articles card style, under the sky banner. Existing articles only (featured-content.json). */
(function () {
  'use strict';
  if (document.documentElement.hasAttribute('data-aq-home-stable')) return; // This Home uses the visible forecast, transit and article shelves instead.
  var done = false;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  function build(list) {
    var sky = document.getElementById('hsk'); if (!sky || document.getElementById('hsx-tr')) return;
    var s = document.createElement('section'); s.id = 'hsx-tr'; s.setAttribute('aria-label', 'العبورات والتراجعات');
    s.innerHTML = '<div class="hsx-head"><h2>العبورات والتراجعات</h2><a class="hsx-all" href="#featured-content">' + ARROW + '<span>عرض الكل</span></a></div><div class="hsx-track" tabindex="0">' +
      list.map(function (a) {
        return '<a class="hsx-card" href="#featured-content/' + esc(a.slug) + '" draggable="false"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt || '') + '" loading="lazy" decoding="async" draggable="false"><span class="hsx-txt"><time>' + esc(a.category) + '</time><h3>' + esc(a.title) + '</h3>' + (a.hook ? '<p>' + esc(a.hook) + '</p>' : '') + '</span></a>';
      }).join('') + '</div>';
    sky.after(s); window.dispatchEvent(new Event('hsx:tr'));
  }
  function run() {
    if (done) return; var sky = document.getElementById('hsk'); if (!sky) return; done = true;
    window.AQ_FC().then(function (j) {
      var all = (j.articles || []).filter(function (a) { return a.slug && a.title && a.coverImage && (a.category === 'العبور' || a.category === 'التراجعات' || /transit/.test(a.id || '')); });
      all.sort(function (a, b) { return (/transit/.test(b.id) ? 1 : 0) - (/transit/.test(a.id) ? 1 : 0) || String(b.publishedAt).localeCompare(String(a.publishedAt)); });
      if (all.length >= 3) build(all.slice(0, 12));
    }).catch(function () { done = false; });
  }
  var n = 0, w = setInterval(function () { run(); if (done || ++n > 200) clearInterval(w); }, 250);
})();
