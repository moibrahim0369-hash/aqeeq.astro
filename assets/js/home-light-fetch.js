/* عقيق أسترو: تخفيف وزن تحميل الصفحة الرئيسية. لا يغيّر أي نص ولا أي تصميم.
   ملفات data/interpretations (نحو 1.1 ميغابايت) لا تلزم لعرض الرئيسية؛ تُؤجَّل حتى أول نقرة
   أو ضغط مفتاح أو تغيير صفحة (أو 25 ثانية)، ثم تُجلب كالمعتاد. التمرير وحده لا يطلقها. */
(function () {
  var of = window.fetch; if (!of || window.__aqLightFetch) return; window.__aqLightFetch = 1;
  var go = false, q = [];
  function home() { var h = location.hash; return !h || h === '#' || h === '#home'; }
  function release() { if (go) return; go = true; q.splice(0).forEach(function (f) { f(); }); }
  ['click', 'keydown', 'hashchange', 'popstate'].forEach(function (e) { window.addEventListener(e, release, { once: true, passive: true, capture: true }); });
  setTimeout(release, 25000);
  window.fetch = function (u, o) {
    var s = typeof u === 'string' ? u : (u && u.url) || '';
    if (!go && /(^|\/)data\/interpretations\/[a-z_]+\.json/.test(s) && home()) {
      var a = arguments, self = this;
      return new Promise(function (ok, no) { q.push(function () { of.apply(self, a).then(ok, no); }); });
    }
    return of.apply(this, arguments);
  };
})();
