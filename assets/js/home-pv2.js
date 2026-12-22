/* عقيق أسترو: بطاقات الرئيسية (منشورة بموافقة المالك 2 ديسمبر 21:21): أول 3 بطاقات فقط بلا تدوير، وأيقونات ثابتة بلا دوران.
   لا تغيير في أي نص؛ بقية البطاقات تبقى في الموقع (روابط التذييل). */
(function () {
  'use strict';
  if(document.documentElement.hasAttribute('data-aq-native-performance')&&/^\/live-sky(?:\/|$)/.test(location.pathname))return;
  var st = document.createElement('style');
  st.textContent = 'html body #home .aqh-system-ico svg,html body #home .aqhc-planet-img img,html body #home .aqh-fuse .aqh-system .aqh-system-ico svg:not(#_a){animation:none!important}' +
    'html body #home.aqh .aqh-fuse .aqh-system.is-chart .aqh-system-ico svg:not(#_a):not(#_b){animation:none!important;transform:none!important}' +
    'html body #home.aqh .aqh-cardswap-dots:not(#_a){display:none!important}';
  document.head.appendChild(st);
  function fix() {
    var wrap = document.getElementById('aqh-cardswap'), track = document.getElementById('aqh-cardswap-track');
    if (!wrap || !track || track.dataset.pv2) return false;
    var nt = track.cloneNode(false); /* نسخة بلا مستمعات: توقف السحب والتدوير */
    var first = track.children[0]; if (!first) return false;
    nt.appendChild(first.cloneNode(true)); nt.id = track.id; nt.dataset.pv2 = '1';
    nt.style.transform = 'none'; nt.style.transition = 'none'; nt.style.translate = 'none';
    track.replaceWith(nt);
    var dots = wrap.querySelector('.aqh-cardswap-dots'); if (dots) dots.hidden = true;
    return true;
  }
  var n = 0, w = setInterval(function () { if (fix() || ++n > 40) clearInterval(w); }, 400);
  window.addEventListener('load', function () { setTimeout(fix, 600); });
})();
