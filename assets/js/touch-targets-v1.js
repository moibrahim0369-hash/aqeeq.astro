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
  /* عناوين التوافق الذهبية على الكارت الفاتح تباينها أقل من 4.5:1.
     بنغمّق الذهبي لنفس الدرجة (#8C6329 = 4.7:1 على الكريمي) من غير ما نلمس الماروني. */
  function goldFix() {
    var els = document.querySelectorAll('#compat details.cp-more>summary,#compat #syn-result summary,#compat #syn-result h5,#compat #syn-result .syn-h,#compat .syn-h');
    for (var i = 0; i < els.length; i++) {
      var m = getComputedStyle(els[i]).color.match(/rgb\((\d+), (\d+), (\d+)\)/);
      if (!m) continue;
      var r = +m[1], g = +m[2], b = +m[3];
      if (r > 100 && g > 55 && b < 140 && r > b + 20 && r - g > 12) els[i].style.setProperty('color', '#8C6329', 'important');
    }
  }
  /* المكتبة بتترسم بعد التحميل وبعد أي hashchange، فبنعيد اللون على فترات قصيرة */
  var pulseTimer = 0;
  function pulse() {
    if(pulseTimer){clearInterval(pulseTimer);pulseTimer=0;}
    if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute('data-aq-home-stable')&&/^(#home)?$/.test(location.hash)){pad();return;}
    var n = 0;
    pulseTimer = setInterval(function () {
      if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute("data-aq-home-stable")&&/^(#home)?$/.test(location.hash)){clearInterval(pulseTimer);pulseTimer=0;return;}
      pad(); contrast(); goldFix(); n++;
      if (n > 22){clearInterval(pulseTimer);pulseTimer=0;}
    }, 400);
  }
  function later() { pulse(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  window.addEventListener('hashchange', function () { if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute('data-aq-home-stable')&&!/^(#home)?$/.test(location.hash))pulse();setTimeout(pad, 300); setTimeout(contrast, 900); setTimeout(contrast, 2000); });
  window.addEventListener('resize', function () { setTimeout(pad, 200); });
})();
