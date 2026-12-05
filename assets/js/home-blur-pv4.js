/* عقيق أسترو: معاينة خاصة (?pv=4): بلور صور كروت المقالات في الرئيسية 60% من الحالي (6px -> 2px). لا تغيير في النصوص. */
(function () {
  'use strict';
  var s = document.createElement('style');
  s.textContent = 'html[data-aqr="home"] body #home.aqh #aqh-articles #aqh-track.aqh-track .aqh-article:not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g)>img{filter:blur(2px) saturate(1.06) drop-shadow(rgba(70,35,20,.28) 0 12px 14px)!important}';
  document.head.appendChild(s);
})();
