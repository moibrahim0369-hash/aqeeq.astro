/* تابات مجموعات المكتبة: نفس شيب المكتبة القديم بالحرف (نفس الصف، نفس الشكل).
   تاب «الكل» بيعرض خلطة من كل المجموعات بترتيب عشوائي بيتغير مع كل تحديث وكل ١٠ دقايق.
   باقي التابات بتستخدم فلتر المكتبة نفسه (نفس العدّاد والترقيم). */
(function () {
  'use strict';
  var TABS = [
    ['الأبراج', 'الأبراج'],
    ['الكواكب والنقاط', 'الكواكب'],
    ['العبورات', 'العبور'],
    ['التراجعات', 'التراجعات'],
    ['قراءات لا يقولها أحد', 'حياة وأسرار'],
    ['علوم الطاقة', 'علوم الطاقة'],
    ['الحب والعلاقات', 'الحب والعلاقات'],
    ['يوميات وهوية', 'يوميات وهوية'],
    ['العائلة والأصدقاء', 'العائلة والأصدقاء'],
    ['المال والجذب', 'المال والجذب'],
    ['التوقعات والمواسم', 'التوقعات والمواسم']
  ];
  var ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>';
  var PAGE = 24, seeded = false, timer = null;

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtDate(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('ar-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return d || ''; } }

  function seed() {
    var s = 0;
    try { s = parseInt(sessionStorage.getItem('aq-mix-seed') || '0', 10) || 0; } catch (e) { s = 0; }
    if (!s) s = Math.floor(Math.random() * 1e9) + 1;
    try { sessionStorage.setItem('aq-mix-seed', String(s)); } catch (e) {}
    return s;
  }
  function rnd(x) { var t = x + 0x6D2B79F5; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(list, s) {
    var a = list.slice(), i, j, tmp;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rnd(s + i * 7919) * (i + 1)); tmp = a[i]; a[i] = a[j]; a[j] = tmp; }
    return a;
  }
  function topic(a) {
    var ASTRO = ['الأبراج', 'الكواكب', 'القمر', 'العبور', 'التراجعات'];
    var main = ASTRO.indexOf(a.category) > -1 ? 'الفلك' : a.category, sub = main !== a.category ? a.category : '';
    return '<span class="fc-topic" data-topic="' + esc(main) + '"><span class="fc-topic-i">' + ICO + '</span><b>' + esc(main) + '</b>' + (sub ? '<i aria-hidden="true"></i><span>' + esc(sub) + '</span>' : '') + '</span>';
  }
  function mini(a, i) {
    var img = '';
    try { img = new URL(a.coverImage, document.baseURI).href; } catch (e) { img = a.coverImage || ''; }
    return '<article class="fc-card fc-mini" data-slug="' + esc(a.slug) + '" data-category="' + esc(a.category) + '" style="--d:' + Math.min(i, 8) * 60 + 'ms;--img:url(\'' + esc(img) + '\')">' +
      '<div class="fc-mini-img"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt || '') + '" loading="lazy" decoding="async" width="320" height="180" draggable="false"></div>' + topic(a) +
      '<div class="fc-mini-b"><h3><a href="#featured-content/' + esc(a.slug) + '" draggable="false">' + esc(a.title) + '</a></h3>' +
      (a.excerpt ? '<p class="fc-mini-x">' + esc(a.excerpt) + '</p>' : '') +
      '<div class="fc-meta"><span>' + esc(fmtDate(a.publishedAt)) + '</span><span>' + esc(a.readingTime || '') + ' د</span></div></div></article>';
  }

  var state = { page: 1, seed: 0 };

  function activeCat() {
    var p = document.querySelector('#fc-filters .fc-chip[aria-pressed="true"]');
    return p ? p.getAttribute('data-cat') : 'الكل';
  }

  function renderMixed() {
    var grid = document.getElementById('fc-grid');
    if (!grid) return;
    var all = (window.FeaturedContent && window.FeaturedContent.all) ? window.FeaturedContent.all() : [];
    if (!all.length) return;
    var list = shuffle(all, state.seed);
    var pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (state.page > pages) state.page = 1;
    var items = list.slice((state.page - 1) * PAGE, state.page * PAGE);
    var cnt = document.getElementById('fc-count');
    if (cnt) cnt.textContent = all.length + ' مادة · ترتيب متغيّر';
    grid.setAttribute('data-mode', 'mixed');
    grid.className = 'fc-rows lt-mixed-wrap';
    grid.innerHTML = '<div class="lt-mixed">' + items.map(mini).join('') + '</div>' +
      '<nav class="fc-pager" id="lt-pager" aria-label="ترقيم الصفحات"><button type="button" class="fc-pg" data-lt-pg="-1"' + (state.page <= 1 ? ' disabled' : '') + '>السابق</button>' +
      '<span class="fc-pg-n">' + state.page + ' / ' + pages + '</span>' +
      '<button type="button" class="fc-pg" data-lt-pg="1"' + (state.page >= pages ? ' disabled' : '') + '>التالي</button></nav>';
  }

  function wireMixed() {
    var grid = document.getElementById('fc-grid');
    if (!grid || grid.__ltWired) return;
    grid.__ltWired = true;
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lt-pg]');
      if (!b || b.disabled) return;
      state.page = Math.max(1, state.page + Number(b.getAttribute('data-lt-pg')));
      renderMixed();
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function extendRow() {
    var filters = document.getElementById('fc-filters');
    if (!filters) return false;
    TABS.forEach(function (t) {
      var key = t[1];
      if (filters.querySelector('.fc-chip[data-cat="' + key.replace(/"/g, '\\"') + '"]')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'fc-chip lt-extra';
      b.setAttribute('data-cat', key);
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="fc-chip-i" aria-hidden="true">' + ICO + '</span>' + esc(t[0]);
      filters.appendChild(b);
      styleChips();
    });
    return true;
  }


  function styleChips() {
    var chips = document.querySelectorAll('#fc-filters .fc-chip');
    for (var i = 0; i < chips.length; i++) {
      var c = chips[i], on = c.getAttribute('aria-pressed') === 'true', st = c.style;
      st.setProperty('background', on ? '#0B0908' : '#171310', 'important');
      st.setProperty('color', '#F6EFE4', 'important');
      st.setProperty('border', '1px solid ' + (on ? '#C5A059' : '#171310'), 'important');
      st.setProperty('border-radius', '10px', 'important');
      st.setProperty('min-height', '38px', 'important');
      st.setProperty('height', '38px', 'important');
      st.setProperty('padding', '0 13px', 'important');
      st.setProperty('display', 'inline-flex', 'important');
      st.setProperty('align-items', 'center', 'important');
      st.setProperty('gap', '6px', 'important');
      st.setProperty('font', '700 12.5px/1 Cairo,sans-serif', 'important');
      st.setProperty('box-shadow', 'none', 'important');
      st.setProperty('white-space', 'nowrap', 'important');
      var ic = c.querySelector('.fc-chip-i');
      if (ic) { ic.style.setProperty('color', on ? '#F0D79A' : '#C5A059', 'important'); ic.style.setProperty('width', '15px', 'important'); ic.style.setProperty('height', '15px', 'important'); }
    }
  }

  function sync() {
    var grid = document.getElementById('fc-grid');
    if (!grid) return;
    wireMixed();
    styleChips();
    var cat = activeCat();
    if (cat === 'الكل') {
      if (grid.getAttribute('data-mode') !== 'mixed') renderMixed();
      else renderMixed();
    }
  }

  function boot() {
    var n = 0, t = setInterval(function () {
      if (extendRow()) { clearInterval(t); after(); }
      else if (++n > 80) clearInterval(t);
    }, 250);
  }

  function after() {
    if (!seeded) { seeded = true; state.seed = seed(); }
    sync();
    var host = document.getElementById('featured-content');
    if (host && window.MutationObserver && !host.__ltObs) {
      host.__ltObs = true;
      var pend = false;
      new MutationObserver(function () {
        if (pend) return;
        pend = true;
        setTimeout(function () { pend = false; extendRow(); styleChips(); sync(); }, 120);
      }).observe(host, { childList: true, subtree: true });
    }
    document.addEventListener('click', function (e) {
      if (e.target.closest('.fc-chip')) { state.page = 1; setTimeout(function(){ styleChips(); sync(); }, 80); }
    }, true);
    if (timer) clearInterval(timer);
    timer = setInterval(function () { state.seed = Math.floor(Math.random() * 1e9) + 1; try { sessionStorage.setItem('aq-mix-seed', String(state.seed)); } catch (e) {} state.page = 1; if (activeCat() === 'الكل') sync(); }, 10 * 60 * 1000);
  }

  window.AQLibraryTabs = { TABS: TABS, sync: sync };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
