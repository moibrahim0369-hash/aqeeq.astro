/* عقيق أسترو: تخفيف وزن تحميل الصفحة الرئيسية. لا يغيّر أي نص ولا أي تصميم.
   ملفات data/interpretations (نحو 1.1 ميغابايت) لا تلزم لعرض الرئيسية؛ تُؤجَّل حتى أول نقرة
   أو ضغط مفتاح أو تغيير صفحة (أو 25 ثانية). اختصارات الهيدر لا تحتاج بيانات التفسيرات. */
(function () {
  var of = window.fetch; if (!of || window.__aqLightFetch) return; window.__aqLightFetch = 1;
  var go = false, q = [], lastScroll = 0;
  function home() { var h = location.hash; return (location.pathname === '/' || location.pathname === '/index.html') && (!h || h === '#' || h === '#home'); }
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
    // Clicking home filters/buttons or returning to home does not need chart interpretations.
    if (e && home() && (!link || !new URL(link.href, location.href).hash || new URL(link.href, location.href).hash === '#home')) return;
    go = true;
    window.removeEventListener('scroll', trackScroll);
    triggers.forEach(function (name) { window.removeEventListener(name, release, true); });
    q.splice(0).forEach(function (f) { f(); });
  }
  triggers.forEach(function (e) { window.addEventListener(e, release, { passive: true, capture: true }); });
  function trackScroll() { lastScroll = Date.now(); }
  window.addEventListener('scroll', trackScroll, { passive: true });
  // Keep the original warm-up, but do not start a large JSON batch during active scrolling.
  function warm() {
    if (go) return;
    if (home() && Date.now() - lastScroll < 1800) { setTimeout(warm, 2000); return; }
    if (home() && typeof requestIdleCallback === 'function') {
      requestIdleCallback(function () {
        if (go) return;
        if (Date.now() - lastScroll < 1800) { setTimeout(warm, 2000); return; }
        release();
      }, { timeout: 4000 });
      return;
    }
    release();
  }
  setTimeout(warm, 25000);
  window.fetch = function (u, o) {
    var s = typeof u === 'string' ? u : (u && u.url) || '';
    if (!go && /(^|\/)data\/interpretations\/[a-z_]+\.json/.test(s) && home()) {
      var a = arguments, self = this;
      return new Promise(function (ok, no) { q.push(function () { of.apply(self, a).then(ok, no); }); });
    }
    return of.apply(this, arguments);
  };
})();
