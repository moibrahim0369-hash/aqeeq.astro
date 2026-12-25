/*!
 * Aqeeq Astro — i18n runtime (English UI layer)
 * ---------------------------------------------------------------
 * Arabic stays the source of truth and the default. This script does
 * nothing at all unless English is selected, so Arabic visitors see
 * exactly the same page as before.
 *
 * English is chosen by, in order:
 *   1. ?lang=en / ?lang=ar in the URL (remembered in localStorage)
 *   2. a saved choice from a previous visit
 *   3. the phone or browser language (en* -> English)
 *   4. the country guessed from the device time zone (English-speaking
 *      countries only)
 *
 * It then translates visible text and a few attributes using
 * i18n/en.json, whose keys are the exact Arabic strings. Anything not
 * in the dictionary is left in Arabic, never blanked.
 *
 * Exposed for other scripts:
 *   AQ_i18n.lang            'ar' | 'en'
 *   AQ_i18n.t(arabicText)   English for that Arabic string, or the input
 *   AQ_i18n.set('en'|'ar')  switch and remember
 *   AQ_i18n.missing         Arabic strings seen on this page with no English
 */
(function () {
  'use strict';

  var STORE_KEY = 'aq-lang';
  // Auto-detection is OFF until the English layout is approved. With this
  // false, English only opens through ?lang=en or a saved choice.
  var AUTODETECT = false;
  var CSS_HREF = 'en.css';
  var SKIP_SELECTOR = [
    '[data-no-i18n]',
    '#featured-content',
    '#featured-reader',
    '.fc-page',
    '#library',
    '.lib-text',
    'script',
    'style',
    'noscript'
  ].join(',');
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'value'];
  var META = [
    ['meta[name="description"]', 'content'],
    ['meta[property="og:title"]', 'content'],
    ['meta[property="og:description"]', 'content'],
    ['meta[name="twitter:title"]', 'content'],
    ['meta[name="twitter:description"]', 'content']
  ];

  // Countries where English is the working language of most phones.
  var EN_COUNTRIES = {
    US: 1, GB: 1, CA: 1, AU: 1, NZ: 1, IE: 1, SG: 1, ZA: 1, IN: 1, PH: 1,
    NG: 1, KE: 1, GH: 1, PK: 1, MY: 1, AE: 1, QA: 1, KW: 1, BH: 1, OM: 1, SA: 1
  };
  // Time zone -> country, only for the zones that decide English vs Arabic.
  var TZ_COUNTRY = {
    'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US',
    'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Anchorage': 'US',
    'Pacific/Honolulu': 'US', 'America/Toronto': 'CA', 'America/Vancouver': 'CA',
    'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Australia/Sydney': 'AU',
    'Australia/Melbourne': 'AU', 'Australia/Perth': 'AU', 'Pacific/Auckland': 'NZ',
    'Asia/Singapore': 'SG', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN',
    'Asia/Manila': 'PH', 'Asia/Jakarta': 'ID', 'Asia/Karachi': 'PK',
    'Asia/Kuala_Lumpur': 'MY', 'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE',
    'Africa/Accra': 'GH', 'Africa/Johannesburg': 'ZA', 'Asia/Dubai': 'AE',
    'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH',
    'Asia/Muscat': 'OM', 'Asia/Riyadh': 'SA', 'Africa/Cairo': 'EG',
    'Africa/Casablanca': 'MA', 'Africa/Algiers': 'DZ', 'Africa/Tunis': 'TN',
    'Asia/Amman': 'JO', 'Asia/Beirut': 'LB', 'Asia/Baghdad': 'IQ'
  };

  var dict = null;
  var lang = 'ar';
  var applying = false;
  var missing = [];
  var missingSeen = {};

  function norm(s) {
    return String(s).replace(/\s+/g, ' ').trim();
  }

  function detectCountry() {
    try {
      var tz = (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || '';
      if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
      var parts = String(navigator.language || '').split('-');
      if (parts[1]) return parts[1].toUpperCase();
    } catch (e) {}
    return '';
  }

  function detect() {
    /* الترجمة بالطلب فقط: ?lang=en أو ?lang=ar. مفيش اكتشاف تلقائي ومفيش تذكّر،
       فالزائر العادي بيفضل عربي لحد ما محمد يوافق. */
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'en' || q === 'ar') return q;
      if (!AUTODETECT) return 'ar';

      var langs = navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language || ''];
      for (var i = 0; i < langs.length; i++) {
        var l = String(langs[i] || '').toLowerCase();
        if (l.indexOf('ar') === 0) return 'ar';
        if (l.indexOf('en') === 0) return 'en';
      }
      if (EN_COUNTRIES[detectCountry()]) return 'en';
    } catch (e) {}
    return 'ar';
  }

  function dictUrl() {
    var s = document.currentScript;
    if (!s) {
      var all = document.getElementsByTagName('script');
      for (var i = all.length - 1; i >= 0; i--) {
        if (all[i].src && all[i].src.indexOf('i18n.js') !== -1) { s = all[i]; break; }
      }
    }
    if (!s || !s.src) return 'i18n/en.json';
    return s.src.replace(/i18n\.js.*$/, 'en.json');
  }

  function lookup(text) {
    if (!dict) return null;
    var key = norm(text);
    if (!key) return null;
    var hit = dict[key];
    if (hit) return hit;
    // Trailing punctuation variants ("..." / "؟") often differ by one char.
    var alt = key.replace(/[.،,؛;:!?؟]+$/, '');
    if (alt && alt !== key && dict[alt]) return dict[alt];
    if (key.length > 1 && !missingSeen[key]) {
      missingSeen[key] = 1;
      missing.push(key);
    }
    return null;
  }

  function translateText(node) {
    var raw = node.nodeValue;
    if (!raw || !/[^\s]/.test(raw)) return;
    var tr = lookup(raw);
    if (!tr) return;
    var key = norm(raw);
    var at = raw.indexOf(key);
    if (at < 0) return;
    node.nodeValue = raw.slice(0, at) + tr + raw.slice(at + key.length);
  }

  function translateAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      var v = el.getAttribute(a);
      if (!v) continue;
      var tr = lookup(v);
      if (tr) el.setAttribute(a, tr);
    }
  }

  function skipped(el) {
    try { return !!(el.closest && el.closest(SKIP_SELECTOR)); } catch (e) { return false; }
  }

  /* An element that carries its own English copy (data-i18n-en) is translated as a
     whole: the dictionary walk would otherwise translate its inner text nodes one by
     one, which splits a sentence that the Arabic original breaks across a <strong>. */
  function applyTagged(root) {
    var list = [];
    if (root.nodeType === 1 && root.hasAttribute && root.hasAttribute('data-i18n-en')) list.push(root);
    if (root.querySelectorAll) list = list.concat([].slice.call(root.querySelectorAll('[data-i18n-en]')));
    for (var i = 0; i < list.length; i++) {
      var el = list[i], en = el.getAttribute('data-i18n-en');
      if (!en || !el.textContent.replace(/\s+/g, ' ').trim()) continue;
      if (el.getAttribute('data-i18n-done') === en) continue;
      el.textContent = en;
      el.setAttribute('data-i18n-done', en);
    }
  }

  function walk(root) {
    if (!root) return;
    applyTagged(root);
    if (root.nodeType === 3) {
      if (!skipped(root.parentElement)) translateText(root);
      return;
    }
    if (root.nodeType !== 1) return;
    if (root.closest && root.closest(SKIP_SELECTOR)) return;

    translateAttrs(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n;
    while ((n = tw.nextNode())) {
      if (n.parentElement && skipped(n.parentElement)) continue;
      translateText(n);
    }
    var tagged = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label],[title],[alt]') : [];
    for (var i = 0; i < tagged.length; i++) {
      if (!skipped(tagged[i])) translateAttrs(tagged[i]);
    }
  }

  function translateMeta() {
    var title = document.querySelector('title');
    if (title) translateText(title.firstChild || title);
    if (document.title) {
      var tr = lookup(document.title);
      if (tr) document.title = tr;
    }
    for (var i = 0; i < META.length; i++) {
      var el = document.querySelector(META[i][0]);
      if (!el) continue;
      var v = el.getAttribute(META[i][1]);
      var e = lookup(v);
      if (e) el.setAttribute(META[i][1], e);
    }
  }

  function loadCss() {
    try {
      var href = dictUrl().replace(/en\.json.*$/, CSS_HREF);
      if (document.querySelector('link[data-aq-i18n-css]')) return;
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      l.setAttribute('data-aq-i18n-css', '1');
      document.head.appendChild(l);
    } catch (e) {}
  }

  // Back arrows point the other way once the page reads left to right.
  function flipArrows(root) {
    var tw = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null, false);
    var n;
    while ((n = tw.nextNode())) {
      var v = n.nodeValue;
      if (!v || v.indexOf('\u2190') === -1) continue;
      n.nodeValue = v.replace(/\u2190/g, '\u2192');
    }
  }

  function applyDocument() {
    var html = document.documentElement;
    html.setAttribute('lang', 'en');
    html.setAttribute('dir', 'ltr');
    html.classList.add('aq-i18n-en');
    loadCss();
    translateMeta();
    applying = true;
    walk(document.body);
    flipArrows(document.body);
    applying = false;
  }

  // The header already has an AR / EN button; in English mode it switches to
  // Arabic, and in Arabic mode to English. The old direction toggle is stopped.
  function bindSwitcher() {
    var btn = document.getElementById('aq-lang-toggle');
    if (!btn || btn.getAttribute('data-aq-i18n') === '1') return;
    btn.setAttribute('data-aq-i18n', '1');
    btn.textContent = lang === 'en' ? 'EN / AR' : 'AR / EN';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      set(lang === 'en' ? 'ar' : 'en');
    }, true);
  }

  function observe() {
    if (!window.MutationObserver || !document.body) return;
    var queued = false;
    var pending = [];
    var obs = new MutationObserver(function (records) {
      if (applying) return;
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === 'characterData') pending.push(r.target);
        else if (r.addedNodes && r.addedNodes.length) {
          for (var j = 0; j < r.addedNodes.length; j++) pending.push(r.addedNodes[j]);
        }
      }
      if (queued || !pending.length) return;
      queued = true;
      var run = function () {
        queued = false;
        applying = true;
        var batch = pending.splice(0, pending.length);
        for (var k = 0; k < batch.length; k++) {
          try { walk(batch[k]); } catch (e) {}
        }
        applying = false;
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 800 });
      else setTimeout(run, 120);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    lang = detect();
    bindSwitcher();
    if (lang !== 'en') {
      window.AQ_i18n = { lang: 'ar', t: function (s) { return s; }, set: set, missing: missing };
      return;
    }
    fetch(dictUrl(), { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        dict = (json && json.strings) || json || {};
        window.AQ_i18n = {
          lang: 'en',
          t: function (s) { return lookup(s) || s; },
          set: set,
          missing: missing,
          ready: true
        };
        applyDocument();
        bindSwitcher();
        observe();
        document.documentElement.classList.add('aq-i18n-ready');
      })
      .catch(function () {
        // Dictionary failed to load: stay in Arabic rather than showing a half page.
        window.AQ_i18n = { lang: 'ar', t: function (s) { return s; }, set: set, missing: missing };
      });
  }

  function set(next) {
    try { localStorage.setItem(STORE_KEY, next); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.set('lang', next);
    location.href = u.toString();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* Legacy studio does not mount the public navigation. */
if(location.pathname.startsWith('/studio/')){(function(){if(window.__aqGlyphLoaderQueued||window.__aqGlyphLoaderStarted)return;window.__aqGlyphLoaderQueued=true;const x=document.createElement('script');x.src='/assets/js/aq-astro-glyph-loader.js?v=sha256-491a865f37f81862';(document.head||document.documentElement).append(x);})();}
