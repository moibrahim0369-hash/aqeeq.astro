/* قفل نصوص الفلك على السيرفر (astro-lock v1، 2026-12-05).
   كل نصوص المكتبة (تفسيرات، أنماط، عبورات، طاقة، مصفوفة، فيديك، غربيّة، توافق) بتيجي من الخادم:
   - زائر من غير تسجيل دخول: نسخة الـhook المختصرة بس + دعوة «سجّل دخول تكمل». مفيش أي نص كامل.
   - حساب مسجل: النص الكامل (astro-content بتاريخ ميلاد الحساب، أو compat-content للتوافق).
   مفتاح الإيقاف: window.AQ_ASTRO_LOCK_V1 = false قبل التحميل. */
(function () {
  'use strict';
  if (window.AQ_ASTRO_LOCK_V1 === false || window.__aqLockV1) return;
  window.__aqLockV1 = 1;

  var KEY = 'sb_publishable_48pQKHVWg0AXYDRlcNH-HQ_iRyfDMdC';
  var BASE = 'https://trcveoewbxqzhhvzawxy.supabase.co/functions/v1/';
  var FN_ASTRO = BASE + 'astro-content';
  var FN_COMPAT = BASE + 'compat-content';

  /* عائلات النصوص اللي اتنقلت للسيرفر (كل مسار منها موجود في astro_private_files) */
  var FAMILIES = /^(interpretations\/|western\/|patterns\/|sky-readings\/|transits\/|energy\/|sign-traits\/|vedic\/|sky-aspects\/|matrix\/|synastry\/|chiron-extensions\.json$)/;
  /* التوافق: تسجيل دخول بس (مفيش تاريخ ميلاد مطلوب) */
  var COMPAT = /^(synastry\/|matrix\/(?:gemini|additions)\/compat-)/;

  var cache = {}, served = {}, signedIn = false, ctaShown = false;

  function libPath(u) {
    var s = String(u || '').split('#')[0].split('?')[0];
    var i = s.indexOf('assets/data/');
    if (i > -1) return s.slice(i + 'assets/data/'.length);
    i = s.indexOf('/data/');
    if (i > -1) return s.slice(i + '/data/'.length);
    if (s.indexOf('data/') === 0) return s.slice('data/'.length);
    return null;
  }

  function json(o) {
    return new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }

  function session() {
    var sb = window.aqeeqSupabase;
    if (!sb || !sb.auth || !sb.auth.getSession) return Promise.resolve(null);
    return sb.auth.getSession().then(function (r) {
      return (r && r.data && r.data.session) || null;
    }).catch(function () { return null; });
  }

  function birthKey() {
    var C = window.AqeeqChartContext, n = null;
    try { n = C && C.getOrPrefill ? C.getOrPrefill() : null; } catch (e) { n = null; }
    if (!n || !n.y || !n.m || !n.d) return null;
    var p = function (x) { return ('0' + x).slice(-2); };
    return n.y + '-' + p(n.m) + '-' + p(n.d);
  }

  function hookFor(path) {
    return fetch(FN_ASTRO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify({ paths: [path] })
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var f = j && j.files && j.files[path];
      if (!f || typeof f !== 'object') return null;
      if (f.hook !== undefined && f.hook !== null) return f.hook;
      return null;
    }).catch(function () { return null; });
  }

  function fullFor(path, ses) {
    var h = { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + ses.access_token };
    if (COMPAT.test(path)) {
      return fetch(FN_COMPAT, { method: 'POST', headers: h, body: JSON.stringify({ path: path }) })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    var body = { paths: [path] }, b = birthKey();
    if (b) body.birth = b;
    return fetch(FN_ASTRO, { method: 'POST', headers: h, body: JSON.stringify(body) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var f = j && j.files && j.files[path];
        if (!f || typeof f !== 'object') return null;
        if (f.locked === true) return null;      /* مقفول (مفيش تاريخ ميلاد أو الكوتا) */
        if (f.hook !== undefined && f.payload === undefined) return null;
        return f;
      })
      .catch(function () { return null; });
  }

  function serve(path) {
    return session().then(function (ses) {
      signedIn = !!ses;
      var full = ses ? fullFor(path, ses) : Promise.resolve(null);
      return full.then(function (payload) {
        if (payload !== null && payload !== undefined) { hideShort(); return json(payload); }
        return hookFor(path).then(function (h) {
          if (h === null) return null;
          noteShort();
          return json(h);
        });
      });
    });
  }

  function hideShort() {
    served.short = false;
    var b = document.getElementById('aql-cta');
    if (b && b.parentNode) { b.parentNode.removeChild(b); ctaShown = false; }
  }

  function noteShort() {
    served.short = true;
    if (ctaShown || !document.body) return;
    if (document.getElementById('aql-cta')) return;
    ctaShown = true;
    var bar = document.createElement('div');
    bar.id = 'aql-cta';
    bar.innerHTML = '<span>' + (signedIn ? 'قراءة مختصرة' : 'قراءة مختصرة') + '</span><a href="#account">' +
      (signedIn ? 'أضف تاريخ ميلادك لتكمل' : 'سجّل دخول تكمل') + '</a>';
    document.body.appendChild(bar);
  }

  var _fetch = window.fetch ? window.fetch.bind(window) : null;
  if (!_fetch) return;
  window.fetch = function (input, init) {
    var u = typeof input === 'string' ? input : (input && input.url) || '';
    var p = libPath(u);
    if (!p || !FAMILIES.test(p)) return _fetch(input, init);
    var key = u;
    if (!cache[key]) {
      cache[key] = serve(p).then(function (r) { return r || _fetch(input, init); });
    }
    return cache[key].then(function (r) { return r.clone(); });
  };
})();
