/* Keep the home hero from painting while a tool takes over. Never change layout on Home. */
(function () {
  if (!document.getElementById('aq-route-early')) return;
  var root = document.documentElement;
  var style = document.createElement('style');
  style.id = 'aq-tool-first-paint';
  style.textContent = 'html[data-aqr]:not([data-aqr="home"]) body main > #home.aqh{display:none!important}';
  document.head.appendChild(style);
  function sync() {
    var hash = location.hash || (window.AqNativeRoute && window.AqNativeRoute.hash) || '#home';
    root.setAttribute('data-aqr', hash.slice(1).split(/[/?]/)[0] || 'home');
  }
  sync();
  addEventListener('hashchange', sync, true);
  addEventListener('pageshow', sync);
})();
/* ==== assets/js/featured-store.js ==== */
/* تحميل واحد مشترك لملف المحتوى المميز: كل السكربتات تنتظر نفس الجلب
   بدل ما كل واحد يعيد تحميل الملف (852KB) بنفسه. */
window.AQ_FC = (function () {
  var p = null;
  return function () {
    if (!p) {
      var u = 'assets/data/featured-content.json' + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
      p = fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
      p.catch(function () { p = null; });
    }
    return p.then(function (d) {
      if (!d || typeof d !== 'object') return d;
      if (Array.isArray(d)) return d.slice();
      return Object.assign({},d,Array.isArray(d.articles)?{articles:d.articles.slice()}:{});
    });
  };
})();
;
/* ==== assets/js/library-hide-signs-v1.js ==== */
/* مقالات الأبراج ليها صفحتها (signs.html) — بنشيلها من مكتبة المحتوى المميز
   عشان ما تتكررش. مفيش أي حذف من featured-content.json: الفلترة على القراءة بس،
   وصفحة الأبراج بتحمّل featured-store لوحدها فبتفضل شايفة كل حاجة. */
(function () {
  'use strict';
  var SHARED = ['sun-in-twelve-signs', 'moon-in-twelve-signs', 'mars-in-twelve-signs', 'moon-in-signs',
    'rising-sign-compatibility', 'venus-sign-compatibility', 'synastry-vs-sun-sign'];
  var MYTH = /^(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)-myth$/;
  /* 19:23 — Mohamed: كل المقالات تفضل في المكتبة. مفيش إخفاء. */
  function hidden() { return false; }
  window.AQ_LIB_HIDDEN = hidden;
  var orig = window.AQ_FC;
  if (typeof orig !== 'function') return;
  window.AQ_FC = function () {
    return orig.apply(null, arguments).then(function (d) {
      if (d && Array.isArray(d.articles)) d.articles = d.articles.filter(function (a) { return !hidden(a); });
      return d;
    });
  };
})();
