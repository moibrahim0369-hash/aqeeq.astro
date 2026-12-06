/* صفحة الخريطة الفلكية: كروت الأكورديونات أبيض فاتح + شيل قسم «ما هي الخريطة الفلكية؟».
   تعديل عرض بس — مفيش أي لمس لنص أو حساب. (6 ديسمبر، بطلب محمد) */
(function () {
  'use strict';
  if (window.__aqChartPolish) return;
  window.__aqChartPolish = true;

  /* الكريمي جاي من تدرّج على الصف نفسه (#FFFDF7→#FAF1DC) — نلغي التدرّج ونحط أبيض فاتح */
  function recolor() {
    if (document.getElementById('aq-cpt-css')) return;
    var st = document.createElement('style');
    st.id = 'aq-cpt-css';
    /* لازم نطابق قوة المحدِّد الأصلي: html.ndr-on body #result .nd-list .nd-row */
    st.textContent = 'html.ndr-on body #result .nd-list .nd-row,html body #result .nd-list .nd-row,#result .nd-row{background:linear-gradient(180deg,#FFFFFF 0%,#FFFEFC 55%,#FFFCF7 100%)!important;background-image:linear-gradient(180deg,#FFFFFF 0%,#FFFEFC 55%,#FFFCF7 100%)!important}' +
      /* رقم البيت وعنوانه بدرجة وسط (#8A3350) — مش باهت ومش غامق */
      /* رقم البيت وعنوانه بدرجة وسط (#8A3350) — مش باهت ومش غامق (بدون html.ndr-on لأن الكلاس مش دايمًا موجود) */
      ';html.ndr-on body #result .nd-list .nd-row b,html body #result .nd-list .nd-row b,#result .nd-list .nd-row b{color:#8A3350!important}' +
      /* دايرة رقم البيت: خلفية بيضاء، الرقم عنابي، الحلقة الذهبية زي ما هي */
      ';html.ndr-on body #result .nd-list .nd-row .nd-rg.nd-hnum,html body #result .nd-list .nd-row .nd-rg.nd-hnum,#result .nd-list .nd-row .nd-rg.nd-hnum{background:#FFFFFF!important;background-image:none!important;color:#8A3350!important;border-color:#C8A15A!important}';
    document.head.appendChild(st);
  }

  /* قسم «ما هي الخريطة الفلكية؟» تحت الأكورديونات — يتشال من صفحة الخريطة بس */
  function dropSeo() {
    var sec = document.getElementById('chart');
    if (!sec) return;
    var heads = sec.querySelectorAll('h2,h3,h4,h5');
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i];
      if (!/ما هي الخريطة الفلكية/.test(h.textContent || '')) continue;
      var box = h, guard = 0;
      while (box.parentNode && box.parentNode !== sec && guard++ < 6) {
        var p = box.parentNode;
        if (p.id === 'result' || p.querySelector('#result')) break;
        if ((p.innerText || '').length > 4000) break;
        box = p;
      }
      if (box.parentNode) box.parentNode.removeChild(box);
    }
  }

  function tick() { recolor(); dropSeo(); }
  tick();
  var n = 0, iv = setInterval(function () { tick(); if (++n > 120) clearInterval(iv); }, 800);
  document.addEventListener('click', function () { setTimeout(tick, 500); }, true);
})();
