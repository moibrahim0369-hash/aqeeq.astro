/* أزواج كواكبك في الفلك الفيدي — بتظهر جوه نتيجة الخريطة بس، ومبنية على كواكب الزائر نفسه:
   كل نص بيطلع لما الكوكبين بتوعه يكونوا فعلاً في نفس البرج (أو نفس البيت في زوج الشمس والقمر).
   مفيش أي نص بيتبني أو بيتخمّن هنا: النصوص بتتقرأ من vedic-patterns على السيرفر. */
(function () {
  'use strict';
  var KEY = 'sb_publishable_48pQKHVWg0AXYDRlcNH-HQ_iRyfDMdC';
  var FN = 'https://trcveoewbxqzhhvzawxy.supabase.co/functions/v1/astro-content';
  var SIGN = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  var SGN = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var HKEY = { sun: 'surya', moon: 'chandra', mars: 'mangal', mercury: 'budh', jupiter: 'guru', venus: 'shukra', saturn: 'shani', node: 'rahu', ketu: 'ketu' };
  var idx = null, loading = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function call(paths) {
    return fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ paths: paths, review: true }) })
      .then(function (r) { return r.ok ? r.json() : { files: {} }; }).catch(function () { return { files: {} }; });
  }
  function libPath(u) { var s = String(u || ''), i = s.indexOf('assets/data/'); return i > -1 ? s.slice(i + 'assets/data/'.length) : s; }
  function getIndex() {
    if (idx) return Promise.resolve(idx);
    if (loading) return loading;
    loading = call(['vedic-patterns/index.json']).then(function (j) {
      var f = (j.files || {})['vedic-patterns/index.json'] || {};
      idx = f.items || [];
      return idx;
    });
    return loading;
  }

  /* بيطابق كواكب الزائر مع الأزواج: نفس البرج للاتنين، أو نفس البيت للشمس والقمر */
  function matches(items, map) {
    var byKey = {}, out = [], seen = {};
    map.items.forEach(function (p) { byKey[HKEY[p.key] || p.key] = p; });
    function once(k) { if (seen[k]) return false; seen[k] = 1; return true; }
    items.forEach(function (it) {
      var id = String(it.id || '');
      var m = /^ved-ast-pair-sign-([a-z]+)-([a-z]+)-([a-z]+)$/.exec(id);
      if (m) {
        var a = byKey[m[1]], b = byKey[m[2]], s = SIGN.indexOf(m[3]);
        if (a && b && s > -1 && a.sign === s && b.sign === s && once([m[1], m[2]].sort().join('-') + '-' + m[3])) out.push({ it: it, kind: 'sign', a: a, b: b, s: s });
        return;
      }
      var h = /^ved-ast-pair-house-([a-z]+)-([a-z]+)-(\d+)$/.exec(id);
      if (h) {
        var x = byKey[h[1]], y = byKey[h[2]], n = parseInt(h[3], 10) - 1;
        if (x && y && n > -1 && x.house === n && y.house === n && once([h[1], h[2]].sort().join('-') + '-h' + n)) out.push({ it: it, kind: 'house', a: x, b: y, h: n });
      }
    });
    return out;
  }

  function row(m) {
    var d = document.createElement('details');
    d.className = 'vc-ext vp-pair';
    var where = m.kind === 'sign' ? 'في برج ' + SGN[m.s] : 'في البيت ' + (m.h + 1);
    d.innerHTML = '<summary><b>' + esc(m.it.title) + '</b><small>' + esc(where) + '</small></summary><div class="vp-body"></div>';
    var body = d.querySelector('.vp-body'), loaded = false;
    d.addEventListener('toggle', function () {
      if (!d.open || loaded) return;
      loaded = true;
      body.innerHTML = '<p class="vp-load">بنجيب النص…</p>';
      call([libPath(m.it.bodyUrl)]).then(function (j) {
        var f = Object.keys(j.files || {}).length ? j.files[libPath(m.it.bodyUrl)] || Object.values(j.files)[0] : null;
        var blocks = f && f.body;
        if (!blocks || !blocks.length) { body.innerHTML = '<p class="vp-load">النص مش متاح دلوقتي.</p>'; loaded = false; return; }
        body.innerHTML = blocks.map(function (b) {
          return (b.t === 'h2' || b.t === 'h3') ? '<h3>' + esc(b.x) + '</h3>' : '<p>' + esc(b.x) + '</p>';
        }).join('');
      });
    });
    return d;
  }

  function attach(result, ch) {
    if (!result || !ch || !window.AqVedicChart) return null;
    var old = result.querySelector('.vp-inchart'); if (old) old.remove();
    var map;
    try { map = window.AqVedicChart.build(ch, 1); } catch (e) { return null; }
    if (!map || !map.items || !map.items.length) return null;
    var box = document.createElement('section');
    box.className = 'eam-card vx vp-inchart';
    box.innerHTML = '<h4>أزواج كواكبك في الفلك الفيدي</h4><p class="vp-note">كل كوكبين عندك في نفس البرج، والشمس والقمر في نفس البيت. النصوص دي بتتفتح على خريطتك أنت.</p><div class="vp-list"><p class="vp-load">بنجهّز أزواجك…</p></div>';
    var list = box.querySelector('.vp-list');
    var head = result.querySelector('.eam-result-head');
    if (head && head.parentNode) head.parentNode.insertBefore(box, head.nextSibling); else result.insertBefore(box, result.firstChild);
    getIndex().then(function (items) {
      var ms = matches(items, map);
      if (!ms.length) {
        list.innerHTML = '<p class="vp-empty">مفيش أزواج متطابقة في خريطتك بالضبط: مفيش كوكبين في نفس البرج، والشمس والقمر مش في نفس البيت.</p>';
        return;
      }
      list.innerHTML = '';
      ms.forEach(function (m) { list.appendChild(row(m)); });
      var h4 = box.querySelector('h4');
      if (h4) h4.innerHTML = 'أزواج كواكبك في الفلك الفيدي <i>' + ms.length + '</i>';
    });
    return box;
  }

  /* بيربط نفسه بنتيجة الخريطة كل مرة تتحسب */
  function hook() {
    if (!window.AqVedic || !window.AqVedic.render) return false;
    if (window.AqVedic.render.__vp) return true;
    var orig = window.AqVedic.render;
    var wrapped = function (result, ch, natal, helpers) {
      var r = orig.apply(this, arguments);
      try { attach(result, ch); } catch (e) {}
      return r;
    };
    wrapped.__vp = true;
    window.AqVedic.render = wrapped;
    return true;
  }
  window.AqVedicPairsInChart = { attach: attach, matches: matches, hook: hook };
  function boot() {
    if (hook()) return;
    var n = 0, t = setInterval(function () { if (hook() || ++n > 60) clearInterval(t); }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
