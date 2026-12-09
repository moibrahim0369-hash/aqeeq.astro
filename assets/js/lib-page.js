/* صفحات المكتبة (الكل + تاب لكل قسم): نفس كرت مكتبة المحتوى المميز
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
  var PER = parseInt(root.getAttribute('data-per') || '12', 10) || 12;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function abs(p) { try { return new URL(String(p), document.baseURI).href; } catch (e) { return String(p); } }
  function fmtDate(d) {
    try { return new Date(String(d) + 'T12:00:00').toLocaleDateString('ar-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); }
    catch (e) { return String(d || ''); }
  }
  function artHref(a) { return '/articles/' + encodeURIComponent(a && a.slug || ''); }
  function card(a, cls) {
    var src = a && a.coverImage ? abs(a.coverImage) : '';
    var mins = a && a.readingTime ? (a.readingTime + ' دقائق قراءة') : '';
    var date = a && a.publishedAt ? fmtDate(a.publishedAt) : '';
    var meta = [mins, date].filter(Boolean).join(' · ');
    return '<article class="fc-card ' + (cls || '') + '">' +
      (src ? '<div class="fc-card-img"><img src="' + esc(src) + '" alt="' + esc(a && a.coverAlt || '') + '" loading="lazy" decoding="async" width="470" height="180"></div>' : '') +
      '<div class="fc-card-b"><span class="fc-cat">' + esc(a && a.category || '') + '</span>' +
      '<h3><a href="' + esc(artHref(a)) + '">' + esc(a && a.title || '') + '</a></h3>' +
      ((a && a.excerpt) ? '<p>' + esc(a.excerpt) + '</p>' : '') +
      '<div class="fc-card-f"><div class="fc-meta">' + esc(meta) + '</div><span class="fc-go" aria-hidden="true">' + ARROW + '</span></div>' +
      '</div></article>';
  }
  function sec(title, list, key) {
    if (!list.length) return '';
    function head(n, shown) {
      return '<h2 class="bg-sh"><span>' + esc(title) + '</span><i>' + n + '</i></h2>' +
        '<div class="sg-lead">' + card(list[0], '') + '</div>' +
        '<div class="sg-grid" data-more="' + esc(key) + '">' + list.slice(1, shown).map(function (a) { return card(a, ''); }).join('') + '</div>' +
        (list.length > shown ? '<div class="sg-morewrap"><button type="button" class="sg-more-btn" data-more-btn="' + esc(key) + '">عرض المزيد <i>' + (list.length - shown) + '</i></button></div>' : '');
    }
    return '<section class="sg-sec" data-key="' + esc(key) + '">' + head(list.length, Math.min(list.length, PER)) + '</section>';
  }
  window.AQ_FC().then(function (d) {
    var all = (d && d.articles) || [];
    var groups = [], seenSlug = {};
    function push(title, list, key) { if (list && list.length) groups.push({ title: title, list: list, key: key }); }
    CATS.forEach(function (cat, i) {
      var list = all.filter(function (a) { return a && a.slug && a.category === cat && EXCLUDE.indexOf(a.slug) === -1 && !seenSlug[a.slug]; });
      list.forEach(function (a) { seenSlug[a.slug] = 1; });
      push(cat, list, 'c' + i);
    });
    if (SLUGS.length) {
      var bySlug = {};
      all.forEach(function (a) { if (a && a.slug) bySlug[a.slug] = a; });
      push('مقالات مختارة', SLUGS.map(function (s) { return bySlug[s]; }).filter(Boolean), 'pick');
    }
    root.innerHTML = groups.map(function (g) { return sec(g.title, g.list, g.key); }).join('') || '<p class="sg-empty">مفيش مقالات هنا لسه.</p>';
    var store = {};
    groups.forEach(function (g) { store[g.key] = { list: g.list, shown: Math.min(g.list.length, PER) }; });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-more-btn]'); if (!b) return;
      var k = b.getAttribute('data-more-btn'), st = store[k]; if (!st) return;
      var box = root.querySelector('.sg-grid[data-more="' + k + '"]'); if (!box) return;
      var next = st.list.slice(st.shown, st.shown + PER);
      box.insertAdjacentHTML('beforeend', next.map(function (a) { return card(a, ''); }).join(''));
      st.shown += next.length;
      var left = st.list.length - st.shown;
      if (left > 0) { b.innerHTML = 'عرض المزيد <i>' + left + '</i>'; }
      else { var w = b.parentNode; if (w && w.parentNode) w.parentNode.removeChild(w); }
    });
  }).catch(function () { root.innerHTML = '<p class="sg-empty">تعذر تحميل المقالات.</p>'; });
})();
