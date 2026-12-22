/* عقيق أسترو: معاينة خاصة (?pv=5): إخفاء عنوان «اكتشف» وصفوف الأزرار تحته (إخفاء فقط، الكود باقٍ). لا تغيير في أي نص. */
(function () {
  'use strict';
  if(document.documentElement.hasAttribute('data-aq-native-performance')&&/^\/live-sky(?:\/|$)/.test(location.pathname))return;
  function hide() {
    ['hsx-disc'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.setProperty('display', 'none', 'important'); });
    var c = document.querySelectorAll('#home .aqhc-catalog'); for (var i = 0; i < c.length; i++) c[i].style.setProperty('display', 'none', 'important');
  }
  hide(); var n = 0, w = setInterval(function () { hide(); if (++n > 60) clearInterval(w); }, 300);
  new MutationObserver(hide).observe(document.documentElement, { childList: true, subtree: true });
})();
