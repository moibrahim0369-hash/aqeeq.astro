/* مقالات المكتبة (من الرئيسية أو من صفحة المحتوى المميز) تُفتح في قارئ المكتبة العادي.
   القارئ الجريء يبقى لمقالات «قراءات لا يقولها أحد» وصفحة bold.html. لا يلمس أي نص. */
(function () {
  'use strict';
  var H = document.documentElement, LIB = '.aqh-article, #aqh-articles, .fc-card, .fc-mini, .fc-pick';
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('.bg-card, .fc-art2')) { if (t.closest('.bg-card')) H.removeAttribute('data-aq-lib'); return; }
    if (t.closest(LIB)) H.setAttribute('data-aq-lib', '1');
  }, true);
  window.addEventListener('hashchange', function () {
    if ((location.hash || '').indexOf('#featured-content/') !== 0) H.removeAttribute('data-aq-lib');
  });
})();
