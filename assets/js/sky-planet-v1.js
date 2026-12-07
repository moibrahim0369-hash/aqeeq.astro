/* صفحة /sky/planet/ — الكوكب في السماء الآن.
   الثابت (معنى الكوكب، روابط العبورات) من #dn-data المأخوذة من جداول الموقع.
   الحسابي (البرج، الدرجة، البيت، الحالة) من محرك الموقع نفسه: sky-now-v1.js.
   مفيش نص مقفول في الملف ده. */
(function () {
  'use strict';
  var node = document.getElementById('dn-data');
  if (!node) return;
  var D;
  try { D = JSON.parse(node.textContent); } catch (e) { return; }
  var BASE = 'https://aqeeqastro.com';
  var P = D.planets, ORDER = D.order, SIGNS = D.signs;
  var qs = new URLSearchParams(location.search);
  var key = String(qs.get('p') || 'sun').toLowerCase();
  if (!P[key]) key = 'sun';
  var p = P[key];

  /* مفيش بيوت على صفحة عامة: البيت بيتحسب لمكان، والزائر في أي مكان تاني هيقراه كأنه بيته. */
  var LAT = 30.0444, LON = 31.2357, PLACE = 'القاهرة';

  function el(id) { return document.getElementById(id); }
  function setText(id, v) { var n = el(id); if (n) n.textContent = v; }
  function setHTML(id, v) { var n = el(id); if (n) n.innerHTML = v; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function meta(title, desc, canonical) {
    document.title = title;
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute('content', desc);
    var c = document.querySelector('link[rel="canonical"]');
    if (c) c.setAttribute('href', canonical);
    var og = document.querySelector('meta[property="og:url"]');
    if (og) og.setAttribute('content', canonical);
    var ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute('content', title);
    var ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute('content', desc);
    var ld = el('sp-ld');
    if (ld) {
      try {
        var j = JSON.parse(ld.textContent);
        (j['@graph'] || []).forEach(function (x) {
          if (x['@type'] === 'Article') { x.headline = title; x.description = desc; x.url = canonical; x.mainEntityOfPage = canonical; }
          if (x['@type'] === 'BreadcrumbList' && x.itemListElement && x.itemListElement[2]) { x.itemListElement[2].name = p.n; x.itemListElement[2].item = canonical; }
        });
        ld.textContent = JSON.stringify(j);
      } catch (e) {}
    }
  }

  /* ---------- الثابت ---------- */
  var canon = BASE + '/sky/planet/?p=' + key;
  var title = p.n + ' في السماء الآن: برجه ودرجته وحالته | عقيق أسترو';
  var desc = 'فين ' + p.n + ' دلوقتي في السماء: برجه الحالي، درجته، وحالته (مباشر أو متراجع)، ومعنى ده. معنى ' + p.n + ': ' + p.theme + '.';
  meta(title, desc, canon);

  setText('sp-h1', p.n + ' في السماء الآن');
  setText('sp-sub', 'موضع ' + p.n + ' في سماء اللحظة دي: برجه ودرجته وحالته');
  setText('sp-glyph', p.g || '');
  setHTML('sp-chips', '<li>يعطي: ' + esc(p.give) + '</li><li>انتبه: ' + esc(p.watch) + '</li>');

  setHTML('sp-tabs', ORDER.map(function (k) {
    var cur = k === key ? ' aria-current="page"' : '';
    return '<a href="./?p=' + k + '"' + cur + '>' + (P[k].g ? P[k].g + ' ' : '') + P[k].n + '</a>';
  }).join(''));

  var signList = SIGNS.map(function (s, i) {
    return '<li><a data-sign="' + i + '" href="../../transits/' + key + '-in-' + s.slug + '/"><b>' + p.n + ' في ' + s.n + '</b><span>' + esc((D.effects[key] || [])[i] || s.d || '') + '</span></a></li>';
  }).join('');

  setHTML('sp-body',
    '<div class="dn-block"><h2>معنى ' + p.n + ' في التنجيم</h2>' +
      '<p>' + esc(p.lens) + '.</p>' +
      '<p><b>بيعطي:</b> ' + esc(p.give) + '. <b>لازم تنتبه:</b> ' + esc(p.watch) + '.</p></div>' +
    '<div class="dn-block" id="sp-now-block"><h2>' + p.n + ' في برجه الحالي</h2>' +
      '<p class="sp-now-line" id="sp-now-line">بنحسب برجه دلوقتي…</p>' +
      '<p id="sp-now-link"></p></div>' +
    '<div class="dn-block"><h2>حالته: مباشر ولا متراجع؟</h2>' +
      '<p id="sp-state-line">بنحسب حالته دلوقتي…</p>' +
      '<p><b>الحركة المباشرة</b> معناها الكوكب ماشي في اتجاهه الطبيعي، فالموضوع اللي بيحكمه بيمشي للأمام: خطوات واضحة ونتايج بتظهر.</p>' +
      '<p><b>التراجع</b> مش نكسة. هو إن الكوكب بيبان من الأرض كأنه راجع لورا في البرج، فبدل ما تبدأ جديد، بتراجع اللي بدأته: تعيد التفكير، تصلّح، وتكمّل اللي اتساب. الوقت بيبان أبطأ، والقرارات المستعجلة بتكشف نفسها.</p></div>' +
    '<div class="dn-block"><h2>' + p.n + ' في الأبراج الاثنا عشر</h2><ul class="dn-grid">' + signList + '</ul></div>');

  setText('sp-cta-note', 'عايز تعرف ' + p.n + ' فين في خريطتك أنت؟');

  /* ---------- الحساب الحي ---------- */
  function arabicTime(ms) {
    try {
      return new Date(ms).toLocaleString('ar-EG-u-nu-latn', {
        timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long',
        hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return ''; }
  }

  function paint() {
    var E = window.AqSkyNow;
    if (!E || typeof E.chart !== 'function') return false;
    var now = Date.now(), c;
    try { c = E.chart({ utcMs: now, lat: LAT, lon: LON, known: false }); } catch (e) { return false; }
    if (!c || !c.bodies) return false;
    var b = null;
    for (var i = 0; i < c.bodies.length; i++) { if (c.bodies[i].key === key) { b = c.bodies[i]; break; } }
    if (!b) return false;

    var signIdx = b.sign, sgn = SIGNS[signIdx] || { n: '', slug: '' };
    var degIn = Math.floor(((b.lon % 30) + 30) % 30);
    var retro = !!b.retro;

    setText('sp-sign', sgn.n);
    setText('sp-deg', degIn + '°');
    setHTML('sp-state', '<span class="sp-pill ' + (retro ? 'retro' : 'direct') + '">' + (retro ? 'متراجع' : 'حركة مباشرة') + '</span>');
    setText('sp-speed', (Math.abs(b.speed || 0)).toFixed(2) + '° في اليوم');
    setText('sp-stamp', 'محسوبة ' + arabicTime(now) + ' بتوقيت ' + PLACE);
    setText('sp-place-note', 'الموضع بيتحسب لحظة فتح الصفحة من محرك الموقع نفسه.');

    var eff = (D.effects[key] || [])[signIdx] || '';
    setText('sp-now-line', p.n + ' دلوقتي في برج ' + sgn.n + (degIn ? ' عند ' + degIn + ' درجة' : '') + '.');
    setHTML('sp-now-link', (eff ? '<p>' + esc(eff) + '</p>' : '') +
      '<p><a href="../../transits/' + key + '-in-' + sgn.slug + '/">اقرأ ' + p.n + ' في ' + sgn.n + ' كامل ←</a></p>');

    var retroLine = (D.retro[key] || [])[retro ? 1 : 0] || '';
    setText('sp-state-line', retro
      ? (p.n + ' متراجع دلوقتي. ' + retroLine)
      : (p.n + ' في حركة مباشرة دلوقتي. ' + retroLine));

    var links = el('sp-body') ? el('sp-body').querySelectorAll('.dn-grid a[data-sign]') : [];
    for (var j = 0; j < links.length; j++) {
      if (Number(links[j].getAttribute('data-sign')) === signIdx) links[j].setAttribute('aria-current', 'page');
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
          setText('sp-now-line', 'تعذّر حساب الموضع دلوقتي. حدّث الصفحة، أو اقرأ ' + p.n + ' في الأبراج من الروابط تحت.');
          setText('sp-state-line', '');
          setText('sp-stamp', '');
        }
      }
    }, 250);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') boot();
  else document.addEventListener('DOMContentLoaded', boot);
  window.addEventListener('load', paint);
})();
