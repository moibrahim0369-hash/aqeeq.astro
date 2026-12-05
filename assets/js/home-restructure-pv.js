/* عقيق أسترو: إعادة ترتيب الرئيسية (منشورة بموافقة المالك 2 ديسمبر 21:00).
   يُخفي قسم العبورات والتراجعات تحت «اكتشف» (مقالاته في المكتبة)، وينقل «أسرار علوم الطاقة» مكانه بسحب أفقي وبطاقات أعرض. لا تغيير في أي نص. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = 'html body #home #hsx-tr{display:none!important}' +
    'html body #energy-secrets .esx-card:not(#_a){flex:0 0 74%!important;max-width:none!important;min-height:210px}' +
    'html body #energy-secrets .esx-track:not(#_a),html body #energy-secrets [class*=track]:not(#_a){scroll-snap-type:x mandatory}';
  document.head.appendChild(st);
  var n = 0, w = setInterval(function () {
    var d = document.getElementById('hsx-disc'), e = document.getElementById('energy-secrets');
    if (d && e && e.dataset.ready) { if (d.nextElementSibling !== e) d.after(e); clearInterval(w); }
    if (++n > 80) clearInterval(w);
  }, 250);
})();
