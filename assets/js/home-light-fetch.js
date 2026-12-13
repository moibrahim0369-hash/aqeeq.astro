/* عقيق أسترو: تخفيف وزن تحميل الصفحة الرئيسية. لا يغيّر أي نص ولا أي تصميم.
   ملفات data/interpretations (نحو 1.1 ميغابايت) لا تلزم لعرض الرئيسية؛ تُؤجَّل حتى أول نقرة
   أو ضغط مفتاح أو تغيير صفحة (أو 25 ثانية). اختصارات الهيدر لا تحتاج بيانات التفسيرات. */
(function () {
  var of = window.fetch; if (!of || window.__aqLightFetch) return; window.__aqLightFetch = 1;
  var go = false, q = [];
  function home() { var h = location.hash; return !h || h === '#' || h === '#home'; }
  var triggers = ['click', 'keydown', 'hashchange', 'popstate'];
  function release(e) {
    if (go) return;
    // These shortcuts either leave this document or open search; neither uses natal interpretations.
    if (e && (e.type === 'click' || e.type === 'keydown') && e.target &&
        e.target.closest && e.target.closest('.aq-strip')) return;
    // A real link leaving this document does not use this page's interpretation files.
    var link = e && e.target && e.target.closest && e.target.closest('a[href]');
    if (link) {
      var to = new URL(link.href, location.href);
      if (to.origin !== location.origin || to.pathname !== location.pathname || to.search !== location.search) return;
    }
    go = true;
    triggers.forEach(function (name) { window.removeEventListener(name, release, true); });
    q.splice(0).forEach(function (f) { f(); });
  }
  triggers.forEach(function (e) { window.addEventListener(e, release, { passive: true, capture: true }); });
  setTimeout(release, 25000);
  var natalEntry = /^\/natal-chart(?:\/|\/index\.html)?$/.test(location.pathname);
  var natalTexts = [], otherTools = [];
  var natalStarted = false, otherToolsStarted = false;
  function releaseNatal() {
    if (natalStarted) return;
    natalStarted = true;
    natalTexts.splice(0).forEach(function (run) { run(); });
  }
  function releaseOtherTools() {
    if (otherToolsStarted) return;
    otherToolsStarted = true;
    otherTools.splice(0).forEach(function (run) { run(); });
  }
  if (natalEntry) {
    document.addEventListener('submit', function (event) {
      if (event.target.id === 'cform') releaseNatal();
    }, true);
    window.addEventListener('aqeeq:chart-rendered', releaseNatal);
    window.addEventListener('hashchange', function () {
      if (location.hash && location.hash !== '#chart') {
        releaseNatal();
        releaseOtherTools();
      }
    });
  }
  function deferFetch(queue, receiver, args) {
    return new Promise(function (resolve, reject) {
      queue.push(function () { of.apply(receiver, args).then(resolve, reject); });
    });
  }
  window.fetch = function (u, o) {
    var s = typeof u === 'string' ? u : (u && u.url) || '';
    if (natalEntry && (!location.hash || location.hash === '#chart')) {
      if (!natalStarted && /(?:^|\/)data\/(?:interpretations|vedic)\//.test(s)) {
        return deferFetch(natalTexts, this, arguments);
      }
      if (!otherToolsStarted && /(?:^|\/)data\/(?:sky-readings|sky-live|sky-layer2|sky-sign-reads|sky-aspects)\//.test(s)) {
        return deferFetch(otherTools, this, arguments);
      }
    }
    if (!go && /(^|\/)data\/interpretations\/[a-z_]+\.json/.test(s) && home()) {
      var a = arguments, self = this;
      return new Promise(function (ok, no) { q.push(function () { of.apply(self, a).then(ok, no); }); });
    }
    return of.apply(this, arguments);
  };
})();
