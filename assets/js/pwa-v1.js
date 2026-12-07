/* عقيق أسترو — تسجيل الـservice worker + زرار «ثبّت التطبيق».
   شرط محمد: أي تحديث في الموقع يوصل للتطبيق المثبّت لوحده، من غير مسح وإعادة تثبيت. */
(function () {
  'use strict';

  /* ---------- ١) التسجيل والتحديث ---------- */
  if ('serviceWorker' in navigator) {
    var reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return;
      reloading = true;
      try {
        if (sessionStorage.getItem('aq-sw-reloaded') === '1') return;
        sessionStorage.setItem('aq-sw-reloaded', '1');
      } catch (e) {}
      location.reload();
    });

    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(function (reg) {
        function check() { try { reg.update(); } catch (e) {} }
        check();
        setInterval(check, 60000);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
        window.addEventListener('online', check);
      }).catch(function () {});
    });

    try { sessionStorage.removeItem('aq-sw-reloaded'); } catch (e) {}
  }

  /* ---------- ٢) زرار التثبيت ---------- */
  var deferred = null, btn = null;

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function isPhoneLike() {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    return Math.min(window.innerWidth, window.innerHeight) <= 820;
  }
  function hide() { if (btn) btn.hidden = true; }

  function build() {
    if (btn) return btn;
    btn = document.createElement('button');
    btn.id = 'aq-install';
    btn.type = 'button';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10m0 0 4-4m-4 4-4-4"/><path d="M5 17.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-1.5"/></svg><span>ثبّت التطبيق</span>';
    btn.setAttribute('aria-label', 'تثبيت عقيق أسترو كتطبيق على الجهاز');
    btn.style.cssText = 'position:fixed;z-index:2147483000;inset-inline:16px;bottom:calc(78px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border-radius:999px;border:1px solid rgba(106,32,56,.35);background:linear-gradient(180deg,#FFFDF9,#F7EFE2);color:#6A2038;font:600 1rem/1 "IBM Plex Sans Arabic",system-ui,sans-serif;box-shadow:0 10px 24px rgba(74,18,36,.18);cursor:pointer;padding:0 18px';
    btn.addEventListener('click', function () {
      if (!deferred) { hide(); return; }
      var p = deferred;
      deferred = null;
      hide();
      try { p.prompt(); } catch (e) {}
      if (p.userChoice && p.userChoice.then) p.userChoice.then(function () { p = null; });
    });
    document.body.appendChild(btn);
    return btn;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (isStandalone() || !isPhoneLike()) return;
    build().hidden = false;
  });

  window.addEventListener('appinstalled', function () { deferred = null; hide(); });

  if (isStandalone()) hide();
})();
