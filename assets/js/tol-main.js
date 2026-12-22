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
    var readyButton = $('tol-form').querySelector('button[type=submit]');
    if (readyButton) { readyButton.disabled = false; readyButton.removeAttribute('aria-busy'); }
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
  window.addEventListener('load', function () {
    setTimeout(function () {
      // The guide links to the tools; its readers do not need either engine in the background.
      if (location.hash !== '#individual') boot();
    }, 4000);
  });
}
})();
