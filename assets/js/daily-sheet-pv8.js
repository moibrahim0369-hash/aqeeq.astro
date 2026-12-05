/* عقيق أسترو: معاينة خاصة (?pv=8): صفحة تفاصيل كروت التوقع والعبور في الرئيسية.
   بلا السهم الدائري، الخلفية = صورة الكارت الذي ضغطت عليه نفسه مع بلور خفيف، نص كبير واضح.
   كارت «برجك اليوم»: يعرض توقع البرج المركّب (AqSignDaily) مباشرة بدل شرح القمر في برج كذا. لا كتابة نصوص جديدة. */
(function () {
  'use strict';
  var SGN = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var s = document.createElement('style');
  s.textContent = 'html body #dfx-sheet .dfx-x:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){display:none!important}html body #dfx-sheet .dfx-facts:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){display:none!important}html body #dfx-sheet .dfx-bg:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){background:#1a0f0c!important}html body #dfx-sheet .dfx-bg:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t)::before{content:""!important;display:block!important;position:absolute!important;inset:-10px!important;background:var(--pv8img) center top/cover no-repeat!important;filter:blur(3px) saturate(1.05)!important}html body #dfx-sheet .dfx-bg:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t)::after{content:""!important;display:block!important;position:absolute!important;inset:0!important;background:linear-gradient(180deg,rgba(14,7,5,.30),rgba(14,7,5,.55))!important}html body #dfx-sheet .dfx-s-body p:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){font-size:18px!important;line-height:2.05!important;color:#fff!important;font-weight:500!important;text-shadow:0 1px 10px rgba(0,0,0,.6)!important}html body #dfx-sheet .dfx-s-img h3:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){text-shadow:0 2px 14px rgba(0,0,0,.65)!important}';
  document.head.appendChild(s);
  var img = '', isSign = false;
  function esc(t) { return String(t).replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }); }
  function cardImg(c) {
    var b = getComputedStyle(c, '::before').backgroundImage;
    if (b && b !== 'none') return b;
    var v = c.style.getPropertyValue('--img'); if (v) { var m = /url\(['"]?([^'")]+)/.exec(v); if (m) return 'url("' + new URL(m[1], location.href).href + '")'; }
    return '';
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('#dfx .dfx-card'); if (!c) return;
    img = cardImg(c); isSign = c.classList.contains('dfx-daily') && !c.classList.contains('dfx-an');
  }, true);
  function fix() {
    var sh = document.getElementById('dfx-sheet'); if (!sh || sh.dataset.pv8) return;
    sh.dataset.pv8 = '1';
    if (img) { sh.style.setProperty('--pv8img', img); sh.style.setProperty('--pv6img', img); }
    if (!isSign || !window.AqSignDaily) return;
    var chg = sh.querySelector('.dfx-chg'), nm = chg ? chg.textContent.replace(/^.*·\s*/, '').trim() : '', i = SGN.indexOf(nm); if (i < 0) return;
    var c = window.AqSignDaily.compose(i); if (!c) return;
    [].forEach.call(sh.querySelectorAll('.dfx-s-img > *'), function (e) { if (!/dfx-x|dfx-s-top|dfx-s-txt|dfx-cons|dfx-facts/.test(e.className)) e.style.setProperty('display', 'none', 'important'); });
    var h = sh.querySelector('.dfx-s-img h3'); if (h) h.textContent = 'توقع برج ' + nm + ' اليوم';
    var lead = sh.querySelector('.dfx-lead'); if (lead && c.lead) lead.textContent = c.lead;
    var mb = sh.querySelector('.dfx-more-body');
    if (mb) mb.innerHTML = c.paras.map(function (x) { return '<p class="dfx-blk">' + esc(x) + '</p>'; }).join('') + (c.q ? '<p class="dfx-blk"><b>سؤال اليوم:</b> ' + esc(c.q) + '</p>' : '');
  }
  new MutationObserver(function () { setTimeout(fix, 30); }).observe(document.body, { childList: true });
})();
