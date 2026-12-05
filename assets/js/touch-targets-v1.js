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
  function later() { pad(); setTimeout(pad, 600); setTimeout(pad, 1800); setTimeout(pad, 3500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  window.addEventListener('hashchange', function () { setTimeout(pad, 300); });
  window.addEventListener('resize', function () { setTimeout(pad, 200); });
})();
