/* صفحة /moon/ — القمر بالتفصيل: برجه ودرجته وطوره وإضاءته وموعد الطور الجاي.
   الحساب من محرك الموقع نفسه (sky-now-v1.js + astronomy). مفيش بيوت، ومفيش نص مقفول. */
(function () {
  'use strict';
  var node = document.getElementById('mn-data');
  if (!node) return;
  var D;
  try { D = JSON.parse(node.textContent); } catch (e) { return; }
  var SIGNS = D.signs, P = D.planets, ORDER = D.order;
  var BASE = 'https://aqeeqastro.com';
  var TZ = 'Africa/Cairo';

  /* أسماء الأطوار الثمانية — نفس ترتيب وتقسيم جدول الموقع */
  var PH_NAMES = ['محاق', 'هلال متزايد', 'تربيع أول', 'أحدب متزايد', 'بدر', 'أحدب متناقص', 'تربيع أخير', 'هلال متناقص'];
  var PH_LINES = [
    'محاق: القمر مختفي والسماء ساكنة، وقت مناسب للنية والبداية الهادية بدل الإعلان.',
    'هلال متزايد: ضوء صغير بيبدأ يبان، وقت التجربة الأولى والدفع البسيط للأمام.',
    'تربيع أول: نص الطريق، وأول لحظة توتر بين اللي بدأته والعقبة اللي بتقابله.',
    'أحدب متزايد: الضوء بيكمل، وقت المراجعة والضبط قبل ما توصل للذروة.',
    'بدر: القمر كامل، وضوح كامل، وقت الحصاد والظهور والنتايج اللي بتتكشف.',
    'أحدب متناقص: الضوء بيرجع، وقت المشاركة والتنازل عن اللي مش محتاجه.',
    'تربيع أخير: لحظة حسم؛ تعديل أو إنهاء لشيء بدأته في أول الشهر.',
    'هلال متناقص: آخر ضوء قبل المحاق، وقت التخلي والراحة والتنظيف.'
  ];

  function el(id) { return document.getElementById(id); }
  function setText(id, v) { var n = el(id); if (n) n.textContent = v; }
  function setHTML(id, v) { var n = el(id); if (n) n.innerHTML = v; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  var p = P.moon;
  var canon = BASE + '/moon/';
  var title = 'القمر الآن: برجه وطوره | عقيق أسترو';
  var desc = 'فين القمر دلوقتي: برجه ودرجته، طوره ونسبة إضاءته، وموعد الطور الجاي. ومعنى القمر: ' + p.theme + '.';
  document.title = title;
  var d = document.querySelector('meta[name="description"]'); if (d) d.setAttribute('content', desc);
  var c = document.querySelector('link[rel="canonical"]'); if (c) c.setAttribute('href', canon);
  var og = document.querySelector('meta[property="og:url"]'); if (og) og.setAttribute('content', canon);
  var ogt = document.querySelector('meta[property="og:title"]'); if (ogt) ogt.setAttribute('content', title);
  var ogd = document.querySelector('meta[property="og:description"]'); if (ogd) ogd.setAttribute('content', desc);

  setHTML('mn-body',
    '<div class="dn-block"><h2>معنى القمر في التنجيم</h2>' +
      '<p>' + esc(p.lens) + '.</p>' +
      '<p><b>بيعطي:</b> ' + esc(p.give) + '. <b>لازم تنتبه:</b> ' + esc(p.watch) + '.</p></div>' +
    '<div class="dn-block"><h2>الطور الجاي</h2>' +
      '<div class="mn-next" id="mn-next"><span class="mn-pending">بنحسب المواعيد…</span></div>' +
      '<p class="mn-note">المواعيد محسوبة بتوقيت القاهرة، ودقيقة في حدود الدقايق.</p></div>' +
    '<div class="dn-block"><h2>القمر في الأبراج الاثنا عشر</h2><ul class="dn-grid">' +
      SIGNS.map(function (s, i) {
        return '<li><a data-sign="' + i + '" href="../transits/moon-in-' + s.slug + '/"><b>القمر في ' + s.n + '</b><span>' + esc((D.effects || [])[i] || s.d || '') + '</span></a></li>';
      }).join('') + '</ul></div>');

  function phaseIdx(elong) {
    return (elong >= 348.75 || elong < 11.25) ? 0 : elong < 78.75 ? 1 : elong < 101.25 ? 2 : elong < 168.75 ? 3 : elong < 191.25 ? 4 : elong < 258.75 ? 5 : elong < 281.25 ? 6 : 7;
  }

  function fmt(ms) {
    try {
      return new Date(ms).toLocaleString('ar-EG-u-nu-latn', {
        timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return ''; }
  }

  function paint() {
    var E = window.AqSkyNow, A = window.Astronomy;
    if (!E || typeof E.chart !== 'function' || typeof E.state !== 'function') return false;
    var now = Date.now(), ch, st;
    try { ch = E.chart({ utcMs: now, lat: 30, lon: 31, known: false }); } catch (e) { return false; }
    try { st = E.state(0, now); } catch (e) { st = null; }
    if (!ch || !ch.bodies) return false;
    var b = null;
    for (var i = 0; i < ch.bodies.length; i++) { if (ch.bodies[i].key === 'moon') { b = ch.bodies[i]; break; } }
    if (!b) return false;

    var sgn = SIGNS[b.sign] || { n: '', slug: '' };
    var deg = Math.floor(((b.lon % 30) + 30) % 30);

    var elong = 0, il = 0;
    if (A && typeof A.MoonPhase === 'function') {
      try { elong = A.MoonPhase(new Date(now)); } catch (e) { elong = 0; }
      try { il = A.Illumination('Moon', new Date(now)).phase_fraction * 100; } catch (e) { il = 0; }
    } else if (st && st.moon) { elong = st.moon.elong; }
    var pi = phaseIdx(elong);

    setText('mn-sign', sgn.n);
    setText('mn-deg', deg + '°');
    setText('mn-phase', PH_NAMES[pi]);
    setText('mn-illum', Math.round(il) + '%');
    setText('mn-stamp', 'محسوبة ' + fmt(now) + ' بتوقيت القاهرة');
    setText('mn-phase-line', PH_LINES[pi]);

    var rows = [];
    if (A && typeof A.SearchMoonPhase === 'function') {
      var targets = [[0, 'المحاق القادم'], [90, 'التربيع الأول القادم'], [180, 'البدر القادم'], [270, 'التربيع الأخير القادم']];
      targets.forEach(function (t) {
        var ms = null;
        try { ms = A.SearchMoonPhase(t[0], new Date(now), 40).date.getTime(); } catch (e) { ms = null; }
        if (ms && ms > now) rows.push({ ms: ms, label: t[1] });
      });
      rows.sort(function (a, b) { return a.ms - b.ms; });
      if (rows.length) { rows[0].label = 'الطور الجاي: ' + rows[0].label; rows[0].strong = true; }
    }
    if (rows.length) {
      setHTML('mn-next', rows.map(function (r) {
        return '<div class="mn-next-row' + (r.strong ? ' is-strong' : '') + '"><span>' + esc(r.label) + '</span><b>' + esc(fmt(r.ms)) + '</b></div>';
      }).join(''));
    } else {
      setText('mn-next', 'تعذّر حساب مواعيد الأطوار دلوقتي.');
    }

    var links = el('mn-body') ? el('mn-body').querySelectorAll('.dn-grid a[data-sign]') : [];
    for (var j = 0; j < links.length; j++) {
      if (Number(links[j].getAttribute('data-sign')) === b.sign) links[j].setAttribute('aria-current', 'page');
    }
    return true;
  }

  function boot() {
    if (paint()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (paint() || tries > 40) {
        clearInterval(t);
        if (tries > 40) {
          setText('mn-sign', '—');
          setText('mn-phase-line', 'تعذّر حساب موضع القمر دلوقتي. حدّث الصفحة، أو اقرأ القمر في الأبراج من الروابط تحت.');
          setText('mn-stamp', '');
        }
      }
    }, 250);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else document.addEventListener('DOMContentLoaded', boot);
  window.addEventListener('load', paint);
})();
