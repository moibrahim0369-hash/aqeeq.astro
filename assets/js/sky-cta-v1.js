/* aqeeq: highlight planet-card arrows + glossy maroon buttons - preview ?skycta=1 */
(function () {
  'use strict';
  if (!/[?&]skycta=1/.test(location.search)) return;
  var css = ''
    + '.swc-pc .swc-pc-go{width:20px!important;height:20px!important;min-width:20px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:0!important;border:0!important;'
    + 'background:linear-gradient(160deg,#C9A253 0%,#B08A3E 55%,#987530 100%)!important;box-shadow:0 2px 5px rgba(120,90,30,.28),0 0 0 4px rgba(176,138,62,.12)!important;'
    + 'color:#fff!important;opacity:1!important;transform:none!important;margin-inline-start:auto!important}'
    + '.swc-pc .swc-pc-go svg{width:10px!important;height:10px!important;stroke:#c2ac86!important;fill:none!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important;display:block!important}'
    + '.swc-pc:hover .swc-pc-go,.swc-pc:focus-visible .swc-pc-go{background:linear-gradient(160deg,#D4AC5C 0%,#B99347 55%,#A07C33 100%)!important;box-shadow:0 3px 8px rgba(120,90,30,.34),0 0 0 5px rgba(176,138,62,.18)!important}'
    + '.swc-pc .swc-pc-m,.swc-pc .swc-pc-m *{color:#B08A3E!important;-webkit-text-fill-color:#B08A3E!important}'
    + '.swc-pc .swc-pc-m svg,.swc-pc .swc-pc-m svg *{stroke:#B08A3E!important}'
    + '.swc-pc .swc-pc-m svg [fill]:not([fill="none"]){fill:#B08A3E!important}'
    + '.aq-shine{background-image:linear-gradient(165deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.10) 32%,rgba(0,0,0,.06) 62%,rgba(0,0,0,.16) 100%)!important;'
    + 'background-color:#7E2340!important;box-shadow:0 4px 12px rgba(92,21,48,.30),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 0 rgba(0,0,0,.20)!important;'
    + 'border:1px solid rgba(255,255,255,.18)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}';
  var st = document.createElement('style'); st.id = 'aq-skycta'; st.textContent = css; document.head.appendChild(st);
  function maroon(c) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); if (!m) return false;
    var r = +m[1], g = +m[2], b = +m[3];
    return r > 70 && r < 145 && g < 70 && b > 30 && b < 95 && (r - g) > 35;
  }
  function arrow(el) {
    if (el.getAttribute('data-cta') === '1') return;
    el.setAttribute('data-cta', '1');
    var S = el.style;
    S.setProperty('width', '20px', 'important');
    S.setProperty('height', '20px', 'important');
    S.setProperty('min-width', '20px', 'important');
    S.setProperty('display', 'inline-flex', 'important');
    S.setProperty('align-items', 'center', 'important');
    S.setProperty('justify-content', 'center', 'important');
    S.setProperty('border-radius', '0', 'important');
    S.setProperty('background-image', 'none', 'important');
    S.setProperty('background-color', '#B08A3E', 'important');
    S.setProperty('background-image', 'linear-gradient(160deg,#C9A253 0%,#B08A3E 55%,#987530 100%)', 'important');
    S.setProperty('border', '0', 'important');
    S.setProperty('border-radius', '50%', 'important');
    S.setProperty('box-shadow', '0 2px 5px rgba(120,90,30,.28), 0 0 0 4px rgba(176,138,62,.12)', 'important');
    S.setProperty('opacity', '1', 'important');
    S.setProperty('transform', 'none', 'important');
    S.setProperty('position', 'relative', 'important');
    S.setProperty('inset', 'auto', 'important');
    S.setProperty('margin-inline-start', 'auto', 'important');
    S.setProperty('margin-inline-end', '2px', 'important');
    S.setProperty('left', '10px', 'important');
    S.setProperty('right', 'auto', 'important');
    S.setProperty('align-self', 'center', 'important');
    S.setProperty('flex', '0 0 auto', 'important');
    S.setProperty('color', '#fff', 'important');
    var svg = el.querySelector('svg');
    if (svg) {
      svg.style.setProperty('width', '10px', 'important');
      svg.style.setProperty('height', '10px', 'important');
      svg.style.setProperty('stroke', '#c2ac86', 'important');
      svg.style.setProperty('stroke-width', '2', 'important');
      svg.style.setProperty('fill', 'none', 'important');
      svg.style.setProperty('display', 'block', 'important');
    }
  }
  function paint() {
    [].forEach.call(document.querySelectorAll('.swc-pc-go'), arrow);
    [].forEach.call(document.querySelectorAll('.swc-pc .swc-pc-m'), function (m) {
      m.style.setProperty('color', '#B08A3E', 'important');
      m.style.setProperty('-webkit-text-fill-color', '#B08A3E', 'important');
      [].forEach.call(m.querySelectorAll('*'), function (el) {
        el.style.setProperty('color', '#B08A3E', 'important');
        el.style.setProperty('-webkit-text-fill-color', '#B08A3E', 'important');
        el.style.setProperty('stroke', '#B08A3E', 'important');
        if (el.tagName.toLowerCase() === 'path' && el.getAttribute('fill') && el.getAttribute('fill') !== 'none') el.style.setProperty('fill', '#B08A3E', 'important');
      });
    });
    [].forEach.call(document.querySelectorAll('#sky button, #sky [class*=tab], .aqm-sheet button'), function (el) {
      if (el.closest('.swc-pc')) return;
      var cs = getComputedStyle(el);
      if (cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.backgroundImage === 'none') return;
      if (el.classList.contains('aq-shine')) return;
      if (maroon(cs.backgroundColor)) {
        el.classList.add('aq-shine');
        var S = el.style;
        S.setProperty('background-image', 'linear-gradient(165deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.10) 32%,rgba(0,0,0,.06) 62%,rgba(0,0,0,.16) 100%)', 'important');
        S.setProperty('background-color', '#7E2340', 'important');
        S.setProperty('box-shadow', '0 4px 12px rgba(92,21,48,.30), inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(0,0,0,.20)', 'important');
      }
    });
  }
  var n = 0, t = setInterval(function () { paint(); if (++n > 400) clearInterval(t); }, 400);
  document.addEventListener('click', function () { setTimeout(paint, 150); setTimeout(paint, 600); }, true);
})();
