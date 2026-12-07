/* توقع يومك: كارت بجمل قوية فوق + شيت بالنص الكامل.
   نفس المكوّن يستخدمه #today والمعاينة (preview/daycard). */
(function () {
  'use strict';
  var RULER = { aries: 'mars', taurus: 'venus', gemini: 'mercury', cancer: 'moon', leo: 'sun', virgo: 'mercury',
    libra: 'venus', scorpio: 'mars', sagittarius: 'jupiter', capricorn: 'saturn', aquarius: 'saturn', pisces: 'jupiter' };
  var KEYS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  var GLY = { sun: '\u2609', moon: '\u263D', mercury: '\u263F', venus: '\u2640', mars: '\u2642',
    jupiter: '\u2643', saturn: '\u2644', uranus: '\u2645', neptune: '\u2646', pluto: '\u2647' };
  var NAMES = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ',
    jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' };
  var ORD = ['sun', 'moon']; /* الشمس أولًا ثم القمر ثم حاكم البرج */
  var cache = {};

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function firstSentence(s) { var m = String(s || '').split(/(?<=\.)\s/); return (m[0] || '').trim(); }

  function defaultFetchText(id) {
    return fetch('assets/data/patterns/' + id + '.json').then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    });
  }

  function pickPlanets(sign, items) {
    var out = [], ruler = RULER[KEYS[sign]] || 'jupiter';
    ORD.concat([ruler]).forEach(function (k) {
      if (out.indexOf(k) > -1) return;
      var bd = null;
      (items || []).forEach(function (i) { if (i.k === k) bd = i; });
      if (bd) out.push(k);
    });
    return out;
  }
  function houseOf(bd, sign) { return ((bd.sign - sign + 12) % 12) + 1; }

  function render(host, opts) {
    opts = opts || {};
    var sign = opts.sign, items = opts.items, fetchText = opts.fetchText || defaultFetchText;
    if (!host || sign == null || !items) return;
    var picks = pickPlanets(sign, items);
    if (!picks.length) return;
    var jobs = picks.map(function (k) {
      var bd = null; items.forEach(function (i) { if (i.k === k) bd = i; });
      var hh = houseOf(bd, sign), id = 'bold-ast-house-' + k + '-' + hh;
      if (!cache[id]) cache[id] = fetchText(id).catch(function () { return null; });
      return cache[id].then(function (j) {
        if (!j || !j.body) return null;
        var paras = j.body.filter(function (b) { return b.t !== 'h2'; }).map(function (b) { return b.x; });
        var heads = j.body.filter(function (b) { return b.t === 'h2'; }).map(function (b) { return b.x; });
        return { k: k, hh: hh, paras: paras, heads: heads, lead: firstSentence(paras[0]) };
      });
    });
    Promise.all(jobs).then(function (list) {
      list = list.filter(Boolean);
      if (!list.length) { host.innerHTML = ''; return; }
      /* نص واحد متصل ~٥٠ كلمة، ويقطع عند كلمة فيها فضول (مش نهاية جملة) */
      var main = list[0], words = main.paras.join(' ').split(/\s+/), N = opts.words || 50;
      var w = words.slice(0, N);
      while (w.length > 12 && /[.؟!]$/.test(w[w.length - 1])) w.pop();
      var lead = w.join(' ');
      host.innerHTML = '<div class="aqdc"><h5>توقع يومك</h5><p class="aqdc-lead">' + esc(lead) + '</p>' +
        '<button type="button" class="aqdc-more">اقرأ التوقع كامل</button></div>';
      host.querySelector('.aqdc-more').addEventListener('click', function () { openSheet(list); });
    });
  }

  function openSheet(list) {
    var old = document.getElementById('aqdc-sheet'); if (old) old.remove();
    var body = list.map(function (d) {
      return '<section class="aqdc-blk"><h4><span class="aqdc-g">' + GLY[d.k] + '</span>' + NAMES[d.k] + ' في البيت ' + d.hh + '</h4>' +
        d.paras.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
    }).join('');
    var el = document.createElement('div');
    el.id = 'aqdc-sheet'; el.className = 'aqdc-sheet';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'توقع يومك');
    el.innerHTML = '<div class="aqdc-in"><div class="aqdc-h"><b>توقع يومك</b><button type="button" class="aqdc-x">إغلاق</button></div>' + body + '</div>';
    var close = function () { el.remove(); document.documentElement.classList.remove('aqdc-open'); document.removeEventListener('keydown', onKey); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    el.querySelector('.aqdc-x').addEventListener('click', close);
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    document.addEventListener('keydown', onKey);
    document.documentElement.classList.add('aqdc-open');
    document.body.appendChild(el);
    el.querySelector('.aqdc-in').scrollTop = 0;
  }

  window.AqDayCard = { render: render, pickPlanets: pickPlanets, houseOf: houseOf };
})();
