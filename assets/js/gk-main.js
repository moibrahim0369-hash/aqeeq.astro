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
    var readyButton = $('gk-form').querySelector('button[type=submit]');
    if (readyButton) { readyButton.disabled = false; readyButton.removeAttribute('aria-busy'); }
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
  window.addEventListener('load', function () {
    setTimeout(function () {
      // The guide links to the tools; its readers do not need either engine in the background.
      if (location.hash !== '#individual') boot();
    }, 4000);
  });
}
})();
