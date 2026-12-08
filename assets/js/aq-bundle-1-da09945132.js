/* ==== assets/js/route-keep-v1.js ==== */
/* إبقاء مسار الشاشة في العنوان (#library / #account / #saved / #my-reports).
   الموقع بيعرض الأقسام بالـ:target، يعني الشاشة اللي بتظهر هي اللي اسمها = الهاش.
   هنا بنفتح الشاشة الحقيقية، وبعدها نرجّع الاسم اللي المستخدم شايفه في العنوان، وبنعلّم
   الشاشة الحقيقية بكلاس .aq-route-on اللي بياخد نفس قواعد :target بالحرف
   (assets/css/route-alias.css). من غير الكلاس ده، أي اسم مالوش عنصر (#library) مش هيعرض حاجة.
   أسوأ حالة: لو حصل أي خطأ بنرجع للاسم الحقيقي، يعني السلوك القديم بالظبط. */
(function () {
  'use strict';
  if (window.AqKeepRoute) return;
  var ALIASES = ['#library', '#saved', '#my-reports', '#account'];
  function h(x) { return '#' + String(x || '').replace(/^#/, ''); }
  function user() { return (window.AqSession && window.AqSession.user) || null; }
  /* نفس اللي بتعمله you-page.js عشان شاشة «أنت» تفضل بشكلها الكامل */
  function appSync() {
    try { document.body.classList.toggle('yp-app', !!user() && /^#for-you/.test(location.hash)); } catch (e) {}
  }
  function clear() {
    document.documentElement.removeAttribute('data-aq-route');
    var on = document.querySelectorAll('.sec.aq-route-on');
    for (var i = 0; i < on.length; i++) on[i].classList.remove('aq-route-on');
    appSync();
  }
  function show(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    clear();
    document.documentElement.setAttribute('data-aq-route', id);
    el.classList.add('aq-route-on');
    if (id === 'for-you' && user()) { try { document.body.classList.add('yp-app'); } catch (e) {} }
    return true;
  }
  window.AqKeepRoute = function (alias, canonical) {
    var a = h(alias), c = h(canonical);
    try { if (location.hash !== c) location.replace(c); } catch (e) { return; }
    setTimeout(function () {
      try {
        history.replaceState(history.state, '', a);
        if (!show(c.slice(1))) { try { location.replace(c); } catch (e3) {} }
      } catch (e) { try { location.replace(c); } catch (e2) {} }
    }, 90);
  };
  /* مسار فرعي: #astro-maps/transit معناه قسم astro-maps بوضع transit.
     مفيش عنصر اسمه «astro-maps/transit»، فالـ:target لوحده ما بيعرضش أي حاجة،
     والضغط على «العبور» في المنيو كان بيغيّر العنوان وبس. هنا بنعرض القسم بنفس
     قواعد :target (نفس كلاس .aq-route-on) ونسيب الاسم في العنوان زي ما هو،
     عشان سكربت الأدوات يقرأ الوضع من الهاش. */
  function subSection() {
    var m = /^#([A-Za-z0-9_-]+)\//.exec(location.hash || '');
    if (!m) return null;
    var el = document.getElementById(m[1]);
    return (el && el.classList && el.classList.contains('sec')) ? el : null;
  }
  function syncSub() {
    var el = subSection();
    if (!el) return false;
    show(el.id);
    return true;
  }
  /* أي انتقال لمسار عادي بيرجّع الشاشة الطبيعية، عشان ما يفضلش فيه شاشة مفروضة */
  window.addEventListener('hashchange', function () {
    if (syncSub()) return;
    if (ALIASES.indexOf(location.hash) === -1) clear();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncSub);
  else syncSub();
  document.addEventListener('aq:session', function () { if (document.documentElement.getAttribute('data-aq-route') === 'for-you') appSync(); });
})();
;
/* ==== assets/js/fresh-data.js ==== */
/* Data freshness: JSON data/text files are always revalidated with the server (a cheap 304 when unchanged),
   so a text pushed to main shows up without waiting for the browser cache to expire.
   If the network is down, the cached copy is used instead, so nothing breaks offline. */
(function () {
  if (typeof window === 'undefined' || !window.fetch || window.__aqFreshData) return;
  window.__aqFreshData = 1;
  var orig = window.fetch.bind(window);
  var re = /\.json(?:$|[?#])/i;
  window.fetch = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var method = (init && init.method) || (input && input.method) || 'GET';
      var u = new URL(url, location.href);
      if (u.origin === location.origin && re.test(u.pathname + u.search) && String(method).toUpperCase() === 'GET' && !(init && init.cache)) {
        var fresh = Object.assign({}, init || {}, { cache: 'no-cache' });
        return orig(input, fresh).catch(function () { return orig(input, Object.assign({}, init || {}, { cache: 'force-cache' })); });
      }
    } catch (e) {}
    return orig(input, init);
  };
})();
