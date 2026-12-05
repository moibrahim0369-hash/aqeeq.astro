/* لودر نصوص «الكوكب في البيت» (PH) — تُجاب من الجدول المقفول بدل المستودع العام.
   بيتحمّل بعد astro-lock-v1.js، وقبل الباندل اللي بيقرأ AqReadings.PH.
   - مسجّل: بياخد النص الكامل من astro-content (عن طريق شيم القفل).
   - زائر: بياخد الـhook بس، زي باقي المكتبة، وشريط «سجّل دخول تكمل» بيظهر من الشيم.
   - مفيش نص فاضي ومفيش undefined: الحالة الافتراضية «بنجهّز قراءتك…». */
(function () {
  'use strict';
  if (window.__aqPhV1) return;
  window.__aqPhV1 = 1;

  var PATH = 'assets/data/sky-readings/ph.json';
  var WAIT = 'نجهّز قراءتك…';
  var CACHE_KEY = 'aq-ph-v1';
  var PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

  /* نكتب دايمًا على الكائن الحالي: sky-readings.js بيتحمّل lazy بعدنا وبيعيد تعيين window.AqReadings،
     فلو مسكنا مرجع ثابت (R) كان PH بيضيع. lib() بتجيب الكائن الحالي كل مرة. */
  function lib() { return (window.AqReadings = window.AqReadings || {}); }
  var done = false;
  var loaded = null;
  var guestOnly = false;
  var authRetry = false;   /* إعادة نداء واحدة لو الرد جه طعم مع إن فيه توكن جلسة */

  function waitMap(text) {
    var out = {};
    for (var i = 0; i < PLANETS.length; i++) {
      var arr = [];
      for (var h = 0; h < 12; h++) arr.push(text);
      out[PLANETS[i]] = arr;
    }
    return out;
  }

  /* شكل صالح: 10 كواكب × 12 نص، كلهم نصوص غير فاضية */
  function ok(o) {
    if (!o || typeof o !== 'object') return false;
    for (var i = 0; i < PLANETS.length; i++) {
      var v = o[PLANETS[i]];
      if (!v || v.length !== 12) return false;
      for (var h = 0; h < 12; h++) {
        if (typeof v[h] !== 'string' || !v[h].trim()) return false;
      }
    }
    return true;
  }

  function apply(ph) {
    loaded = ph;
    guestOnly = false;
    lib().PH = ph;
    done = true;
    try { window.dispatchEvent(new CustomEvent('aq:ph-ready')); } catch (e) {}
    repaintIfWaiting();
  }

  /* أي إعادة تعيين لـwindow.AqReadings بعد وصول النص مش هتضيّع PH */
  function reassert() {
    if (!loaded) return;
    var L = window.AqReadings || (window.AqReadings = {});
    if (L.PH !== loaded) L.PH = loaded;
  }
  window.addEventListener('load', reassert);
  window.addEventListener('aq:ph-ready', reassert);
  /* sky-readings.js بيتحمّل lazy بعد load، فبنعيد التأكيد كام مرة في أول 20 ثانية (رخيص، بدون أي نداء شبكة) */
  var ticks = 0, t = setInterval(function () { reassert(); if (++ticks > 100) clearInterval(t); }, 200);

  /* لو الصفحة رسمت «بنجهّز قراءتك…» قبل ما النص يوصل، بنخلي الراوتر يعيد الرسم مرة واحدة.
     مفيش لمس لأي نص: بنستخدم نفس مسار التنقل اللي الصفحة بتستخدمه أصلًا. */
  var repainted = false;
  function repaintIfWaiting() {
    if (repainted) return;
    var body = document.body;
    if (!body || !body.innerHTML || body.innerHTML.indexOf(WAIT) < 0) return;
    repainted = true;
    try { window.dispatchEvent(new Event('hashchange')); } catch (e) {}
  }
  window.addEventListener('aq:ph-ready', repaintIfWaiting);

  /* 1) كاش الجلسة: نفس النصوص من غير نداء تاني — بس لو فيه جلسة فعلًا.
     بعد الخروج الصفحة بتتعمل reload (you-menu.js) وsessionStorage بيفضل،
     فالكاش القديم (نص كامل) كان بيرجع للزائر. من غير توكن، الكاش بيتشال. */
  function hasToken() {
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = String(localStorage.key(i));
        if (/^sb-.*-auth-token/.test(k)) {
          var v = localStorage.getItem(k);
          if (v && v.length > 20) return true;
        }
      }
    } catch (e) {}
    return false;
  }
  try {
    var c = sessionStorage.getItem(CACHE_KEY);
    if (c && !hasToken()) { try { sessionStorage.removeItem(CACHE_KEY); } catch (e) {} c = null; }
    if (c) {
      var cached = JSON.parse(c);
      if (ok(cached)) { try { sessionStorage.removeItem('aq-si-reload'); } catch (e) {} apply(cached); return; }
    }
  } catch (e) {}

  /* 2) حالة انتظار فورية: أي قارئ لـ PH بيلاقي نص، مش undefined */
  lib().PH = waitMap(WAIT);

  /* 3) نداء واحد مجمّع لكل النصوص، والشيم بيتصرف في القفل والتوكن */
  function load() {
  fetch(PATH, { credentials: 'omit' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (!j) return;
      if (ok(j)) {
        apply(j);
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(j)); } catch (e) {}
        try { sessionStorage.removeItem('aq-si-reload'); } catch (e) {}
        authRetry = false;
        return;
      }
      /* زائر: الشيم بيرجّع الـhook كنص، أو {locked,hook}. بنعرضه بدل ما نسيب النص فاضي */
      var hook = '';
      if (typeof j === 'string') hook = j;
      else if (j.locked === true && typeof j.hook === 'string') hook = j.hook;
      if (hook && hook.trim()) {
        /* مستخدم مسجل رد له السيرفر بالطعم قبل ما الجلسة تجهز: نعيد النداء مرة واحدة */
        if (hasToken() && !authRetry) { authRetry = true; setTimeout(load, 1200); return; }
        guestOnly = true; apply(waitMap(hook.trim()));
      }
    })
    .catch(function () {
      /* فشل الشبكة: نسيب حالة الانتظار بدل undefined */
    });
  }
  load();

  /* تسجيل الخروج: الكاش والنص الكامل بيتفضّوا، والزائر بياخد الطعم.
     من غير كده النصوص الكاملة تفضل في sessionStorage والذاكرة بعد الخروج. */
  function clearAll() {
    try { sessionStorage.removeItem(CACHE_KEY); } catch (e) {}
    loaded = null;
    done = false;
    guestOnly = false;
    lib().PH = waitMap(WAIT);
  }
  var wasIn = null, authFirst = true;
  function watchAuth() {
    var sb = window.aqeeqSupabase;
    if (!sb || !sb.auth || !sb.auth.onAuthStateChange) return setTimeout(watchAuth, 300);
    sb.auth.onAuthStateChange(function (evt, session) {
      var nowIn = !!session;
      if (authFirst) { authFirst = false; wasIn = nowIn; return; }   /* أول حدث = حالة الصفحة نفسها، مفيش reload */
      if (wasIn === nowIn) return;          /* بنتحرك بس لما الحالة تتغيّر */
      wasIn = nowIn;
      if (nowIn) {                          /* دخل: reload مرة واحدة بس لو الصفحة معاها طعم زائر */
        var hasCache = false, guarded = false;
        try { hasCache = !!sessionStorage.getItem(CACHE_KEY); } catch (e) {}
        try { guarded = sessionStorage.getItem('aq-si-reload') === '1'; } catch (e) {}
        /* الصفحة المسجّلة بتحفظ النص الكامل في الكاش، فغياب الكاش = الصفحة معاها طعم زائر */
        if (!hasCache && !guarded) {
          try { sessionStorage.setItem('aq-si-reload', '1'); } catch (e) {}
          location.reload();
        }
        return;
      }
      /* خرج: نمسح كل مفاتيح aq-* من sessionStorage ونعمل reload مرة واحدة.
         الخروج مش حدث متكرر، والـreload بيضمن إن مفيش نص كامل فاضل في الذاكرة. */
      try {
        var ks = [], i, j;
        for (i = 0; i < sessionStorage.length; i++) ks.push(sessionStorage.key(i));
        for (j = 0; j < ks.length; j++) { if (String(ks[j]).indexOf('aq-') === 0) sessionStorage.removeItem(ks[j]); }
      } catch (e) {}
      location.reload();
    });
  }
  watchAuth();

  /* لما الصفحة ترجع من الكاش الخلفي، منعملش نداء تاني */
  window.addEventListener('pageshow', function () {
    if (done) return;
    try {
      var c2 = sessionStorage.getItem(CACHE_KEY);
      if (!c2) return;
      var again = JSON.parse(c2);
      if (ok(again)) apply(again);
    } catch (e) {}
  });
})();
