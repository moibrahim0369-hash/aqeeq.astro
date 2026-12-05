/* تقرير 2027: أجزاء الـPDF المحسوبة تظهر في صفحات الموقع للمشتري فقط (بعد فتح التقرير).
   كل الأجزاء مأخوذة من نفس دالة AqYear2027Export.build المستخدمة للـPDF، ولا يتكتب نص جديد غير عناوين التجميع.
   القراءات نفسها (free/paid) ما بتتكررش هنا، فقط الأجزاء المحسوبة. */
(function () {
  'use strict';
  if (window.AqYear2027Parts) return;
  var NM = { saturn: 'زحل', jupiter: 'المشتري', rahu: 'راهو', ketu: 'كيتو', mars: 'المريخ', venus: 'الزهرة', sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', node: 'راهو' };
  var SG = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var ZONE = 'Africa/Cairo';
  var IC_USER = '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>';
  var IC_CAL = '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>';
  var CSS = [
    '.y27p{direction:rtl;color:#3f3229}',
    '.y27p .y27p-cover{border:1px solid #e2d3b6;border-radius:16px;background:linear-gradient(180deg,#fffaf0,#f6ead2);padding:16px 14px;text-align:center;margin-bottom:12px}',
    '.y27p .y27p-cover .cv-k,.y27p .y27p-cover .cv-sub,.y27p .y27p-cover .cv-for,.y27p .y27p-cover .cv-meta{margin:0;font-size:12px;color:#8a6a2f;font-weight:700}',
    '.y27p .y27p-cover .pill{display:none}',
    '.y27p .y27p-cover{overflow:hidden;background:#efe8e1}',
    '.y27p .y27p-art{position:relative;margin:-16px -14px 12px;background:#efe8e1;border-bottom:1px solid #5a4636;height:210px;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '.y27p .y27p-art svg{width:230px;height:230px;flex:none}',
    '.y27p .y27p-brand{position:absolute;top:8px;left:0;right:0;text-align:center;font-weight:800;font-size:12px;color:#3e332d;z-index:1}',
    '.y27p .y27p-cover strong{display:block;font-size:34px;line-height:1.2;color:#6b1a2c;font-weight:900;margin:2px 0}',
    '.y27p .y27p-cover h2{margin:4px 0 2px;font-size:18px;color:#5b2b3c;font-weight:900}',
    '.y27p .y27p-cover .cv-line{height:1px;background:linear-gradient(90deg,transparent,#c8a04a,transparent);margin:10px 24px}',
    '.y27p .y27p-card{border:1px solid #e2d3b6;border-radius:14px;background:#fff9ef;padding:12px 13px;margin-bottom:10px}',
    '.y27p h3,.y27p h2,.y27p h2.y27p-h{margin:0 0 8px!important;font-size:14.5px!important;line-height:1.6!important;font-family:inherit!important;font-weight:900!important;color:#6b1a2c!important}',
    '.y27p .y27p-cover h2{font-size:18px!important;color:#5b2b3c!important}',
    '.y27p dl{margin:0}',
    '.y27p dt{font-weight:800;font-size:12px;color:#8a6a2f;margin-top:8px}',
    '.y27p dd{margin:2px 0 0;font-size:13px;line-height:1.8}',
    '.y27p p{font-size:13px;line-height:1.9;margin:0 0 8px}',
    '.y27p .houses{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}',
    '.y27p .house{border:1px solid #e2d3b6;border-radius:10px;background:#fffdf7;padding:6px 7px;min-height:58px;font-size:11.5px;line-height:1.6;position:relative}',
    '.y27p .house small{display:block;font-weight:800;color:#8a6a2f;font-size:10.5px}',
    '.y27p .house p{margin:2px 0 0;font-size:11.5px;line-height:1.6}',
    '.y27p .house b{position:absolute;top:5px;left:6px;font-size:10px;color:#fff;background:#6b1a2c;border-radius:8px;padding:0 6px}',
    '.y27p table{width:100%;border-collapse:collapse;font-size:12.5px}',
    '.y27p th{text-align:right;font-weight:800;color:#8a6a2f;font-size:11.5px;border-bottom:1px solid #e2d3b6;padding:5px 4px}',
    '.y27p td{padding:6px 4px;border-bottom:1px dashed #e8dcc6;line-height:1.6}',
    '.y27p tr:last-child td{border-bottom:0}',
    '.y27p .y27p-idx{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}',
    '.y27p .y27p-idx button{font:inherit;font-weight:800;font-size:12px;border:1px solid #cfdcc4;background:#e6ecdf;color:#3f5133;border-radius:999px;padding:5px 11px;cursor:pointer}',
    '.y27p .y27p-idx button.t-slow{background:#f1ddd5;border-color:#e3c2b6;color:#6d2f24}',
    '.y27p .y27p-idx button.t-mix{background:#f6ead0;border-color:#e6d3a4;color:#6b5320}',
    '.y27p .y27p-m{border:1px solid #e2d3b6;border-radius:16px;background:#fffdf7;padding:12px 13px;margin-bottom:12px}',
    '.y27p .y27p-mh{display:flex;align-items:center;gap:10px;margin-bottom:10px}',
    '.y27p .y27p-mn{font-weight:900;font-size:22px;color:#fff;background:#6b705a;border-radius:12px;min-width:42px;height:42px;display:flex;align-items:center;justify-content:center}',
    '.y27p .y27p-mn.t-slow{background:#8d4a3b}.y27p .y27p-mn.t-mix{background:#a9822f}',
    '.y27p .y27p-mh b{display:block;font-size:14.5px;color:#5b2b3c;font-weight:900}',
    '.y27p .y27p-mh small{font-size:11.5px;color:#8a6a2f;font-weight:700}',
    '.y27p ul.plain{list-style:none;margin:0;padding:0}',
    '.y27p ul.plain li{font-size:12.5px;line-height:1.75;padding:4px 0;border-bottom:1px dashed #e8dcc6}',
    '.y27p ul.plain li:last-child{border-bottom:0}',
    '.y27p .cols2s{display:flex;flex-direction:column;gap:8px}',
    '.y27p .card{border:1px solid #eadfc7;border-radius:12px;background:#fff9ef;padding:10px 12px;margin-bottom:8px}',
    '.y27p .card h3{font-size:13px!important;text-align:right!important;margin:0 0 6px!important;padding:0!important}',
    '.y27p .card,.y27p .card ul,.y27p .card li,.y27p .card p{text-align:right!important}',
    '.y27p .card ul.plain{margin:0!important}',
    '.y27p .card p{font-size:12.5px;margin:0}',
    '.y27p bdi{unicode-bidi:isolate}'
  ].join('');

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function style() { if (document.getElementById('y27p-css')) return; var s = document.createElement('style'); s.id = 'y27p-css'; s.textContent = CSS; document.head.appendChild(s); }
  function fdt(t) { return new Date(t).toLocaleString('ar-EG', { timeZone: ZONE, year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }); }
  function acc(id, title, hook, icon, inner) {
    var d = document.createElement('details');
    d.id = id; d.className = 'y27-acc y27-t-n y27-reference-library'; d.dataset.lock = 'open';
    d.innerHTML = '<summary><span class="y27-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icon + '</svg></span><span class="y27-t">' + esc(title) + '<small class="y27-hook">' + esc(hook) + '</small></span><span class="y27-ch" aria-hidden="true"></span></summary><div class="y27-body"><div class="y27p">' + inner.replace(/<div class="card( flows)?">/g, '<div class="card$1" style="display:block!important;text-align:right!important;align-items:stretch!important">').replace(/<h3>/g, '<h3 style="text-align:right!important;margin:0 0 6px!important;padding:0!important;font-size:13px!important;line-height:1.6!important;width:100%!important;max-width:none!important;display:block!important">').replace(/<h2 class="y27p-h">/g, '<h2 class="y27p-h" style="text-align:right!important;margin:0 0 8px!important;font-size:14.5px!important;line-height:1.6!important">') + '</div></div>';
    return d;
  }
  function conjTable(report, X, m) {
    var a = X.localMidnight(2027, m + 1, 1), b = X.localMidnight(m === 11 ? 2028 : 2027, m === 11 ? 1 : m + 2, 1), seen = {}, rows = [];
    (report.groups || []).forEach(function (g) {
      (g.periods || []).forEach(function (p) {
        (p.contacts || []).forEach(function (x) {
          if (!(x.t >= a && x.t < b)) return;
          var k = x.t + '|' + x.planet + '|' + x.natal; if (seen[k]) return; seen[k] = 1; rows.push(x);
        });
      });
    });
    rows.sort(function (p, q) { return p.t - q.t; });
    if (!rows.length) return '';
    return '<div class="card"><h3>اقترانات هذا الشهر</h3><table><thead><tr><th>الموعد</th><th>الكوكب</th><th>موضع الميلاد</th><th>الدرجة</th></tr></thead><tbody>' + rows.map(function (x) {
      var lon = Number.isFinite(x.lon) ? ((x.lon % 360) + 360) % 360 : null;
      return '<tr><td>' + esc(fdt(x.t)) + '</td><td>' + esc(NM[x.planet] || x.planet) + '</td><td>' + esc(NM[x.natal] || x.natal) + '</td><td>' + (lon == null ? '' : '<bdi>' + (lon % 30).toFixed(2) + '°</bdi> ' + esc(SG[Math.floor(lon / 30)])) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  /* فهرس الشهور: يشتغل من أي مكان (النافذة أو الصفحة الكاملة) لأن المحتوى بيتنسخ */
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-y27p-go]') : null; if (!b) return;
    var root = b.closest('.y27p'), t = root && root.querySelector('[data-y27p-m="' + b.getAttribute('data-y27p-go') + '"]');
    if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  function mount(report, input, natal, cityLabel) {
    var X = window.AqYear2027Export, host = document.getElementById('y27-paid');
    if (!X || !host || !report || !input || !natal || document.getElementById('y27-profile')) return;
    var doc = new DOMParser().parseFromString(X.build(report, input, natal, { base: new URL('.', location.href).href, cityLabel: cityLabel }).html, 'text/html');
    var Map_ = window.AqYear2027Map;
    style();
    var cv = doc.querySelector('.cover .cv-body'), pr = doc.querySelector('#profile');
    if (pr) {
      var art = doc.querySelector('.cover .cv-art'), brand = doc.querySelector('.cover .cv-brand');
      var cover = cv ? '<div class="y27p-cover">' + (art ? '<div class="y27p-art">' + (brand ? '<span class="y27p-brand">' + esc(brand.textContent) + '</span>' : '') + art.innerHTML + '</div>' : '') + cv.innerHTML + '</div>' : '';
      var strip = function (sec) { var c = sec.cloneNode(true); var bn = c.querySelector('.bn'); if (bn) bn.remove(); return c.innerHTML; };
      var prh = strip(pr).replace(/<h2>/g, '<h2 class="y27p-h">');
      host.appendChild(acc('y27-profile', 'بيانات ميلادك', 'بيانات ميلادك والمواضع النجمية وخريطة بيوتك', IC_USER, cover + '<div class="y27p-card">' + prh + '</div>'));
    }
    var ms = doc.querySelectorAll('section.month');
    if (ms.length) {
      var idx = '<div class="y27p-idx">', body = '';
      Array.prototype.forEach.call(ms, function (s) {
        var m = +s.id.replace('month-', ''), i = m - 1, tone = 'mix';
        try { tone = Map_ && Map_.monthTone ? Map_.monthTone(i) : 'mix'; } catch (_) { }
        var h2 = s.querySelector('.bn h2'), st = s.querySelector('.bn p'), cols = s.querySelector('.cols2s'), fl = s.querySelector('.flows');
        idx += '<button type="button" class="t-' + tone + '" data-y27p-go="' + m + '">' + esc(MN[i]) + '</button>';
        body += '<section class="y27p-m" data-y27p-m="' + m + '"><div class="y27p-mh"><span class="y27p-mn t-' + tone + '">' + m + '</span><div><b>' + esc(h2 ? h2.textContent : MN[i]) + '</b><small>' + esc(st ? st.textContent : '') + '</small></div></div>'
          + (cols ? cols.outerHTML : '') + (fl ? fl.outerHTML : '') + conjTable(report, X, i) + '</section>';
      });
      host.appendChild(acc('y27-months-detail', 'الشهور، شهرًا بشهر', 'أحداث السماء وحالة كل شهر وما يمر ببيوتك واقتراناته', IC_CAL, idx + '</div>' + body));
    }
  }
  window.AqYear2027Parts = { mount: mount };
})();
