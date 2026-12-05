/* صفحة «لك · نافذتك اليومية» — طبقة الزائر:
   1) خلفية كريمي/ذهبي دافئة للصفحة كلها (مش أبيض فاضي على الجانبين) — inline لأن قواعد الموقع بتغلب أي ستايلشيت.
   2) تشيل شريط «رجوع / الرئيسية» وشارة العنوان والشرح القديم من الصفحة.
   لا تلمس شيئًا بعد تسجيل الدخول: الصفحة بتاخد كلاس yp-on ووقتها هي صفحة «أنت» زي ما هي. */
(function () {
  'use strict';
  var BG = 'radial-gradient(900px 380px at 50% -70px,rgba(197,160,89,.22),rgba(197,160,89,0) 72%),' +
           'radial-gradient(620px 380px at 4% 12%,rgba(139,90,63,.08),rgba(139,90,63,0) 72%),' +
           'radial-gradient(620px 380px at 96% 12%,rgba(139,90,63,.08),rgba(139,90,63,0) 72%),' +
           'linear-gradient(180deg,#FDFBF6 0%,#F6EEE0 52%,#FBF7EF 100%)';

  function guestSection() {
    var sec = document.getElementById('for-you');
    if (!sec) return null;
    return sec.classList.contains('yp-on') ? null : sec;
  }

  function paintBackground(sec) {
    var on = location.hash === '#for-you';
    if (!on) {
      /* خارج صفحة «لك»: لا نلمس إظهار/إخفاء القسم أبدًا */
      ['background', 'min-height', 'box-shadow', 'display', 'flex-direction', 'justify-content'].forEach(function (p) { sec.style.removeProperty(p); });
      return;
    }
    sec.style.setProperty('background', BG, 'important');
    sec.style.setProperty('min-height', 'calc(100vh - 68px)', 'important');
    sec.style.setProperty('display', 'flex', 'important');
    sec.style.setProperty('flex-direction', 'column', 'important');
    sec.style.setProperty('justify-content', 'center', 'important');
    sec.style.setProperty('box-shadow', 'inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(197,160,89,.18)', 'important');
  }

  function clean() {
    var sec = document.getElementById('for-you');
    if (!sec) return;
    if (sec.classList.contains('yp-on')) {
      /* بعد الدخول: نرجّع الصفحة زي ما كانت بالظبط (صفحة «أنت») */
      ['background', 'min-height', 'box-shadow', 'display', 'flex-direction', 'justify-content'].forEach(function (p) { sec.style.removeProperty(p); });
      return;
    }
    var tb = sec.querySelector('.aq-section-topbar');
    if (tb && tb.parentNode) tb.parentNode.removeChild(tb);
    var x = sec.querySelector('.sheet-x');
    if (x && x.parentNode) x.parentNode.removeChild(x);
    /* الشارة الصغيرة والشرح الطويل بيتشالوا للزائر: العنوان + كارت واحد يكفي */
    var eb = sec.querySelector('.center .eyebrow');
    if (eb && eb.parentNode) eb.parentNode.removeChild(eb);
    var intro = sec.querySelector('.center .intro');
    if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    /* العنوان في النص */
    var c = sec.querySelector('.center'), h2 = sec.querySelector('.center h2');
    if (c) c.style.setProperty('text-align', 'center', 'important');
    if (h2) { h2.style.setProperty('text-align', 'center', 'important'); h2.style.setProperty('margin-inline', 'auto', 'important'); }
    paintBackground(sec);
  }

  function later() { clean(); setTimeout(clean, 300); setTimeout(clean, 1200); setTimeout(clean, 2600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  window.addEventListener('hashchange', function () { setTimeout(clean, 60); setTimeout(clean, 700); });
  document.addEventListener('aq:session', function () { setTimeout(clean, 200); });
})();
