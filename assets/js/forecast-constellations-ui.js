/* Forecast sheet: stylized sign line drawing + planet glyph row (visual only, texts untouched). */
(function () {
  var SG = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var PL = { 'الشمس': 'sun', 'القمر': 'moon', 'عطارد': 'mercury', 'الزهرة': 'venus', 'المريخ': 'mars', 'المشتري': 'jupiter', 'زحل': 'saturn', 'أورانوس': 'uranus', 'نبتون': 'neptune', 'بلوتو': 'pluto' };
  var GL = { mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇' };
  var SUN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M15.5 4.5a8 8 0 1 0 4 14 7 7 0 0 1-4-14z"/></svg>';
  function pg(k) { return k === 'sun' ? SUN : k === 'moon' ? MOON : '<b>' + (GL[k] || '') + '</b>'; }
  function signOf(k) { try { var b = window.AqTransit.bodies(window.AqDay.get())[k]; return Math.floor(b.lon / 30) % 12; } catch (e) { return -1; } }
  function fig(i, k, lbl) {
    var D = window.AqConstData && window.AqConstData[i]; if (!D) return '';
    var segs = D.d.match(/-?[\d.]+ -?[\d.]+/g) || [], deg = {};
    segs.forEach(function (q) { deg[q] = (deg[q] || 0) + 1; });
    var big = D.s.map(function (p) { return [p, deg[p[0] + ' ' + p[1]] || 1]; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 2).map(function (x) { return x[0][0] + ',' + x[0][1]; });
    var st = D.s.map(function (p, n) {
      var dg = deg[p[0] + ' ' + p[1]] || 1, r = dg > 2 ? 2.3 : dg > 1 ? 1.7 : 1.3, dl = (-(n * 0.73) % 3.4).toFixed(2), sp = big.indexOf(p[0] + ',' + p[1]) > -1;
      return '<g class="dfx-st" style="animation-delay:' + dl + 's;transform-origin:' + p[0] + 'px ' + p[1] + 'px"><circle class="h" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r * 3.2) + '"/><circle class="c" cx="' + p[0] + '" cy="' + p[1] + '" r="' + r + '"/>' + (sp ? '<path class="x" d="M' + (p[0] - 6) + ' ' + p[1] + 'H' + (+p[0] + 6) + 'M' + p[0] + ' ' + (p[1] - 6) + 'V' + (+p[1] + 6) + '"/>' : '') + '</g>';
    }).join('');
    return '<div class="dfx-cn"><svg viewBox="-4 -4 128 88" aria-hidden="true"><defs><radialGradient id="dfxh' + i + k + '"><stop offset="0" stop-color="#fff3cf" stop-opacity=".85"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient></defs><path class="l" pathLength="1" d="' + D.d + '"/>' + st + '</svg>' + (typeof window.AqReaderCharacter === 'function' ? '<span class="dfx-reader-character" aria-hidden="true">' + window.AqReaderCharacter(i) + '</span>' : '') + '<div class="dfx-cn-l">' + (k ? '<i>' + pg(k) + '</i>' : '') + '<span>' + lbl + '</span></div></div>';
  }
  window.AqConsFig = fig; window.AqConsSG = SG; window.AqConsSignOf = signOf;
  function build(sh) {
    if (sh.querySelector('.dfx-cons')) return;
    var host = sh.querySelector('.dfx-s-img'), tt = sh.querySelector('.dfx-s-txt'); if (!host || !tt) return;
    var tag = (sh.querySelector('.dfx-s-top b') || {}).textContent || '', ti = (tt.querySelector('h3') || {}).textContent || '', all = tag + ' ' + ti;
    var pairs = [], m, re = new RegExp('(' + Object.keys(PL).join('|') + ')\\s+في\\s+(' + SG.join('|') + ')');
    if ((m = ti.match(re))) pairs.push([PL[m[1]], SG.indexOf(m[2])]);
    var isDaily = /يومك|أسبوعك|شهرك/.test(ti), ang = ti.match(new RegExp('(' + Object.keys(PL).join('|') + ')\\s+مع\\s+(' + Object.keys(PL).join('|') + ')'));
    var hh = 0; for (var q = 0; q < ti.length; q++) hh = (hh * 31 + ti.charCodeAt(q)) >>> 0;
    sh.setAttribute('data-tx', isDaily ? 1 : ang ? 4 : (hh % 4) + 1);
    if (ang) { [ang[1], ang[2]].forEach(function (n) { var i = signOf(PL[n]); if (i >= 0) pairs.push([PL[n], i]); }); }
    if (isDaily) { var a = signOf('moon'), b = signOf('sun'); pairs = []; if (a >= 0) pairs.push(['moon', a]); if (b >= 0) pairs.push(['sun', b]); }
    if (!pairs.length) { var s = SG.filter(function (x) { return all.indexOf(x) > -1; })[0]; if (s) pairs.push([null, SG.indexOf(s)]); }
    if (!pairs.length) return;
    var names = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' };
    var el = document.createElement('div'); el.className = 'dfx-cons dfx-n' + Math.min(pairs.length, 3);
    el.innerHTML = pairs.slice(0, 3).map(function (p) { return fig(p[1], p[0], (p[0] ? names[p[0]] + ' · ' : '') + SG[p[1]]); }).join('');
    host.insertBefore(el, host.firstChild);
    var fx = sh.querySelector('.dfx-s-body .dfx-facts'); if (fx) host.appendChild(fx);
  }
  /* swipe down from the top of the sheet closes it (the round chevron button is hidden) */
  var y0 = null;
  document.addEventListener('touchstart', function (e) { var sh = document.getElementById('dfx-sheet'), si = sh && sh.querySelector('.dfx-s-in'); y0 = (si && !sh.matches('main') && sh.contains(e.target) && si.scrollTop <= 2 && e.touches.length === 1) ? e.touches[0].clientY : null; }, { passive: true });
  document.addEventListener('touchend', function (e) { if (y0 === null) return; var dy = e.changedTouches[0].clientY - y0; y0 = null; if (dy > 110) { var b = document.querySelector('#dfx-sheet .dfx-foot-close'); if (b) b.click(); } }, { passive: true });
  function scan() {
    var sh = document.getElementById('dfx-sheet');
    if (!sh) return;
    if (sh.matches('main')) {
      var hero = sh.querySelector('.dfx-s-img'), body = sh.querySelector('.dfx-s-body'), details = body && body.querySelector('.dfx-facts');
      if (hero && details) hero.appendChild(details);
      if (hero && !hero.querySelector('.aq-night-date') && window.AqDay && new URLSearchParams(location.search).get('kind') !== 'editorial') {
        var day = new Date(window.AqDay.get());
        if (!isNaN(day.getTime())) {
          var stamp = document.createElement('time');
          stamp.className = 'aq-night-date';
          stamp.textContent = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday:'long', day:'numeric', month:'long', year:'numeric' }).format(day);
          hero.appendChild(stamp);
        }
      }
    }
    build(sh);
  }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
})();
