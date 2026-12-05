/* كارت «مقالات الأبراج» في الرئيسية — جنب كارت «لا يقولها أحد» في نفس الصف، بنفس الشكل والـclass.
   مفيش نص جديد: العنوان وسطر الوصف بس، والكارت بيفتح signs.html. */
(function () {
  'use strict';
  if (window.__sgHome) return; window.__sgHome = true;
  function grad() {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(280,40%,90%)"/><stop offset="1" stop-color="hsl(300,34%,64%)"/></linearGradient></defs><rect width="360" height="240" fill="url(#g)"/><circle cx="300" cy="46" r="52" fill="hsla(285,45%,72%,.55)"/><circle cx="70" cy="210" r="70" fill="hsla(295,40%,76%,.45)"/></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  function build() {
    var trk = document.querySelector('#dfx-tr .dfx-track');
    if (!trk || document.getElementById('sg-home-card')) return false;
    var a = document.createElement('a');
    a.id = 'sg-home-card';
    a.className = 'dfx-card';
    a.href = 'signs.html';
    a.style.setProperty('--img', grad());
    a.innerHTML = '<span class="dfx-top"><b>الأبراج</b></span>' +
      '<span class="dfx-mid"><strong>مقالات الأبراج</strong><span class="dfx-lead">صفات وأساطير وأساسيات كل برج من الحمل للحوت</span></span>' +
      '<span class="dfx-more">شوف كل المقالات<i aria-hidden="true">←</i></span>';
    var first = trk.querySelector('.dfx-card');
    if (first && first.parentNode === trk) trk.insertBefore(a, first.nextSibling); else trk.appendChild(a);
    return true;
  }
  var n = 0, iv = setInterval(function () {
    if (build() || ++n > 160) clearInterval(iv);
  }, 250);
})();
