/* ==== assets/js/gk-main.js ==== */
/* AQEEQ ASTRO · مفتاح الجينات — section mount, form (natal-chart template), render.
 * Loads gk-engine/meta/data/deep files. Read-only reuse: window.Astro.localToUtcMs, AqeeqChartContext, __aqCITIES. */
(function () {
'use strict';
var ID = 'gk';
var DEPS = ['mx-kit.js', 'gk-engine.js', 'gk-meta.js', 'gk-data-1.js', 'gk-data-2.js', 'gk-data-3.js', 'gk-data-4.js', 'gk-deep-1.js', 'gk-deep-2.js', 'gk-deep-3.js', 'gk-deep-4.js'];
function $(i) { return document.getElementById(i); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function loadJs(list, done) {
  var i = 0;
  (function next() {
    if (i >= list.length) return done();
    var s = document.createElement('script');
    s.src = 'assets/js/' + list[i++] + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
    s.onload = next; s.onerror = next;
    document.head.appendChild(s);
  })();
}
function ensureCss() {
  if (!document.querySelector('link[href*="assets/css/mx-clone.css"]')) {
    var m = document.createElement('link'); m.rel = 'stylesheet'; m.href = 'assets/css/mx-clone.css' + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
    document.head.appendChild(m);
  }
  if (document.querySelector('link[href*="assets/css/gk.css"]')) return;
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/css/gk.css' + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
  document.head.appendChild(l);
}
function offMin(tz, ms) {
  var p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000) / 60000;
}
function toUtc(y, m, d, h, mi, tz) {
  if (window.Astro && Astro.localToUtcMs) return Astro.localToUtcMs(y, m, d, h, mi, tz);
  var g = Date.UTC(y, m - 1, d, h, mi), o = offMin(tz, g), u = g - o * 60000, o2 = offMin(tz, u);
  if (o2 !== o) u = g - o2 * 60000;
  return u;
}
function ensureSection() {
  var s = $(ID);
  if (!s) {
    s = document.createElement('section');
    s.className = 'sec alt mxp'; s.id = ID;
    var f = document.querySelector('body>footer');
    if (f) f.parentNode.insertBefore(s, f); else document.body.appendChild(s);
  }
  if (!s.dataset.gkMounted) {
    s.dataset.gkMounted = '1';
    s.insertAdjacentHTML('afterbegin', AQMX.section('gk', { title: 'مفتاح الجينات', sub: 'ما الظل الذي يتكرر في حياتك، وما الهبة النائمة خلفه؟', btn: 'احسب مفتاحك' }));
  }
  return s;
}
function fillCities() {
  var sel = $('gk-f-city'); if (!sel || sel.options.length) return;
  var html = '';
  try { if (window.AqeeqChartContext && AqeeqChartContext.cityOptionsHTML) html = AqeeqChartContext.cityOptionsHTML(); } catch (e) {}
  if (html) { sel.innerHTML = html; return; }
  var C = (window.__aqCITIES ? window.__aqCITIES() : []) || [];
  sel.innerHTML = C.map(function (c, i) { return '<option value="' + i + '">' + esc(c.n) + '</option>'; }).join('');
}
function cityByIdx(i) {
  var C = (window.__aqCITIES ? window.__aqCITIES() : []) || [];
  return C[+i];
}
function wireSearch() {
  var q = $('gk-f-city-search'), sel = $('gk-f-city');
  if (!q || !sel) return;
  q.addEventListener('input', function () {
    var v = q.value.trim().toLocaleLowerCase('ar'), n = 0, first = -1;
    for (var i = 0; i < sel.options.length; i++) {
      var op = sel.options[i], ok = !v || op.textContent.toLocaleLowerCase('ar').indexOf(v) >= 0;
      op.hidden = !ok; if (ok && first < 0) first = i; if (ok) n++;
    }
    if (v && first >= 0) sel.value = sel.options[first].value;
  });
}
function prefill() {
  var p = null;
  try { p = JSON.parse(localStorage.getItem('aqeeq_profile_cache_v1') || 'null'); } catch (e) {}
  if (!p || !p.date || !p.city) { try { p = JSON.parse(localStorage.getItem('aq-last-birth-v1') || 'null'); } catch (e) {} }
  if (!p || !p.date) return;
  if (p.name) $('gk-f-name').value = p.name;
  if (p.gender) $('gk-f-gender').value = p.gender;
  $('gk-f-date').value = p.date;
  if (p.time && !p.noTime) $('gk-f-time').value = p.time; else $('gk-f-unknown').checked = true;
  var sel = $('gk-f-city');
  for (var i = 0; i < sel.options.length; i++) if (sel.options[i].textContent.trim() === String(p.city).trim()) { sel.value = sel.options[i].value; break; }
}
function saveBirth(o) {
  try {
    if (window.AqSession && AqSession.known && !AqSession.user) return;
    localStorage.setItem('aq-last-birth-v1', JSON.stringify(o));
  } catch (e) {}
}
function gkHTML(r, name, dv) {
  var M = AQ_GK_META, items = [], sum = [], n = 0;
  ['activation', 'venus', 'pearl'].forEach(function (q) {
    r.order.forEach(function (k) {
      var s = r.spheres[k]; if (s.sequence !== q) return;
      var K = AQ_GK[s.gate], sp = M.spheres[k], ln = M.lines[s.line], X = window.AQ_GKX && AQ_GKX[s.gate];
      var sec = function (h, t) { return '<h6 class="aqm-g-h2">' + h + '</h6><p class="aqm-g-p">' + t + '</p>'; };
      var body = '<h4 class="aqm-slot-title">' + sp.n + ' · ' + sp.src + '</h4><p class="aqm-g-p">' + sp.t + '</p>' +
        sec('الظل: ' + K.s[0], K.s[1]) + sec('الهبة: ' + K.g[0], K.g[1]) + sec('أعلى تجلٍّ: ' + K.i[0], K.i[1]) + sec('الخط ' + s.line + ' · ' + ln.n, ln.t) +
        (X ? sec('مشهد من يومك', X.sc) + sec('كيف تستثمره', X.use) + sec('ما تتجنبه', X.av) : '');
      items.push({ id: 'gk-acc-' + k, ic: n++, title: sp.n, sub: sp.src + ' · ' + M.seq[q].n, badges: [{ n: s.gate + '.' + s.line, l: K.g[0] }], body: body });
      if (q === 'activation' && sum.length < 3) sum.push({ num: s.gate + '.' + s.line, label: sp.n, name: K.g[0], arch: sp.src });
    });
  });
  return AQMX.result({ kicker: 'مفتاح الجينات · خريطتك', name: name || 'خريطتك', pills: dv ? ['الميلاد: ' + dv] : [], summary: sum, items: items });
}
function err(m) { var e = $('gk-ferr'); e.textContent = m; e.hidden = !m; }
function showResult(on) {
  $('gk-form').style.display = on ? 'none' : '';
  var hd = document.querySelector('#gk .mxp-head'); if (hd) hd.style.display = on ? 'none' : '';
  var o = $('gk-out'); o.hidden = !on; o.setAttribute('data-mtab','read');
}
function submit(e) {
  e.preventDefault(); err('');
  var dv = $('gk-f-date').value;
  if (!dv) return err('اختر تاريخ الميلاد.');
  var d = dv.split('-').map(Number);
  if (!d[0] || d[0] < 1900 || d[0] > 2100) return err('السنة لازم تكون بين 1900 و 2100.');
  var unknown = $('gk-f-unknown').checked, tv = $('gk-f-time').value, hh = 12, mm = 0;
  if (!unknown && tv) { var t = tv.split(':').map(Number); hh = t[0]; mm = t[1]; }
  var c = cityByIdx($('gk-f-city').value);
  if (!c || !c.tz) return err('اختر مدينة الميلاد.');
  var ms = toUtc(d[0], d[1], d[2], hh, mm, c.tz);
  var r = AqeeqGeneKeys.compute(ms);
  $('gk-out').innerHTML = gkHTML(r, $('gk-f-name').value, dv);
  $('gk-out').querySelector('[data-mx-edit]').addEventListener('click', function () { showResult(false); });
  showResult(true);
  saveBirth({ date: dv, time: unknown ? '' : tv, noTime: unknown, city: c.n, name: $('gk-f-name').value || '', gender: $('gk-f-gender').value || '' });
  try { $('gk-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) {}
}
function route() {
  if ((location.hash || '') !== '#' + ID) return;
  var has = $('gk-out') && !$('gk-out').hidden && $('gk-out').innerHTML.trim();
  if (!has) showResult(false);
}
function init() {
  ensureCss();
  loadJs(DEPS, function () {
    ensureSection(); fillCities(); wireSearch(); prefill();
    $('gk-form').addEventListener('submit', submit);
    $('gk-f-unknown').addEventListener('change', function () { $('gk-f-time').disabled = this.checked; if (this.checked) $('gk-f-time').value = ''; });
    window.addEventListener('hashchange', route);
    route();
  });
}
var booted = 0;
function boot() { if (booted) return; booted = 1; init(); }
function want() { return (location.hash || '').replace('#', '').split(/[/?]/)[0] === ID; }
if (want()) boot(); else {
  window.addEventListener('hashchange', function () { if (want()) boot(); });
  window.addEventListener('load', function () { setTimeout(boot, 4000); });
}
})();
;
/* ==== assets/js/tol-main.js ==== */
/* AQEEQ ASTRO · شجرة الحياة — section mount, form (natal-chart template), render.
 * Loads tol-engine/texts/deep + gk-engine (for planet longitudes). Read-only reuse: window.Astro.localToUtcMs, AqeeqChartContext, __aqCITIES. */
(function () {
'use strict';
var ID = 'tol';
var DEPS = ['mx-kit.js', 'gk-engine.js', 'tol-engine.js', 'tol-texts-1.js', 'tol-texts-2.js', 'tol-deep.js'];
function $(i) { return document.getElementById(i); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function loadJs(list, done) {
  var i = 0;
  (function next() {
    if (i >= list.length) return done();
    var s = document.createElement('script');
    s.src = 'assets/js/' + list[i++] + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
    s.onload = next; s.onerror = next;
    document.head.appendChild(s);
  })();
}
function ensureCss() {
  if (!document.querySelector('link[href*="assets/css/mx-clone.css"]')) {
    var m = document.createElement('link'); m.rel = 'stylesheet'; m.href = 'assets/css/mx-clone.css' + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
    document.head.appendChild(m);
  }
  if (document.querySelector('link[href*="assets/css/tol.css"]')) return;
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/css/tol.css' + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
  document.head.appendChild(l);
}
function offMin(tz, ms) {
  var p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000) / 60000;
}
function toUtc(y, m, d, h, mi, tz) {
  if (window.Astro && Astro.localToUtcMs) return Astro.localToUtcMs(y, m, d, h, mi, tz);
  var g = Date.UTC(y, m - 1, d, h, mi), o = offMin(tz, g), u = g - o * 60000, o2 = offMin(tz, u);
  if (o2 !== o) u = g - o2 * 60000;
  return u;
}
function ensureSection() {
  var s = $(ID);
  if (!s) {
    s = document.createElement('section');
    s.className = 'sec alt mxp'; s.id = ID;
    var f = document.querySelector('body>footer');
    if (f) f.parentNode.insertBefore(s, f); else document.body.appendChild(s);
  }
  if (!s.dataset.tolMounted) {
    s.dataset.tolMounted = '1';
    s.insertAdjacentHTML('afterbegin', AQMX.section('tol', { title: 'شجرة الحياة', sub: 'أين يقف كل كوكب من كواكبك على شجرة الحياة، وأي أعمدتها يثقل؟', btn: 'ارسم شجرتك' }));
  }
  return s;
}
function fillCities() {
  var sel = $('tol-f-city'); if (!sel || sel.options.length) return;
  var html = '';
  try { if (window.AqeeqChartContext && AqeeqChartContext.cityOptionsHTML) html = AqeeqChartContext.cityOptionsHTML(); } catch (e) {}
  if (html) { sel.innerHTML = html; return; }
  var C = (window.__aqCITIES ? window.__aqCITIES() : []) || [];
  sel.innerHTML = C.map(function (c, i) { return '<option value="' + i + '">' + esc(c.n) + '</option>'; }).join('');
}
function cityByIdx(i) {
  var C = (window.__aqCITIES ? window.__aqCITIES() : []) || [];
  return C[+i];
}
function wireSearch() {
  var q = $('tol-f-city-search'), sel = $('tol-f-city');
  if (!q || !sel) return;
  q.addEventListener('input', function () {
    var v = q.value.trim().toLocaleLowerCase('ar'), first = -1;
    for (var i = 0; i < sel.options.length; i++) {
      var op = sel.options[i], ok = !v || op.textContent.toLocaleLowerCase('ar').indexOf(v) >= 0;
      op.hidden = !ok; if (ok && first < 0) first = i;
    }
    if (v && first >= 0) sel.value = sel.options[first].value;
  });
}
function prefill() {
  var p = null;
  try { p = JSON.parse(localStorage.getItem('aqeeq_profile_cache_v1') || 'null'); } catch (e) {}
  if (!p || !p.date || !p.city) { try { p = JSON.parse(localStorage.getItem('aq-last-birth-v1') || 'null'); } catch (e) {} }
  if (!p || !p.date) return;
  if (p.name) $('tol-f-name').value = p.name;
  if (p.gender) $('tol-f-gender').value = p.gender;
  $('tol-f-date').value = p.date;
  if (p.time && !p.noTime) $('tol-f-time').value = p.time; else $('tol-f-unknown').checked = true;
  var sel = $('tol-f-city');
  for (var i = 0; i < sel.options.length; i++) if (sel.options[i].textContent.trim() === String(p.city).trim()) { sel.value = sel.options[i].value; break; }
}
function saveBirth(o) {
  try {
    if (window.AqSession && AqSession.known && !AqSession.user) return;
    localStorage.setItem('aq-last-birth-v1', JSON.stringify(o));
  } catch (e) {}
}
var SG = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
function trHTML(r, name, dv) {
  var T = AQ_TREE;
  var pos = { kether: [150, 30], chokmah: [225, 80], binah: [75, 80], daat: [150, 110], chesed: [225, 160], geburah: [75, 160], tiphareth: [150, 200], netzach: [225, 250], hod: [75, 250], yesod: [150, 290], malkuth: [150, 345] };
  var svg = '<svg viewBox="0 0 300 380" width="100%" role="img" aria-label="شجرة الحياة"><g stroke="#cfa650" stroke-width="1.4" fill="none">';
  [['kether', 'chokmah'], ['kether', 'binah'], ['chokmah', 'binah'], ['chokmah', 'tiphareth'], ['binah', 'tiphareth'], ['chokmah', 'chesed'], ['binah', 'geburah'], ['chesed', 'geburah'], ['chesed', 'tiphareth'], ['geburah', 'tiphareth'], ['chesed', 'netzach'], ['geburah', 'hod'], ['tiphareth', 'netzach'], ['tiphareth', 'hod'], ['netzach', 'hod'], ['netzach', 'yesod'], ['hod', 'yesod'], ['tiphareth', 'yesod'], ['yesod', 'malkuth'], ['netzach', 'malkuth'], ['hod', 'malkuth'], ['kether', 'tiphareth']].forEach(function (e) { svg += '<line x1="' + pos[e[0]][0] + '" y1="' + pos[e[0]][1] + '" x2="' + pos[e[1]][0] + '" y2="' + pos[e[1]][1] + '"/>'; });
  svg += '</g>';
  r.order.forEach(function (k) {
    var s = r.seph[k], c = s.dig === 'strong' ? '#e6c46a' : s.dig === 'weak' ? '#e7d8d4' : '#fbf3dc';
    svg += '<g><circle cx="' + pos[k][0] + '" cy="' + pos[k][1] + '" r="24" fill="' + c + '" stroke="#b98a2f" stroke-width="1.5"/><text x="' + pos[k][0] + '" y="' + (pos[k][1] - 3) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#2b2420">' + T.seph[k].n + '</text><text x="' + pos[k][0] + '" y="' + (pos[k][1] + 10) + '" text-anchor="middle" font-size="8.5" fill="#6d1f2b">' + SG[s.sign] + '</text></g>';
  });
  svg += '</svg>';
  var P = T.pillar, items = [], n = 0;
  var sec = function (h, t) { return '<h6 class="aqm-g-h2">' + h + '</h6><p class="aqm-g-p">' + t + '</p>'; };
  items.push({ id: 'tol-acc-pillar', ic: n++, title: P[r.dominantPillar].n + ' هو الأقوى عندك', sub: 'أعمدة الشجرة', badges: [], body: '<p class="aqm-g-p">' + P[r.dominantPillar].t + '</p>' + (window.AQ_TREEX && AQ_TREEX.pillar2 ? '<p class="aqm-g-p">' + AQ_TREEX.pillar2[r.dominantPillar] + '</p>' : '') });
  r.order.forEach(function (k) {
    var s = r.seph[k], x = T.seph[k], dx = window.AQ_TREEX && AQ_TREEX.seph ? AQ_TREEX.seph[k] : null;
    var body = '<p class="aqm-g-p">' + x.t + '</p><p class="aqm-g-p">' + T.sign[k][s.sign] + '</p><p class="aqm-g-p">' + T.dignity[s.dig] + '</p>' +
      (dx ? sec('مشهد من يومك', dx.sc) + sec('كيف تستثمر هذه الدائرة', dx.use) + sec('ما تتجنبه', dx.av) : '');
    items.push({ id: 'tol-acc-' + k, ic: n++, title: x.n, sub: x.mean + ' · ' + x.pl, badges: [{ n: Math.floor(s.deg) + '°', l: SG[s.sign] }], body: body });
  });
  var sp = T.path[r.seph.tiphareth.sign], ap = T.path[r.seph.malkuth.sign];
  items.push({ id: 'tol-acc-sunpath', ic: n++, title: 'طريق الشمس: ' + sp.l, sub: 'الطريق ' + sp.p, badges: [], body: '<p class="aqm-g-p">' + sp.t + '</p>' });
  items.push({ id: 'tol-acc-ascpath', ic: n++, title: 'طريق الطالع: ' + ap.l, sub: 'الطريق ' + ap.p, badges: [], body: '<p class="aqm-g-p">' + ap.t + '</p>' });
  var sm = function (k, lab) { var s = r.seph[k], x = T.seph[k]; return { num: Math.floor(s.deg) + '°', label: lab, name: SG[s.sign], arch: x.n }; };
  return AQMX.result({ kicker: 'شجرة الحياة · كواكبك على الدوائر', name: name || 'شجرتك', pills: dv ? ['الميلاد: ' + dv] : [], summary: [sm('tiphareth', 'الشمس'), sm('yesod', 'القمر'), sm('malkuth', 'الطالع')], items: items, canvas: '<p class="aqm-g-p">كل دائرة تأخذ كوكبًا من خريطتك. الطالع يمثل ملكوت.</p>' + svg });
}
function err(m) { var e = $('tol-ferr'); e.textContent = m; e.hidden = !m; }
function showResult(on) {
  $('tol-form').style.display = on ? 'none' : '';
  var hd = document.querySelector('#tol .mxp-head'); if (hd) hd.style.display = on ? 'none' : '';
  var o = $('tol-out'); o.hidden = !on; o.setAttribute('data-mtab','read');
}
function submit(e) {
  e.preventDefault(); err('');
  var dv = $('tol-f-date').value;
  if (!dv) return err('اختر تاريخ الميلاد.');
  var d = dv.split('-').map(Number);
  if (!d[0] || d[0] < 1900 || d[0] > 2100) return err('السنة لازم تكون بين 1900 و 2100.');
  var unknown = $('tol-f-unknown').checked, tv = $('tol-f-time').value, hh = 12, mm = 0;
  if (!unknown && tv) { var t = tv.split(':').map(Number); hh = t[0]; mm = t[1]; }
  var c = cityByIdx($('tol-f-city').value);
  if (!c || !c.tz) return err('اختر مدينة الميلاد.');
  var ms = toUtc(d[0], d[1], d[2], hh, mm, c.tz);
  var L = {};
  ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].forEach(function (b) { L[b] = AqeeqGeneKeys.lonOf(b, ms); });
  var asc = AqeeqTree.ascendant(ms, c.lat, c.lon, Astronomy);
  var r = AqeeqTree.compute(L, asc);
  $('tol-out').innerHTML = trHTML(r, $('tol-f-name').value, dv);
  $('tol-out').querySelector('[data-mx-edit]').addEventListener('click', function () { showResult(false); });
  showResult(true);
  saveBirth({ date: dv, time: unknown ? '' : tv, noTime: unknown, city: c.n, name: $('tol-f-name').value || '', gender: $('tol-f-gender').value || '' });
  try { $('tol-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) {}
}
function route() {
  if ((location.hash || '') !== '#' + ID) return;
  var has = $('tol-out') && !$('tol-out').hidden && $('tol-out').innerHTML.trim();
  if (!has) showResult(false);
}
function init() {
  ensureCss();
  loadJs(DEPS, function () {
    ensureSection(); fillCities(); wireSearch(); prefill();
    $('tol-form').addEventListener('submit', submit);
    $('tol-f-unknown').addEventListener('change', function () { $('tol-f-time').disabled = this.checked; if (this.checked) $('tol-f-time').value = ''; });
    window.addEventListener('hashchange', route);
    route();
  });
}
var booted = 0;
function boot() { if (booted) return; booted = 1; init(); }
function want() { return (location.hash || '').replace('#', '').split(/[/?]/)[0] === ID; }
if (want()) boot(); else {
  window.addEventListener('hashchange', function () { if (want()) boot(); });
  window.addEventListener('load', function () { setTimeout(boot, 4000); });
}
})();
;
/* ==== assets/js/smooth-nav.js ==== */
/* Smooth section open/close: cross-fade between hash sections and home (View Transitions API, optional). */
(function(){
  if(!document.startViewTransition||window.__aqSmoothNav)return;window.__aqSmoothNav=1;
  var st=document.createElement('style');
  st.textContent='::view-transition-old(root),::view-transition-new(root){animation-duration:.28s;animation-timing-function:cubic-bezier(.2,.8,.2,1)}';
  document.head.appendChild(st);
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    var a=e.target.closest&&e.target.closest('a[href^="#"]');
    if(!a||a.target)return;
    var h=a.getAttribute('href');
    if(!h||h==='#'||h===location.hash)return;
    var t=null;try{t=document.querySelector(h)}catch(x){}
    if(!t||!(t.matches('.sec')||h==='#home'))return;
    e.preventDefault();
    document.startViewTransition(function(){location.hash=h});
  },false);
})();
;
/* ==== assets/js/nav-v3-bar.js ==== */
/* AQEEQ ASTRO — شريط التنقل السفلي الجديد (nav-v3 المعتمد 2026-12-03)
   موبايل فقط. لا يلمس سطح المكتب ولا منطق الموقع القديم: يفتح نفس الأقسام الموجودة بالهاش. */
(function () {
  'use strict';
  if (window.__aqnV3) return;
  window.__aqnV3 = 1;

  var P = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  var ICO = {
    day: P('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>'),
    disc: P('<circle cx="12" cy="12" r="8.8"/><path d="M15.6 8.4l-2.2 5-5 2.2 2.2-5z"/>'),
    home: P('<path d="M4 11.2 12 4.2l8 7v8.2a1 1 0 0 1-1 1h-5.2v-6h-3.6v6H5a1 1 0 0 1-1-1z"/>'),
    bond: P('<circle cx="9" cy="12" r="5.4"/><circle cx="15" cy="12" r="5.4"/>'),
    you: P('<circle cx="12" cy="8.2" r="3.6"/><path d="M4.6 20.2a7.4 7.4 0 0 1 14.8 0"/>')
  };
  var TABS = [
    { id: 'day', n: 'يومك', i: 'day', h: '#today' },
    { id: 'disc', n: 'اكتشف', i: 'disc', h: '#featured-content' },
    { id: 'home', n: 'الرئيسية', i: 'home', mid: 1, h: '#home' },
    { id: 'bond', n: 'الروابط', i: 'bond', h: '#relationships' },
    { id: 'you', n: 'أنت', i: 'you', h: '#for-you' }
  ];

  function tabFor(hash) {
    var h = (hash || '').toLowerCase();
    if (h === '' || h === '#home' || h === '#top') return 'home';
    if (h.indexOf('#today') === 0) return 'day';
    if (h.indexOf('#featured') === 0) return 'disc';
    if (h.indexOf('#compat') === 0 || h.indexOf('#relationships') === 0 || h.indexOf('#synastry') === 0 ||
        h.indexOf('#composite') === 0 || h.indexOf('#matrix-compat') === 0 || h.indexOf('#lifepath-compat') === 0) return 'bond';
    if (h.indexOf('#for-you') === 0 || h.indexOf('#account') === 0) return 'you';
    return null;
  }

  var nav = null, items = null, midbtn = null, shape = null, path = null, glass = null, today = null;

  function build() {
    if (document.getElementById('aqn-v3')) { nav = document.getElementById('aqn-v3'); return; }
    nav = document.createElement('nav');
    nav.id = 'aqn-v3';
    nav.setAttribute('aria-label', 'التنقل السفلي');
    nav.innerHTML = '<div class="n3-glass" aria-hidden="true"></div>' +
      '<svg class="n3-shape" aria-hidden="true"><path fill="none" stroke="rgba(206,166,96,.42)" stroke-width="1.1"></path></svg>' +
      '<div class="n3-items"></div>' +
      '<a class="n3-midbtn" href="#home" data-t="home" aria-label="الرئيسية">' + ICO.home + '</a>';
    document.body.appendChild(nav);

    items = nav.querySelector('.n3-items');
    items.innerHTML = TABS.map(function (t) {
      if (t.mid) return '<a href="' + t.h + '" class="n3-mid" data-t="' + t.id + '"><span>' + t.n + '</span></a>';
      return '<a href="' + t.h + '" data-t="' + t.id + '"><span class="n3-ico">' + ICO[t.i] + '</span><span>' + t.n + '</span></a>';
    }).join('');
    midbtn = nav.querySelector('.n3-midbtn');
    shape = nav.querySelector('.n3-shape');
    path = nav.querySelector('.n3-shape path');
    glass = nav.querySelector('.n3-glass');
    /* الموقع يلغي backdrop-filter بـ!important على كل العناصر؛ نفرضه inline */
    var BD = 'blur(38px) saturate(1.12) brightness(1.06)';
    glass.style.setProperty('backdrop-filter', BD, 'important');
    glass.style.setProperty('-webkit-backdrop-filter', BD, 'important');

    today = document.createElement('div');
    today.id = 'aqn-today';
    today.setAttribute('aria-hidden', 'true');
    today.innerHTML = '<div class="n3-empty"><div><b>يومك</b><p>قراءتك اليومية هتظهر هنا.</p></div></div>';
    document.body.appendChild(today);

    nav.addEventListener('click', onClick);
    window.addEventListener('resize', drawShape);
    window.addEventListener('orientationchange', function () { setTimeout(drawShape, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawShape).catch(function () {});
  }

  function drawShape() {
    if (!nav) return;
    var W = nav.clientWidth, H = nav.clientHeight;
    if (W < 40 || H < 20) return;
    var mid = items.querySelector('a.n3-mid');
    var nx = mid ? (mid.offsetLeft + mid.offsetWidth / 2) : (W / 2);
    nav.style.setProperty('--nx', nx + 'px');
    var R = 26, NW = 34, ND = 42;
    /* التجويف كان 86px حوالين زر 42px، فكان محتوى الصفحة بيبان في الفراغ فوق الشريط.
       بقى ملاصق للزر. ?navfix=0 يرجّع التجويف القديم. */
    if (!/[?&]navfix=0/.test(location.search)) { NW = 34; ND = 42; }
    var d = 'M ' + R + ' 0 L ' + (nx - NW) + ' 0 C ' + (nx - 32) + ' 0 ' + (nx - 27) + ' ' + ND + ' ' + nx + ' ' + ND +
      ' C ' + (nx + 27) + ' ' + ND + ' ' + (nx + 32) + ' 0 ' + (nx + NW) + ' 0 L ' + (W - R) + ' 0 Q ' + W + ' 0 ' + W + ' ' + R +
      ' L ' + W + ' ' + H + ' L 0 ' + H + ' L 0 ' + R + ' Q 0 0 ' + R + ' 0 Z';
    shape.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    path.setAttribute('d', d);
    try { glass.style.webkitClipPath = 'path("' + d + '")'; glass.style.clipPath = 'path("' + d + '")'; } catch (e) {}
  }

  function setActive(tab) {
    if (!nav || !tab) return;
    Array.prototype.forEach.call(nav.querySelectorAll('a[data-t]'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-t') === tab);
    });
  }

  /* تاب «يومك» بياخد كارت اليوم الموجود في الرئيسية بدل ما يفضل بلاسهولدر.
     مش بنبني نظام جديد: بننسخ نفس الكارت (clone) جوّه الأوفيرلاي. */
  var todayTries = 0;
  function fillToday() {
    if (!today || today.getAttribute('data-filled') === '1') return;
    /* الزائر عنده بوابة دخول من gate-v1 بتملأ الشاشة، فمش بنحط كارت ورا البوابة.
       في وضع المراجعة مفيش بوابة، فبنكمّل: كارت اليوم لو موجود، وإلا دعوة تاريخ ميلاد. */
    if (!(window.AqSession && window.AqSession.user) && !window.AQ_REVIEW_OPEN) return;
    var src = document.querySelector('.dfx-card.dfx-daily') || document.getElementById('fc-now');
    if (!src) {
      /* الكارت في الرئيسية بيتحمّل بعد الشريط، فبنحاول كام مرة بدل ما نسيب البلاسهولدر */
      if (todayTries++ < 12) setTimeout(function () { if (today.classList.contains('is-on')) fillToday(); }, 400);
      else if (window.AQ_REVIEW_OPEN) {
        /* مفيش كارت متاح للزائر: بنطلب تاريخ الميلاد بدل بلاسهولدر فاضي */
        today.innerHTML = '<div class="n3-empty"><div><b>يومك</b><p>نافذتك اليومية بتتكتب من تاريخ ميلادك.</p><p><a class="btn" href="#chart">أدخل تاريخ ميلادك</a></p></div></div>';
        today.setAttribute('data-filled', '1');
      }
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'n3-today-body';
    var clone = src.cloneNode(true);
    /* الرسمة الكبيرة في الكارت بتاخد ألوانها من CSS الرئيسية، وجوه الشيت بتطلع سودة.
       بنشيلها هنا (زخرفة) والنص بيفضل زي ما هو. */
    Array.prototype.forEach.call(clone.querySelectorAll('svg'), function (sv) {
      if (sv.getBoundingClientRect().width > 120) sv.parentNode && sv.parentNode.removeChild(sv);
    });
    wrap.appendChild(clone);
    today.innerHTML = '';
    today.appendChild(wrap);
    today.setAttribute('data-filled', '1');
  }

  function update() {
    if (!nav) return;
    var t = tabFor(location.hash);
    if (t) setActive(t);
    var on = (location.hash || '').toLowerCase().indexOf('#today') === 0;
    if (on) fillToday(); else todayTries = 0;
    today.classList.toggle('is-on', on);
    today.setAttribute('aria-hidden', on ? 'false' : 'true');
    /* الشيت مظبوط على الموبايل بس (CSS جوه ميديا <1100px). على الديسكتوب نخليه مخفي زي الأصل. */
    var mobile = !!(window.matchMedia && window.matchMedia('(max-width:1099.98px)').matches);
    if (on && mobile) today.style.setProperty('display', 'flex', 'important'); else today.style.removeProperty('display');
  }

  function go(h) {
    if (!h) return;
    if ((location.hash || '') === h) { update(); return; }
    location.hash = h;
  }

  function onClick(e) {
    var a = e.target.closest ? e.target.closest('a[data-t]') : null;
    if (!a || !nav.contains(a)) return;
    e.preventDefault();
    var t = a.getAttribute('data-t');
    if (t === 'you') {
      var yb = document.getElementById('aq-you-item');
      if (yb && yb.isConnected) { setActive('you'); yb.click(); return; }
      go('#for-you');
      return;
    }
    go(a.getAttribute('href'));
  }

  function pad() {
    var mobile = window.matchMedia('(max-width:1099.98px)').matches;
    if (mobile) document.body.style.setProperty('padding-bottom', 'calc(92px + env(safe-area-inset-bottom,0px))', 'important');
    else document.body.style.removeProperty('padding-bottom');
  }

  /* صفحات الأقسام صفحات كاملة بـposition:fixed وبتمرّر جوّاها — نضيف مسافة أسفلها
     عشان آخر عنصر (زي زر حساب التوافق) يبان فوق الشريط. inline !important بيكسب أي قاعدة. */
  function tailSpace() {
    var mobile = window.matchMedia('(max-width:1099.98px)').matches;
    var sel = 'section.sec, section.fc-page, #aqn-today, .aqh-menu, .aqn-sheet, #account, #for-you';
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
      if (!mobile) { el.style.removeProperty('padding-bottom'); return; }
      var r = el.getBoundingClientRect();
      if (r.height < 40 || r.width < 40) { el.style.removeProperty('padding-bottom'); return; }
      el.style.setProperty('padding-bottom', 'calc(104px + env(safe-area-inset-bottom,0px))', 'important');
    });
  }

  function init() {
    if (!document.body || !document.documentElement.hasAttribute('data-aqn-installed')) return;
    build();
    pad();
    update();
    drawShape();
    tailSpace();
    setTimeout(tailSpace, 900);
    setTimeout(tailSpace, 2500);
    window.addEventListener('hashchange', function () { update(); tailSpace(); setTimeout(tailSpace, 400); });
    window.addEventListener('resize', function () { pad(); tailSpace(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
;
/* ==== assets/js/gate-v1.js ==== */
/* بوابة الدخول: «يومك» و«الروابط/التوافق». موبايل فقط. لا تلمس الرئيسية ولا auth ولا النصوص.
   مفتاح الإيقاف: window.AQ_GATE_V1 = false قبل التحميل. */
(function () {
  'use strict';
  if (window.AQ_GATE_V1 === false || window.__aqgV1) return;
  /* وضع المراجعة: مفيش بوابة دخول على أي صفحة */
  if (window.AQ_REVIEW_OPEN) return;
  window.__aqgV1 = 1;
  /* البوابة شغالة على كل المقاسات (موبايل وديسكتوب) — استثناء 1100px اتشال 2026-12-05 */
  var el = null, mq = { matches: true, addEventListener: function () {}, addListener: function () {} };
  var COPY = {
    day: { t: 'يومك', i: '☽', h: 'سجّل دخول عشان تشوف يومك', p: 'صفحة تُكتب لك وحدك كل يوم من خريطة ميلادك: رسالة اليوم، وتذكير بطبيعتك، وأهم ما تمر به الآن.' },
    you: { t: 'أنت', i: '✦', h: 'سجّل دخول عشان تشوف صفحتك', p: 'صفحتك الشخصية تُبنى من بيانات حسابك: خريطتك، وقراءاتك المحفوظة، وكل ما يخصك في مكان واحد.' },
    cmp: { t: 'التوافق', i: '♡', h: 'سجّل دخول عشان تشوف توافقك', p: 'بياناتك بتتعبّى تلقائيًا من حسابك، وتكتب بس بيانات الطرف التاني.' }
  };
  /* اعتراض طلبات نصوص المكتبة كلها (توافق + تفسيرات + أنماط + عبورات ...) بقى في
     assets/js/astro-lock-v1.js — مش هنا، عشان مفيش تعارض ومفيش أي نسخة عامة للنصوص. */
  function user() { return (window.AqSession && window.AqSession.user) || null; }
  function isAdmin() { return !!(window.AqSession && window.AqSession.isAdmin); }
  var RET = 'aq-gate-return';
  function remember() { try { sessionStorage.setItem(RET, location.hash || ''); } catch (e) {} }
  function restore() {
    if (!user()) return;
    var r = null; try { r = sessionStorage.getItem(RET); } catch (e) {}
    if (!r) return;
    try { sessionStorage.removeItem(RET); } catch (e) {}
    if (location.hash !== r) location.hash = r;
  }
  function known() { return !!(window.AqSession && window.AqSession.known); }
  function kind() {
    var h = (location.hash || '').toLowerCase();
    if (h.indexOf('#today') === 0) return 'day';
    if (/^#for-you(\?|\/|$)/.test(h)) return 'you';
    if (/^#(compat|synastry|composite|relationships|matrix-compat|lifepath-compat)(\?|\/|$)/.test(h)) return 'cmp';
    return null;
  }
  function build() {
    if (el || !document.body) return;
    el = document.createElement('div'); el.id = 'aqg'; el.setAttribute('role', 'dialog');
    el.innerHTML = '<h2></h2><div class="g-card"><div class="g-in"><div class="g-moon"></div><h3></h3><p></p><a class="g-btn" href="#account">تسجيل الدخول</a></div></div>';
    var b = el.querySelector('.g-btn'); if (b) b.addEventListener('click', remember);
    document.body.appendChild(el);
  }
  function p2(n) { return ('0' + n).slice(-2); }
  function fire(e) { ['input', 'change'].forEach(function (t) { e.dispatchEvent(new Event(t, { bubbles: true })); }); }
  var filled = false;
  function prefill() {
    var d = document.getElementById('cp1-date'), C = window.AqeeqChartContext;
    if (filled || !d || !C || !C.getOrPrefill) return;
    var n; try { n = C.getOrPrefill(); } catch (e) { return; }
    if (!n || !n.y || !n.m || !n.d) return;
    filled = true;
    d.value = n.y + '-' + p2(n.m) + '-' + p2(n.d); fire(d);
    var nm = document.getElementById('cp1-name'); if (nm && n.name && !nm.value) { nm.value = n.name; fire(nm); }
    var gd = document.getElementById('cp1-gender'); if (gd && n.gender && !gd.value) { gd.value = n.gender; fire(gd); }
    var u = document.getElementById('cp1-unknown'), t = document.getElementById('cp1-time');
    if (u) { u.checked = !n.known; fire(u); }
    if (t) { t.value = n.known ? p2(n.hh) + ':' + p2(n.mm) : ''; fire(t); }
    var c = document.getElementById('cp1-city');
    if (c && n.placeName) for (var i = 0; i < c.options.length; i++) if (c.options[i].text.indexOf(n.placeName) > -1) { c.value = c.options[i].value; fire(c); break; }
  }
  function firstCol() {
    var f = document.getElementById('cp-form'); if (!f) return null;
    var i1 = document.getElementById('cp1-name'); if (!i1) return null;
    var b = i1; while (b && b.parentNode !== f && !(b.parentNode && b.parentNode.contains(document.getElementById('cp2-name')))) b = b.parentNode;
    return b;
  }
  /* بيانات الميلاد المحفوظة في الحساب، لو موجودة. من غيرها منسيبش حقول الشخص الأول مخفية. */
  function birth() {
    var C = window.AqeeqChartContext;
    if (!C || !C.getOrPrefill) return null;
    try { return C.getOrPrefill(); } catch (e) { return null; }
  }
  function hasBirth(n) { return !!(n && n.y && n.m && n.d); }
  function cmpIn(on) {
    document.body.classList.toggle('aqg-cmp-in', on);
    var f = document.getElementById('cp-form'); if (!f) return;
    var col = firstCol(), me = document.getElementById('aqg-me');
    if (on && !me) {
      me = document.createElement('div'); me.id = 'aqg-me'; me.className = 'aqg-me';
      var u0 = user() || {}, m0 = u0.user_metadata || {}, nm0 = String(m0.full_name || m0.name || u0.email || '').trim();
      me.innerHTML = '<span class="av"></span><div><b>أنت</b><small></small><a class="aqg-me-a" href="#for-you">أكمل بيانات ميلادك من حسابك</a></div>';
      me.querySelector('.av').textContent = nm0 ? Array.from(nm0)[0].toUpperCase() : 'أ';
      f.insertBefore(me, f.firstChild);
    }
    if (!on) { if (col) col.style.setProperty('display', '', 'important'); if (me) me.style.display = 'none'; return; }
    if (me) me.style.display = '';
    var n = birth(), ok = hasBirth(n);
    if (ok) prefill();
    /* الحقيقة هي الخانة نفسها: لو التعبئة التلقائية مش لاقية الخانة، أو مفيش تاريخ محفوظ فعلاً،
       الخانة تفضل ظاهرة ولينك إكمال البيانات يبان — بدل طريق مسدود. */
    var dv = document.getElementById('cp1-date');
    ok = !!(dv && String(dv.value || '').trim());
    if (col) col.style.setProperty('display', ok ? 'none' : '', 'important');
    if (me) {
      me.classList.toggle('aqg-me-empty', !ok);
      var sm = me.querySelector('small');
      if (sm) sm.textContent = ok ? 'بياناتك محفوظة ومعبّأة' : 'مفيش تاريخ ميلاد محفوظ — اكتبه هنا';
    }
  }
  var lastUid = null;
  /* بعد تسجيل الخروج: بنشيل بيانات الحساب اللي قبله من فورم التوافق (اسم/تاريخ/وقت/جنس) */
  function clearFirst() {
    ['cp1-name', 'cp1-date', 'cp1-gender', 'cp1-time'].forEach(function (id) {
      var e = document.getElementById(id); if (e && e.value) { e.value = ''; fire(e); }
    });
    var u = document.getElementById('cp1-unknown'); if (u && u.checked) { u.checked = false; fire(u); }
    var me = document.getElementById('aqg-me'); if (me && me.parentNode) me.parentNode.removeChild(me);
    document.body.classList.remove('aqg-cmp-in');
  }
  function update() {
    build(); if (!el) return;
    var k = kind(), out = k && mq.matches && known() && !user() && !isAdmin();
    if (out) { var c = COPY[k]; el.querySelector('h2').textContent = c.t; el.querySelector('.g-moon').textContent = c.i; el.querySelector('h3').textContent = c.h; el.querySelector('p').textContent = c.p; }
    el.classList.toggle('on', !!out);
    if (user()) restore();
    var uu = user(), uid = uu ? (uu.id || uu.email || 'u') : null;
    if (lastUid && !uid) clearFirst();
    lastUid = uid;
    cmpIn(k === 'cmp' && mq.matches && !!user());
  }
  function later() { update(); [300, 1000, 2500, 5000].forEach(function (ms) { setTimeout(update, ms); }); }
  window.addEventListener('hashchange', later);
  document.addEventListener('aq:session', later);
  if (mq.addEventListener) mq.addEventListener('change', update);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
})();
;
/* ==== assets/js/firstopen-v1.js ==== */
/* عقيق أسترو — أول فتح (v1 المعتمد 2026-12-03). موبايل فقط.
   شاشات بيضاء، أزرار ذهبية، الشريط مخفي حتى خطوة الجولة.
   مستقل تمامًا: لا يعدّل auth ولا profile ولا first-run القديم.
   المفتاح: window.AQ_FIRSTOPEN = {on, legacyTour, maxWidth, key}
   - on:false        → الملف لا يعمل خالص.
   - legacyTour:false → تور أول فتح القديم (#aq-fr) بيتقفل بمفتاحه المحفوظ، وكوده كما هو.
   إعادة التور القديم = legacyTour:true فقط. */
(function () {
  'use strict';
  var CFG = { on: window.AQ_AUTO_WELCOME !== false, legacyTour: (window.AQ_LEGACY_FIRST_RUN === true), maxWidth: 1100, key: 'aq-firstopen-v1' };
  window.AQ_FIRSTOPEN = CFG;
  if (!CFG.on || window.__aqfoV1) return;
  window.__aqfoV1 = 1;

  var html = document.documentElement;
  var root = null, tourEl = null, spotEl = null, idx = 0, finished = false;

  function isMobile() {
    try { return window.matchMedia('(max-width:' + CFG.maxWidth + 'px)').matches; } catch (e) { return window.innerWidth <= CFG.maxWidth; }
  }
  /* التور القديم (#aq-fr) بيتقفل بمفتاحه المحفوظ — موبايل فقط، فسطح المكتب زي ما هو. */
  try { if (!CFG.legacyTour && isMobile()) localStorage.setItem('aq-fr-seen-v1', '1'); } catch (e) {}
  function seen() { try { return localStorage.getItem(CFG.key) === '1'; } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(CFG.key, '1'); } catch (e) {} }

  var GMAIL_ICO = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  var PHONE_ICO = '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
  var MAIL_ICO = '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg>';

  function dots(n) {
    var s = '';
    for (var i = 0; i < 5; i++) s += '<i class="' + (i === n ? 'on' : '') + '"></i>';
    return '<div class="dots">' + s + '</div>';
  }

  function markup() {
    return '' +
      '<div class="stage">' +
        '<section class="s on">' +
          '<div class="body">' +
            '<div class="mark"><img src="assets/images/brand/logo-mark-160.png" alt="عقيق أسترو"></div>' +
            '<p class="wordmark">AQEEQ ASTRO</p>' +
            '<h1>عقيق أسترو</h1>' +
            '<p>منصة عربية تجمع لك علم الفلك في تطبيق واحد: خريطتك، وبرجك، وتوقعاتك، وعلاقاتك، تحت سماء واحدة.</p>' +
          '</div>' +
          '<div class="actions">' + dots(0) + '<button class="btn" data-next>التالي</button><button class="skip" type="button" data-skip>تخطّي التعريف</button></div>' +
        '</section>' +
        '<section class="s">' +
          '<div class="body">' +
            '<p class="eyebrow">من أين تبدأ</p>' +
            '<h1>خطوة واحدة، وتصل إلى مكانك</h1>' +
            '<p>تُدخل تاريخ ميلادك مرة واحدة، فنَبني لك خريطتك. بعد ذلك تجد كل يوم توقعاتك، وعبوراتك، وكل ما يهمك في مكان واحد.</p>' +
            '<p>وإن أردت، تربط شخصًا قريبًا منك وتطّلع على التوافق بينكما.</p>' +
          '</div>' +
          '<div class="actions">' + dots(1) + '<button class="btn" data-next>التالي</button><button class="skip" type="button" data-skip>تخطّي التعريف</button></div>' +
        '</section>' +
        '<section class="s">' +
          '<div class="body">' +
            '<p class="eyebrow">بياناتك الأساسية</p>' +
            '<h1>عرّفنا بنفسك</h1>' +
            '<p>الاسم واللقب، وتاريخ ومكان ميلادك. من هذه البيانات نحسب خريطتك، ومسار حياتك، ومصفوفة قدرك.</p>' +
            '<div class="field"><label for="aqfo-name">الاسم</label><input id="aqfo-name" type="text" placeholder="اسمك الأول" autocomplete="given-name"></div>' +
            '<div class="field"><label for="aqfo-nick">اللقب (ما تحب أن نناديك به)</label><input id="aqfo-nick" type="text" placeholder="اللقب"></div>' +
            '<div class="two">' +
              '<div class="field"><label for="aqfo-date">تاريخ الميلاد</label><input id="aqfo-date" type="text" placeholder="يوم / شهر / سنة" inputmode="numeric"></div>' +
              '<div class="field"><label for="aqfo-time">وقت الميلاد</label><input id="aqfo-time" type="text" placeholder="الساعة : الدقيقة"></div>' +
            '</div>' +
            '<div class="two">' +
              '<div class="field"><label for="aqfo-city">مكان الميلاد (المدينة)</label><input id="aqfo-city" type="text" placeholder="المدينة"></div>' +
              '<div class="field"><label for="aqfo-country">الدولة</label><input id="aqfo-country" type="text" placeholder="الدولة"></div>' +
            '</div>' +
            '<p class="note" style="text-align:start">يؤثر وقت الميلاد ومكانه في حساب الخريطة. إن لم تكن متأكدًا، يمكنك المتابعة وضبطهما لاحقًا.</p>' +
          '</div>' +
          '<div class="actions">' + dots(2) + '<button class="btn" data-next>التالي</button><button class="skip" type="button" data-skip>تخطّي التعريف</button></div>' +
        '</section>' +
        '<section class="s">' +
          '<div class="body">' +
            '<p class="eyebrow">الدخول</p>' +
            '<h1>سجّل دخولك</h1>' +
            '<p>لنحفظ لك خريطتك وتوقعاتك، وتعود إليها في أي وقت.</p>' +
            '<button class="btn" data-next>' + GMAIL_ICO + ' الدخول بحساب Gmail</button>' +
            '<div class="divider">أو</div>' +
            '<button class="btn ghost" type="button" data-next>' + MAIL_ICO + ' أو بالبريد الإلكتروني وكلمة السر</button>' +
          '</div>' +
          '<div class="actions">' + dots(3) + '<button class="skip" data-next>المتابعة بدون تسجيل</button></div>' +
        '</section>' +
        '<section class="s">' +
          '<div class="body">' +
            '<p class="eyebrow">وصلت</p>' +
            '<h1>هذه صفحتك</h1>' +
            '<p>من هنا تصل إلى كل شيء. سأعرض لك التبويبات في الأسفل.</p>' +
          '</div>' +
          '<div class="actions">' + dots(4) + '<button class="btn" id="aqfo-tourbtn">اعرض التبويبات</button><button class="skip" type="button" data-skip>ابدأ الاستخدام</button></div>' +
        '</section>' +
      '</div>' +
      '<div id="aqfo-tour" role="dialog" aria-live="polite">' +
        '<span class="t-num" id="aqfo-num"></span>' +
        '<p class="t-ttl" id="aqfo-ttl"></p>' +
        '<p class="t-txt" id="aqfo-txt"></p>' +
        '<div class="t-prog" id="aqfo-prog"></div>' +
        '<div class="t-row"><button class="t-done" id="aqfo-done">التالي</button><button class="t-skip" id="aqfo-skip">تخطّي</button></div>' +
      '</div>' +
      '<div id="aqfo-spot" aria-hidden="true"></div>';
  }

  function show(n) {
    var list = root.querySelectorAll('.s');
    idx = Math.max(0, Math.min(list.length - 1, n));
    for (var i = 0; i < list.length; i++) { list[i].classList.toggle('on', i === idx); list[i].scrollTop = 0; }
  }

  /* جولة التبويبات: ٥ خطوات، حلقة على كل تاب وشرح قصير */
  var STEPS = [
    { t: 'day',  n: 'يومك',     x: 'هنا تجد توقعاتك وعبورات اليوم، وكل ما يخصّ يومك في مكان واحد.' },
    { t: 'disc', n: 'اكتشف',    x: 'هنا تستكشف الأبراج والمقالات وأدوات جديدة يضيفها التطبيق.' },
    { t: 'home', n: 'الرئيسية', x: 'هنا خريطتك الفلكية وأدواتك: مصفوفة القدر، ومسار الحياة، والترانسيت.' },
    { t: 'bond', n: 'الروابط',  x: 'هنا توافقك مع من يهمّك: تربط شخصًا قريبًا وتطّلع على التوافق بينكما.' },
    { t: 'you',  n: 'أنت',      x: 'هنا حسابك وبياناتك، وقراءاتك المحفوظة، وتفضيلاتك.' }
  ];
  var AR = ['١', '٢', '٣', '٤', '٥'];
  var step = 0;

  function tabEl(id) {
    var bar = document.getElementById('aqn-v3');
    if (!bar) return null;
    if (id === 'home') return bar.querySelector('.n3-midbtn') || bar.querySelector('.n3-items a.n3-mid');
    return bar.querySelector('.n3-items a[data-t="' + id + '"] .n3-ico') || bar.querySelector('.n3-items a[data-t="' + id + '"]');
  }

  function placeSpot() {
    if (!spotEl) return;
    var el = tabEl(STEPS[step].t);
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (!r.width) return;
    var size = (STEPS[step].t === 'home') ? 88 : 34;
    spotEl.classList.toggle('mid', STEPS[step].t === 'home');
    spotEl.style.width = spotEl.style.height = size + 'px';
    spotEl.style.left = Math.round(r.left + r.width / 2 - size / 2) + 'px';
    spotEl.style.top = Math.round(r.top + r.height / 2 - size / 2) + 'px';
  }

  function renderStep() {
    var st = STEPS[step];
    var num = document.getElementById('aqfo-num'), ttl = document.getElementById('aqfo-ttl'),
        txt = document.getElementById('aqfo-txt'), prog = document.getElementById('aqfo-prog'),
        done = document.getElementById('aqfo-done');
    if (!num) return;
    num.textContent = AR[step] + ' من ٥';
    ttl.textContent = st.n;
    txt.textContent = st.x;
    var dots = '';
    for (var i = 0; i < STEPS.length; i++) dots += '<i class="' + (i === step ? 'on' : '') + '"></i>';
    prog.innerHTML = dots;
    done.textContent = (step === STEPS.length - 1) ? 'تم' : 'التالي';
    placeSpot();
    setTimeout(placeSpot, 180);
  }

  function startTour() {
    root.classList.add('aqfo-clear');
    html.classList.remove('aqfo');
    tourEl.classList.add('on');
    spotEl.classList.add('on');
    step = 0;
    renderStep();
  }

  function nextStep() {
    if (step >= STEPS.length - 1) { finish(); return; }
    step++;
    renderStep();
  }

  function finish() {
    if (finished) return;
    finished = true;
    markSeen();
    html.classList.remove('aqfo');
    if (tourEl) tourEl.classList.remove('on');
    if (spotEl) spotEl.classList.remove('on');
    if (root) {
      root.style.transition = 'opacity .25s ease';
      root.style.opacity = '0';
      setTimeout(function () { if (root && root.parentNode) root.parentNode.removeChild(root); root = null; }, 280);
    }
    window.removeEventListener('resize', placeSpot);
    window.removeEventListener('orientationchange', placeSpot);
  }

  function build() {
    if (root || seen() || !isMobile()) return;
    if (/[?&]code=/.test(location.search)) return;
    if (/[?&]nointro=1/.test(location.search)) { markSeen(); return; }
    root = document.createElement('div');
    root.id = 'aqfo';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'التعريف بعقيق أسترو');
    root.innerHTML = markup();
    document.body.appendChild(root);
    markSeen();
    tourEl = document.getElementById('aqfo-tour');
    spotEl = document.getElementById('aqfo-spot');
    html.classList.add('aqfo');

    root.addEventListener('click', function (e) {
      var n = e.target.closest('[data-next]');
      if (n) { e.preventDefault(); show(idx + 1); return; }
      if (e.target.closest('#aqfo-tourbtn')) { e.preventDefault(); startTour(); return; }
      if (e.target.closest('#aqfo-done')) { e.preventDefault(); nextStep(); return; }
      if (e.target.closest('#aqfo-skip')) { e.preventDefault(); finish(); }
      if (e.target.closest('[data-skip]')) { e.preventDefault(); finish(); }
    });
    window.addEventListener('resize', placeSpot);
    window.addEventListener('orientationchange', placeSpot);
  }

  function boot() {
    if (seen() || !isMobile()) return;
    build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 600); });
  else setTimeout(boot, 600);

  window.AqeeqFirstOpen = {
    open: function () { build(); },
    close: finish,
    reset: function () { try { localStorage.removeItem(CFG.key); } catch (e) {} }
  };
})();
