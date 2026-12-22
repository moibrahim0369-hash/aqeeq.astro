/* المحتوى المميز — القائمة + صفحة القراءة (مصدر واحد: assets/data/featured-content.json) */
(function () {
  'use strict';
  var SRC = 'assets/data/featured-content.json', CK = 'aq-fc-cache', PAGE = 8;
  var CATS = ['الكل', 'الأبراج', 'الكواكب', 'القمر', 'العبور', 'التراجعات', 'مصفوفة القدر', 'مسار الحياة', 'العلاقات', 'الرموز'];
  /* big categories get their own chips - preview with chips=1 until approved */
  CATS = CATS.concat(['الحب والعلاقات', 'يوميات وهوية', 'العائلة والأصدقاء', 'حياة وأسرار', 'الروح والطاقة', 'الشخصية والسمات', 'أساسيات الأبراج', 'المال والجذب', 'التوقعات والمواسم']);
  var list = document.getElementById('featured-content'), reader = document.getElementById('featured-reader');
  if (!list || !reader) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DATA = null, offline = false, loadState = 'idle', st = { cat: 'الكل', q: '', page: 1 }, internal = 0, fromKey = '', toastEl, toastT;
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var ICO = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 11l7.6-4M8.2 13l7.6 4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13l-7 7-9-9V4h7z"/><circle cx="8.7" cy="8.7" r="1.4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="6" width="16" height="14.5" rx="2.5"/><path d="M4 10.8h16M8.6 3.5V7M15.4 3.5V7"/></svg>'
  };
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ؤئ]/g, 'ء').replace(/\s+/g, ' ').trim(); }
  function fmtDate(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString('ar-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return d || ''; } }
  function meta(a) { return '<span>' + esc(fmtDate(a.publishedAt)) + '</span><span>' + esc(a.readingTime) + ' دقائق قراءة</span>'; }
  function toast(m) { if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'fc-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); } toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2400); }
  function mini(a, i) {
    return '<article class="fc-card fc-mini" data-content-id="' + esc(a.id) + '" data-content-type="article" data-slug="' + esc(a.slug) + '" data-category="' + esc(a.category) + '" style="--d:' + Math.min(i, 8) * 60 + 'ms;--img:url(\'' + esc(new URL(a.coverImage, document.baseURI).href) + '\')">' +
      '<div class="fc-mini-img"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt) + '" loading="lazy" decoding="async" width="320" height="180" draggable="false"></div>' + topic(a) +
      '<div class="fc-mini-b"><h3><a href="' + esc(articleHref(a.slug)) + '" draggable="false">' + esc(a.title) + '</a></h3>' +
      (a.excerpt ? '<p class="fc-mini-x">' + esc(a.excerpt) + '</p>' : '') +
      '<div class="fc-meta"><span>' + esc(fmtDate(a.publishedAt)) + '</span><span>' + esc(a.readingTime) + ' د</span></div></div></article>';
  }
  var ASTRO = ['الأبراج', 'الكواكب', 'القمر', 'العبور', 'التراجعات'];
  var TICO = {
    'الفلك': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17v4M17 19h4" /></svg>',
    'مسار الحياة': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19l5-6 4 3 7-10"/><path d="M15 6h5v5"/></svg>',
    'مصفوفة القدر': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8l4 4-4 4-4-4z"/></svg>',
    'العلاقات': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5"/></svg>',
    'الرموز': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/></svg>'
  };
  TICO['الأبراج'] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.2"/><path d="M12 3.5v6.3M12 14.2v6.3M4.6 7.8l5.5 3.2M13.9 13l5.5 3.2M4.6 16.2l5.5-3.2M13.9 11l5.5-3.2"/></svg>';
  TICO['الكواكب'] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.6"/><path d="M3.2 15.5c-1-2.4 3.7-6.2 10.4-8.4 4.3-1.4 7.4-1.4 7.8-.3.5 1.3-2.4 3.9-6.8 5.8"/></svg>';
  TICO['الكل'] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/></svg>';
  TICO['القمر'] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4 6.9 6.9 0 0 0 20 13.5z"/></svg>';
  TICO['العبور'] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="12" r="3.8"/><path d="M13.5 12h6.5M17 8.8l3.2 3.2-3.2 3.2"/></svg>';
  TICO['التراجعات'] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12a7 7 0 0 1 12-4.9M19 12a7 7 0 0 1-12 4.9"/><path d="M17 3.4v3.7h-3.7M7 20.6v-3.7h3.7"/></svg>';
  TICO['أحدث'] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  var GROUPS = [
    { k: 'الأبراج', cats: ['الأبراج'], ico: 'الأبراج' },
    { k: 'الكواكب والقمر والعبور', cats: ['الكواكب', 'القمر', 'العبور', 'التراجعات'], ico: 'الكواكب' },
    { k: 'مسار الحياة ومصفوفة القدر', cats: ['مسار الحياة', 'مصفوفة القدر'], ico: 'مسار الحياة' },
    { k: 'العلاقات والرموز', cats: ['العلاقات', 'الرموز'], ico: 'العلاقات' }
  ];
  function groupOf(k) { return GROUPS.filter(function (g) { return g.k === k; })[0]; }
  function newest() { return (DATA || []).slice().sort(function (a, b) { return a.publishedAt < b.publishedAt ? 1 : a.publishedAt > b.publishedAt ? -1 : 0; }); }
  function rowDefs() {
    var all = newest(), used = {}, out = [];
    GROUPS.forEach(function (g) { var it = all.filter(function (a) { return g.cats.indexOf(a.category) > -1; }); g.cats.forEach(function (c) { used[c] = 1; }); if (it.length) out.push({ k: g.k, ico: g.ico, items: it }); });
    var extra = {}; all.forEach(function (a) { if (!used[a.category]) (extra[a.category] = extra[a.category] || []).push(a); });
    Object.keys(extra).forEach(function (c) { out.push({ k: c, ico: 'الفلك', items: extra[c] }); });
    return out;
  }
  function topic(a) {
    var main = ASTRO.indexOf(a.category) > -1 ? 'الفلك' : a.category, sub = main !== a.category ? a.category : '';
    return '<span class="fc-topic" data-topic="' + esc(main) + '"><span class="fc-topic-i">' + (TICO[main] || TICO['الفلك']) + '</span><b>' + esc(main) + '</b>' + (sub ? '<i aria-hidden="true"></i><span>' + esc(sub) + '</span>' : '') + '</span>';
  }
  function bySlug(s) { return (DATA || []).filter(function (a) { return a.slug === s; })[0]; }
  // New release bodies are fetched only when opened. Legacy26 stay inline.
  var bodyRequests = {};
  function ensureBody(a) {
    if (!a.bodyUrl || Array.isArray(a.body)) return Promise.resolve(a);
    if (!bodyRequests[a.slug]) bodyRequests[a.slug] = fetch(a.bodyUrl, { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('article-body-' + r.status);
      return r.json();
    }).then(function (j) {
      if (j.slug !== a.slug || !Array.isArray(j.body) || !j.body.length) throw new Error('article-body-invalid');
      a.body = j.body; a.related = j.related || a.related; return a;
    }).catch(function (e) { delete bodyRequests[a.slug]; throw e; });
    return bodyRequests[a.slug];
  }
  function currentSlug(){
    var m = /^#featured-content\/([\w-]+)/.exec(location.hash || '');
    if (m) return m[1];
    return document.documentElement.getAttribute('data-aq-article') || '';
  }
  function isArticlePage(){ return !!document.documentElement.getAttribute('data-aq-article'); }
  // Standalone readers must not send visitors through the older app hash UI.
  // Leave the in-app reader's internal navigation unchanged.
  function articleHref(slug) { return isArticlePage() ? '/articles/' + encodeURIComponent(slug) + '/' : '#featured-content/' + slug; }
  function libraryHref() { return isArticlePage() ? '/library/' : '#featured-content'; }
  function toolHref(href) {
    if (!isArticlePage()) return href;
    return ({'#chart':'/natal-chart/','#lifepath':'/life-path/','#matrix':'/destiny-matrix/','#relationships':'/#relationships'})[href] || href;
  }
  if (isArticlePage()) {
    // The catalog URL is mutable: validate its current version once per document.
    // On a network error retain the existing offline/catalog fallback.
    var freshIndex = null;
    window.AQ_FC = function () {
      return freshIndex || (freshIndex = fetch('/assets/data/featured-content.json', {cache:'no-cache'}).then(function(r) {
        if(!r.ok) throw Error('article-index-'+r.status);
        return r.json();
      }).catch(function(e){freshIndex=null;throw e;}));
    };
  }

  function url(slug) { return location.origin + '/articles/' + slug + '/'; }


  /* ---------- البيانات: شبكة ← كاش محلي ---------- */
  function load() {
    loadState = 'loading'; render();
    return window.AQ_FC().then(function (j) {
      DATA = (j && j.articles) || []; offline = false; loadState = 'ready';
      try { localStorage.setItem(CK, JSON.stringify(DATA)); } catch (e) { }
    }).catch(function () {
      var c = null; try { c = JSON.parse(localStorage.getItem(CK) || 'null'); } catch (e) { }
      if (c && c.length) { DATA = c; offline = true; loadState = 'ready'; } else loadState = 'error';
    }).then(function () { render(); route(); window.dispatchEvent(new CustomEvent('fc:ready')); });
  }
  window.FeaturedContent = { all: function () { return DATA || []; }, get: bySlug, href: function (s) { return '#featured-content/' + s; } };

  /* ---------- التصفية والبحث ---------- */
  function filtered() {
    var q = norm(st.q);
    return (DATA || []).filter(function (a) {
      var g = groupOf(st.cat);
      if (st.cat !== 'الكل' && (g ? g.cats.indexOf(a.category) < 0 : a.category !== st.cat)) return false;
      if (!q) return true;
      return norm([a.title, a.category, a.excerpt, (a.keywords || []).join(' ')].join(' ')).indexOf(q) > -1;
    });
  }
  function card(a, i, tile) {
    return '<article class="fc-card' + (tile ? ' fc-tile' : '') + '" data-content-id="' + esc(a.id) + '" data-content-type="article" data-slug="' + esc(a.slug) + '" data-category="' + esc(a.category) + '" style="--d:' + Math.min(i, 8) * 70 + 'ms;--img:url(\'' + esc(new URL(a.coverImage, document.baseURI).href) + '\')">' +
      '<div class="fc-card-img"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt) + '" loading="lazy" decoding="async" width="470" height="180"></div>' +
      '<div class="fc-card-b">' + topic(a) + '<h3><a href="' + esc(articleHref(a.slug)) + '">' + esc(a.title) + '</a></h3>' + (a.excerpt ? '<p>' + esc(a.excerpt) + '</p>' : '') +
      '<div class="fc-card-f"><div class="fc-meta">' + meta(a) + '</div><span class="fc-go" aria-hidden="true">' + ARROW + '</span></div></div></article>';
  }
  /* ---------- البانر: ثابت، والجملة تحته هي اللي تتبدل ---------- */
  var QUOTES = ['السماء لا تحكم عليك، هي تُريك الإيقاع فقط.', 'كل رقم في ميلادك يحمل سؤالًا قبل أن يحمل جوابًا.', 'اقرأ خريطتك كما تقرأ رسالة من نفسك القديمة.', 'العبور لحظة، والدرس يبقى.', 'الرموز مرآة، لا وصفة جاهزة.', 'افهم دورتك، فالفهم أول الهدوء.'];
  var quoteI = Math.floor(Math.random() * QUOTES.length), quoteT = null, STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>';
  function pickA() { return (DATA || []).filter(function (x) { return x.featured; })[0] || newest()[0]; }
  function pick() {
    var a = pickA(); if (!a) return '';
    return '<section class="fc-pick" aria-labelledby="fc-pick-t" data-content-id="' + esc(a.id) + '" data-content-type="article" data-slug="' + esc(a.slug) + '" data-category="' + esc(a.category) + '">' +
      '<div class="fc-pick-main"><div class="fc-pick-txt"><span class="fc-flag">الأبرز الآن</span><h2 id="fc-pick-t">' + esc(a.title) + '</h2>' + (a.excerpt ? '<p>' + esc(a.excerpt) + '</p>' : '') +
      '<div class="fc-pick-row"><a class="fc-btn" href="' + esc(articleHref(a.slug)) + '"><span>اقرأ المحتوى</span>' + ARROW + '</a><div class="fc-meta">' + meta(a) + '</div></div></div>' +
      '<div class="fc-pick-img"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt) + '" decoding="async"></div></div>' +
      '<div class="fc-pick-q" aria-hidden="true">' + STAR + '<span id="fc-quote">' + esc(QUOTES[quoteI]) + '</span>' + STAR + '</div></section>';
  }
  function startQuote() {
    clearInterval(quoteT); if (reduce) return;
    quoteT = setInterval(function () {
      var el = $('#fc-quote'); if (!el || document.hidden || !list.getClientRects().length || !list.matches('.fc-open,:target')) return;
      el.classList.add('is-out');
      setTimeout(function () { quoteI = (quoteI + 1) % QUOTES.length; el.textContent = QUOTES[quoteI]; el.classList.remove('is-out'); }, 420);
    }, 8000);
  }

  /* ---------- رسم القائمة ---------- */
  // Keep the full library out of unrelated routes; its data remains available to home/search.
  var toolEvents, trackEvents;
  function releaseList() {
    if (toolEvents) toolEvents.abort();
    if (trackEvents) trackEvents.abort();
    clearInterval(quoteT);
    var host = $('#fc-list-body'); if (host && host.firstChild) host.replaceChildren();
  }
  function render() {
    if (location.hash !== '#featured-content') return;
    releaseList();
    var host = $('#fc-list-body'); if (!host) return;
    var h = '';
    if (loadState === 'loading' || loadState === 'idle') {
      h = '<div class="fc-grid" aria-busy="true">' + '<div class="fc-skel"></div>'.repeat(3) + '</div>';
      host.innerHTML = h; return;
    }
    if (loadState === 'error') {
      host.innerHTML = '<div class="fc-grid"><div class="fc-msg" role="alert"><p>تعذر تحميل المحتوى حاليًا. حاول مرة أخرى.</p><button type="button" class="fc-btn" data-fc-retry><span>إعادة المحاولة</span></button></div></div>'; return;
    }
    var items = filtered(), showPick = st.cat === 'الكل' && !st.q;
    h += offline ? '<p class="fc-offline" role="status">أنت تتصفح نسخة محفوظة من المحتوى بسبب ضعف الاتصال.</p>' : '';
    h += showPick ? '<p class="fc-ask">ما الذي تريد أن تفهمه عن نفسك اليوم؟</p>' : '';
    if (st.cat !== 'الكل' && !st.q) h += '<div class="fc-gpage"><button type="button" class="fc-gback" data-fc-reset aria-label="رجوع إلى المحتوى المميز">' + PGP + '</button><div><h2>' + esc(st.cat) + '</h2><small>' + (SUB[st.cat] || '') + '</small></div></div>';
    h += '<div class="fc-tools"><div class="fc-filters" role="group" aria-label="تصنيفات المحتوى" id="fc-filters">' + CATS.map(function (c) { return '<button type="button" class="fc-chip" data-cat="' + esc(c) + '" aria-pressed="' + (c === st.cat) + '"><span class="fc-chip-i" aria-hidden="true">' + (TICO[c] || TICO['الفلك']) + '</span>' + esc(c) + '</button>'; }).join('') + '</div></div>';
    h += '<div class="fc-sub"><p class="fc-count" id="fc-count" role="status" aria-live="polite"></p>' +
      '<div class="fc-search" role="search"><label for="fc-q" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">ابحث في المحتوى</label>' + ICO.search +
      '<input id="fc-q" type="search" autocomplete="off" placeholder="ابحث بالعنوان أو التصنيف أو الكلمة" value="' + esc(st.q) + '"><button type="button" data-fc-clear aria-label="مسح البحث"' + (st.q ? '' : ' hidden') + '>' + ICO.x + '</button></div></div>';
    h += '<div class="fc-list" id="fc-grid"></div><nav class="fc-pager" id="fc-more" aria-label="ترقيم الصفحات"></nav><div id="fc-cta-slot"></div>';
    h += '<div class="fc-back-cta"><a class="fc-btn" href="#home"><span>العودة إلى الرئيسية</span>' + ARROW + '</a></div>';
    h += newsletterHTML();
    host.innerHTML = h; paintGrid(); bindTools(); bindNewsletter(); if (showPick) startQuote(); else clearInterval(quoteT);
  }
  var MAIL = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>';
  function newsArt() {
    var t = '', k, a, c, sn;
    for (k = 0; k < 72; k++) { a = k * 5 * Math.PI / 180; c = Math.cos(a); sn = Math.sin(a); var r2 = k % 6 === 0 ? 80 : 86; t += '<path d="M' + (100 + 92 * c).toFixed(1) + ' ' + (100 + 92 * sn).toFixed(1) + 'L' + (100 + r2 * c).toFixed(1) + ' ' + (100 + r2 * sn).toFixed(1) + '"/>'; }
    var star = function (x, y, z) { return '<path d="M' + x + ' ' + (y - z) + 'Q' + x + ' ' + y + ' ' + (x + z) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y + z) + 'Q' + x + ' ' + y + ' ' + (x - z) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - z) + 'Z" fill="currentColor"/>'; };
    return '<svg class="fc-news-art a1" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width=".8" aria-hidden="true" focusable="false"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="74"/><circle cx="100" cy="100" r="52"/><circle cx="100" cy="100" r="3" fill="currentColor"/>' + t + '<path d="M100 4v192M4 100h192M32 32l136 136M168 32L32 168" stroke-width=".5"/></svg>' +
      '<svg class="fc-news-art a2" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width=".9" aria-hidden="true" focusable="false"><path d="M118 28a72 72 0 1 0 0 144 58 58 0 1 1 0-144z"/><path d="M118 40a60 60 0 1 0 0 120 48 48 0 1 1 0-120z" stroke-width=".4"/>' + star(158, 52, 7) + star(176, 108, 4) + star(150, 150, 5) + star(40, 36, 3) + '</svg>';
  }
  function newsletterHTML() {
    return '<section class="fc-news" aria-labelledby="fc-news-t">' + newsArt() + '<div class="fc-news-ico">' + MAIL + '</div>' +
      '<div class="fc-news-txt"><h2 id="fc-news-t">انضم إلى نشرة عقيق</h2><p>مقالات مختارة وقراءات فلكية تصلك على بريدك، بلا إزعاج.</p></div>' +
      '<form class="fc-news-form" id="fc-news-form" novalidate><label for="fc-news-email" class="fc-sr">البريد الإلكتروني</label>' +
      '<input id="fc-news-email" type="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="بريدك الإلكتروني" maxlength="254" required>' +
      '<button type="submit" class="fc-news-btn">اشترك</button></form>' +
      '<p class="fc-news-msg" id="fc-news-msg" role="status" aria-live="polite"></p></section>';
  }
  function bindNewsletter() {
    var f = $('#fc-news-form'); if (!f) return;
    var msg = $('#fc-news-msg'), inp = $('#fc-news-email'), btn = f.querySelector('button'), busy = false;
    function say(t, ok) { msg.textContent = t; msg.className = 'fc-news-msg ' + (ok ? 'is-ok' : 'is-err'); }
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var v = inp.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || v.length > 254) { say('اكتب بريدًا إلكترونيًا صحيحًا.', false); inp.focus(); return; }
      var sb = window.aqeeqSupabase;
      if (!sb || !sb.rpc) { say('تعذّر الاتصال الآن، حاول لاحقًا.', false); return; }
      busy = true; btn.disabled = true; btn.textContent = 'جارٍ الإرسال';
      sb.rpc('subscribe_newsletter', { p_email: v, p_source: 'featured-content' }).then(function (r) {
        if (r && !r.error && r.data === 'ok') { say('تم اشتراكك. شكرًا لانضمامك إلى نشرة عقيق.', true); inp.value = ''; }
        else if (r && !r.error && r.data === 'invalid') say('اكتب بريدًا إلكترونيًا صحيحًا.', false);
        else say('تعذّر إتمام الاشتراك، حاول مرة أخرى.', false);
      }, function () { say('تعذّر إتمام الاشتراك، حاول مرة أخرى.', false); })
      .then(function () { busy = false; btn.disabled = false; btn.textContent = 'اشترك'; });
    });
  }
  (function legal() {
    var T = {
      privacy: ['سياسة الخصوصية', 'نجمع بريدك الإلكتروني فقط عند اشتراكك في النشرة، ونستخدمه لإرسال المحتوى المختار إليك. لا نبيع بريدك ولا نشاركه مع أي جهة، ويمكنك طلب حذفه في أي وقت عبر التواصل معنا.'],
      terms: ['شروط الاستخدام', 'المحتوى المنشور للتأمل والاطلاع والتسلية، ولا يُعدّ استشارة طبية أو مالية أو قانونية. استخدامك للموقع يعني موافقتك على ذلك، ويحق لنا تحديث المحتوى والشروط عند الحاجة.']
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fc-legal]'); if (!b) { if (e.target.closest('[data-fc-legal-close]')) { var o = document.getElementById('fc-legal'); if (o) o.remove(); } return; }
      e.preventDefault(); var k = b.getAttribute('data-fc-legal'), d = T[k]; if (!d) return;
      var old = document.getElementById('fc-legal'); if (old) old.remove();
      var el = document.createElement('div'); el.id = 'fc-legal'; el.className = 'fc-legal'; el.setAttribute('data-fc-legal-close', '');
      el.innerHTML = '<div class="fc-legal-box" role="dialog" aria-modal="true" aria-labelledby="fc-legal-t" dir="rtl"><h2 id="fc-legal-t">' + d[0] + '</h2><p>' + d[1] + '</p><button type="button" class="fc-news-btn" data-fc-legal-close>حسنًا</button></div>';
      el.firstChild.addEventListener('click', function (ev) { if (!ev.target.closest('[data-fc-legal-close]')) ev.stopPropagation(); });
      document.body.appendChild(el); el.querySelector('button').focus();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var o = document.getElementById('fc-legal'); if (o) o.remove(); } });
  })();
  var PGP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  var PGN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';
  function pagerHTML(pages) {
    if (pages < 2) return '';
    var h = '<button type="button" class="fc-pg" data-pg="' + (st.page - 1) + '" aria-label="الصفحة السابقة"' + (st.page === 1 ? ' disabled' : '') + '>' + PGP + '</button>';
    for (var k = 1; k <= pages; k++) h += '<button type="button" class="fc-pg' + (k === st.page ? ' on' : '') + '" data-pg="' + k + '"' + (k === st.page ? ' aria-current="page"' : '') + ' aria-label="الصفحة ' + k + '">' + k + '</button>';
    return h + '<button type="button" class="fc-pg" data-pg="' + (st.page + 1) + '" aria-label="الصفحة التالية"' + (st.page === pages ? ' disabled' : '') + '>' + PGN + '</button>';
  }
  function countText(n) { return n + (n === 1 ? ' مادة' : n === 2 ? ' مادتان' : n <= 10 ? ' مواد' : ' مادة'); }
  var SUB = { 'الأبراج': 'شخصيات الأبراج وتفاصيلها', 'الكواكب والقمر والعبور': 'حركة السماء وأثرها عليك', 'مسار الحياة ومصفوفة القدر': 'أرقامك ودوراتك الكبرى', 'العلاقات والرموز': 'ما بينك وبين الآخرين ومعاني الرموز', 'أحدث ما نُشر': 'الأحدث في المحتوى المميز' };
  function rowHead(k, ico, n, all) {
    return '<header class="fc-row-h"><' + (all ? 'button type="button" data-fc-group="' + esc(k) + '"' : 'div') + ' class="fc-row-t"><span class="fc-row-ic">' + (TICO[ico] || TICO['الفلك']) + '</span><span><h2>' + esc(k) + (all ? '<i class="fc-row-chev">' + PGN + '</i>' : '') + '</h2><small>' + (SUB[k] || countText(n)) + '</small></span></' + (all ? 'button' : 'div') + '>' +
      (all ? '<button type="button" class="fc-row-all" data-fc-group="' + esc(k) + '"><span>عرض كل المقالات</span>' + ARROW + '</button>' : '') + '</header>';
  }
  /* ---------- بطاقات الدعوة السياقية: كل تصنيف يقود للأداة المناسبة ---------- */
  var CTA = {
    chart: { ico: 'الفلك', t: 'استخرج خريطتك الفلكية', x: 'اكتشف تموضع كواكبك وبيوتك الفلكية بالتفصيل', href: '#chart', b: 'احسب خريطتي الفلكية' },
    life: { ico: 'مسار الحياة', t: 'احسب مسار حياتك', x: 'اكتشف أرقام القمم والتحديات ودورات العمر', href: '#lifepath', b: 'احسب مسار حياتي' },
    matrix: { ico: 'مصفوفة القدر', t: 'احسب مصفوفة قدرك', x: 'اكتشف طاقتك المركزية وذيولك الكارمية', href: '#matrix', b: 'احسب مصفوفتي' },
    rel: { ico: 'العلاقات', t: 'استكشف ديناميكية العلاقة', x: 'عبر حواسب التوافق الفلكي والعددي في مركز العلاقات والشراكات', href: '#relationships', b: 'افتح مركز العلاقات' }
  };
  var CAT_CTA = { 'الأبراج': 'chart', 'الكواكب': 'chart', 'القمر': 'chart', 'العبور': 'chart', 'التراجعات': 'chart', 'الرموز': 'chart', 'مسار الحياة': 'life', 'مصفوفة القدر': 'matrix', 'العلاقات': 'rel' };
  function ctaCard(k, where) {
    var c = CTA[k]; if (!c) return '';
    return '<aside class="fc-cta" data-cta="' + k + '" data-where="' + where + '"><span class="fc-cta-ico">' + (TICO[c.ico] || TICO['الفلك']) + '</span>' +
      '<div class="fc-cta-t"><b>' + esc(c.t) + '</b><span>' + esc(c.x) + '</span></div>' +
      '<a class="fc-cta-btn" href="' + esc(toolHref(c.href)) + '"><span>' + esc(c.b) + '</span>' + ARROW + '</a></aside>';
  }
  var ROW_CTA = { 'الأبراج': ['chart'], 'الكواكب والقمر والعبور': ['chart'], 'مسار الحياة ومصفوفة القدر': ['life', 'matrix'], 'العلاقات والرموز': ['rel'] };
  function rowCtas(r) {
    var ks = ROW_CTA[r.k] || [CAT_CTA[(r.items[0] || {}).category]];
    var out = ks.filter(Boolean).map(function (k) { return ctaCard(k, 'row'); }).join('');
    return out ? '<div class="fc-cta-row">' + out + '</div>' : '';
  }
  function paintRows(g, pg, cnt) {
    var LIBALL = true; /* 20:11 - Mohamed approved: every article inside the library */
    var all = newest(), pages = LIBALL ? 1 : Math.max(1, Math.ceil(all.length / PAGE)); if (st.page > pages) st.page = pages;
    var latest = LIBALL ? all : all.slice((st.page - 1) * PAGE, st.page * PAGE);
    cnt.textContent = countText(all.length);
    pg.innerHTML = '';
    if (g.getAttribute('data-mode') === 'rows' && $('#fc-latest-grid')) {
      $('#fc-latest-grid').innerHTML = latest.map(function (a, i) { return mini(a, i); }).join('');
      $('#fc-more-l').innerHTML = pagerHTML(pages); return;
    }
    g.setAttribute('data-mode', 'rows'); g.className = 'fc-rows';
    var h = '<section class="fc-row is-latest" id="fc-latest" aria-label="أحدث ما نُشر">' + rowHead('أحدث ما نُشر', 'أحدث', all.length, false) +
      '<div class="fc-row-grid" id="fc-latest-grid" data-n="8">' + latest.map(function (a, i) { return mini(a, i); }).join('') + '</div>' +
      '<nav class="fc-pager" id="fc-more-l" aria-label="ترقيم الصفحات">' + pagerHTML(pages) + '</nav></section>';
    [].forEach(function (r, ri) {
      var newPreviewCount = 0;
      var previews = r.items; /* all articles inside the library */
      h += '<section class="fc-row" aria-label="' + esc(r.k) + '">' + rowHead(r.k, r.ico, r.items.length, true) +
        '<div class="fc-track-wrap"><button type="button" class="fc-nav fc-nav-p" data-nav="1" aria-label="السابق" hidden>' + PGP + '</button>' +
        '<div class="fc-track" tabindex="0" role="region" aria-label="' + esc(r.k) + ' — مرّر أفقيًا">' + previews.map(function (a, i) { return mini(a, i); }).join('') + '</div>' +
        '<button type="button" class="fc-nav fc-nav-n" data-nav="-1" aria-label="التالي" hidden>' + PGN + '</button></div></section>';
    });
    g.innerHTML = h; wireTracks(g);
  }
  function wireTracks(root) {
    if (trackEvents) trackEvents.abort();
    trackEvents = new AbortController();
    var opts = { signal: trackEvents.signal };
    [].forEach.call(root.querySelectorAll('.fc-track'), function (t) {
      var wrap = t.parentNode, bp = $('.fc-nav-p', wrap), bn = $('.fc-nav-n', wrap);
      function upd() { var max = t.scrollWidth - t.clientWidth, pos = Math.abs(t.scrollLeft); bp.hidden = !(max > 4 && pos > 4); bn.hidden = !(max > 4 && pos < max - 4); }
      t.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd, opts); upd(); setTimeout(function () { if (t.isConnected) upd(); }, 400);
      wrap.addEventListener('click', function (e) { var b = e.target.closest('[data-nav]'); if (b) t.scrollBy({ left: Number(b.getAttribute('data-nav')) * t.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' }); });
      var d = null, moved = false;
      t.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0) return; d = { x: e.clientX, s: t.scrollLeft }; moved = false; });
      window.addEventListener('pointermove', function (e) { if (!d) return; var dx = e.clientX - d.x; if (Math.abs(dx) > 6) { moved = true; t.classList.add('is-drag'); } if (moved) t.scrollLeft = d.s - dx; }, opts);
      window.addEventListener('pointerup', function () { if (!d) return; d = null; t.classList.remove('is-drag'); }, opts);
      t.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    });
  }
  function syncGroupHead() {
    var host = $('#fc-list-body'); if (!host) return;
    var cur = host.querySelector('.fc-gpage'), want = st.cat !== 'الكل' && !st.q, showAsk = st.cat === 'الكل' && !st.q;
    var ask = host.querySelector('.fc-ask'); if (ask) { if (showAsk) ask.style.removeProperty('display'); else ask.style.setProperty('display', 'none', 'important'); }
    if (!want) { if (cur && cur.parentNode) cur.parentNode.removeChild(cur); return; }
    if (cur) {
      var h2 = cur.querySelector('h2'), sm = cur.querySelector('small');
      if (h2 && h2.textContent !== st.cat) h2.textContent = st.cat;
      if (sm && sm.textContent !== (SUB[st.cat] || '')) sm.textContent = SUB[st.cat] || '';
      return;
    }
    var el = document.createElement('div'); el.className = 'fc-gpage';
    el.innerHTML = '<button type="button" class="fc-gback" data-fc-reset aria-label="رجوع إلى المحتوى المميز">' + PGP + '</button><div><h2></h2><small></small></div>';
    el.querySelector('h2').textContent = st.cat;
    el.querySelector('small').textContent = SUB[st.cat] || '';
    var anchor = host.querySelector('.fc-tools') || host.querySelector('#fc-grid');
    if (anchor && anchor.parentNode === host) host.insertBefore(el, anchor); else host.insertBefore(el, host.firstChild);
  }
  function paintGrid() {
    var all = filtered(), g = $('#fc-grid'), pg = $('#fc-more'), cnt = $('#fc-count'), slot = $('#fc-cta-slot'); if (!g) return;
    syncGroupHead();
    if (slot) slot.innerHTML = '';
    if (st.cat === 'الكل' && !st.q) { paintRows(g, pg, cnt); return; }
    if (trackEvents) trackEvents.abort();
    g.removeAttribute('data-mode'); g.className = 'fc-list';
    var items = all;
    if (!all.length) {
      g.innerHTML = '<div class="fc-msg"><p>' + (st.q ? 'لا توجد نتائج مطابقة لـ «' + esc(st.q) + '». جرّب كلمة أخرى أو امسح البحث.' : 'لا يوجد محتوى في هذا التصنيف حاليًا. استكشف التصنيفات الأخرى أو عد لاحقًا.') + '</p>' +
        '<button type="button" class="fc-ghost" data-fc-reset><span>عرض كل المحتوى</span></button></div>';
      pg.innerHTML = ''; cnt.textContent = 'لا توجد نتائج'; return;
    }
    var pages = Math.max(1, Math.ceil(items.length / PAGE)); if (st.page > pages) st.page = pages;
    g.innerHTML = items.slice((st.page - 1) * PAGE, st.page * PAGE).map(function (a, i) { return card(a, i); }).join('');
    cnt.textContent = (groupOf(st.cat) ? st.cat + ' · ' : '') + countText(all.length);
    pg.innerHTML = pagerHTML(pages);
    if (slot && !st.q) {
      var ks = ROW_CTA[st.cat] || [CAT_CTA[st.cat]];
      var out = ks.filter(Boolean).map(function (k) { return ctaCard(k, 'row'); }).join('');
      if (out) slot.innerHTML = '<div class="fc-cta-row">' + out + '</div>';
    }
  }
  function bindTools() {
    var f = $('#fc-filters'), q = $('#fc-q'), t;
    toolEvents = new AbortController();
    var opts = { signal: toolEvents.signal };
    f.addEventListener('click', function (e) {
      var b = e.target.closest('.fc-chip'); if (!b || f._moved) return;
      st.cat = b.getAttribute('data-cat'); st.page = 1; save();
      [].forEach.call(f.children, function (c) { c.setAttribute('aria-pressed', c === b); });
      var g = $('#fc-grid'); g.classList.add('is-loading'); setTimeout(function () { if (!g.isConnected) return; g.classList.remove('is-loading'); paintGrid(); showPickFor(); }, reduce ? 0 : 140);
    });
    f.addEventListener('keydown', function (e) {
      var k = e.key, c = [].slice.call(f.children), i = c.indexOf(document.activeElement); if (i < 0) return;
      var n = k === 'ArrowLeft' ? i + 1 : k === 'ArrowRight' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? c.length - 1 : -1;
      if (n >= 0 && c[n]) { e.preventDefault(); c[n].focus(); }
    });
    var d = null;
    f.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; d = { x: e.clientX, s: f.scrollLeft }; f._moved = false; });
    window.addEventListener('pointermove', function (e) { if (!d) return; var dx = e.clientX - d.x; if (Math.abs(dx) > 5) { f._moved = true; f.classList.add('is-drag'); } if (f._moved) f.scrollLeft = d.s - dx; }, opts);
    window.addEventListener('pointerup', function () { if (!d) return; d = null; f.classList.remove('is-drag'); setTimeout(function () { f._moved = false; }, 0); }, opts);
    q.addEventListener('input', function () {
      var v = q.value; $('[data-fc-clear]').hidden = !v; clearTimeout(t);
      t = setTimeout(function () { if (!q.isConnected) return; st.q = v; st.page = 1; save(); paintGrid(); showPickFor(); }, 220);
    });
  }
  function showPickFor() { var p = $('.fc-pick'), want = st.cat === 'الكل' && !st.q; if (p) p.hidden = !want; else if (want) render(); paintGrid(); }
  function save() { try { sessionStorage.setItem('aq-fc-state', JSON.stringify({ c: st.cat, q: st.q })); } catch (e) { } }
  (function restore() { try { var s = JSON.parse(sessionStorage.getItem('aq-fc-state') || 'null'); if (s) { st.cat = (CATS.indexOf(s.c) > -1 || groupOf(s.c)) ? s.c : 'الكل'; st.q = s.q || ''; } } catch (e) { } })();


  /* ---------- حفظ/مشاركة موحّدة للنافذة والصفحة الكاملة ---------- */
  function shareMenuFor(a) {
    return '<div class="fc-menu" role="menu" hidden><button type="button" role="menuitem" data-fc-copy>نسخ الرابط</button>' +
      '<a role="menuitem" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(a.title + ' ' + url(a.slug)) + '">واتساب</a>' +
      '<a role="menuitem" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent(url(a.slug)) + '&text=' + encodeURIComponent(a.title) + '">تيليجرام</a>' +
      '<a role="menuitem" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=' + encodeURIComponent(url(a.slug)) + '&text=' + encodeURIComponent(a.title) + '">إكس</a></div>';
  }
  function wireSave(root, slug, useToast) {
    var sv = $('[data-fc-save]', root); if (!sv) return;
    var msg = $('.fc-saved', root);
    var paint = function (on) { sv.setAttribute('aria-pressed', on); var t = $('span', sv); if (t) t.textContent = on ? 'محفوظ' : 'حفظ المقال'; };
    getUser().then(function (u) { paint(getSaved(u && u.id).indexOf(slug) > -1); sv._u = u; });
    sv.addEventListener('click', function () {
      getUser().then(function (u) {
        if (!u) { if (useToast) toast('سجّل الدخول لحفظ المقال'); else if (msg) msg.innerHTML = 'سجّل الدخول لحفظ المقال. <a href="#account">تسجيل الدخول</a>'; return; }
        var l = getSaved(u.id), k = l.indexOf(slug), on = k === -1; if (on) l.push(slug); else l.splice(k, 1);
        try { localStorage.setItem(savedKey(u.id), JSON.stringify(l)); } catch (e) { }
        paint(on); if (msg) msg.textContent = on ? 'تم الحفظ' : ''; if (useToast && on) toast('تم الحفظ');
      });
    });
  }
  function wireShare(root, a) {
    var sh = $('[data-fc-share]', root), menu = $('.fc-menu', root); if (!sh || !menu) return;
    sh.addEventListener('click', function () {
      if (navigator.share && matchMedia('(hover: none)').matches) { navigator.share({ title: a.title, url: url(a.slug) }).catch(function () { }); return; }
      var o = menu.hidden; menu.hidden = !o; sh.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    $('[data-fc-copy]', root).addEventListener('click', function () {
      var done = function () { menu.hidden = true; sh.setAttribute('aria-expanded', 'false'); toast('تم نسخ الرابط'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url(a.slug)).then(done, done);
      else { var t = document.createElement('textarea'); t.value = url(a.slug); document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { } t.remove(); done(); }
    });
  }
  /* ---------- نافذة القراءة المنبثقة (نص فقط، تمرير عمودي، زر إغلاق) ---------- */
  function popClose() {
    var el = document.getElementById('fc-pop'); if (!el) return;
    document.documentElement.style.overflow = ''; el.classList.remove('is-open');
    setTimeout(function () { if (el.parentNode) el.remove(); }, reduce ? 0 : 240);
  }
  function popOpen(slug) {
    /* كل المقالات تفتح في صفحة المكتبة نفسها بدل النافذة المنبثقة */
    location.hash = '#featured-content/' + slug; return;
    var a = bySlug(slug); if (!a) { location.hash = '#featured-content/' + slug; return; }
    if (a.bodyUrl && !Array.isArray(a.body)) { location.hash = '#featured-content/' + slug; return; }
    var old = document.getElementById('fc-pop'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'fc-pop'; el.className = 'fc-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'fc-pop-t'); el.setAttribute('dir', 'rtl');
    el.innerHTML = '<button type="button" class="fc-pop-x" data-fc-pop-x aria-label="إغلاق">' + ICO.x + '</button>' +
      '<span class="fc-pop-tools"><button type="button" class="fc-fab" data-fc-save aria-pressed="false" aria-label="حفظ المقال">' + ICO.save + '<span class="fc-sr">حفظ المقال</span></button>' +
      '<span class="fc-share"><button type="button" class="fc-fab" data-fc-share aria-haspopup="menu" aria-expanded="false" aria-label="مشاركة المقال">' + ICO.share + '</button>' + shareMenuFor(a) + '</span></span>' +
      '<div class="fc-pop-scroll" tabindex="0">' +
      '<div class="fc-pop-hero"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt) + '">' +
      '<div class="fc-pop-hero-ov"><small>' + esc(a.category) + ' · ' + esc(a.readingTime) + ' دقائق قراءة</small><h3 id="fc-pop-t">' + esc(a.title) + '</h3></div></div>' +
      '<div class="fc-pop-col fc-pop-sheet"><div class="fc-stats">' +
      '<span class="fc-stat">' + ICO.tag + '<span>' + esc(a.category) + '</span></span>' +
      '<span class="fc-stat">' + ICO.clock + '<span>' + esc(a.readingTime) + ' دقائق قراءة</span></span>' +
      '<span class="fc-stat">' + ICO.cal + '<span>' + esc(fmtDate(a.publishedAt)) + '</span></span></div>' +
      (a.excerpt ? '<p class="fc-pop-lead">' + esc(a.excerpt) + '</p>' : '') + '<div class="fc-body">' + body(a) + '</div>' +
      nextBar(a) +
      '<div class="fc-pop-end"><a class="fc-pop-full" href="' + esc(articleHref(a.slug)) + '">فتح في صفحة كاملة</a><button type="button" class="fc-pop-close" data-fc-pop-x>إغلاق</button></div></div></div>';
    document.body.appendChild(el); document.documentElement.style.overflow = 'hidden';
    void el.offsetWidth; el.classList.add('is-open');
    wireSave(el, slug, true); wireShare(el, a);
    var x = el.querySelector('.fc-pop-x'); if (x) x.focus({ preventScroll: true });
    el.addEventListener('click', function (e) { if (e.target.closest('[data-fc-pop-x]') || e.target.closest('a[href^="#"]')) popClose(); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.getElementById('fc-pop')) { e.stopPropagation(); popClose(); } }, true);
  window.addEventListener('hashchange', popClose);

  list.addEventListener('click', function (e) {
    var cd = e.target.closest('.fc-mini,.fc-card,.fc-pick');
    if (cd && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.target.closest('button,[data-pg],.fc-cta')) { var sl = cd.getAttribute('data-slug'); if (sl) { e.preventDefault(); popOpen(sl); return; } }
    if (e.target.closest('[data-fc-retry]')) { load(); return; }
    var pgb = e.target.closest('[data-pg]'); if (pgb && !pgb.disabled) { st.page = Number(pgb.getAttribute('data-pg')); paintGrid(); var gg = $('#fc-latest') || $('#fc-grid'); if (gg) gg.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); return; }
    if (e.target.closest('[data-fc-reset]') || e.target.closest('[data-fc-clear]')) { st.q = ''; st.cat = e.target.closest('[data-fc-reset]') ? 'الكل' : st.cat; st.page = 1; save(); render(); window.scrollTo(0, 0); list.scrollTop = 0; return; }
    var gb = e.target.closest('[data-fc-group]'); if (gb) { st.cat = gb.getAttribute('data-fc-group'); st.page = 1; st.q = ''; save(); render(); window.scrollTo(0, 0); list.scrollTop = 0; return; }
    var a = e.target.closest('a[href^="#featured-content/"]'); if (a) internal++;
  });

  /* ---------- صفحة القراءة ---------- */
  function related(a) {
    var out = [], seen = { }; seen[a.slug] = 1;
    function add(x) { if (x && !seen[x.slug] && out.length < 3) { seen[x.slug] = 1; out.push(x); } }
    (DATA || []).filter(function (x) { return (a.bodyUrl || !x.bodyUrl) && x.category === a.category; }).forEach(add);
    (a.related || []).forEach(function (s) { add(bySlug(s)); });
    (DATA || []).filter(function (x) { return a.bodyUrl || !x.bodyUrl; }).forEach(add);
    return out;
  }
  /* تنويع داخل النص من غير تغيير أي كلمة: أول ظهور لعدد محدود من كلمات المقال المفتاحية
     يتلف في <em class="fc-hl"> فيطلع ملوّن وتحته خط. لو مفيش كلمات مفتاحية، النص يفضل زي ما هو. */
  function fcHl(text, kws, used) {
    var out = esc(text), k, e, i, pos = 0;
    for (k = 0; k < (kws || []).length && used.n < 4; k++) {
      e = esc(String(kws[k] == null ? '' : kws[k])).replace(/^\s+|\s+$/g, '');
      if (e.length < 3 || used.m[e]) continue;
      i = out.indexOf(e, pos);
      if (i < 0) continue;
      if (out.lastIndexOf('<', i) > out.lastIndexOf('>', i)) continue;
      out = out.slice(0, i) + '<em class="fc-hl">' + e + '</em>' + out.slice(i + e.length);
      pos = i + e.length + 24;
      used.m[e] = 1; used.n++;
    }
    return out;
  }
  function body(a) {
    var rel = related(a)[0], h2n = 0, did = false, used = { n: 0, m: {} };
    var kws = (a.keywords || []).slice();
    return (a.body || []).map(function (b) {
      if (b.t === 'h2') { h2n++; var pre = ''; if (h2n === 2 && rel && !did) { did = true; pre = '<aside class="fc-inline" data-content-type="article"><small>اقرأ أيضًا</small><a href="#featured-content/' + esc(rel.slug) + '">' + esc(rel.title) + '</a></aside>'; } return pre + '<h2>' + esc(b.x) + '</h2>'; }
      if (b.t === 'quote') return '<blockquote>' + esc(b.x) + '</blockquote>';
      if (b.t === 'ul') return '<ul>' + b.x.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
      if (b.t === 'cta') return '';
      return '<p>' + fcHl(b.x, kws, used) + '</p>';
    }).join('');
  }
  function savedKey(uid) { return 'aqh-saved:' + (uid || 'guest'); }
  function getUser() {
    return new Promise(function (res) {
      try { var s = window.aqeeqSupabase; if (!s || !s.auth) return res(null); s.auth.getSession().then(function (r) { res(r && r.data && r.data.session ? r.data.session.user : null); }, function () { res(null); }); } catch (e) { res(null); }
    });
  }
  function getSaved(uid) { try { return JSON.parse(localStorage.getItem(savedKey(uid)) || '[]'); } catch (e) { return []; } }

  function nextOf(a) {
    var all = newest().filter(function (x) { return a.bodyUrl || !x.bodyUrl; }); if (all.length < 2) return null;
    for (var i = 0; i < all.length; i++) { if (all[i].slug === a.slug) return all[(i + 1) % all.length]; }
    return null;
  }
  function nextBar(a) {
    var nx = nextOf(a); if (!nx) return '';
    return '<div class="fc-next"><div class="fc-next-t"><small>المقال التالي</small><b>' + esc(nx.title) + '</b></div>' +
      '<div class="fc-next-act"><a class="fc-ghost" href="' + esc(libraryHref()) + '"><span>رجوع للمكتبة</span></a>' +
      '<a class="fc-btn" href="' + esc(articleHref(nx.slug)) + '"><span>اقرأ التالي</span>' + ARROW + '</a></div></div>';
  }
  function showMissing(host) {
    host.innerHTML = '<div class="fc-art"><div class="fc-msg"><p>هذا المحتوى غير متاح حاليًا.</p><a class="fc-btn" href="#featured-content"><span>رجوع إلى المحتوى المميز</span>' + ARROW + '</a></div></div>';
    document.title = 'محتوى غير متاح | AQEQ ASTRO';
  }
  function matchingPrerender(host, slug) {
    var art = host && $('[data-fc-prerender]', host);
    return art && art.getAttribute('data-fc-prerender') === slug && $('#fc-art-title', art) && $('.fc-body', art) ? art : null;
  }
  function wirePrerender(art, slug) {
    if (!art || art._fcWired) return;
    var act = $('.fc-actions', art), title = $('#fc-art-title', art);
    if (!act || !title) return;
    art._fcWired = true;
    var info = { title: title.textContent, slug: slug };
    act.insertAdjacentHTML('beforeend', '<div class="fc-end-tools"><span class="fc-share"><button type="button" class="fc-fab" data-fc-share aria-haspopup="menu" aria-expanded="false" aria-label="مشاركة المقال">' + ICO.share + '</button>' + shareMenuFor(info) + '</span></div>');
    wireShare(art, info);
  }
  function showReader(slug) {
    var a = bySlug(slug), host = $('#fc-reader-body');
    var prerender = matchingPrerender(host, slug);
    reader.classList.add('fc-open'); if (!prerender) reader.scrollTop = 0;
    // The full published article is already in the document. Do not fetch a
    // second body or replace the text, title, image, or scroll position.
    if (prerender && isArticlePage()) {
      wirePrerender(prerender, slug);
      if (a && !host.querySelector('[data-fc-prerender-extras]')) {
        var tools = $('.fc-end-tools', prerender);
        if (tools && !$('[data-fc-save]', tools)) {
          tools.insertAdjacentHTML('afterbegin','<button type="button" class="fc-fab" data-fc-save aria-pressed="false" aria-label="حفظ المقال">'+ICO.save+'<span class="fc-sr">حفظ المقال</span></button>');
          wireSave(prerender, slug, false);
        }
        var extra = document.createElement('div');extra.setAttribute('data-fc-prerender-extras','');
        extra.innerHTML=nextBar(a)+'<div class="fc-art fc-art-cta">'+ctaCard(CAT_CTA[a.category]||'chart','article')+'</div><section class="fc-related" aria-labelledby="fc-rel-t"><h2 id="fc-rel-t">محتوى ذو صلة</h2><div class="fc-grid">'+related(a).map(function(x,i){return card(x,i,true);}).join('')+'</div></section>';
        var back=$('.fc-back-cta',host);if(back)back.before(extra);else host.append(extra);
      }
      return;
    }
    if (!a) {
      if (prerender) { wirePrerender(prerender, slug); return; }
      /* كاش محلي قديم (زيارة سابقة) + فشل تحميل الشبكة = المقال الجديد مش موجود في القائمة.
         جرّب الشبكة مرة تانية قبل ما نقول «غير متاح». */
      if (offline && !showReader._netTried) {
        showReader._netTried = true;
        host.innerHTML = '<div class="fc-art"><p role="status">جارٍ تحميل المقال...</p></div>';
        load().then(function () { if (bySlug(slug)) { showReader._netTried = false; showReader(slug); } else { showMissing(host); } });
        return;
      }
      showMissing(host); return;
    }
    showReader._netTried = false;
    if (a.bodyUrl && !Array.isArray(a.body)) {
      if (prerender) wirePrerender(prerender, slug);
      else host.innerHTML = '<div class="fc-art"><p role="status">جارٍ تحميل المقال...</p></div>';
      ensureBody(a).then(function () {
        if (currentSlug() === slug) showReader(slug);
      }).catch(function () {
        if (currentSlug() !== slug || matchingPrerender(host, slug)) return;
        host.innerHTML = '<div class="fc-art"><p role="status">تعذّر تحميل المقال. حاول مرة أخرى.</p><button type="button" class="fc-btn" data-body-retry>إعادة المحاولة</button></div>';
        $('[data-body-retry]', host).addEventListener('click', function () { showReader(slug); });
      });
      return;
    }
    if (prerender && (!Array.isArray(a.body) || !a.body.length)) return;
    document.title = a.title + ' | AQEQ ASTRO';
    try { document.documentElement.setAttribute('data-aq-lib', ''); } catch (e) { }
    var rel = related(a);
    var backLbl = backTarget() ? backTarget()[1] : 'رجوع إلى المحتوى المميز';
    var shareMenu = shareMenuFor(a);
    host.innerHTML =
      '<ol class="fc-crumb" aria-label="مسار التنقل" style="width:min(1000px,100%);margin-inline:auto;margin-bottom:14px"><li><a href="#home">الرئيسية</a></li><li><a href="#featured-content">محتوى مميز</a></li><li aria-current="page">' + esc(a.category) + '</li></ol>' +
      '<article class="fc-art2" data-content-id="' + esc(a.id) + '" data-content-type="article" data-slug="' + esc(a.slug) + '" data-category="' + esc(a.category) + '">' +
      '<div class="fc-hero-card' + (/placeholder/i.test(String(a.coverImage || '')) ? ' fc-hero-ph' : '') + '"><img src="' + esc(a.coverImage) + '" alt="' + esc(a.coverAlt) + '" decoding="async">' +
      '<div class="fc-hero-tools"><button type="button" class="fc-fab" data-fc-back aria-label="' + esc(backLbl) + '">' + ARROW + '</button>' +
      '<span class="fc-hero-tools-g"><button type="button" class="fc-fab" data-fc-save aria-pressed="false" aria-label="حفظ المقال">' + ICO.save + '<span class="fc-sr">حفظ المقال</span></button>' +
      '<span class="fc-share"><button type="button" class="fc-fab" data-fc-share aria-haspopup="menu" aria-expanded="false" aria-label="مشاركة المقال">' + ICO.share + '</button>' + shareMenu + '</span></span></div>' +
      '<div class="fc-hero-ov">' + topic(a) + '<h1 id="fc-art-title" tabindex="-1">' + esc(a.title) + '</h1></div></div>' +
      '<div class="fc-sheet"><div class="fc-stats">' +
      '<span class="fc-stat">' + ICO.tag + '<span>' + esc(a.category) + '</span></span>' +
      '<span class="fc-stat">' + ICO.clock + '<span>' + esc(a.readingTime) + ' دقائق قراءة</span></span>' +
      '<span class="fc-stat">' + ICO.cal + '<span>' + esc(fmtDate(a.publishedAt)) + '</span></span></div>' +
      (a.excerpt ? '<p class="fc-intro">' + esc(a.excerpt) + '</p>' : '') +
      '<div class="fc-body">' + body(a) + '</div>' +
      '<div class="fc-actions"><span class="fc-saved" role="status"></span></div></div></article>' +
      nextBar(a) +
      '<div class="fc-art fc-art-cta">' + ctaCard(CAT_CTA[a.category] || 'chart', 'article') + '</div>' +
      '<section class="fc-related" aria-labelledby="fc-rel-t"><h2 id="fc-rel-t">محتوى ذو صلة</h2><div class="fc-grid">' + rel.map(function (x, i) { return card(x, i, true); }).join('') + '</div></section>' +
      '<div class="fc-back-cta"><a class="fc-btn" href="' + (backTarget() ? backTarget()[0] : '#featured-content') + '"><span>' + (backTarget() ? backTarget()[1] : 'العودة إلى المحتوى المميز') + '</span>' + ARROW + '</a></div>';
    try {
      var _ht = $('.fc-hero-tools', host), _sw = $('.fc-hero-tools .fc-share', host), _sv = $('.fc-hero-tools [data-fc-save]', host), _act = $('.fc-actions', host);
      var _bt = $('[data-fc-back]', host); if (_bt && _bt.parentNode) _bt.parentNode.removeChild(_bt);
      if (_act && (_sw || _sv)) {
        var _row = document.createElement('div'); _row.className = 'fc-end-tools';
        if (_sv) _row.appendChild(_sv);
        if (_sw) _row.appendChild(_sw);
        _act.appendChild(_row);
      }
      if (_ht && _ht.parentNode) _ht.parentNode.removeChild(_ht);
    } catch (e) { }
    wireSave(host, slug, false);
    wireShare(host, a);
    var _be = $('[data-fc-back]', host); if (_be) _be.addEventListener('click', goBack);
    var h1 = $('#fc-art-title', host); if (h1) h1.focus({ preventScroll: true });
  }
  var FROM = {
    chart: ['#chart', 'العودة إلى الخريطة الفلكية'], lifepath: ['#lifepath', 'العودة إلى مسار الحياة'],
    matrix: ['#matrix', 'العودة إلى مصفوفة القدر'], sky: ['#sky', 'العودة إلى السماء'],
    featured: ['#featured-content', 'العودة إلى المحتوى المميز'], home: ['#home', 'العودة إلى الرئيسية']
  };
  function backTarget() { return FROM[fromKey] || null; }
  function goBack() { if (isArticlePage()) { location.href = '/library/'; return; } var t = backTarget(); if (t) { fromKey = ''; location.hash = t[0]; return; } if (internal > 0) { internal--; history.back(); } else location.hash = '#featured-content'; }
  if (document.documentElement.getAttribute('data-aq-article')) {
    reader.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#featured-content"]'); if (!a) return;
      var m = /^#featured-content\/([\w-]+)/.exec(a.getAttribute('href') || '');
      e.preventDefault(); e.stopPropagation();
      location.href = m ? ('/articles/' + m[1] + '/') : '/library/';
    }, true);
  }
  reader.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#featured-content/"]'); if (a) internal++;
    if (!e.target.closest('.fc-share')) { var m = $('.fc-menu', reader); if (m && !m.hidden) { m.hidden = true; var b = $('[data-fc-share]', reader); if (b) b.setAttribute('aria-expanded', 'false'); } }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && reader.classList.contains('fc-open')) { var m = $('.fc-menu', reader); if (m && !m.hidden) { m.hidden = true; return; } goBack(); } });

  /* ---------- التوجيه ---------- */
  function route() {
    var art = document.documentElement.getAttribute('data-aq-article');
    if (art) {
      list.classList.add('fc-open');
      if (loadState === 'ready') showReader(art);
      else { reader.classList.add('fc-open'); wirePrerender(matchingPrerender($('#fc-reader-body'), art), art); }
      return;
    }
    var h = decodeURIComponent(location.hash || ''), m;
    if ((m = /^#article-([\w-]+)$/.exec(h))) { location.replace('#featured-content/' + m[1]); return; }
    if ((m = /^#featured-content\/([\w-]+)(?:\?from=([\w-]+))?$/.exec(h))) {
      list.classList.add('fc-open'); fromKey = m[2] || '';
      if (loadState === 'ready') showReader(m[1]); else { reader.classList.add('fc-open'); }
      return;
    }
    reader.classList.remove('fc-open');
    var on = h === '#featured-content';
    list.classList.toggle('fc-open', on);
    if (on) {
      document.title = 'محتوى مميز | AQEQ ASTRO';
      var host = $('#fc-list-body'); if (host && !host.firstChild) render();
    } else releaseList();
  }
  function wakeFeatured() {
    route();
    if (loadState === 'idle' && /^#featured-content(?:\/|$)/.test(location.hash)) load();
  }
  if (document.documentElement.matches('[data-aq-native-performance]')) {
    window.addEventListener('hashchange', wakeFeatured);
    wakeFeatured();
  } else {
    window.addEventListener('hashchange', route);
    render(); route();
    var staticArticle=isArticlePage()&&matchingPrerender($('#fc-reader-body'),currentSlug());
    if(staticArticle&&'IntersectionObserver' in window){
      var end=$('.fc-actions',staticArticle)||staticArticle;
      var io=new IntersectionObserver(function(entries){if(entries.some(function(x){return x.isIntersecting;})){io.disconnect();load();}}, {rootMargin:'700px 0px'});io.observe(end);
    }else load();
  }
})();
