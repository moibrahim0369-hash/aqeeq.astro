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
