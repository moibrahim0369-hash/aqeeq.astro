/* ==== assets/js/gk-main.js ==== */
/* AQEEQ ASTRO · مفتاح الجينات — section mount, form (natal-chart template), render.
 * Loads gk-engine/meta/data/deep files. Read-only reuse: window.Astro.localToUtcMs, AqeeqChartContext, __aqCITIES. */
(function () {
'use strict';
if(document.documentElement.hasAttribute("data-aq-native-performance")&&/^\/live-sky(?:\/|$)/.test(location.pathname))return;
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
  if(!document.getElementById('gk-premium-ui')){var style=document.createElement('style');style.id='gk-premium-ui';style.textContent="html body #gk#gk #gk-out .aqm-canvas-wrap {background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;}\nhtml body #gk#gk #gk-out .aqm-canvas-wrap > p {display:block!important;background:transparent!important;padding:0 8px!important;margin:0 0 10px!important;font:600 clamp(.87rem,3.2vw,1rem)/1.65 Cairo,sans-serif!important;text-align:center!important;color:#695b4d!important}\nhtml body #gk#gk #gk-out .aqm-accordion-container[data-gk-organized] {display:grid!important;gap:12px!important;padding:0!important}\nhtml body #gk#gk #gk-out .gk-group-title {font:800 clamp(1.15rem,4.5vw,1.5rem)/1.5 Cairo,sans-serif!important;color:#293d30!important;margin:16px 2px 0!important;padding:0 0 7px!important;border-bottom:1px solid #d4bc8d!important}\nhtml body #gk#gk#gk#gk#gk#gk #gk-out [data-gk-organized] .aqm-acc-item {background:#fff!important;border:1px solid #c7a56d!important;border-radius:16px!important;box-shadow:0 3px 9px #4834210a!important;margin:0!important;padding:0!important;overflow:hidden!important;min-width:0!important}\nhtml body #gk#gk#gk#gk#gk#gk #gk-out [data-gk-organized] .aqm-acc-header {grid-template-columns:36px minmax(0,1fr) max-content!important;grid-template-rows:auto auto!important;display:grid!important;gap:6px 8px!important;padding:12px 10px!important;background:white!important;min-height:86px!important;box-shadow:none!important;transform:none!important;transition:none!important;align-items:center!important;width:100%!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-acc-header-left {display:contents!important}\nhtml body #gk#gk#gk#gk#gk#gk #gk-out [data-gk-organized] .aqm-acc-icon {grid-area:1/1/3/2!important;width:34px!important;height:34px!important;min-width:34px!important;display:grid!important;place-items:center!important;border:1px solid #ddc69e!important;border-radius:50%!important;background:#fff!important;color:#602238!important;box-shadow:none!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-acc-title-group {grid-area:1/2!important;min-width:0!important;display:block!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-acc-title {font:800 clamp(.98rem,4.05vw,1.22rem)/1.5 Cairo,sans-serif!important;color:#602238!important;-webkit-text-fill-color:#602238!important;white-space:normal!important;overflow:visible!important;text-align:start!important;margin:0!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-acc-subtitle {display:block!important;font:600 clamp(.76rem,3.05vw,.9rem)/1.55 Cairo,sans-serif!important;color:#68594f!important;white-space:normal!important;margin:3px 0 0!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-acc-badges {grid-area:2/2!important;display:flex!important;flex-wrap:wrap!important;gap:4px!important;margin:0!important;align-items:center!important;justify-content:flex-start!important;min-width:0!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-badge-arcana {min-width:0!important;padding:2px 6px!important;font:750 .72rem/1.5 Cairo,sans-serif!important;display:inline-flex!important;gap:3px!important}\nhtml body #gk#gk#gk#gk#gk#gk #gk-out [data-gk-organized] .aqm-acc-chevron {display:none!important}\nhtml body #gk#gk #gk-out .gk-detail-cue {grid-area:1/3/3/4!important;display:flex;flex-direction:column;align-items:center;gap:5px;white-space:nowrap;padding:7px 6px;border:1px solid #cfb17e;border-radius:10px;background:#fcf8ef;color:#602238;font:750 clamp(.65rem,2.6vw,.85rem)/1.4 Cairo,sans-serif}\nhtml body #gk#gk #gk-out .gk-detail-cue i {width:7px;height:7px;border:solid currentColor;border-width:0 1.8px 1.8px 0;transform:rotate(45deg)}\nhtml body #gk#gk #gk-out .open .gk-detail-cue i {transform:rotate(225deg)}\nhtml body #gk#gk#gk#gk#gk#gk #gk-out [data-gk-organized] .aqm-acc-item > .aqm-acc-body {display:none!important}\nhtml body #gk#gk#gk#gk#gk#gk #gk-out [data-gk-organized] .aqm-acc-item.open > .aqm-acc-body {display:block!important;position:static!important;max-height:none!important;height:auto!important;overflow:visible!important;opacity:1!important;transform:none!important;animation:none!important;padding:14px 12px!important;border-top:1px solid #e6d9c4!important;background:#fff!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-acc-body :is(.aqm-content-grid,.aqm-slot) {display:block!important;min-width:0!important;max-height:none!important;overflow:visible!important;background:#fff!important;box-shadow:none!important;border:none!important;padding:0!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-g-h2 {font:800 clamp(1rem,4.2vw,1.22rem)/1.65 Cairo,sans-serif!important;color:#602238!important;margin:18px 0 8px!important}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-g-p {font:550 clamp(.97rem,4vw,1.12rem)/1.9 Cairo,sans-serif!important;color:#35261f!important;margin:0 0 12px!important;text-align:start!important}\nhtml body #gk#gk #gk-out .gk-close-detail {display:block!important;background:#f8f3e8!important;border:1px solid #d2b681!important;color:#602238!important;border-radius:10px!important;font:750 .9rem/1.5 Cairo,sans-serif!important;padding:9px 15px!important;margin:14px auto 0!important;cursor:pointer}\n@media(max-width:360px){html body #gk#gk#gk#gk#gk#gk #gk-out [data-gk-organized] .aqm-acc-header {grid-template-columns:30px minmax(0,1fr) max-content!important;padding:10px 7px!important;gap:5px!important}html body #gk#gk#gk#gk#gk#gk #gk-out [data-gk-organized] .aqm-acc-icon {width:28px!important;height:28px!important;min-width:28px!important}}\n\nhtml body #gk#gk #gk-out .gk-path-body{background:#fff;border-top:1px solid #e4d7bb;padding:10px 12px}\nhtml body #gk#gk #gk-out .gk-path-body p{font:550 .93rem/1.75 Cairo,sans-serif;color:#372b27;margin:0 0 5px}\n\n\nhtml body #gk#gk #gk-out svg.aq-gk-profile {display:block!important;width:100%!important;height:auto!important;max-width:720px!important;margin:0 auto!important;overflow:visible!important}\nhtml body #gk#gk #gk-out svg.aq-gk-profile [data-gk-sphere]{cursor:pointer;touch-action:manipulation;outline:none}\nhtml body #gk#gk #gk-out svg.aq-gk-profile [data-gk-sphere]:is(:focus-visible,[data-gk-selected])>circle:first-of-type{stroke:#762943;stroke-width:3}\nhtml body #gk#gk #gk-out [data-gk-organized] .aqm-acc-header{scroll-margin-top:155px!important}\n";document.head.appendChild(style);}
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
    s.innerHTML = AQMX.section('gk', { title: 'مفتاح الجينات', sub: 'ما الظل الذي يتكرر في حياتك، وما الهبة النائمة خلفه؟', btn: 'احسب مفتاحك' });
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

/* The approved vector is fixed geometry; all keys, lines, gifts and highlights
 * come solely from the existing calculator and Arabic key library. */
var GK_PREFIX="<svg class=\"aq-gk-profile\" role=\"group\" aria-label=\"خريطة مفاتيح الجينات الشخصية\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 720 872\" width=\"720\" height=\"872\" font-family=\"Noto Sans Arabic, Cairo, Tahoma, sans-serif\"><defs><linearGradient id=\"gk-paper\" x1=\"0\" y1=\"0\" x2=\".7\" y2=\"1\"><stop stop-color=\"#fffefa\"/><stop offset=\"1\" stop-color=\"#faf4e7\"/></linearGradient><linearGradient id=\"gk-glass\" x1=\"0\" y1=\"0\" x2=\"0.7\" y2=\"1\"><stop stop-color=\"#fff\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\".10\"/></linearGradient></defs><rect x=\"4\" y=\"4\" width=\"712\" height=\"864\" rx=\"24\" fill=\"url(#gk-paper)\" stroke=\"#dfcba3\"/><rect x=\"13\" y=\"13\" width=\"694\" height=\"846\" rx=\"18\" fill=\"none\" stroke=\"#e9deca\"/>\n<text x=\"360\" y=\"43\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"28\" font-weight=\"800\" fill=\"#631f38\">خريطة مفاتيح الجينات</text><text x=\"360\" y=\"70\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"12\" letter-spacing=\"2\" fill=\"#987b4e\">HOLOGENETIC PROFILE</text>\n<g fill=\"none\" stroke=\"#c9ac72\"><circle cx=\"360\" cy=\"455\" r=\"349\" stroke-width=\"1.4\"/><circle cx=\"360\" cy=\"455\" r=\"328\" stroke-width=\".9\" opacity=\".85\"/><circle cx=\"360\" cy=\"455\" r=\"310\" stroke-width=\".8\" opacity=\".35\"/><circle cx=\"360\" cy=\"455\" r=\"230\" opacity=\".19\"/><circle cx=\"360\" cy=\"455\" r=\"160\" stroke-dasharray=\"2 6\" opacity=\".25\"/></g>\n<g fill=\"none\" stroke=\"#c6ab73\" stroke-width=\".8\" opacity=\".19\"><path d=\"M360 145V765M50 455H670M141 236L579 674M579 236L141 674\"/><circle cx=\"280\" cy=\"455\" r=\"80\"/><circle cx=\"440\" cy=\"455\" r=\"80\"/><circle cx=\"320\" cy=\"385.72\" r=\"80\"/><circle cx=\"400\" cy=\"385.72\" r=\"80\"/><circle cx=\"320\" cy=\"524.28\" r=\"80\"/><circle cx=\"400\" cy=\"524.28\" r=\"80\"/></g>", GK_PATHS="<g fill=\"none\" stroke-linecap=\"round\"><path d=\"M360 180 C538 190 605 290 618 455\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M360 180 C538 190 605 290 618 455\" stroke=\"#54765b\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"activation-lifework-evolution\"/><path d=\"M618 455L102 455\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M618 455L102 455\" stroke=\"#54765b\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"activation-evolution-radiance\"/><path d=\"M102 455 C101 607 226 728 360 730\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M102 455 C101 607 226 728 360 730\" stroke=\"#54765b\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"activation-radiance-purpose\"/><path d=\"M360 730L360 596\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M360 730L360 596\" stroke=\"#8b3c53\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"venus-purpose-attraction\"/><path d=\"M360 596L209 522\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M360 596L209 522\" stroke=\"#8b3c53\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"venus-attraction-iq\"/><path d=\"M209 522L511 522\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M209 522L511 522\" stroke=\"#8b3c53\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"venus-iq-eq\"/><path d=\"M511 522L360 455\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M511 522L360 455\" stroke=\"#8b3c53\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"venus-eq-sq\"/><path d=\"M360 455L210 337\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M360 455L210 337\" stroke=\"#8b3c53\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"venus-sq-core\"/><path d=\"M210 337L510 337\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M210 337L510 337\" stroke=\"#507e83\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"pearl-core-culture\"/><path d=\"M510 337L360 180\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M510 337L360 180\" stroke=\"#507e83\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"pearl-culture-lifework\"/><path d=\"M360 180L360 303\" stroke=\"#fffdf7\" stroke-width=\"6\"/><path d=\"M360 180L360 303\" stroke=\"#507e83\" stroke-width=\"3.2\" stroke-opacity=\".92\" data-gk-path=\"pearl-lifework-pearl\"/></g>", GK_NODES={"lifework":"<g data-gk-sphere=\"lifework\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-lifework\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"360\" cy=\"180\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"360\" cy=\"180\" r=\"45\" fill=\"#e6ede0\" stroke=\"#54765b\" stroke-width=\"1.9\"/><path d=\"M360,135 A45,45 0 0 1 360,225\" fill=\"none\" stroke=\"#507e83\" stroke-width=\"2.2\"/><circle cx=\"360\" cy=\"180\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M343 144Q360 138 377 144\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"360\" y=\"162\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"12.5\" font-weight=\"600\" fill=\"#54765b\">رسالة الحياة</text><text x=\"360\" y=\"190\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"360\" y=\"209\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","evolution":"<g data-gk-sphere=\"evolution\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-evolution\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"618\" cy=\"455\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"618\" cy=\"455\" r=\"45\" fill=\"#e6ede0\" stroke=\"#54765b\" stroke-width=\"1.9\"/><circle cx=\"618\" cy=\"455\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M601 419Q618 413 635 419\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"618\" y=\"437\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"13.5\" font-weight=\"600\" fill=\"#54765b\">التطور</text><text x=\"618\" y=\"465\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"618\" y=\"484\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","radiance":"<g data-gk-sphere=\"radiance\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-radiance\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"102\" cy=\"455\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"102\" cy=\"455\" r=\"45\" fill=\"#e6ede0\" stroke=\"#54765b\" stroke-width=\"1.9\"/><circle cx=\"102\" cy=\"455\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M85 419Q102 413 119 419\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"102\" y=\"437\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"13.5\" font-weight=\"600\" fill=\"#54765b\">الإشراق</text><text x=\"102\" y=\"465\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"102\" y=\"484\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","purpose":"<g data-gk-sphere=\"purpose\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-purpose\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"360\" cy=\"730\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"360\" cy=\"730\" r=\"45\" fill=\"#e6ede0\" stroke=\"#54765b\" stroke-width=\"1.9\"/><path d=\"M360,685 A45,45 0 0 1 360,775\" fill=\"none\" stroke=\"#8b3c53\" stroke-width=\"2.2\"/><circle cx=\"360\" cy=\"730\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M343 694Q360 688 377 694\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"360\" y=\"712\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"13.5\" font-weight=\"600\" fill=\"#54765b\">الغاية</text><text x=\"360\" y=\"740\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"360\" y=\"759\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","attraction":"<g data-gk-sphere=\"attraction\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-attraction\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"360\" cy=\"596\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"360\" cy=\"596\" r=\"45\" fill=\"#f3dfe4\" stroke=\"#8b3c53\" stroke-width=\"1.9\"/><circle cx=\"360\" cy=\"596\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M343 560Q360 554 377 560\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"360\" y=\"578\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"13.5\" font-weight=\"600\" fill=\"#8b3c53\">الجاذبية</text><text x=\"360\" y=\"606\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"360\" y=\"625\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","iq":"<g data-gk-sphere=\"iq\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-iq\" aria-label=\"__TITLE__\" transform=\"translate(0 -38)\"><title>__TITLE__</title><circle cx=\"209\" cy=\"560\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"209\" cy=\"560\" r=\"45\" fill=\"#f3dfe4\" stroke=\"#8b3c53\" stroke-width=\"1.9\"/><circle cx=\"209\" cy=\"560\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M192 524Q209 518 226 524\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"209\" y=\"542\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"12.5\" font-weight=\"600\" fill=\"#8b3c53\">الذكاء العقلي</text><text x=\"209\" y=\"570\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"209\" y=\"589\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","eq":"<g data-gk-sphere=\"eq\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-eq\" aria-label=\"__TITLE__\" transform=\"translate(0 -38)\"><title>__TITLE__</title><circle cx=\"511\" cy=\"560\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"511\" cy=\"560\" r=\"45\" fill=\"#f3dfe4\" stroke=\"#8b3c53\" stroke-width=\"1.9\"/><circle cx=\"511\" cy=\"560\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M494 524Q511 518 528 524\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"511\" y=\"542\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"12.5\" font-weight=\"600\" fill=\"#8b3c53\">الذكاء العاطفي</text><text x=\"511\" y=\"570\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"511\" y=\"589\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","sq":"<g data-gk-sphere=\"sq\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-sq\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"360\" cy=\"455\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"360\" cy=\"455\" r=\"45\" fill=\"#f3dfe4\" stroke=\"#8b3c53\" stroke-width=\"1.9\"/><circle cx=\"360\" cy=\"455\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M343 419Q360 413 377 419\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"360\" y=\"437\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"12.5\" font-weight=\"600\" fill=\"#8b3c53\">الذكاء الروحي</text><text x=\"360\" y=\"465\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"360\" y=\"484\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","core":"<g data-gk-sphere=\"core\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-core\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"210\" cy=\"337\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"210\" cy=\"337\" r=\"45\" fill=\"#e0ebeb\" stroke=\"#507e83\" stroke-width=\"1.9\"/><path d=\"M210,292 A45,45 0 0 1 210,382\" fill=\"none\" stroke=\"#8b3c53\" stroke-width=\"2.2\"/><circle cx=\"210\" cy=\"337\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M193 301Q210 295 227 301\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"210\" y=\"319\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"12.5\" font-weight=\"600\" fill=\"#507e83\">الجوهر المهني</text><text x=\"210\" y=\"347\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"210\" y=\"366\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","culture":"<g data-gk-sphere=\"culture\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-culture\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"510\" cy=\"337\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"510\" cy=\"337\" r=\"45\" fill=\"#e0ebeb\" stroke=\"#507e83\" stroke-width=\"1.9\"/><circle cx=\"510\" cy=\"337\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M493 301Q510 295 527 301\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"510\" y=\"319\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"13.5\" font-weight=\"600\" fill=\"#507e83\">المجتمع</text><text x=\"510\" y=\"347\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"510\" y=\"366\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>","pearl":"<g data-gk-sphere=\"pearl\" data-gk-value=\"__VALUE__\" data-gk-label=\"__LABEL__\" data-gk-gift=\"__GIFT_ATTR__\" role=\"button\" tabindex=\"0\" aria-controls=\"gk-acc-pearl\" aria-label=\"__TITLE__\"><title>__TITLE__</title><circle cx=\"360\" cy=\"303\" r=\"49\" fill=\"#fffefb\" stroke=\"#c8ab75\" stroke-width=\"1.1\"/><circle cx=\"360\" cy=\"303\" r=\"45\" fill=\"#e0ebeb\" stroke=\"#507e83\" stroke-width=\"1.9\"/><circle cx=\"360\" cy=\"303\" r=\"43\" fill=\"url(#gk-glass)\"/><path d=\"M343 267Q360 261 377 267\" fill=\"none\" stroke=\"#fff\" stroke-width=\"1.5\" stroke-opacity=\".68\"/><text x=\"360\" y=\"285\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"13.5\" font-weight=\"600\" fill=\"#507e83\">اللؤلؤة</text><text x=\"360\" y=\"313\" text-anchor=\"middle\" direction=\"ltr\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"29\" font-weight=\"500\" fill=\"#4a3436\">__KEY__<tspan font-size=\"18\" font-weight=\"500\">.__LINE__</tspan></text><text x=\"360\" y=\"332\" text-anchor=\"middle\" direction=\"rtl\" font-size=\"__GIFT_SIZE__\" font-weight=\"500\" fill=\"#66384b\">__GIFT__</text></g>"}, GK_SUFFIX="<rect x=\"22\" y=\"819\" width=\"206\" height=\"30\" rx=\"15\" fill=\"#e6ede0\" stroke=\"#54765b\" stroke-opacity=\".7\"/><circle cx=\"41\" cy=\"834\" r=\"5\" fill=\"#54765b\"/><text x=\"132\" y=\"839\" text-anchor=\"middle\" direction=\"rtl\" font-weight=\"750\" font-size=\"15\" fill=\"#54765b\">التفعيل</text><rect x=\"257\" y=\"819\" width=\"206\" height=\"30\" rx=\"15\" fill=\"#f3dfe4\" stroke=\"#8b3c53\" stroke-opacity=\".7\"/><circle cx=\"276\" cy=\"834\" r=\"5\" fill=\"#8b3c53\"/><text x=\"367\" y=\"839\" text-anchor=\"middle\" direction=\"rtl\" font-weight=\"750\" font-size=\"15\" fill=\"#8b3c53\">الزهرة والحب</text><rect x=\"492\" y=\"819\" width=\"206\" height=\"30\" rx=\"15\" fill=\"#e0ebeb\" stroke=\"#507e83\" stroke-opacity=\".7\"/><circle cx=\"511\" cy=\"834\" r=\"5\" fill=\"#507e83\"/><text x=\"602\" y=\"839\" text-anchor=\"middle\" direction=\"rtl\" font-weight=\"750\" font-size=\"15\" fill=\"#507e83\">اللؤلؤة والوفرة</text><text x=\"360\" y=\"863\" text-anchor=\"middle\" font-family=\"DejaVu Sans,sans-serif\" font-size=\"10.5\" letter-spacing=\"1.7\" fill=\"#987b4e\">AQEEQ ASTRO</text></svg>";
function gkProfile(r) {
  var selected=new Set(r.order.map(function(k){return r.spheres[k].gate;}));
  var polar=function(radius,a){return [360+Math.sin(a)*radius,455-Math.cos(a)*radius];};
  var f=function(x){return x.toFixed(2);};
  var wheel=AqeeqGeneKeys.WHEEL.map(function(g,i){
    var a=i*Math.PI/32,p=polar(328,a),q=polar(349,a),n=polar(338.5,a),on=selected.has(g);
    return '<line x1="'+f(p[0])+'" y1="'+f(p[1])+'" x2="'+f(q[0])+'" y2="'+f(q[1])+'" stroke="#c0a06a" stroke-opacity=".22" stroke-width=".7"/>'+
      (on?'<circle cx="'+f(n[0])+'" cy="'+f(n[1])+'" r="10.3" fill="#fff2d3" stroke="#a9813d" stroke-width="1"/>':'')+
      '<text data-gk-gate="'+g+'"'+(on?' data-gk-highlight="1"':'')+' x="'+f(n[0])+'" y="'+f(n[1]+4.1)+'" text-anchor="middle" direction="ltr" font-size="'+(on?'12.5':'11.5')+'" font-family="DejaVu Sans,sans-serif" font-weight="'+(on?'700':'500')+'" fill="'+(on?'#762943':'#7e6d52')+'">'+g+'</text>';
  }).join('');
  var spheres=r.order.map(function(k){
    var p=r.spheres[k],gift=AQ_GK[p.gate].g[0],label=AQ_GK_META.spheres[k].n,v=p.gate+'.'+p.line;
    var tokens={TITLE:esc(label+' · '+v+' · '+gift),VALUE:v,LABEL:esc(label),GIFT_ATTR:esc(gift),KEY:p.gate,LINE:p.line,GIFT_SIZE:gift.length>14?10.2:gift.length>10?11.5:12.5,GIFT:esc(gift)};
    return GK_NODES[k].replace(/__([A-Z_]+)__/g,function(_,n){return tokens[n];});
  }).join('');
  return GK_PREFIX+wheel+GK_PATHS+spheres+GK_SUFFIX;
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
  return AQMX.result({ kicker: 'مفتاح الجينات · خريطتك', name: esc(name || 'خريطتك'), pills: dv ? ['الميلاد: ' + esc(dv)] : [], summary: sum, items: items, canvas: '<p>تضم العجلة 64 مفتاحًا؛ والدوائر الإحدى عشرة هي مواضع خريطتك الشخصية. اضغط على دائرة لقراءة تفاصيلها.</p>' + gkProfile(r) });
}
function wireGKResults(out) {
  var list=out.querySelector('.aqm-accordion-container'); if(!list)return;
  list.setAttribute('data-gk-organized','1');
  var zones=[['gk-acc-lifework','مسار التفعيل'],['gk-acc-attraction','مسار الزهرة والحب'],['gk-acc-core','مسار اللؤلؤة والوفرة']];
  zones.forEach(function(x){var card=out.querySelector('#'+x[0]);if(card){var h=document.createElement('h3');h.className='gk-group-title';h.textContent=x[1];card.before(h);}});
  list.querySelectorAll('.aqm-acc-item').forEach(function(card){
    var head=card.querySelector('.aqm-acc-header'),body=card.querySelector('.aqm-acc-body');
    if(!head||!body)return;
    card.classList.remove('open');card.dataset.gkOpen='0';head.setAttribute('aria-expanded','false');body.hidden=true;body.style.setProperty('display','none','important');
    var cue=document.createElement('span');cue.className='gk-detail-cue';cue.setAttribute('aria-hidden','true');cue.innerHTML='<span>عرض التفاصيل</span><i></i>';head.appendChild(cue);
    var button=document.createElement('button');button.type='button';button.className='gk-close-detail';button.textContent='إغلاق التفاصيل';body.appendChild(button);
    button.addEventListener('click',function(){if(card.dataset.gkOpen==='1')head.click();head.focus({preventScroll:true});head.scrollIntoView({block:'center',behavior:'smooth'});});
    head.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();var on=card.dataset.gkOpen!=='1';card.dataset.gkOpen=on?'1':'0';card.classList.toggle('open',on);head.setAttribute('aria-expanded',String(on));body.hidden=!on;body.style.setProperty('display',on?'block':'none','important');body.style.setProperty('visibility',on?'visible':'hidden','important');cue.firstElementChild.textContent=on?'إغلاق التفاصيل':'عرض التفاصيل';},true);
  });
  var chart=out.querySelector('svg.aq-gk-profile');if(!chart)return;
  function selectSphere(target){
    var node=target.closest('[data-gk-sphere]');if(!node||!chart.contains(node))return;
    var card=out.querySelector('#gk-acc-'+node.dataset.gkSphere),head=card&&card.querySelector('.aqm-acc-header');
    if(!head)return;
    chart.querySelectorAll('[data-gk-selected]').forEach(function(n){n.removeAttribute('data-gk-selected');});
    node.setAttribute('data-gk-selected','1');
    if(card.dataset.gkOpen!=='1')head.click();
    head.focus({preventScroll:true});head.scrollIntoView({block:'start',behavior:'smooth'});
  }
  chart.addEventListener('click',function(e){selectSphere(e.target);});
  chart.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.closest('[data-gk-sphere]')){e.preventDefault();selectSphere(e.target);}});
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
  wireGKResults($('gk-out'));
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
if(document.documentElement.hasAttribute("data-aq-native-performance")&&/^\/live-sky(?:\/|$)/.test(location.pathname))return;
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
  if (!document.getElementById('tol-premium-ui')) { var style=document.createElement('style');style.id='tol-premium-ui';style.textContent="html body #tol#tol #tol-out .aqm-canvas-wrap {background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;}\nhtml body #tol#tol #tol-out .aqm-canvas-wrap > p {display:block!important;background:transparent!important;padding:0 8px!important;margin:0 0 10px!important;font:600 clamp(.87rem,3.2vw,1rem)/1.65 Cairo,sans-serif!important;text-align:center!important;color:#695b4d!important}\nhtml body #tol#tol #tol-out .aqm-accordion-container[data-tol-organized] {display:grid!important;gap:12px!important;padding:0!important}\nhtml body #tol#tol #tol-out .tol-group-title {font:800 clamp(1.15rem,4.5vw,1.5rem)/1.5 Cairo,sans-serif!important;color:#293d30!important;margin:16px 2px 0!important;padding:0 0 7px!important;border-bottom:1px solid #d4bc8d!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-item {background:#fff!important;border:1px solid #c7a56d!important;border-radius:16px!important;box-shadow:0 3px 9px #4834210a!important;margin:0!important;padding:0!important;overflow:hidden!important;min-width:0!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-header {grid-template-columns:36px minmax(0,1fr) max-content!important;grid-template-rows:auto auto!important;display:grid!important;gap:6px 8px!important;padding:12px 10px!important;background:white!important;min-height:86px!important;box-shadow:none!important;transform:none!important;transition:none!important;align-items:center!important;width:100%!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-header-left {display:contents!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-icon {grid-area:1/1/3/2!important;width:34px!important;height:34px!important;min-width:34px!important;display:grid!important;place-items:center!important;border:1px solid #ddc69e!important;border-radius:50%!important;background:#fff!important;color:#602238!important;box-shadow:none!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-title-group {grid-area:1/2!important;min-width:0!important;display:block!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-title {font:800 clamp(.98rem,4.05vw,1.22rem)/1.5 Cairo,sans-serif!important;color:#602238!important;-webkit-text-fill-color:#602238!important;white-space:normal!important;overflow:visible!important;text-align:start!important;margin:0!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-subtitle {display:block!important;font:600 clamp(.76rem,3.05vw,.9rem)/1.55 Cairo,sans-serif!important;color:#68594f!important;white-space:normal!important;margin:3px 0 0!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-badges {grid-area:2/2!important;display:flex!important;flex-wrap:wrap!important;gap:4px!important;margin:0!important;align-items:center!important;justify-content:flex-start!important;min-width:0!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-badge-arcana {min-width:0!important;padding:2px 6px!important;font:750 .72rem/1.5 Cairo,sans-serif!important;display:inline-flex!important;gap:3px!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-chevron {display:none!important}\nhtml body #tol#tol #tol-out .tol-detail-cue {grid-area:1/3/3/4!important;display:flex;flex-direction:column;align-items:center;gap:5px;white-space:nowrap;padding:7px 6px;border:1px solid #cfb17e;border-radius:10px;background:#fcf8ef;color:#602238;font:750 clamp(.65rem,2.6vw,.85rem)/1.4 Cairo,sans-serif}\nhtml body #tol#tol #tol-out .tol-detail-cue i {width:7px;height:7px;border:solid currentColor;border-width:0 1.8px 1.8px 0;transform:rotate(45deg)}\nhtml body #tol#tol #tol-out .open .tol-detail-cue i {transform:rotate(225deg)}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-item > .aqm-acc-body {display:none!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-item.open > .aqm-acc-body {display:block!important;position:static!important;max-height:none!important;height:auto!important;overflow:visible!important;opacity:1!important;transform:none!important;animation:none!important;padding:14px 12px!important;border-top:1px solid #e6d9c4!important;background:#fff!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-body :is(.aqm-content-grid,.aqm-slot) {display:block!important;min-width:0!important;max-height:none!important;overflow:visible!important;background:#fff!important;box-shadow:none!important;border:none!important;padding:0!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-g-h2 {font:800 clamp(1rem,4.2vw,1.22rem)/1.65 Cairo,sans-serif!important;color:#602238!important;margin:18px 0 8px!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-g-p {font:550 clamp(.97rem,4vw,1.12rem)/1.9 Cairo,sans-serif!important;color:#35261f!important;margin:0 0 12px!important;text-align:start!important}\nhtml body #tol#tol #tol-out .tol-close-detail {display:block!important;background:#f8f3e8!important;border:1px solid #d2b681!important;color:#602238!important;border-radius:10px!important;font:750 .9rem/1.5 Cairo,sans-serif!important;padding:9px 15px!important;margin:14px auto 0!important;cursor:pointer}\nhtml body #tol#tol #tol-out .tol-path-list {list-style:none!important;padding:0!important;display:grid;gap:6px;margin:12px 0!important}\nhtml body #tol#tol #tol-out .tol-path-row {display:flex;align-items:center;gap:10px;background:#fffdf8;border:1px solid #e1d2b4;border-radius:10px;padding:10px 8px;color:#392b2c;font:650 .92rem/1.5 Cairo,sans-serif}\nhtml body #tol#tol #tol-out .tol-path-row.is-personal {background:#f9eff2;border-color:#ab7485}\nhtml body #tol#tol #tol-out .tol-path-number {flex:0 0 34px;height:34px;display:grid;place-items:center;border:1px solid #c9a56b;border-radius:50%;color:#602238;background:#fff}\nhtml body #tol#tol #tol-out .tol-path-row span {min-width:0}\nhtml body #tol#tol #tol-out .tol-path-row small {display:block;color:#665347;font-weight:550;margin-top:3px}\n@media(max-width:360px){html body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-header {grid-template-columns:30px minmax(0,1fr) max-content!important;padding:10px 7px!important;gap:5px!important}html body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-icon {width:28px!important;height:28px!important;min-width:28px!important}}\n\nhtml body #tol#tol #tol-out svg.aq-tol-tree :is(g[data-seph],g[data-tree-path]){cursor:pointer;outline:none;touch-action:manipulation}\nhtml body #tol#tol #tol-out svg.aq-tol-tree :is(g[data-seph],g[data-tree-path]):is(:focus-visible,[data-tol-selected])>circle:first-of-type{stroke:#792941;stroke-width:3.2}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-header,html body #tol#tol #tol-out .tol-path-row summary {scroll-margin-top:155px!important}\nhtml body #tol#tol #tol-out .tol-path-row {display:block;padding:0!important;overflow:hidden}\nhtml body #tol#tol #tol-out .tol-path-row summary{display:flex;align-items:center;gap:10px;cursor:pointer;list-style:none;padding:10px 8px}\nhtml body #tol#tol #tol-out .tol-path-row summary::-webkit-details-marker{display:none}\nhtml body #tol#tol #tol-out .tol-path-row summary>i{font-style:normal;margin-inline-start:auto;color:#602238}\nhtml body #tol#tol #tol-out .tol-path-row[open] summary>i{transform:rotate(180deg)}\nhtml body #tol#tol #tol-out .tol-path-body{background:#fff;border-top:1px solid #e4d7bb;padding:10px 12px}\nhtml body #tol#tol #tol-out .tol-path-body p{font:550 .93rem/1.75 Cairo,sans-serif;color:#372b27;margin:0 0 5px}\n\nhtml body #tol#tol #tol-out svg.aq-tol-tree [data-tol-pillar],html body #tol#tol #tol-out svg.aq-tol-tree [data-tol-route]{cursor:pointer;outline:none}\nhtml body #tol#tol #tol-out svg.aq-tol-tree [data-tol-pillar]:focus-visible{text-decoration:underline}\n";document.head.appendChild(style); }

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
    s.innerHTML = AQMX.section('tol', { title: 'شجرة الحياة', sub: 'أين يقف كل كوكب من كواكبك على شجرة الحياة، وأي أعمدتها يثقل؟', btn: 'ارسم شجرتك' });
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
  // Vector artwork only: preserve the engine's eleven placements and twenty-two paths.
  var pos = { kether:[275,97], chokmah:[461,224], binah:[89,224], daat:[275,296], chesed:[461,379], geburah:[89,379], tiphareth:[275,464], netzach:[461,565], hod:[89,565], yesod:[275,675], malkuth:[275,837] };
  // Golden Dawn / Liber 777 traditional path indices; these are static
  // correspondences, not additional personal calculations. T.path determines
  // which two paths belong to the calculated Sun and Ascendant.
  var paths = [
    ['kether','chokmah',11,'Air',368,160],['kether','binah',12,'Mercury',182,160],['kether','tiphareth',13,'Moon',275,185],['chokmah','binah',14,'Venus',275,224],
    ['chokmah','tiphareth',15,0,368,344],['chokmah','chesed',16,1,461,307],['binah','tiphareth',17,2,182,344],['binah','geburah',18,3,89,307],
    ['chesed','geburah',19,4,275,379],['chesed','tiphareth',20,5,368,421.5],['chesed','netzach',21,'Jupiter',461,478],['geburah','tiphareth',22,6,182,421.5],
    ['geburah','hod',23,'Water',89,478],['tiphareth','netzach',24,7,368,514.5],['tiphareth','yesod',25,8,275,604],['tiphareth','hod',26,9,182,514.5],
    ['netzach','hod',27,'Mars',275,565],['netzach','yesod',28,10,368,620],['netzach','malkuth',29,11,391,667],['hod','yesod',30,'Sun',182,620],['hod','malkuth',31,'Fire',159,667],['yesod','malkuth',32,'Earth',275,764]
  ];
  var glyph = {Neptune:'♆',Uranus:'♅',Saturn:'♄',Pluto:'♇',Jupiter:'♃',Mars:'♂',Sun:'☉',Venus:'♀',Mercury:'☿',Moon:'☽',Asc:'⊕'};
  // Small zodiac glyphs are drawn as paths so exported PNGs do not depend on emoji fonts.
  var zodiac = ['M0 7V-1C-2-9-10-8-7-1M0-1C2-9 10-8 7-1','M-7-8Q0 2 7-8M0-2A5 5 0 1 0 0 8A5 5 0 1 0 0-2','M-6-8Q0-4 6-8M-6 8Q0 4 6 8M-3-6V6M3-6V6','M-7-2C-7-10 6-9 6-4M-7-2A3 3 0 1 0-1-2A3 3 0 1 0-7-2M7 2C7 10-6 9-6 4M7 2A3 3 0 1 0 1 2A3 3 0 1 0 7 2','M-8 1A3 3 0 1 0-2 1A3 3 0 1 0-8 1M-2 1C-1-9 9-10 5-1L2 5Q2 10 8 6','M-8 6V-5Q-5-10-2-5V5M-2-5Q1-10 4-5V5M4-4Q11-5 7 3L1 8','M-8 6H8M-8 1H-4A4 4 0 1 1 4 1H8','M-8 6V-5Q-5-10-2-5V5M-2-5Q1-10 4-5V3Q4 8 9 6M6 3L9 6 6 9','M-7 7L7-7M0-7H7V0M-5-1L1 5','M-8-6L-3 5L1-6Q3-10 5-5L4 2Q9-2 9 4Q9 10 4 8L1 5','M-9-2L-4-6 0-2 4-6 9-2M-9 5L-4 1 0 5 4 1 9 5','M-6-8Q2 0-6 8M6-8Q-2 0 6 8M-9 0H9'];
  var tones = {kether:'#806b91',chokmah:'#507e81',binah:'#75566f',daat:'#6a4058',chesed:'#345f70',geburah:'#943d47',tiphareth:'#ad7c2c',netzach:'#51775c',hod:'#a36545',yesod:'#657c97',malkuth:'#786a51'};
  var ink = {strong:'#a77a32',mid:'#bfa16b',weak:'#a26c7c'};
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" class="aq-tol-tree" viewBox="0 0 550 925" width="100%" role="group" aria-label="شجرة الحياة الفلكية التفاعلية: الدوائر العشر والمعرفة الخفية ومساراتها" data-tol-sun-path="'+T.path[r.seph.tiphareth.sign].p+'" data-tol-asc-path="'+T.path[r.seph.malkuth.sign].p+'" data-tol-dominant="'+esc(T.pillar[r.dominantPillar].n)+'" font-family="Cairo, Tahoma, Arial, sans-serif" style="display:block;max-width:590px;height:auto;margin:0 auto">'+
    '<defs><pattern id="tol-grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#c2a36b" stroke-width=".8" stroke-opacity=".28"/><circle cx="0" cy="0" r="1.35" fill="#c2a36b" fill-opacity=".27"/></pattern><linearGradient id="tol-paper" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffefa"/><stop offset="1" stop-color="#f8f3e9"/></linearGradient><linearGradient id="tol-glass" x1="0" y1="0" x2="0.75" y2="1"><stop stop-color="#ffffff"/><stop offset=".58" stop-color="#fffdf8"/><stop offset="1" stop-color="#f0e9db"/></linearGradient><linearGradient id="tol-solar" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff5d8"/><stop offset="1" stop-color="#dfbd75"/></linearGradient></defs>'+
    '<rect x="4" y="4" width="542" height="917" rx="22" fill="url(#tol-paper)" stroke="#e2d3b5"/>'+
    '<rect x="15" y="15" width="520" height="895" rx="15" fill="url(#tol-grid)"/>'+ 
    '<g fill="none" stroke="#c8ad75" stroke-opacity=".24"><rect x="15" y="15" width="520" height="895" rx="15"/><path d="M89 45V885M275 45V885M461 45V885" stroke-dasharray="2 7"/><circle cx="275" cy="464" r="202"/><circle cx="275" cy="464" r="220" stroke-dasharray="1 7"/></g>'+
    '<g text-anchor="middle" fill="#786646" font-size="15" font-weight="700"><text x="89" y="35" direction="rtl" data-tol-pillar="severity" role="button" tabindex="0" aria-label="عرض عمود الصرامة">الصرامة</text><text x="275" y="35" direction="rtl" data-tol-pillar="balance" role="button" tabindex="0" aria-label="عرض العمود الأوسط">التوازن</text><text x="461" y="35" direction="rtl" data-tol-pillar="mercy" role="button" tabindex="0" aria-label="عرض عمود الرحمة">الرحمة</text></g>'+
    '<g stroke="#c0a068" stroke-width="2" stroke-linecap="round" fill="none">';
  var sunPath=T.path[r.seph.tiphareth.sign].p, ascPath=T.path[r.seph.malkuth.sign].p;
  paths.forEach(function (e) { var a=pos[e[0]], b=pos[e[1]], hi=e[2]===sunPath||e[2]===ascPath; svg += '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" data-path="'+e[0]+'-'+e[1]+'"'+(hi?' stroke="#862946" stroke-width="3"':'')+'/>'; });
  svg += '</g>';
  svg+='<g fill="none" stroke="transparent" stroke-width="12">';
  paths.forEach(function(e){var a=pos[e[0]],b=pos[e[1]];svg+='<line data-tol-route="'+e[2]+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" pointer-events="stroke"/>';});svg+='</g>';
  var elements={Air:'M-8 6L0-7 8 6ZM-5 1H5',Water:'M-8-6L0 7 8-6Z',Fire:'M-8 6L0-7 8 6Z',Earth:'M-8-6L0 7 8-6ZM-5-1H5'};
  var pathNames={Air:'الهواء',Water:'الماء',Fire:'النار',Earth:'الأرض / زحل',Mercury:'عطارد',Moon:'القمر',Venus:'الزهرة',Jupiter:'المشتري',Mars:'المريخ',Sun:'الشمس'};
  paths.forEach(function(e){
    var n=e[2],sym=e[3],x=e[4],y=e[5],hi=n===sunPath||n===ascPath,c=hi?'#792941':'#79623c';
    svg+='<g data-tree-path="'+n+'" role="button" tabindex="0" aria-label="'+esc('عرض الطريق '+n+' · '+(typeof sym==='number'?SG[sym]:pathNames[sym]))+'" aria-controls="tol-acc-allpaths-b"><title>'+esc('الطريق '+n+' · '+(typeof sym==='number'?SG[sym]:pathNames[sym])+(n===sunPath?' · طريق الشمس':'')+(n===ascPath?' · طريق الطالع':''))+'</title>'+
      '<circle cx="'+x+'" cy="'+y+'" r="16.5" fill="'+(hi?'#792941':'#fffefa')+'" stroke="'+(hi?'#b68c46':'#c6aa73')+'" stroke-width="'+(hi?2.5:1.2)+'"/>'+
      (typeof sym==='number'||elements[sym]?'<path d="'+(typeof sym==='number'?zodiac[sym]:elements[sym])+'" transform="translate('+x+' '+(y-3)+') scale(.83)" fill="none" stroke="'+(hi?'#fff':c)+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>':'<text x="'+x+'" y="'+(y+2)+'" text-anchor="middle" font-size="17" font-family="DejaVu Sans, Segoe UI Symbol, sans-serif" fill="'+(hi?'#fff':c)+'">'+glyph[sym]+'</text>')+
      '<text x="'+x+'" y="'+(y+12)+'" text-anchor="middle" font-size="9.5" font-weight="800" fill="'+(hi?'#fff':c)+'">'+n+'</text></g>';
  });
  r.order.forEach(function (k) {
    var s=r.seph[k], p=pos[k], x=p[0], y=p[1], special=k==='daat', solar=k==='tiphareth', radius=special?34:solar?53:49, color=tones[k];
    var label=T.seph[k], sign=SG[s.sign], degree=Math.floor(s.deg)+'°';
    svg += '<g data-seph="'+k+'" data-tol-position="'+esc(sign+' '+degree)+'" role="button" tabindex="0" aria-label="'+esc('عرض تفاصيل '+label.n+' · '+label.pl+' · '+sign+' '+degree)+'" aria-controls="tol-acc-'+k+'-b"><title>'+esc(label.n+' · '+label.mean+' · '+label.pl+' · '+sign+' '+degree)+'</title>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+(radius+5)+'" fill="#fffdfa" stroke="'+ink[s.dig]+'" stroke-width="'+(s.dig==='strong'?2.6:1.35)+'"'+(special?' stroke-dasharray="3 4"':'')+'/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="'+(solar?'url(#tol-solar)':'url(#tol-glass)')+'" stroke="'+color+'" stroke-width="1.65"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+(radius-2)+'" fill="'+color+'" fill-opacity=".10"/>'+
      '<circle cx="'+x+'" cy="'+(y-17)+'" r="'+(special?13:20)+'" fill="'+color+'" fill-opacity="'+(solar?'.18':'.12')+'"/>'+
      '<text x="'+x+'" y="'+(y-7)+'" text-anchor="middle" font-size="'+(special?20:29)+'" font-family="DejaVu Sans, Segoe UI Symbol, Arial Unicode MS, sans-serif" fill="'+color+'" font-weight="600">'+glyph[s.body]+'</text>'+
      '<text x="'+x+'" y="'+(y+11)+'" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" font-size="'+(special?14:17)+'" font-weight="800" fill="#392b2c">'+esc(label.n)+'</text>'+
      '<text x="'+x+'" y="'+(y+(special?23:31))+'" text-anchor="middle" font-size="'+(special?10:13)+'" font-weight="600" fill="#6b233d" direction="rtl">'+esc(label.pl==='الأرض (الطالع)'?'الطالع':label.pl)+'</text>'+
      '<rect x="'+(x-49)+'" y="'+(y+radius-8)+'" width="98" height="25" rx="12.5" fill="#fff" stroke="#cab184" stroke-width="1"/>'+
      '<path d="'+zodiac[s.sign]+'" transform="translate('+(x-35)+' '+(y+radius+4)+') scale(.78)" stroke="'+color+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      '<text x="'+(x+1)+'" y="'+(y+radius+9)+'" font-size="12.5" text-anchor="middle" direction="rtl" fill="#392b2c" font-weight="700">'+esc(sign)+'</text>'+
      '<text x="'+(x+35)+'" y="'+(y+radius+9)+'" font-size="12" text-anchor="middle" direction="ltr" fill="#6b233d" font-weight="700">'+degree+'</text></g>';
  });
  svg += '<text x="275" y="916" text-anchor="middle" fill="#9b8152" font-size="10.5" letter-spacing="1.2" font-weight="600">AQEEQ ASTRO</text></svg>';
  var P = T.pillar, items = [], n = 0;
  var sec = function (h, t) { return '<h6 class="aqm-g-h2">' + esc(h) + '</h6><p class="aqm-g-p">' + t + '</p>'; };
  var cols = ['severity','balance','mercy'];
  var pillarBody = cols.map(function(k) {
    var mark = k===r.dominantPillar?' · العمود الغالب':'';
    return sec(P[k].n+' · '+r.pillars[k]+mark, P[k].t) +
      (window.AQ_TREEX && AQ_TREEX.pillar2 && AQ_TREEX.pillar2[k] ? '<p class="aqm-g-p">'+AQ_TREEX.pillar2[k]+'</p>' : '');
  }).join('');
  items.push({ id:'tol-acc-pillar', ic:n++, title:'أعمدة شجرة الحياة الثلاثة', sub:P[r.dominantPillar].n+' هو الأقوى عندك', badges:cols.map(function(k){return {n:r.pillars[k],l:P[k].n};}), body:pillarBody });
  var ranks={kether:1,chokmah:2,binah:3,chesed:4,geburah:5,tiphareth:6,netzach:7,hod:8,yesod:9,malkuth:10};
  var energy={strong:'قوة',weak:'تحدٍّ',mid:'محايدة'};
  r.order.forEach(function (k) {
    var s = r.seph[k], x = T.seph[k], dx = window.AQ_TREEX && AQ_TREEX.seph ? AQ_TREEX.seph[k] : null;
    var body = sec('معنى الدائرة',x.t) + sec('موضع الكوكب في برجك',T.sign[k][s.sign]) + sec('حالة الطاقة',T.dignity[s.dig]) +
      (dx ? sec('مشهد من يومك', dx.sc) + sec('كيف تستثمر هذه الدائرة', dx.use) + sec('ما تتجنبه', dx.av) : '');
    items.push({ id:'tol-acc-'+k, ic:n++, title:(ranks[k]?ranks[k]+' · ':'')+x.n+' · '+x.mean, sub:x.pl+' · '+P[s.pillar].n, badges:[{n:Math.floor(s.deg)+'°',l:SG[s.sign]},{n:energy[s.dig],l:''}], body:body });
  });
  var sp=T.path[r.seph.tiphareth.sign], ap=T.path[r.seph.malkuth.sign];
  function pathInfo(p) { var e=paths.find(function(t){return t[2]===p.p;});return e?T.seph[e[0]].n+' ↔ '+T.seph[e[1]].n:''; }
  items.push({ id:'tol-acc-sunpath',ic:n++,title:'طريق الشمس · '+sp.p,sub:pathInfo(sp),badges:[{n:sp.l,l:SG[r.seph.tiphareth.sign]}],body:sec('دلالة طريق الشمس',sp.t) });
  items.push({ id:'tol-acc-ascpath',ic:n++,title:'طريق الطالع · '+ap.p,sub:pathInfo(ap),badges:[{n:ap.l,l:SG[r.seph.malkuth.sign]}],body:sec('دلالة طريق الطالع',ap.t) });
  var pathRows=paths.map(function(e){
    var p=e[2], sym=e[3], mark=(p===sunPath?' · طريق الشمس':'')+(p===ascPath?' · طريق الطالع':'');
    return '<li data-tol-path-row="'+p+'"><details class="tol-path-row'+(mark?' is-personal':'')+'"><summary><b class="tol-path-number">'+p+'</b><span><strong>'+esc(T.seph[e[0]].n+' ↔ '+T.seph[e[1]].n)+'</strong><small>'+esc(typeof sym==='number'?SG[sym]:pathNames[sym])+esc(mark)+'</small></span><i aria-hidden="true">⌄</i></summary><div class="tol-path-body"><p><b>من:</b> '+esc(T.seph[e[0]].n+' · '+T.seph[e[0]].mean)+'</p><p><b>إلى:</b> '+esc(T.seph[e[1]].n+' · '+T.seph[e[1]].mean)+'</p><p><b>رمز الطريق:</b> '+esc(typeof sym==='number'?SG[sym]:pathNames[sym])+'</p>'+(p===sunPath||p===ascPath?'<p><b>'+esc(mark.replace(/^ · /,''))+'</b></p>':'')+'</div></details></li>';
  }).join('');
  items.push({id:'tol-acc-allpaths',ic:n++,title:'الطرق الاثنان والعشرون',sub:'مواقع الطرق والرموز التقليدية · 11–32',badges:[{n:22,l:'طريقًا'}],body:'<p class="aqm-g-p">هذه مواضع الطرق التقليدية على الشجرة. الطريقان بالعنابي هما طريق الشمس وطريق الطالع في خريطتك.</p><ol class="tol-path-list">'+pathRows+'</ol>'});
  var sm = function (k, lab) { var s = r.seph[k], x = T.seph[k]; return { num: Math.floor(s.deg) + '°', label: lab, name: SG[s.sign], arch: x.n }; };
  return AQMX.result({ kicker: 'شجرة الحياة · كواكبك على الدوائر', name: name || 'شجرتك', pills: dv ? ['الميلاد: ' + dv] : [], summary: [sm('tiphareth', 'الشمس'), sm('yesod', 'القمر'), sm('malkuth', 'الطالع')], items: items, canvas: '<p class="aqm-g-p">اضغط على أي دائرة أو طريق لعرض تفاصيله. الدوائر الكبيرة تعرض كواكبك والطالع، والصغيرة هي الطرق التقليدية (11–32). العنابي يميز طريق الشمس والطالع.</p>' + svg });
}
function wireTreeResults(out) {
  var list=out.querySelector('.aqm-accordion-container'); if(!list)return;
  list.setAttribute('data-tol-organized','1');
  var zones=[['tol-acc-pillar','الأعمدة الثلاثة'],['tol-acc-kether','الدوائر العشر والمعرفة الخفية'],['tol-acc-sunpath','مساراتك الشخصية'],['tol-acc-allpaths','دليل طرق الشجرة']];
  zones.forEach(function(x){var card=out.querySelector('#'+x[0]);if(card){var h=document.createElement('h3');h.className='tol-group-title';h.textContent=x[1];card.before(h);}});
  list.querySelectorAll('.aqm-acc-item').forEach(function(card){
    var head=card.querySelector('.aqm-acc-header'),body=card.querySelector('.aqm-acc-body');
    if(!head||!body)return;
    card.classList.remove('open');card.dataset.tolOpen='0';head.setAttribute('aria-expanded','false');body.hidden=true;body.style.setProperty('display','none','important');
    var cue=document.createElement('span');cue.className='tol-detail-cue';cue.setAttribute('aria-hidden','true');cue.innerHTML='<span>عرض التفاصيل</span><i></i>';head.appendChild(cue);
    var button=document.createElement('button');button.type='button';button.className='tol-close-detail';button.textContent='إغلاق التفاصيل';body.appendChild(button);
    button.addEventListener('click',function(){if(card.dataset.tolOpen==='1')head.click();head.focus({preventScroll:true});head.scrollIntoView({block:'center',behavior:'smooth'});});
    head.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();var on=card.dataset.tolOpen!=='1';card.dataset.tolOpen=on?'1':'0';card.classList.toggle('open',on);head.setAttribute('aria-expanded',String(on));body.hidden=!on;body.style.setProperty('display',on?'block':'none','important');body.style.setProperty('visibility',on?'visible':'hidden','important');cue.firstElementChild.textContent=on?'إغلاق التفاصيل':'عرض التفاصيل';},true);
  });
  var chart=out.querySelector('svg.aq-tol-tree');if(!chart)return;
  function openCard(id, focus) {
    var card=out.querySelector('#'+id);if(!card)return null;
    var h=card.querySelector('.aqm-acc-header');if(!h)return null;
    if(card.dataset.tolOpen!=='1')h.click();
    if(focus){h.focus({preventScroll:true});h.scrollIntoView({behavior:'smooth',block:'start'});}
    return card;
  }
  function selectTarget(target) {
    if(target.closest('[data-tol-pillar]')){openCard('tol-acc-pillar',true);return;}
    var link=target.closest('[data-tol-route]');
    var node=link?chart.querySelector('g[data-tree-path="'+link.dataset.tolRoute+'"]'):target.closest('g[data-seph],g[data-tree-path]');
    if(!node||!chart.contains(node))return;
    chart.querySelectorAll('[data-tol-selected]').forEach(function(g){g.removeAttribute('data-tol-selected');});
    node.setAttribute('data-tol-selected','1');
    var k=node.dataset.seph,p=node.dataset.treePath;
    if(k){openCard('tol-acc-'+k,true);return;}
    if(p){
      var personal=p===chart.dataset.tolSunPath||p===chart.dataset.tolAscPath;
      if(personal){
        if(p===chart.dataset.tolAscPath)openCard('tol-acc-ascpath',p!==chart.dataset.tolSunPath);
        if(p===chart.dataset.tolSunPath)openCard('tol-acc-sunpath',true);
      }else{
        var group=openCard('tol-acc-allpaths',false),row=group&&group.querySelector('[data-tol-path-row="'+p+'"] details');
        if(row){row.open=true;var summary=row.querySelector('summary');summary.focus({preventScroll:true});summary.scrollIntoView({behavior:'smooth',block:'start'});}
      }
    }
  }
  chart.addEventListener('click',function(e){selectTarget(e.target);});
  chart.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){if(e.target.closest('g[data-seph],g[data-tree-path],[data-tol-pillar]')){e.preventDefault();selectTarget(e.target);}}});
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
  wireTreeResults($('tol-out'));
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
/* أدوات الحساب متاحة للزائر. هذا الملف للتعبئة الاختيارية من الحساب فقط. */
(function () {
  'use strict';
  if (window.AQ_GATE_V1 === false || window.__aqgV1) return;
  /* احفظ سلوك التعبئة الحالي في وضع المراجعة. */
  if (window.AQ_REVIEW_OPEN) return;
  window.__aqgV1 = 1;
  function user() { return (window.AqSession && window.AqSession.user) || null; }
  function isComparison() {
    return /^#(compat|synastry|composite|relationships|matrix-compat|lifepath-compat)(\?|\/|$)/i.test(location.hash || '');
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
    var uu = user(), uid = uu ? (uu.id || uu.email || 'u') : null;
    if (lastUid && !uid) clearFirst();
    lastUid = uid;
    cmpIn(isComparison() && !!uu);
  }
  function later() { update(); [300, 1000, 2500, 5000].forEach(function (ms) { setTimeout(update, ms); }); }
  window.addEventListener('hashchange', later);
  document.addEventListener('aq:session', later);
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
