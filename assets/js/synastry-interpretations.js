/* نصوص التوافق الفلكي (سيناستري): طبقة عرض فقط. لا تحسب شيئًا في المحرك.
   تقرأ مواضع خريطتي الميلاد من حدث aqeeq:chiron-synastry وتعرض نص كل اتصال بين كوكبين من الشخصين
   من data/synastry/aspect.json (المعتمد فقط). المفتاح: synastry.aspect.<الأسبق>.<النوع>.<الأحدث>. */
(function () {
  'use strict';
  var VERSION = '20261203s20';
  var PL = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  var AR = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' };
  var GL = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇' };
  var AS = [{ s: 'conjunction', n: 'اقتران', g: '☌', a: 0, o: 8 }, { s: 'sextile', n: 'سداسي', g: '⚹', a: 60, o: 4 },
    { s: 'square', n: 'تربيع', g: '□', a: 90, o: 6 }, { s: 'trine', n: 'تثليث', g: '△', a: 120, o: 6 }, { s: 'opposition', n: 'مقابلة', g: '☍', a: 180, o: 8 }];
  var cache = null, token = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function d180(x) { x = norm(x); return x > 180 ? 360 - x : x; }
  function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function render(t) {
    var out = [], p = [];
    function fp() { if (p.length) { out.push('<p>' + p.map(inline).join('<br>') + '</p>'); p = []; } }
    String(t || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var v = line.trim(), h = v.match(/^\*\*([^*]+)\*\*$/);
      if (!v) { fp(); return; }
      if (h) { fp(); out.push('<h5 class="syn-h">' + inline(h[1]) + '</h5>'); return; }
      p.push(line);
    });
    fp(); return out.join('');
  }
  function load() {
    if (cache) return cache;
    cache = fetch('data/synastry/aspect.json?v=' + VERSION).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { var ix = {}; (Array.isArray(a) ? a : []).forEach(function (e) { if (e && e.status === 'approved' && e.text) ix[e.id] = e; }); return ix; }, function () { return {}; });
    return cache;
  }
  function body(P, k) { var l = P && P.ch && P.ch.bodies || []; for (var i = 0; i < l.length; i++) if (l[i].key === k) return l[i]; return null; }
  function pairs(P1, P2) {
    var list = [];
    PL.forEach(function (a) { PL.forEach(function (b) {
      var A = body(P1, a), B = body(P2, b); if (!A || !B) return;
      var diff = d180(A.lon - B.lon);
      for (var i = 0; i < AS.length; i++) {
        var lim = AS[i].o + ((a === 'sun' || a === 'moon' || b === 'sun' || b === 'moon') ? 1 : 0), o = Math.abs(diff - AS[i].a);
        if (o <= lim) {
          var first = PL.indexOf(a) <= PL.indexOf(b) ? a : b, second = first === a ? b : a;
          list.push({ a: a, b: b, as: AS[i], orb: o, id: 'synastry.aspect.' + first + '.' + AS[i].s + '.' + second }); break;
        }
      }
    }); });
    return list.sort(function (x, y) { return x.orb - y.orb; });
  }
  function mount(d, t) {
    if (!d || !d.first || !d.second) return;
    var out = document.getElementById('cp-out'), stack = out && out.querySelector('.cp-details-stack');
    if (!stack) { if (t < 20) setTimeout(function () { mount(d, t + 1); }, 150); return; }
    var my = ++token;
    load().then(function (ix) {
      if (my !== token) return;
      var old = out.querySelector('.syn-tx'); if (old) old.remove();
      var list = pairs(d.first, d.second).filter(function (x) { return ix[x.id]; });
      if (!list.length) return;
      var n1 = esc(d.first.name || 'الأول'), n2 = esc(d.second.name || 'الثاني');
      var rows = list.map(function (x) {
        var e = ix[x.id];
        if (window.AqReadingsV2 && window.AqReadingsV2.isV2(e)) return window.AqReadingsV2.card(e);
        return '<details class="syn-row"><summary><span class="syn-g">' + GL[x.a] + ' ' + x.as.g + ' ' + GL[x.b] + '</span><span class="syn-t"><b>' + AR[x.a] + ' ' + n1 + ' ' + x.as.n + ' ' + AR[x.b] + ' ' + n2 + '</b><small>' + esc(e.summary || '') + '</small></span><i class="syn-o">' + x.orb.toFixed(1) + '°</i></summary><div class="syn-b">' + render(e.text) + '</div></details>';
      }).join('');
      var el = document.createElement('details');
      el.className = 'lpa-card cp-acc syn-tx';
      el.innerHTML = '<summary class="lpa-sum"><span class="lpa-t">تفاصيل الكواكب بينكما</span><small class="lpa-s">' + list.length + ' اتصالًا بين خريطتيكما</small></summary><div class="lpa-body cp-accordion-body">' + rows + '</div>';
      stack.insertBefore(el, stack.firstChild);
    });
  }
  function css() {
    if (document.getElementById('syn-tx-css')) return;
    var s = document.createElement('style'); s.id = 'syn-tx-css';
    s.textContent = '.syn-tx .syn-row{background:#FFFBF2;border:1px solid #E6CFA6;border-radius:14px;margin:0 0 10px;overflow:hidden}.syn-row>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:12px 13px}.syn-row>summary::-webkit-details-marker{display:none}.syn-g{flex:none;min-width:64px;text-align:center;font-size:1.05rem;color:#8A3350;direction:ltr}.syn-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;color:#4A1428}.syn-t b{font-size:.95rem}.syn-t small{font-size:.82rem;line-height:1.6;color:#6b4a52}.syn-o{flex:none;font-style:normal;font-size:.78rem;color:#8A3350;direction:ltr}.syn-b{padding:2px 16px 14px;color:#4A1428;font-size:.97rem;line-height:1.95}.syn-b p{margin:0 0 10px}.syn-h{margin:12px 0 4px;font-size:1rem;color:#6A2038;padding-inline-start:9px;border-inline-start:3px solid #B98A3E}';
    document.head.appendChild(s);
  }
  css();
  window.addEventListener('aqeeq:chiron-synastry', function (e) { var d = e.detail; setTimeout(function () { mount(d, 0); }, 250); });
})();
