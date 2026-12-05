/* نصوص الخريطة المركّبة (سيناستري): طبقة عرض فقط. لا تحسب شيئًا جديدًا في المحرك.
   تقرأ مواضع الخريطة المركّبة من calculateComposite الموجود أصلًا في صفحة التوافق
   وتعرض نصوصها من data/synastry/composite.json (المعتمد فقط).
   الطبقات: composite-sign (كوكب العلاقة في برج)، composite-aspect (اتصال داخل المركّبة)،
   composite-asc (طالع العلاقة)، composite-house (كوكب العلاقة في بيت)، composite-mc (وسط سماء العلاقة). */
(function () {
  'use strict';
  var VERSION = '20261203c2';
  var PL = ['sun', 'moon', 'mercury', 'venus', 'mars'];
  var AR = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ' };
  var OWN = { sun: 'شمس العلاقة', moon: 'قمر العلاقة', mercury: 'عطارد العلاقة', venus: 'زهرة العلاقة', mars: 'مريخ العلاقة' };
  var GL = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂' };
  var SG = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  var SGN = { aries: 'الحمل', taurus: 'الثور', gemini: 'الجوزاء', cancer: 'السرطان', leo: 'الأسد', virgo: 'العذراء', libra: 'الميزان', scorpio: 'العقرب', sagittarius: 'القوس', capricorn: 'الجدي', aquarius: 'الدلو', pisces: 'الحوت' };
  var SGG = { aries: '♈', taurus: '♉', gemini: '♊', cancer: '♋', leo: '♌', virgo: '♍', libra: '♎', scorpio: '♏', sagittarius: '♐', capricorn: '♑', aquarius: '♒', pisces: '♓' };
  var ASFULL = { conj: 'conjunction', opp: 'opposition', tri: 'trine', sq: 'square' };
  var ASN = { conj: 'اقتران', opp: 'مقابلة', tri: 'تثليث', sq: 'تربيع' };
  var cache = null, token = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function signOf(lon) { return SG[Math.floor(norm(lon) / 30) % 12]; }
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
    cache = fetch('data/synastry/composite.json?v=' + VERSION).then(function (r) { return r.ok ? r.json() : []; })
      .then(function (a) { var ix = {}; (Array.isArray(a) ? a : []).forEach(function (e) { if (e && e.status === 'approved' && e.text) ix[e.id] = e; }); return ix; }, function () { return {}; });
    return cache;
  }
  function houseOf(lon, cusps) {
    if (!cusps || cusps.length !== 12) return null;
    lon = norm(lon);
    for (var i = 0; i < 12; i++) {
      var a = norm(cusps[i]), b = norm(cusps[(i + 1) % 12]);
      var span = norm(b - a);
      if (norm(lon - a) < span) return i + 1;
    }
    return null;
  }
  function v2(e) { return !!(e && window.AqReadingsV2 && window.AqReadingsV2.isV2(e)); }
  function row(glyph, title, sub, text, e) {
    if (v2(e)) return window.AqReadingsV2.card(e);
    return '<details class="syn-row"><summary><span class="syn-g">' + glyph + '</span><span class="syn-t"><b>' + esc(title) + '</b><small>' + esc(sub || '') + '</small></span></summary><div class="syn-b">' + render(text) + '</div></details>';
  }
  function mount(d, t) {
    if (!d || !d.first || !d.second || !window.AqeqSynastry) return;
    var comp = document.querySelector('#cp-out .cp-composite .lpa-body');
    if (!comp) { if (t < 20) setTimeout(function () { mount(d, t + 1); }, 150); return; }
    var my = ++token;
    var C = window.AqeqSynastry.calculateComposite(d.first, d.second);
    load().then(function (ix) {
      if (my !== token) return;
      var old = comp.querySelector('.cmps-tx'); if (old) old.remove();
      var blocks = [];
      var signs = [], houses = [], aspects = [];
      (C.positions || []).forEach(function (p) {
        var sg = signOf(p.lon), e = ix['synastry.composite.sign.' + p.key + '.' + sg];
        if (e) signs.push(row(GL[p.key] + ' ' + SGG[sg], OWN[p.key] + ' في ' + SGN[sg], e.summary, e.text, e));
        var h = houseOf(p.lon, C.cusps), eh = h && ix['synastry.composite.house.' + p.key + '.' + h];
        if (eh) houses.push(row(GL[p.key], OWN[p.key] + ' في البيت ' + h, eh.summary, eh.text, eh));
      });
      (C.aspects || []).forEach(function (x) {
        var a = PL.indexOf(x.a) <= PL.indexOf(x.b) ? x.a : x.b, b = a === x.a ? x.b : x.a;
        var ty = ASFULL[x.asp && x.asp.k]; if (!ty) return;
        var e = ix['synastry.composite.aspect.' + a + '.' + ty + '.' + b];
        if (e) aspects.push(row(GL[x.a] + ' ' + (x.asp.g || '') + ' ' + GL[x.b], AR[x.a] + ' العلاقة ' + ASN[x.asp.k] + ' ' + AR[x.b] + ' العلاقة', e.summary, e.text, e));
      });
      var ascE = C.anglesKnown && C.asc != null && ix['synastry.composite.asc.' + signOf(C.asc)];
      var mcE = C.anglesKnown && C.mc != null && ix['synastry.composite.mc.' + signOf(C.mc)];
      if (signs.length) blocks.push('<h5 class="syn-h">شخصية العلاقة: كواكبها في الأبراج</h5>' + signs.join(''));
      if (ascE) blocks.push('<h5 class="syn-h">واجهة العلاقة أمام العالم</h5>' + row('↑ ' + SGG[signOf(C.asc)], 'طالع العلاقة في ' + SGN[signOf(C.asc)], ascE.summary, ascE.text, ascE));
      if (houses.length) blocks.push('<h5 class="syn-h">بيوت العلاقة: أين تعيش طاقتكما</h5>' + houses.join(''));
      if (mcE) blocks.push('<h5 class="syn-h">طموح العلاقة وصورتها العامة</h5>' + row('◇ ' + SGG[signOf(C.mc)], 'وسط سماء العلاقة في ' + SGN[signOf(C.mc)], mcE.summary, mcE.text, mcE));
      if (aspects.length) blocks.push('<h5 class="syn-h">حوار كواكب العلاقة فيما بينها</h5>' + aspects.join(''));
      if (!blocks.length) return;
      var el = document.createElement('div');
      el.className = 'cmps-tx';
      el.innerHTML = '<h5 class="syn-h">قراءة الخريطة المركّبة: العلاقة كشخصية مستقلة</h5><p>الخريطة المركّبة تقرأ العلاقة نفسها ككيان له شخصية ومزاج ولغة، لا كل واحد فيكما وحده.</p>' + blocks.join('');
      comp.appendChild(el);
    });
  }
  window.addEventListener('aqeeq:chiron-synastry', function (e) { mount(e.detail || {}, 0); });
})();
