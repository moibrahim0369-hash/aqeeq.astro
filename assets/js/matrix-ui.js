/* مصفوفة القدر: بطاقات الأوضاع الثلاثة (فردي / شركاء / أطفال). عرض فقط، بلا أي تغيير في الحساب. */
(function () {
  'use strict';
  var MODES = [
    ['matrix', '#matrix', 'فردي', '<path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8l4 4-4 4-4-4z"/>'],
    ['matrix-compat', '#matrix-compat', 'شركاء', '<circle cx="9" cy="12" r="5.500"/><circle cx="15" cy="12" r="5.500"/>'],
    ['matrix-child', '#matrix-child', 'أطفال', '<circle cx="12" cy="7.500" r="3"/><path d="M6.500 20c.3-3 2.500-5 5.500-5s5.200 2 5.500 5"/><path d="M9.500 3.600c.8-1 4.200-1 5 0"/>']
  ];
  function build(id) {
    var sec = document.getElementById(id); if (!sec || sec.querySelector('.mxm-modes')) return;
    var bar = sec.querySelector('.aq-section-topbar'); if (!bar) return;
    var old = sec.querySelector('.mxm-links'); if (old) old.remove();
    var row = document.createElement('nav'); row.className = 'mxm-modes'; row.setAttribute('aria-label', 'نوع المصفوفة');
    row.innerHTML = MODES.map(function (m) {
      var on = m[0] === id;
      return '<a class="mxm-mode' + (on ? ' is-on' : '') + '" href="' + m[1] + '"' + (on ? ' aria-current="page"' : '') + '><span class="mxm-mic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + m[3] + '</svg></span><span class="mxm-mlb">' + m[2] + '</span></a>';
    }).join('');
    bar.insertAdjacentElement('afterend', row);
  }
  function polishIndividualEntry() {
    var sec = document.getElementById('matrix');
    if (!sec) return;
    var form = sec.querySelector('#mform');
    var intro = sec.querySelector('.center > .intro');
    if (form && intro && !sec.querySelector('#mxm-about')) {
      intro.id = 'mxm-about';
      intro.classList.add('mxm-about');
      intro.textContent = 'من تاريخ ميلادك تتكوّن مصفوفة من أرقام في مواضع مختلفة. ابدأ بالرقم في الوسط، ثم انتقل إلى المواهب والمال والعلاقات لتفهم معنى كل رقم بحسب مكانه.';
      form.insertAdjacentElement('afterend', intro);
    }
    if (!document.getElementById('mxm-entry-polish')) {
      var style = document.createElement('style');
      style.id = 'mxm-entry-polish';
      style.textContent = '#matrix{scroll-margin-top:108px}#matrix .mxm-about{box-sizing:border-box;max-width:680px;margin:16px auto 0;padding:16px 18px;border:1px solid rgba(198,168,124,.3);border-inline-start:4px solid #b78a52;border-radius:18px;background:rgba(255,255,255,.8);box-shadow:0 8px 20px rgba(90,24,42,.06);color:#4d3d3d;text-align:right;font-size:.96rem;line-height:1.9}#matrix .mxp-axes{margin-top:14px}@media(max-width:700px){#matrix{scroll-margin-top:180px}#matrix .mxm-about{margin-top:14px;padding:14px 15px;border-radius:16px;font-size:.91rem;line-height:1.85}}';
      document.head.appendChild(style);
    }
  }
  function init() { ['matrix', 'matrix-compat', 'matrix-child'].forEach(build); polishIndividualEntry(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  /* matrix-modes.js يضيف صف الروابط القديم متأخرًا: نعيد الفحص مرة بعد التحميل */
  window.addEventListener('load', function () { setTimeout(function () { var o = document.querySelector('#matrix .mxm-links'); if (o) o.remove(); init(); }, 300); });
})();
