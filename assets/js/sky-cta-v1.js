/* aqeeq: highlight planet-card arrows + glossy maroon buttons - preview ?skycta=1 */
(function () {
  'use strict';
  if (!/[?&]skycta=1/.test(location.search)) return;
  var css = ''
    + '.swc-pc .swc-pc-go{width:26px!important;height:26px!important;min-width:26px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:50%!important;'
    + 'background:linear-gradient(160deg,#A6304F 0%,#8A2646 45%,#5C1530 100%)!important;box-shadow:0 3px 8px rgba(92,21,48,.30),inset 0 1px 0 rgba(255,255,255,.35)!important;'
    + 'color:#fff!important;opacity:1!important;transform:none!important;margin-inline-start:auto!important}'
    + '.swc-pc .swc-pc-go svg{width:15px!important;height:15px!important;stroke:#fff!important;fill:none!important;stroke-width:2.6!important;stroke-linecap:round!important;stroke-linejoin:round!important;display:block!important}'
    + '.swc-pc:hover .swc-pc-go,.swc-pc:focus-visible .swc-pc-go{background:linear-gradient(160deg,#B8385A 0%,#96304F 45%,#6A1A38 100%)!important}'
    + '.aq-shine{background-image:linear-gradient(165deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.10) 32%,rgba(0,0,0,.06) 62%,rgba(0,0,0,.16) 100%)!important;'
    + 'background-color:#7E2340!important;box-shadow:0 4px 12px rgba(92,21,48,.30),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 0 rgba(0,0,0,.20)!important;'
    + 'border:1px solid rgba(255,255,255,.18)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}';
  var st = document.createElement('style'); st.id = 'aq-skycta'; st.textContent = css; document.head.appendChild(st);
  function maroon(c) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); if (!m) return false;
    var r = +m[1], g = +m[2], b = +m[3];
    return r > 70 && r < 145 && g < 70 && b > 30 && b < 95 && (r - g) > 35;
  }
  function paint() {
    [].forEach.call(document.querySelectorAll('#sky button, #sky [class*=tab], .aqm-sheet button'), function (el) {
      if (el.closest('.swc-pc')) return;
      var cs = getComputedStyle(el);
      if (cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.backgroundImage === 'none') return;
      if (el.classList.contains('aq-shine')) return;
      if (maroon(cs.backgroundColor)) el.classList.add('aq-shine');
    });
  }
  var n = 0, t = setInterval(function () { paint(); if (++n > 400) clearInterval(t); }, 400);
  document.addEventListener('click', function () { setTimeout(paint, 150); setTimeout(paint, 600); }, true);
})();
