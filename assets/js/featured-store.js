/* تحميل واحد مشترك لملف المحتوى المميز: كل السكربتات تنتظر نفس الجلب
   بدل ما كل واحد يعيد تحميل الملف (852KB) بنفسه. */
window.AQ_FC = (function () {
  var p = null;
  return function () {
    if (!p) {
      var u = 'assets/data/featured-content.json' + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
      p = fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); });
      p.catch(function () { p = null; });
    }
    return p.then(function (t) { return JSON.parse(t); });
  };
})();
