/* صفحات المكتبة (الكل + تاب لكل قسم): قايمة مقالات صفوف — نص على اليمين وصورة مربعة على الشمال.
   نفس ترتيب الأقسام القديم بدون عناوين أقسام. المحتوى كله من featured-content.json — مفيش نص جديد هنا.
   الرندر على دفعات (٥٠ صف) ويزيد مع السكرول. */
(function () {
  'use strict';
  var root = document.getElementById('libRoot');
  if (!root || !window.AQ_FC) return;
  var CATS = (root.getAttribute('data-categories') || '').split('|').filter(Boolean);
  var SLUGS = (root.getAttribute('data-slugs') || '').split('|').filter(Boolean);
  var EXCLUDE = (root.getAttribute('data-exclude') || '').split('|').filter(Boolean);
  var CHUNK = 50;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function abs(p) { try { return new URL(String(p), document.baseURI).href; } catch (e) { return String(p); } }
  function fmtDate(d) {
    try { return new Date(String(d) + 'T12:00:00').toLocaleDateString('ar-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return String(d || ''); }
  }
  function artHref(a) { return '/articles/' + encodeURIComponent(a && a.slug || '') + '/'; }
  function row(a) {
    var src = a && a.coverImage ? abs(a.coverImage) : '';
    var mins = a && a.readingTime ? (a.readingTime + ' دقائق قراءة') : '';
    var date = a && a.publishedAt ? fmtDate(a.publishedAt) : '';
    var meta = [date, mins].filter(Boolean).join(' · ');
    return '<a class="lib-row" href="' + esc(artHref(a)) + '">' +
      '<span class="lib-row-b"><strong>' + esc(a && a.title || '') + '</strong>' +
      (meta ? '<span class="lib-row-m">' + esc(meta) + '</span>' : '') + '</span>' +
      (src ? '<span class="lib-row-img"><img src="' + esc(src) + '" alt="' + esc(a && a.coverAlt || '') + '" loading="lazy" decoding="async"></span>' : '') +
      '</a>';
  }
  window.AQ_FC().then(function (d) {
    var all = (d && d.articles) || [];
    var flat = [], seenSlug = {};
    CATS.forEach(function (cat) {
      all.forEach(function (a) {
        if (!a || !a.slug || a.category !== cat) return;
        if (EXCLUDE.indexOf(a.slug) !== -1 || seenSlug[a.slug]) return;
        seenSlug[a.slug] = 1; flat.push(a);
      });
    });
    if (SLUGS.length) {
      var bySlug = {};
      all.forEach(function (a) { if (a && a.slug) bySlug[a.slug] = a; });
      SLUGS.forEach(function (s) {
        var a = bySlug[s];
        if (a && !seenSlug[a.slug]) { seenSlug[a.slug] = 1; flat.push(a); }
      });
    }
    if (!flat.length) { root.innerHTML = '<p class="sg-empty">مفيش مقالات هنا لسه.</p>'; return; }
    var list = document.createElement('div');
    list.className = 'lib-list';
    root.innerHTML = '';
    root.appendChild(list);
    var shown = 0, done = false, sentinel = null, busy = false;
    function more() {
      if (busy || done) return;
      busy = true;
      var next = flat.slice(shown, shown + CHUNK);
      shown += next.length;
      list.insertAdjacentHTML('beforeend', next.map(row).join(''));
      if (shown >= flat.length) {
        done = true;
        if (sentinel && sentinel.parentNode) sentinel.parentNode.removeChild(sentinel);
        sentinel = null;
      }
      busy = false;
    }
    more();
    if (flat.length > shown) {
      sentinel = document.createElement('div');
      sentinel.className = 'lib-sentinel';
      sentinel.setAttribute('aria-hidden', 'true');
      root.appendChild(sentinel);
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { if (en.isIntersecting) { more(); if (done && io) io.disconnect(); } });
        }, { rootMargin: '600px 0px' });
        io.observe(sentinel);
      } else {
        window.addEventListener('scroll', function () {
          if (done) return;
          if (sentinel.getBoundingClientRect().top < window.innerHeight + 600) more();
        }, { passive: true });
      }
    }
  }).catch(function () { root.innerHTML = '<p class="sg-empty">تعذر تحميل المقالات.</p>'; });
})();


/* Aqeeq Analytics: install the first-party consent interface once. */
(() => {
  if (!['aqeeqastro.com','www.aqeeqastro.com'].includes(location.hostname) || window.top !== window ||
      document.querySelector('script[data-aq-analytics]')) return;
  const el = document.createElement('script');
  el.async = true;
  el.dataset.aqAnalytics = '1';
  el.src = '/assets/analytics/consent.js';
  document.head.append(el);
})();
