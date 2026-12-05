/* أهداف اللمس: أي زر تفاعلي أصغر من 36px في الارتفاع بيتظبط على 36px على الأقل.
   بنحطها inline !important لأن قواعد الموقع بتستخدم سلاسل :not() طويلة بتغلب أي ستايلشيت. */
(function () {
  'use strict';
  var SEL = '.aqh-join, #aq-lang-toggle, .aq-lang-switch, .aqh-menu .sheet-x, .aqh-menu [data-aqh-close], .aqn-sheet [data-aqn-close], #aqn-sheet [data-aqn-close]';
  function pad() {
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i], r = el.getBoundingClientRect();
      if (r.height > 0 && r.height < 36) el.style.setProperty('min-height', '36px', 'important');
      if (r.width > 0 && r.width < 36) el.style.setProperty('min-width', '36px', 'important');
    }
  }
  /* وضع المراجعة: مكتبة «حسابي» بتظهر على خلفية كريمي، ونصوصها جاية بيضاء من ستايل المسجّل.
     بنلوّنها inline !important لأن قواعد الموقع بتغلب أي ستايلشيت. */
  function contrast() {
    if (window.AQ_REVIEW_OPEN !== true) return;
    var set = function (sel, color) {
      var els = document.querySelectorAll(sel);
      for (var i = 0; i < els.length; i++) els[i].style.setProperty('color', color, 'important');
    };
    set('#account .aq-library-title span', '#6B2640');
    set('#account .aq-library-header > span', '#7a6a5e');
    set('#account #aq-lib-grid p', '#55463f');
    set('#account #aq-lib-grid .aq-section-pill', '#6B2640');
  }
  function later() { pad(); contrast(); setTimeout(pad, 600); setTimeout(contrast, 600); setTimeout(pad, 1800); setTimeout(contrast, 1800); setTimeout(pad, 3500); setTimeout(contrast, 3500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  window.addEventListener('hashchange', function () { setTimeout(pad, 300); setTimeout(contrast, 900); });
  window.addEventListener('resize', function () { setTimeout(pad, 200); });
})();
