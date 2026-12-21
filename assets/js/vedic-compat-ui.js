/* واجهة توافق الفيد: تُلحق بطاقة داخل نتيجة التوافق الفلكي (#cp-out) بعد حدث aqeeq:chiron-synastry.
   عرض فقط، وتستعمل أنماط البطاقات الموجودة نفسها. */
(function () {
  'use strict';
  var C = window.AqVedicCompat, T = window.AqVedicCompatTexts;
  if (!C || !T) return;
  var SG = C.SG, NK = C.NK;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(x) { return ((x % 360) + 360) % 360; }
  function ayanOf(ch) {
    if (!window.Astro || !Number.isFinite(ch && ch.jde)) return null;
    return window.Astro.lahiriAyanamsa(ch.jde);
  }
  function lonOf(ch, key) {
    var l = (ch && ch.bodies) || [], i;
    for (i = 0; i < l.length; i++) if (String(l[i].key).toLowerCase() === key) return l[i].lon;
    if (key === 'node') for (i = 0; i < l.length; i++) if (String(l[i].key).toLowerCase() === 'truenode') return l[i].lon;
    return null;
  }
  function side(P) {
    var ch = P.ch || {}, off = ayanOf(ch);
    var moon = lonOf(ch, 'moon'), mars = lonOf(ch, 'mars'), jup = lonOf(ch, 'jupiter');
    if (moon == null || off == null) return null;
    var asc = (ch.known && ch.asc != null) ? norm(ch.asc - off) : null;
    return {
      name: P.name || '', gender: P.gender || '', known: !!ch.known,
      moon: norm(moon - off),
      mars: mars == null ? null : norm(mars - off),
      jupiter: jup == null ? null : norm(jup - off),
      asc: asc
    };
  }
  function ptsTxt(n) { return String(Math.round(n * 10) / 10); }
  function moonLine(p) { return SG[p.sign] + ' · ' + NK[p.nak] + ' · البادا ' + p.pada; }
  function kootaText(k, r) {
    if (k === 'varna') return r.pts >= 1 ? T.koota.varna.full : T.koota.varna.zero;
    if (k === 'vashya') return r.pts >= 2 ? T.koota.vashya.full : (r.pts >= 0.5 ? T.koota.vashya.mid : T.koota.vashya.zero);
    if (k === 'tara') return r.pts >= 3 ? T.koota.tara.full : (r.pts >= 1.5 ? T.koota.tara.mid : T.koota.tara.zero);
    if (k === 'yoni') return r.pts >= 4 ? T.koota.yoni.full : (r.pts >= 2 ? T.koota.yoni.mid : T.koota.yoni.zero);
    if (k === 'maitri') return r.pts >= 5 ? T.koota.maitri.full : (r.pts >= 3 ? T.koota.maitri.mid : T.koota.maitri.zero);
    if (k === 'gana') return r.pts >= 6 ? T.koota.gana.full : (r.pts >= 5 ? T.koota.gana.mid : T.koota.gana.zero);
    if (k === 'bhakoot') return r.pts >= 7 ? T.koota.bhakoot.full : (r.pts > 0 ? T.koota.bhakoot.mid : T.koota.bhakoot.zero);
    return r.pts >= 8 ? T.koota.nadi.full : (r.pts > 0 ? T.koota.nadi.mid : T.koota.nadi.zero);
  }
  function kootaRow(r) {
    var t = T.koota[r.id];
    var a = r.a, b = r.b;
    if (r.id === 'varna') { a = r.a; b = r.b; }
    var body = '<p><b>كيف تُحسب؟</b> ' + esc(t.how) + '</p>' +
      '<p><b>ما تقرأه الكتب</b> ' + esc(t.what) + '</p>' +
      '<p><b>في حالتكما</b> ' + esc(kootaText(r.id, r)) + '</p>' +
      '<p class="vc-pair">' + esc(a) + ' × ' + esc(b) + '</p>';
    return '<details class="vc-k"><summary><span class="vc-kn">' + esc(t.name) + '</span><span class="vc-kt">' + esc(t.tag) + '</span><span class="vc-kp" dir="ltr">' + ptsTxt(r.pts) + ' / ' + r.max + '</span></summary><div class="vc-kb">' + body + '</div></details>';
  }
  function dashRow(r) {
    var t = T.dash[r.id], mark = r.ok === 'yes' ? '✓' : (r.ok === 'mid' ? '~' : '✗');
    var txt = r.ok === 'yes' ? t.yes : (r.ok === 'mid' ? (t.mid || t.yes) : t.no);
    return '<li class="vc-d vc-' + r.ok + '"><b>' + mark + ' ' + esc(t.name) + '</b><span>' + esc(t.tag) + '</span><p>' + esc(txt) + '</p></li>';
  }
  function manglikBlock(m, A, B) {
    var t = T.manglik, out = '';
    out += '<p>' + esc(t.what) + '</p>';
    out += '<div class="vc-mg"><article><b>' + esc(A.name || 'الأول') + '</b><span>' + (m.a.present ? esc(m.a.from.join(' · ')) : 'غير مانجليك') + '</span>' + (m.a.cancel && m.a.cancel.length ? '<em>' + esc(m.a.cancel.join(' · ')) + '</em>' : '') + '</article>';
    out += '<article><b>' + esc(B.name || 'الثاني') + '</b><span>' + (m.b.present ? esc(m.b.from.join(' · ')) : 'غير مانجليك') + '</span>' + (m.b.cancel && m.b.cancel.length ? '<em>' + esc(m.b.cancel.join(' · ')) + '</em>' : '') + '</article></div>';
    out += '<p><b>الخلاصة</b> ' + esc(t[m.pair]) + '</p>';
    if (m.a.present) out += '<p class="vc-note">' + esc(A.name || 'الأول') + ': ' + esc(t.levels[m.a.level]) + '</p>';
    if (m.b.present) out += '<p class="vc-note">' + esc(B.name || 'الثاني') + ': ' + esc(t.levels[m.b.level]) + '</p>';
    if (!A.known || !B.known) out += '<p class="vc-note">وقت الميلاد غير معروف لطرف، فحُسبت المانجليك من القمر فقط.</p>';
    return out;
  }
  function card(d) {
    var A = side(d.first), B = side(d.second);
    if (!A || !B) return '';
    if (!A.known || !B.known) return '<section class="vc-card"><p class="vc-note">لتحديد توافق فيدي دقيق من ٣٦، أضف وقت الميلاد للطرفين. لا نعرض رقمًا مبنيًا على وقت افتراضي.</p></section>';
    var r = C.compute(A, B);
    var band = r.ashtakoot.band, bt = T.bands[band.key];
    var h = '<section class="vc-card">' +
      '<header class="vc-head"><span class="vc-kick">توافق فيدي · ٣٦ غونا</span>' +
      '<h4>' + esc(A.name || 'الأول') + ' × ' + esc(B.name || 'الثاني') + '</h4>' +
      '<div class="vc-score"><span class="vc-num" dir="ltr"><b>' + ptsTxt(r.ashtakoot.total) + '</b><i>/ 36</i></span><em>' + esc(band.label) + '</em></div>' +
      '<p class="vc-band">' + esc(bt.text) + '</p></header>' +
      '<div class="vc-moons"><article><b>' + esc(A.name || 'الأول') + '</b><span>' + esc(moonLine(r.a)) + '</span></article><article><b>' + esc(B.name || 'الثاني') + '</b><span>' + esc(moonLine(r.b)) + '</span></article></div>' +
      '<h5 class="vc-gh">الأشتاكوتا · ثمانية كوتات</h5>' +
      r.ashtakoot.rows.map(kootaRow).join('') +
      '<h5 class="vc-gh">الداشاكوتا · عشرة اختبارات</h5>' +
      '<p class="vc-note">' + esc(T.notes.dashIntro) + ' اتجاه العدّ: ' + esc((r.ashtakoot.groom==='a'?B:A).name || (r.ashtakoot.groom==='a'?'الثاني':'الأول')) + ' ← ' + esc((r.ashtakoot.groom==='a'?A:B).name || (r.ashtakoot.groom==='a'?'الأول':'الثاني')) + ' (من مرجع العروس إلى مرجع العريس).</p><ul class="vc-dash">' + r.dashakoot.rows.map(dashRow).join('') + '</ul>' +
      '<p class="vc-note">النتيجة: ' + r.dashakoot.yes + ' من ١٠ — ' + esc(r.dashakoot.grade) + '.</p>' +
      '<h5 class="vc-gh">' + esc(T.manglik.title) + '</h5>' + manglikBlock(r.manglik, r.a, r.b) +
      '<p class="vc-note">' + esc(T.notes.school) + ' ' + esc(T.notes.moonOnly) + '</p></section>';
    return h;
  }
  function mount(d) {
    var out = document.getElementById('cp-out');
    if (!out || !d || !d.first || !d.second) return;
    var stack = out.querySelector('.cp-details-stack');
    if (!stack) return;
    var old = out.querySelector('.vc-card');
    if (old) old.remove();
    var html = card(d);
    if (!html) return;
    var wrap = document.createElement('details');
    wrap.className = 'vc-wrap';
    wrap.innerHTML = '<summary class="vc-sum"><span class="vc-sum-t">توافق فيدي · ٣٦ غونا</span><span class="vc-sum-s">أشتاكوتا وداشاكوتا ومانجليك للطرفين</span><span class="vc-sum-c">▾</span></summary><div class="vc-body">' + html + '</div>';
    stack.appendChild(wrap); wrap.open=true; 
  }
  window.addEventListener('aqeeq:chiron-synastry', function (e) { setTimeout(function () { mount(e.detail); }, 400); });
  window.AqVedicCompatUI = { mount: mount };
})();
