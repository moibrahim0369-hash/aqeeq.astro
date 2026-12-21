/* صفحة توافق الزواج الفيدي: نموذج ميلاد الطرفين + نتيجة من ٣٦ + تفصيل + المريخ + خلاصة.
   تستعمل نفس مكوّنات الإدخال الموجودة (حقول خريطة الميلاد + منتقي المدينة العالمي) ونفس محرك الحساب. */
(function () {
  'use strict';
  var C = window.AqVedicCompat, T = window.AqVedicMatchTexts;
  if (!C || !T) return;
  var SG = C.SG;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(x) { return ((x % 360) + 360) % 360; }
  function fields(p, label) {
    return '<fieldset class="cp-person"><legend>' + label + '</legend>' +
      '<div class="field"><label for="' + p + '-name">الاسم (اختياري)</label><input id="' + p + '-name" type="text" autocomplete="off" maxlength="40"></div>' +
      '<div class="field"><label for="' + p + '-gender">الجنس وصيغة المخاطبة (اختياري)</label><select id="' + p + '-gender" data-gender-select data-gender-group="' + p + '"><option value="">بدون تحديد</option><option value="male">ذكر</option><option value="female">أنثى</option></select></div>' +
      '<div class="cp-two"><div class="field"><label for="' + p + '-date">تاريخ الميلاد</label><input id="' + p + '-date" type="date" min="1900-01-01" max="2100-12-31" required></div>' +
      '<div class="field"><label for="' + p + '-time">وقت الميلاد</label><input id="' + p + '-time" type="time"></div></div>' +
      '<label class="chk"><input id="' + p + '-unknown" type="checkbox"> مش عارف وقت الميلاد</label>' +
      '<p class="cp-note">لو الوقت تقريبي أو مش معروف، موقع القمر والطالع ممكن يتغيروا، وده بيأثر على دقة الاتصالات اللي فيها القمر.</p>' +
      '<div class="field"><label for="' + p + '-city">مدينة ودولة الميلاد</label><select id="' + p + '-city"></select></div>' +
      '<div id="' + p + '-manual" class="cp-two" hidden>' +
      '<div class="field"><label for="' + p + '-lat">خط العرض (شمال +)</label><input id="' + p + '-lat" type="number" step="any" inputmode="decimal" placeholder="30.04"></div>' +
      '<div class="field"><label for="' + p + '-lon">خط الطول (شرق +)</label><input id="' + p + '-lon" type="number" step="any" inputmode="decimal" placeholder="31.23"></div>' +
      '<div class="field"><label for="' + p + '-off">فرق التوقيت عن جرينتش</label><input id="' + p + '-off" type="number" step="any" inputmode="decimal" placeholder="2"></div></div></fieldset>';
  }
  function fillCities(sel) {
    if (!sel || sel.options.length) return;
    var list = (window.__aqCITIES && window.__aqCITIES()) || [];
    var groups = [], seen = {};
    list.forEach(function (c, i) { if (!seen[c.g]) { seen[c.g] = []; groups.push(c.g); } seen[c.g].push([i, c.n]); });
    groups.forEach(function (g) {
      var og = document.createElement('optgroup'); og.label = g;
      seen[g].forEach(function (pair) { var op = document.createElement('option'); op.value = pair[0]; op.textContent = pair[1]; og.appendChild(op); });
      sel.appendChild(og);
    });
    var manual = document.createElement('option'); manual.value = 'manual'; manual.textContent = 'مكان تاني (إدخال يدوي)';
    sel.appendChild(manual); sel.value = '0';
    var mf = document.getElementById(sel.id.replace('-city', '-manual'));
    if (mf) mf.hidden = true;
    sel.addEventListener('change', function () { if (mf) mf.hidden = sel.value !== 'manual'; });
  }
  function init(p) {
    var unknown = $('#' + p + '-unknown'), time = $('#' + p + '-time');
    function sync() { var u = unknown.checked; time.disabled = u; time.required = !u; if (u) time.value = ''; }
    unknown.addEventListener('change', sync); sync();
    var sel = $('#' + p + '-city');
    fillCities(sel);
    var tries = 0;
    (function attachPicker() {
      if (window.AqeeqGeoPicker && window.AqeeqGeoPicker.attach) { try { window.AqeeqGeoPicker.attach(sel); } catch (e) {} return; }
      if (++tries < 40) setTimeout(attachPicker, 150);
    })();
  }
  function ayanOf(ch) {
    if (!window.Astro || !Number.isFinite(ch && ch.jde)) throw new Error('محرك الحساب غير متاح.');
    return window.Astro.lahiriAyanamsa(ch.jde);
  }
  function bodyOf(ch, k) {
    var l = (ch && ch.bodies) || [], i;
    for (i = 0; i < l.length; i++) if (String(l[i].key).toLowerCase() === k) return l[i].lon;
    if (k === 'node') for (i = 0; i < l.length; i++) if (String(l[i].key).toLowerCase() === 'truenode') return l[i].lon;
    return null;
  }
  function read(p, label) {
    var ds = $('#' + p + '-date').value;
    if (!ds) throw 'اكتب تاريخ ميلاد ' + label + '.';
    var parts = ds.split('-').map(Number), y = parts[0], m = parts[1], d = parts[2];
    var known = !$('#' + p + '-unknown').checked, hh = 12, mm = 0;
    if (known) {
      var t = $('#' + p + '-time').value;
      if (!t) throw 'اكتب وقت ميلاد ' + label + '، أو علّم على «مش عارف وقت الميلاد».';
      var tp = t.split(':'); hh = Number(tp[0]); mm = Number(tp[1]);
    }
    var sel = $('#' + p + '-city'), lat, lon, utcMs, placeName;
    if (sel.value === 'manual') {
      lat = parseFloat($('#' + p + '-lat').value); lon = parseFloat($('#' + p + '-lon').value);
      var off = parseFloat($('#' + p + '-off').value);
      if (![lat, lon, off].every(Number.isFinite) || Math.abs(lat) > 89 || Math.abs(lon) > 180 || Math.abs(off) > 14) throw 'اكتب خط العرض والطول وفرق التوقيت لـ' + label + ' صح.';
      utcMs = window.Astro.localToUtcMs(y, m, d, hh, mm, 'UTC') - off * 3600000;
      placeName = lat.toFixed(2) + '°, ' + lon.toFixed(2) + '°';
    } else {
      var c = (window.__aqCITIES())[+sel.value];
      if (!c) throw 'اختر مدينة ميلاد ' + label + '.';
      lat = c.lat; lon = c.lon; placeName = c.n;
      try { utcMs = window.Astro.localToUtcMs(y, m, d, hh, mm, c.tz); }
      catch (e) { throw e.code ? e : 'المتصفح مش قادر يحسب توقيت المكان ده. جرّب الإدخال اليدوي.'; }
    }
    if (!known) {
      // No exact score from a guessed birth time. A whole civil day spans
      // about one nakshatra and can cross several scoring boundaries.
      throw new Error('لإصدار نتيجة توافق دقيقة لـ'+label+'، نحتاج وقت الميلاد. لا نعتمد الساعة 12 ظهرًا كوقت مفترض.');
    }
    window.Astro.vedicSky(utcMs); // Do not generate a Vedic match from a fallback ephemeris.
    var ch = window.Astro.chart({ utcMs: utcMs, lat: lat, lon: lon, hs: 'placidus', known: known });
    var off2 = ayanOf(ch), moon = bodyOf(ch, 'moon'), mars = bodyOf(ch, 'mars'), jup = bodyOf(ch, 'jupiter');
    return {
      name: $('#' + p + '-name').value.trim() || label, placeName: placeName, known: known, date: d + '/' + m + '/' + y,
      gender: $('#' + p + '-gender').value,
      moon: norm(moon - off2), mars: (mars == null ? null : norm(mars - off2)), jupiter: (jup == null ? null : norm(jup - off2)),
      asc: (ch.known && ch.asc != null) ? norm(ch.asc - off2) : null
    };
  }
  var ARD = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(x) { return String(x).replace(/[0-9]/g, function (d) { return ARD[+d]; }).replace('.', '٫'); }
  function ptsTxt(n) {
    var v = Math.round(n * 10) / 10, i = Math.floor(v), half = (v - i) >= 0.5;
    if (!i && half) return 'نصف';
    return ar(i) + (half ? ' ونصف' : '');
  }
  var IC = '<svg class="aq-ic" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"></path></svg>';
  function lineCard(name, sub, pts, max, desc) {
    var w = Math.round((pts / max) * 100);
    return '<article class="aqm-line-card"><header><span class="aqm-line-ic" aria-hidden="true">' + IC + '</span>' +
      '<h3>' + esc(name) + '</h3></header><p class="aqm-line-sub">' + esc(sub) + '</p>' +
      '<div class="aqm-pct"><span class="aqm-pct-v">' + ar(w) + '٪</span>' +
      '<div class="aqm-pct-bar" role="img" aria-label="' + ar(w) + '٪"><i style="width:' + w + '%"></i></div></div>' +
      '<p class="aqm-line-desc">' + esc(desc) + '</p></article>';
  }
  function badge(n, label, tone) {
    return '<span class="aqm-badge-arcana aqm-tone-' + (tone || 0) + '"><b class="aqm-bn">' + n + '</b><span class="aqm-bl">' + esc(label) + '</span></span>';
  }
  function accItem(title, sub, badges, body, open) {
    return '<div class="aqm-acc-item' + (open ? ' open' : '') + '"><button class="aqm-acc-header" type="button" aria-expanded="' + (open ? 'true' : 'false') + '">' +
      '<div class="aqm-acc-header-left"><span class="aqm-acc-icon" aria-hidden="true">' + IC + '</span>' +
      '<div class="aqm-acc-title-group"><h3 class="aqm-acc-title">' + esc(title) + '</h3><p class="aqm-acc-subtitle">' + esc(sub) + '</p></div></div>' +
      '<div class="aqm-acc-badges">' + badges + '</div><span class="aqm-acc-chevron" aria-hidden="true">›</span></button>' +
      '<div class="aqm-acc-body"><div class="aqm-content-grid"><section class="aqm-slot">' + body + '</section></div></div></div>';
  }
  function bandOf(id, r) {
    var b = (r.pts >= r.max ? 'hi' : (r.pts >= r.max / 2 ? 'mid' : 'lo'));
    if (id === 'varna') b = r.pts >= 1 ? 'hi' : 'lo';
    if (id === 'tara') b = r.pts >= 3 ? 'hi' : (r.pts >= 1.5 ? 'mid' : 'lo');
    if (id === 'bhakoot' || id === 'nadi') b = r.pts >= r.max ? 'hi' : (r.pts > 0 ? 'mid' : 'lo');
    return b;
  }
  function dashList(r) {
    return '<ul>' + r.dashakoot.rows.map(function (x) {
      var t = T.dash[x.id], mark = x.ok === 'yes' ? '✓' : (x.ok === 'mid' ? '~' : '✗');
      var state = x.ok === 'yes' ? T.labels.pass : (x.ok === 'mid' ? T.labels.half : T.labels.fail);
      var txt = x.ok === 'yes' ? t.yes : (x.ok === 'mid' ? (t.mid || t.yes) : t.no);
      return '<li><b>' + mark + ' ' + esc(t.name) + '</b> · ' + esc(state) + '<br>' + esc(txt) + '</li>';
    }).join('') + '</ul>';
  }
  function marsBody(r, A, B) {
    var where = function (m) { return m.present ? m.from.join('، ') + ' · ' + (m.signName || '') : m.complete ? 'مفيش موضع ارتباط للمريخ.' : 'النتيجة من القمر فقط، والطالع غير محسوب.'; };
    var h = '<p class="aqm-slot-p"><b>' + esc(A.name) + ':</b> ' + esc(where(r.manglik.a)) + '</p>' +
      '<p class="aqm-slot-p"><b>' + esc(B.name) + ':</b> ' + esc(where(r.manglik.b)) + '</p>' +
      '<p class="aqm-slot-p">' + esc(T.mars[r.manglik.pair]) + '</p>';
    if (r.manglik.a.present) h += '<p class="aqm-slot-p">' + esc(A.name) + ': ' + esc(T.mars[r.manglik.a.level]) + '</p>';
    if (r.manglik.b.present) h += '<p class="aqm-slot-p">' + esc(B.name) + ': ' + esc(T.mars[r.manglik.b.level]) + '</p>';
    if (!A.known || !B.known) h += '<p class="aqm-slot-p">وقت الميلاد مش معروف لطرف، فالمريخ اتحسب من برج القمر.</p>';
    return h;
  }
  function render(A, B) {
    var r = C.compute(A, B);
    var bt = T.bands[r.ashtakoot.band.key], rows = r.ashtakoot.rows;
    var best = rows.slice().sort(function (x, y) { return (y.pts / y.max) - (x.pts / x.max); })[0];
    var worst = rows.slice().sort(function (x, y) { return (x.pts / x.max) - (y.pts / y.max); })[0];
    var lvl = (r.ashtakoot.total >= 25 ? 'hi' : (r.ashtakoot.total >= 18 ? 'mid' : 'lo'));
    var sum = T.summary[lvl].replace('{best}', T.koota[best.id].name).replace('{worst}', T.koota[worst.id].name);
    var moonA = T.labels.moonLine.replace('{s}', SG[r.a.sign]).replace('{n}', ar(r.a.nak + 1));
    var moonB = T.labels.moonLine.replace('{s}', SG[r.b.sign]).replace('{n}', ar(r.b.nak + 1));
    var passed = r.dashakoot.yes;

    var h = '<div class="aq-reading-action-bar"><div class="aq-reading-meta">' +
      '<span class="aq-reading-badge">توافق الزواج الفيدي</span>' +
      '<strong>' + esc(A.name) + ' × ' + esc(B.name) + '</strong>' +
      '<span>' + esc(A.date) + ' · ' + esc(A.placeName) + ' — ' + esc(B.date) + ' · ' + esc(B.placeName) + '</span>' +
      '</div></div>';

    h += '<section class="aqm-shell"><div class="aqm-dash-side">' +
      '<div class="aqm-page-title"><h1>توافق الزواج الفيدي</h1><p>ثمانية بنود مجموعها ٣٦، وعشرة اختبارات إضافية، وموضع المريخ عند الطرفين.</p></div>' +
      '<header class="aqm-header"><span class="aqm-kicker">توافق الزواج الفيدي · من ٣٦</span>' +
      '<h2>' + esc(A.name) + ' <span aria-hidden="true">×</span> ' + esc(B.name) + '</h2>' +
      '<div class="aqm-meta-info">' +
      '<span class="aqm-meta-pill">' + esc(A.name) + ': ' + esc(A.date) + ' · ' + esc(A.placeName) + '</span>' +
      '<span class="aqm-meta-pill">' + esc(B.name) + ': ' + esc(B.date) + ' · ' + esc(B.placeName) + '</span>' +
      '<span class="aqm-meta-pill">' + esc(T.labels.scoreOf) + '</span>' +
      '<span class="aqm-meta-pill">' + esc(bt.title) + '</span></div>' +
      '<div class="aqm-actions"><button class="aqm-btn" type="button" id="vm-again">تعديل البيانات / توافق جديد</button></div></header>' +
      '<aside class="aqm-summary"><h3>الخلاصة</h3><ul class="aqm-sum-list">' +
      '<li class="aqm-sum-card"><span class="aqm-sum-num">' + ptsTxt(r.ashtakoot.total) + '</span>' +
      '<div class="aqm-sum-body"><span class="aqm-sum-label">' + esc(T.labels.scoreOf) + '</span>' +
      '<strong class="aqm-sum-name">' + esc(bt.title) + '</strong>' +
      '</div>' +
      '<p class="aqm-sum-light">' + esc(sum) + '</p></li>' +
      '<li class="aqm-sum-card"><span class="aqm-sum-num">☾</span><div class="aqm-sum-body">' +
      '<span class="aqm-sum-label">' + esc(A.name) + '</span><strong class="aqm-sum-name">' + esc(moonA) + '</strong></div></li>' +
      '<li class="aqm-sum-card"><span class="aqm-sum-num">☾</span><div class="aqm-sum-body">' +
      '<span class="aqm-sum-label">' + esc(B.name) + '</span><strong class="aqm-sum-name">' + esc(moonB) + '</strong></div></li>' +
      '</ul></aside></div>';

    h += '<section class="aqm-lines">' + rows.map(function (x, i) {
      var t = T.koota[x.id], b = bandOf(x.id, x);
      var sub = T.labels.points + ' ' + ar(i + 1) + ' ' + T.labels.of + ' ' + T.labels.eight + ' · ' + ar(x.pts) + ' ' + T.labels.of + ' ' + ar(x.max);
      return lineCard(t.name, sub, x.pts, x.max, t[b] || t.mid || t.lo);
    }).join('') + '</section>';

    h += '<div class="aqm-accordion-container">' +
      accItem(T.labels.tenTitle, T.labels.tenLead, badge(ar(passed), 'من عشرة', 0), '<p class="aqm-slot-p">اتجاه العدّ: ' + esc((r.ashtakoot.groom==='a'?B:A).name || (r.ashtakoot.groom==='a'?'الثاني':'الأول')) + ' ← ' + esc((r.ashtakoot.groom==='a'?A:B).name || (r.ashtakoot.groom==='a'?'الأول':'الثاني')) + ' (من مرجع العروس إلى مرجع العريس). النتيجة: ' + esc(r.dashakoot.grade) + '.</p>' + dashList(r), true) +
      accItem(T.labels.marsTitle, T.labels.marsLead, badge('♂', 'المريخ', 1), marsBody(r, A, B), false) +
      '</div>';

    h += '<p class="aqm-slot-p">' + esc(T.labels.calcNote) + '</p></section>';

    return h.replace(/>([^<>]*)</g, function (mm, tx) { return '>' + tx.replace(/[0-9]/g, function (d) { return ARD[+d]; }) + '<'; });
  }
  function boot() {
    var form = document.getElementById('vm-form');
    if (!form || form.__vm) return; form.__vm = 1;
    var h1 = document.getElementById('vm1'), h2 = document.getElementById('vm2');
    if (h1) h1.innerHTML = fields('vm1', T.labels.person1);
    if (h2) h2.innerHTML = fields('vm2', T.labels.person2);
    init('vm1'); init('vm2');
    try {
      var ctx = window.AqeeqChartContext;
      if (ctx && ctx.getOrPrefill) {
        var n = ctx.getOrPrefill();
        if (n && n.y) {
          var pad = function (x) { return ('0' + x).slice(-2); };
          var d = document.getElementById('vm1-date'); if (d && !d.value) d.value = n.y + '-' + pad(n.m) + '-' + pad(n.d);
          var t = document.getElementById('vm1-time'); if (t && n.known) t.value = pad(n.hh) + ':' + pad(n.mm);
          var u = document.getElementById('vm1-unknown'); if (u && !n.known) { u.checked = true; u.dispatchEvent(new Event('change', { bubbles: true })); }
          var nm = document.getElementById('vm1-name'); if (nm && n.name) nm.value = n.name;
        }
      }
    } catch (e) {}
    var out = document.getElementById('vm-out'), err = document.getElementById('vm-err'), status = document.getElementById('vm-status');
    out.addEventListener('click', function (e) {
      var hd = e.target && e.target.closest && e.target.closest('.aqm-acc-header');
      if (hd) { var it = hd.closest('.aqm-acc-item'); var op = it.classList.toggle('open'); hd.setAttribute('aria-expanded', op ? 'true' : 'false'); return; }
      if (e.target && e.target.closest && e.target.closest('#vm-again')) { out.hidden = true; out.innerHTML = ''; form.hidden = false; form.style.display = ''; try { form.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (x) {} } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true; out.hidden = true; status.hidden = false;
      status.textContent = 'بنحسب الخريطتين والتوافق…';
      try {
        var A = read('vm1', T.labels.person1), B = read('vm2', T.labels.person2);
        window.__vmLast = { A: A, B: B };
        out.innerHTML = render(A, B);
        out.hidden = false; out.style.display = 'block';
        form.hidden = true; form.style.display = 'none';
        status.hidden = true;
        try { out.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) {}
      } catch (x) {
        status.hidden = true; err.hidden = false; err.textContent = String(x && x.message ? x.message : x);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('hashchange', function () { setTimeout(boot, 60); });
  window.AqVedicMatch = { render: render, boot: boot };
})();
