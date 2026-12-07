/* صفحات المكتبة الفرعية (الكواكب والنقاط، العبورات): نفس كرت مكتبة المحتوى المميز
   وبنفس ترتيب صفحة «قراءات لا يقولها أحد»: كارت أول كبير وتحته مربعات في شبكة.
   المحتوى كله من featured-content.json — مفيش نص جديد هنا. */
(function () {
  'use strict';
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg>';
  var root = document.getElementById('libRoot');
  if (!root || !window.AQ_FC) return;
  var CATS = (root.getAttribute('data-categories') || '').split('|').filter(Boolean);
  var SLUGS = (root.getAttribute('data-slugs') || '').split('|').filter(Boolean);
  var EXCLUDE = (root.getAttribute('data-exclude') || '').split('|').filter(Boolean);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function abs(p) { try { return new URL(String(p), document.baseURI).href; } catch (e) { return String(p); } }
  function card(a, cls) {
    var src = a && a.coverImage ? abs(a.coverImage) : '';
    return '<article class="fc-card ' + (cls || '') + '">' +
      (src ? '<div class="fc-card-img"><img src="' + esc(src) + '" alt="' + esc(a && a.coverAlt || '') + '" loading="lazy" decoding="async" width="470" height="180"></div>' : '') +
      '<div class="fc-card-b"><span class="fc-cat">' + esc(a && a.category || '') + '</span>' +
      '<h3><a href="./#featured-content/' + esc(a && a.slug || '') + '">' + esc(a && a.title || '') + '</a></h3>' +
      ((a && a.excerpt) ? '<p>' + esc(a.excerpt) + '</p>' : '') +
      '<div class="fc-card-f"><div class="fc-meta">' + (a && a.words ? '<span>' + Math.max(1, Math.round(a.words / 200)) + ' دقيقة قراءة</span>' : '') + '</div><span class="fc-go" aria-hidden="true">' + ARROW + '</span></div>' +
      '</div></article>';
  }
  function sec(title, list) {
    if (!list.length) return '';
    var rest = list.slice(1).map(function (a) { return card(a, ''); }).join('');
    return '<section class="sg-sec"><h2 class="bg-sh"><span>' + esc(title) + '</span><i>' + list.length + '</i></h2>' +
      '<div class="sg-lead">' + card(list[0], '') + '</div>' +
      (rest ? '<div class="sg-grid">' + rest + '</div>' : '') + '</section>';
  }
  window.AQ_FC().then(function (d) {
    var all = (d && d.articles) || [];
    var html = '';
    CATS.forEach(function (cat) {
      var list = all.filter(function (a) { return a && a.slug && a.category === cat && EXCLUDE.indexOf(a.slug) === -1; });
      html += sec(cat, list);
    });
    if (SLUGS.length) {
      var bySlug = {};
      all.forEach(function (a) { if (a && a.slug) bySlug[a.slug] = a; });
      html += sec('مقالات مختارة', SLUGS.map(function (s) { return bySlug[s]; }).filter(Boolean));
    }
    root.innerHTML = html || '<p class="sg-empty">مفيش مقالات هنا لسه.</p>';
  }).catch(function () { root.innerHTML = '<p class="sg-empty">تعذر تحميل المقالات.</p>'; });
})();
