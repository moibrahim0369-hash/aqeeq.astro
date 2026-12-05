/* عقيق أسترو: معاينة خاصة (?pv=6): صفحة تفاصيل «برجك اليوم»: بلا السهم الدائري، نفس خلفية كارت الرئيسية مع بلور خفيف (3px)، ونص أوضح. لا تغيير في أي نص. */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = 'html body #dfx-sheet[data-k="daily"] .dfx-x:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){display:none!important}html body #dfx-sheet[data-k="daily"] .dfx-bg:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){background:#1a0f0c!important}html body #dfx-sheet[data-k="daily"] .dfx-bg:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t)::before{content:""!important;display:block!important;position:absolute!important;inset:-10px!important;background:var(--pv6img) center top/cover no-repeat!important;filter:blur(3px) saturate(1.05)!important}html body #dfx-sheet[data-k="daily"] .dfx-bg:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t)::after{content:""!important;display:block!important;position:absolute!important;inset:0!important;background:linear-gradient(180deg,rgba(14,7,5,.30),rgba(14,7,5,.52))!important}html body #dfx-sheet[data-k="daily"] .dfx-s-body .dfx-blk:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){font-size:18px!important;line-height:2.05!important;color:#fff!important;font-weight:500!important;text-shadow:0 1px 10px rgba(0,0,0,.6)!important}html body #dfx-sheet[data-k="daily"] .dfx-s-img h3:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l):not(#_m):not(#_n):not(#_o):not(#_p):not(#_q):not(#_r):not(#_s):not(#_t){text-shadow:0 2px 14px rgba(0,0,0,.65)!important}';
  document.head.appendChild(s);
  function url() {
    var c = document.querySelector('#dfx .dfx-daily'); if (!c) return '';
    var b = getComputedStyle(c, '::before').backgroundImage; return b && b !== 'none' ? b : '';
  }
  var cached = '';
  function fix() {
    var sh = document.getElementById('dfx-sheet'); if (!sh || sh.dataset.k !== 'daily') return;
    var u = url() || cached; if (u) { cached = u; sh.style.setProperty('--pv6img', u); }
  }
  setInterval(function () { var c = url(); if (c) cached = c; }, 1500);
  new MutationObserver(fix).observe(document.body, { childList: true });
})();
