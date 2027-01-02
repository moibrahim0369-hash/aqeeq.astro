/* ==== assets/js/energy-in-readings.js ==== */
/* سطر «من أسرار علوم الطاقة» داخل قسم «قراءات لا يقولها أحد» — بديل القسم الكبير في الهوم.
   لا يغيّر أي نص: يستخدم نصوص القسم الموجودة، والقراءة تفتح في نفس قارئ الطاقة. */
(function () {
  'use strict';
  if (window.__enRow) return; window.__enRow = true;
  var HUE = [340, 265, 20, 200, 150, 310, 45, 230, 0, 170, 290, 25];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function grad(cat) {
    var h = HUE[Math.abs(String(cat).length * 7 + String(cat).charCodeAt(0)) % HUE.length];
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + h + ',42%,88%)"/><stop offset="1" stop-color="hsl(' + h + ',38%,62%)"/></linearGradient></defs><rect width="360" height="240" fill="url(#g)"/><circle cx="300" cy="46" r="52" fill="hsla(' + h + ',45%,70%,.55)"/><circle cx="70" cy="210" r="70" fill="hsla(' + h + ',40%,75%,.45)"/></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  var CSS = '#energy-secrets{display:none!important}'
    + '#en-merged{display:none}'
    + ''
    + '';
  function style() { if (document.getElementById('en-row-css')) return; var s = document.createElement('style'); s.id = 'en-row-css'; s.textContent = CSS; document.head.appendChild(s); }
  function card(it) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'dfx-card';
    b.style.setProperty('--img', grad(it.category));
    b.innerHTML = '<span class="dfx-top"><b>علوم الطاقة</b></span><span class="dfx-mid"><strong>' + esc(it.title) + '</strong><span class="dfx-lead">' + esc(it.hook || '') + '</span></span><span class="dfx-more">عرض المزيد<i aria-hidden="true">←</i></span>';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (window.AqEnergy) window.AqEnergy.open(it.id); }, true);
    return b;
  }
  function ensure(items) {
    var trk = document.querySelector('#dfx-tr .dfx-track'); if (!trk) return;
    if (trk.querySelector('[data-en]')) return;
    var list = items.slice(0, 4), pos = 1;
    list.forEach(function (it) {
      var c = card(it);
      c.setAttribute('data-en', '1');
      var ref = trk.children[pos];
      if (ref) trk.insertBefore(c, ref); else trk.appendChild(c);
      pos += 2;
    });
  }
  function build(items) {
    var trk = document.querySelector('#dfx-tr .dfx-track'); if (!trk) return;
    style();
    if (!document.getElementById('en-merged')) { var mark = document.createElement('span'); mark.id = 'en-merged'; mark.hidden = true; document.body.appendChild(mark); }
    ensure(items);
    if (window.MutationObserver) {
      try { new MutationObserver(function () { ensure(items); }).observe(trk, { childList: true }); } catch (e) { }
    }
    if (!window.__enRowGuard) { window.__enRowGuard = setInterval(function () { ensure(items); }, 1500); }
  }
  function go() {
    fetch('assets/data/energy/index.json').then(function (r) { return r.json(); }).then(function (d) {
      var items = (d.items || []).slice().sort(function (x, y) { return String(y.publishedAt || '') < String(x.publishedAt || '') ? -1 : 1; });
      var n = 0, iv = setInterval(function () {
        if (document.querySelector('#dfx-tr .dfx-track .dfx-card')) { clearInterval(iv); build(items); }
        else if (++n > 120) clearInterval(iv);
      }, 250);
    }).catch(function () { });
  }
  if (document.readyState === 'complete') setTimeout(go, 800); else window.addEventListener('load', function () { setTimeout(go, 800); });
})();
;
/* ==== assets/js/signs-home-card.js ==== */
/* كارت «مقالات الأبراج» في الرئيسية — جنب كارت «لا يقولها أحد» في نفس الصف، بنفس الشكل والـclass.
   مفيش نص جديد: العنوان وسطر الوصف بس، والكارت بيفتح signs.html. */
(function () {
  'use strict';
  if (window.__sgHome) return; window.__sgHome = true;
  function grad() {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(280,40%,90%)"/><stop offset="1" stop-color="hsl(300,34%,64%)"/></linearGradient></defs><rect width="360" height="240" fill="url(#g)"/><circle cx="300" cy="46" r="52" fill="hsla(285,45%,72%,.55)"/><circle cx="70" cy="210" r="70" fill="hsla(295,40%,76%,.45)"/></svg>';
    return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
  }
  function build() {
    var trk = document.querySelector('#dfx-tr .dfx-track');
    if (!trk || document.getElementById('sg-home-card')) return false;
    var a = document.createElement('a');
    a.id = 'sg-home-card';
    a.className = 'dfx-card';
    a.href = 'signs.html';
    a.style.setProperty('--img', grad());
    a.innerHTML = '<span class="dfx-top"><b>الأبراج</b></span>' +
      '<span class="dfx-mid"><strong>مقالات الأبراج</strong><span class="dfx-lead">صفات وأساطير وأساسيات كل برج من الحمل للحوت</span></span>' +
      '<span class="dfx-more">شوف كل المقالات<i aria-hidden="true">←</i></span>';
    var first = trk.querySelector('.dfx-card');
    if (first && first.parentNode === trk) trk.insertBefore(a, first); else trk.appendChild(a);
    return true;
  }
  var n = 0, iv = setInterval(function () {
    if (build() || ++n > 160) clearInterval(iv);
  }, 250);
})();
;
/* ==== assets/js/year2027-detail.js ==== */
/* تقرير 2027: مربعات التفاصيل تحت الخريطة (شهور/أوقات/سداسيات) + صفحة كاملة لزر «تفاصيل أكثر».
   يقرأ من نموذج التقرير المحسوب فقط، ولا يغيّر أي نص. */
(function () {
  'use strict';
  if (window.__y27d) return; window.__y27d = true;
  var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var PN = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', rahu: 'راهو', ketu: 'كيتو', node: 'راهو', asc: 'الطالع', mc: 'وسط السماء', dsc: 'الغارب', ic: 'الرابع' };
  var BENEF = ['jupiter', 'venus', 'mercury', 'moon'];
  var CSS = '.y27d-wrap{margin-top:12px}'
    + '.y27d-wrap .y27d-b{border:1px solid #e2d3b6;border-radius:14px;background:#fff9ef;padding:10px 12px;margin-bottom:8px}'
    + '.y27d-wrap .y27d-b h4{margin:0 0 6px;font-size:12.5px;font-weight:800;color:#6b1a2c;display:flex;align-items:center;gap:6px}'
    + '.y27d-wrap .y27d-b h4 span{font-weight:700;font-size:10.5px;color:#8a6a2f;background:#f3e6cd;border-radius:9px;padding:1px 7px}'
    + '.y27d-wrap .y27d-ch{display:flex;flex-wrap:wrap;gap:6px}'
    + '.y27d-wrap .y27d-ch b{font-weight:800;font-size:12px;background:#e6ecdf;border:1px solid #cfdcc4;color:#3f5133;border-radius:999px;padding:4px 10px}'
    + '.y27d-wrap .y27d-r{display:flex;flex-direction:column;gap:5px}'
    + '.y27d-wrap .y27d-r i{font-style:normal;font-weight:700;font-size:12px;line-height:1.5;color:#3f3229;display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #e8dcc6;padding-bottom:4px;white-space:nowrap}'
    + '.y27d-wrap .y27d-r i:last-child{border-bottom:0;padding-bottom:0}'
    + '.y27d-wrap .y27d-r em{font-style:normal;color:#8a6a2f;font-weight:800}'
    + '.y27d-wrap .y27d-more{display:flex;justify-content:center;margin:12px 0 2px}'
    + '.y27d-wrap .y27d-btn{position:relative;overflow:hidden;border:1px solid #b98f3a;border-radius:999px;padding:10px 22px;font-weight:900;font-size:12.5px;color:#fff;'
    + 'background:linear-gradient(180deg,#e8c877 0%,#c8a04a 46%,#a9822f 54%,#d8b866 100%);box-shadow:0 6px 16px rgba(170,130,50,.32),inset 0 1px 0 rgba(255,255,255,.55);cursor:pointer}'
    + '.y27d-wrap .y27d-btn::after{content:"";position:absolute;top:-60%;bottom:-60%;width:38%;left:-60%;background:linear-gradient(90deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.62) 50%,rgba(255,255,255,0) 100%);transform:skewX(-18deg);animation:y27dShine 3.4s ease-in-out infinite}'
    + '@keyframes y27dShine{0%,62%{left:-60%}82%,100%{left:120%}}'
    + '#y27-detail-page{position:fixed;inset:0;z-index:2147482000;background:#FBF7F1;overflow-y:auto;-webkit-overflow-scrolling:touch;display:none}'
    + '#y27-detail-page.on{display:block}'
    + '#y27-detail-page .y27d-top{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 12px;background:rgba(251,247,241,.96);border-bottom:1px solid #e6d8bd;backdrop-filter:blur(6px)}'
    + '#y27-detail-page .y27d-back{border:1px solid #d8c7a4;background:#fff;color:#6b1a2c;border-radius:999px;padding:7px 12px;font-weight:800;font-size:12px}'
    + '#y27-detail-page .y27d-ttl{font-weight:900;font-size:14px;color:#5b2b3c}'
    + '#y27-detail-page .y27d-in{padding:14px 14px 60px;max-width:760px;margin:0 auto}';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function style() { if (document.getElementById('y27d-css')) return; var s = document.createElement('style'); s.id = 'y27d-css'; s.textContent = CSS; document.head.appendChild(s); }
  function fmt(t) { try { return new Date(t).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', timeZone: 'Africa/Cairo' }); } catch (e) { return ''; } }
  function monthIdx(t) { var d = new Date(t); return (d.getUTCMonth() + 12) % 12; }
  function bestMonths() {
    var M = window.AqYear2027Map, out = [];
    if (!M || !M.monthTone) return out;
    for (var i = 0; i < 12; i++) { try { if (M.monthTone(i) === 'move') out.push(MN[i]); } catch (e) { } }
    return out;
  }
  function periodsBox(model) {
    var L = (window.AqVedic && window.AqVedic.T && window.AqVedic.T.LORDS) || {};
    var ps = (model.periods || []).filter(function (p) { return p.e > Date.UTC(2027, 0, 1); }).slice(0, 6);
    return ps.map(function (p) { return { a: fmt(p.s) + ' – ' + fmt(p.e - 864e5), b: L[p.lord] || PN[p.lord] || '' }; });
  }
  function bestTimes(model) {
    var ps = (model.periods || []).filter(function (p) { return BENEF.indexOf(p.lord) > -1 && p.e > Date.UTC(2027, 0, 1); });
    ps = ps.slice().sort(function (a, b) { return (b.e - b.s) - (a.e - a.s); }).slice(0, 3).sort(function (a, b) { return a.s - b.s; });
    if (!ps.length) ps = (model.periods || []).slice().sort(function (a, b) { return (b.e - b.s) - (a.e - a.s); }).slice(0, 3).sort(function (a, b) { return a.s - b.s; });
    return ps.map(function (p) { return { a: fmt(p.s) + ' – ' + fmt(p.e - 864e5), b: (window.AqVedic && window.AqVedic.T && window.AqVedic.T.LORDS[p.lord]) || PN[p.lord] || '' }; });
  }
  function box(title, n, inner) { return '<div class="y27d-b"><h4>' + title + ' <span>' + n + '</span></h4>' + inner + '</div>'; }
  function openPage(title) {
    var pg = document.getElementById('y27-detail-page');
    if (!pg) { pg = document.createElement('div'); pg.id = 'y27-detail-page'; document.body.appendChild(pg); }
    var src = document.querySelector('#y27-map-body') ? document.querySelector('#y27-map-body').closest('.y27-body') : null;
    var html = src ? src.innerHTML : '';
    pg.innerHTML = '<div class="y27d-top"><button type="button" class="y27d-back">← رجوع</button><span class="y27d-ttl">' + esc(title) + '</span></div><div class="y27d-in">' + html + '</div>';
    Array.prototype.forEach.call(pg.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
    pg.classList.add('on'); pg.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    var pushed = false; try { history.pushState({ y27d: 1 }, ''); pushed = true; } catch (e) { }
    function close() { pg.classList.remove('on'); document.documentElement.style.overflow = ''; if (pushed) { pushed = false; try { history.back(); } catch (e) { } } }
    pg.querySelector('.y27d-back').onclick = close;
    pg._close = close;
    window.addEventListener('popstate', function once() { window.removeEventListener('popstate', once); if (pg.classList.contains('on')) { pg.classList.remove('on'); document.documentElement.style.overflow = ''; } });
  }
  function mount(model) {
    var host = document.getElementById('y27-map-body'); if (!host || !model || document.getElementById('y27-detail-boxes')) return;
    style();
    var months = bestMonths(), times = bestTimes(model), pers = periodsBox(model);
    var h = '';
    if (months.length) h += box('أفضل الشهور', months.length, '<div class="y27d-ch">' + months.map(function (m) { return '<b>' + m + '</b>'; }).join('') + '</div>');
    if (times.length) h += box('أفضل الأوقات', times.length, '<div class="y27d-r">' + times.map(function (r) { return '<i><span>' + r.a + '</span><em>' + esc(r.b) + '</em></i>'; }).join('') + '</div>');
    if (pers.length) h += box('فترات السنة', pers.length, '<div class="y27d-r">' + pers.map(function (r) { return '<i><span>' + r.a + '</span><em>' + esc(r.b) + '</em></i>'; }).join('') + '</div>');
    if (!h) return;
    h += '<div class="y27d-more"><button type="button" class="y27d-btn" id="y27d-more">تفاصيل أكثر ←</button></div>';
    var w = document.createElement('div'); w.id = 'y27-detail-boxes'; w.className = 'y27d-wrap'; w.innerHTML = h;
    host.parentNode.insertBefore(w, host.nextSibling);
    document.getElementById('y27d-more').onclick = function () { openPage('تفاصيل خريطتك'); };
  }
  window.AqYear2027Detail = { mount: mount };
})();
;
/* ==== assets/js/year2027-parts.js ==== */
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
;
/* ==== assets/js/year2027-more.js ==== */
/* تقرير 2027: زر «عرض المزيد» الزجاجي داخل نافذة كل قسم، وصفحة كاملة مستقلة لكل قسم.
   لا يغيّر أي قسم أو نص موجود: النافذة تفضل ملخص، والصفحة تعرض نفس محتوى القسم كامل ومتمرر.
   المحتوى المدفوع لا يدخل الصفحة قبل فتحه: الصفحة تنسخ ما في النافذة فقط. */
(function () {
  'use strict';
  if (window.__y27more) return; window.__y27more = true;

  var CSS = [
    /* شريط «عرض المزيد» */
    '.y27m-more{display:flex;justify-content:center;padding:12px 0 2px}',
    '.y27m-btn{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(185,143,58,.55)!important;border-radius:999px;',
    'padding:10px 22px;font:inherit;font-weight:900;font-size:13px;color:#6b1a2c!important;cursor:pointer;',
    'background:linear-gradient(180deg,rgba(255,255,255,.74),rgba(252,244,228,.52))!important;',
    '-webkit-backdrop-filter:blur(10px) saturate(1.15);backdrop-filter:blur(10px) saturate(1.15);',
    'box-shadow:0 6px 18px rgba(170,130,50,.16),inset 0 1px 0 rgba(255,255,255,.85)}',
    '.y27m-btn:active{transform:translateY(1px)}',
    '.y27m-btn svg{opacity:.75}',
    /* الملخص في النافذة: نفس المحتوى مقصوص بصريًا فقط، والصفحة فيها الكل */
    '.y27-modal-content.y27m-clamp{max-height:max(170px,calc(88vh - 300px));overflow:hidden;position:relative}',
    '.y27-modal-content.y27m-clamp::after{content:"";position:absolute;inset-inline:0;bottom:0;height:66px;pointer-events:none;',
    'background:linear-gradient(180deg,rgba(255,253,247,0),#fffdf7 74%)}',
    /* الصفحة الكاملة: التنسيق الحاسم بيتظبط inline عشان تخطّي !important بتاع الموقع */
    '#y27-more-page{position:fixed;inset:0;z-index:2147482400;display:none;background:#FBF7F1;direction:rtl}',
    '#y27-more-page.on{display:block}',
    /* المربعات تحت الخريطة تفضل في الصفحة الكاملة، والزر الذهبي القديم يفسح لـ«عرض المزيد» */
    '.aqm-sheet.y27-modal .y27d-wrap{display:none!important}',
    '.aqm-sheet.y27-modal [data-y27-pageonly]{display:none!important}',
    '.y27d-wrap .y27d-more{display:none!important}'
  ].join('');

  function style() { if (document.getElementById('y27m-css')) return; var s = document.createElement('style'); s.id = 'y27m-css'; s.textContent = CSS; document.head.appendChild(s); }
  function set(el, map) { if (!el) return; for (var k in map) { try { el.style.setProperty(k, map[k], 'important'); } catch (_) { } } }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var opened = false, pushed = false, lastBtn = null, lastDetails = null;

  /* تذكّر أي أكورديون اتفتح، عشان لو المستخدم ضغط زر الشراء من داخل الصفحة نرجّعه للنافذة. */
  document.addEventListener('click', function (e) {
    var s = e.target.closest ? e.target.closest('#year2027 .y27-acc>summary') : null;
    if (s && s.parentNode) lastDetails = s.parentNode;
  }, true);

  function pageEl() {
    var pg = document.getElementById('y27-more-page');
    if (pg) return pg;
    pg = document.createElement('div');
    pg.id = 'y27-more-page';
    pg.className = 'aqm-sheet y27-modal';
    pg.setAttribute('aria-hidden', 'true');
    pg.innerHTML = '<div class="aqm-sheet-panel"><div class="y27m-top"><button type="button" class="y27m-back">← رجوع</button><span class="y27m-ttl"></span></div>'
      + '<div class="aqm-sheet-body y27-modal-body"><header class="y27-modal-head"><span class="y27-modal-icon" aria-hidden="true"></span>'
      + '<div><small>قراءة سنة 2027</small><h3 class="y27m-h"></h3><p class="y27m-p"></p></div></header>'
      + '<div class="y27-modal-content"></div></div></div>';
    document.body.appendChild(pg);
    var pnl = pg.querySelector('.aqm-sheet-panel');
    set(pnl, { position: 'absolute', inset: '0', top: '0', right: '0', bottom: '0', left: '0', width: '100%', height: '100%', 'max-height': 'none', 'min-height': '0', border: '0', 'border-radius': '0', 'box-shadow': 'none', padding: '0', background: '#FBF7F1', 'background-image': 'none', animation: 'none', display: 'flex', 'flex-direction': 'column', overflow: 'hidden' });
    var scl = pg.querySelector('.aqm-sheet-body');
    set(scl, { flex: '1 1 auto', 'min-height': '0', 'max-height': 'none', 'overflow-y': 'auto', padding: '0 14px 70px', background: 'transparent' });
    var top = pg.querySelector('.y27m-top');
    set(top, { position: 'relative', 'z-index': '3', 'flex-direction': 'row', background: 'rgba(251,247,241,.97)', 'border-bottom': '1px solid #e6d8bd', padding: '10px 12px' });
    set(pg.querySelector('.y27m-back'), { border: '1px solid #d8c7a4', background: '#fff', color: '#6b1a2c', 'border-radius': '999px', padding: '7px 12px', 'font-family': 'inherit', 'font-weight': '800', 'font-size': '12px', 'line-height': '1.4', 'box-shadow': 'none', cursor: 'pointer', 'white-space': 'nowrap' });
    set(pg.querySelector('.y27m-ttl'), { 'font-family': 'inherit', 'font-weight': '900', 'font-size': '14px', color: '#5b2b3c' });
    pg.querySelector('.y27m-back').addEventListener('click', function () { close(); });
    pg.addEventListener('click', function (e) {
      if (!e.target.closest || !e.target.closest('[data-y27-buy],[data-y27-check]')) return;
      var d = lastDetails, act = e.target.closest('[data-y27-buy]') ? '[data-y27-buy]' : '[data-y27-check]';
      close();
      if (!d) return;
      var sm = d.querySelector('summary');
      if (sm) sm.click();
      setTimeout(function () {
        var t = document.querySelector('.y27-modal ' + act);
        if (t) t.click();
      }, 80);
    });
    return pg;
  }

  function close() {
    var pg = document.getElementById('y27-more-page');
    if (!pg || !pg.classList.contains('on')) return;
    pg.classList.remove('on');
    pg.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = '';
    opened = false;
    if (pushed) { pushed = false; try { history.back(); } catch (_) { } }
    if (lastBtn && lastBtn.isConnected) { try { lastBtn.focus({ preventScroll: true }); } catch (_) { } }
  }

  window.addEventListener('popstate', function () {
    if (opened) { pushed = false; close(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && opened) { e.preventDefault(); close(); }
  });

  function open(sh) {
    var content = sh.querySelector('.y27-modal-content');
    if (!content) return;
    var tEl = sh.querySelector('#y27-modal-title'), hEl = sh.querySelector('#y27-modal-hook'), iEl = sh.querySelector('.y27-modal-icon');
    var title = tEl ? tEl.textContent : '', hook = hEl ? hEl.textContent : '';
    var pg = pageEl();
    pg.className = 'aqm-sheet y27-modal' + ['g', 's', 'n'].filter(function (k) { return sh.classList.contains('y27-t-' + k); }).map(function (k) { return ' y27-t-' + k; }).join('');
    pg.querySelector('.y27m-ttl').textContent = title;
    pg.querySelector('.y27m-h').textContent = title;
    pg.querySelector('.y27m-p').textContent = hook;
    pg.querySelector('.y27-modal-icon').innerHTML = iEl ? iEl.innerHTML : '';
    var body = pg.querySelector('.y27-modal-content');
    body.className = 'y27-modal-content';
    body.innerHTML = content.innerHTML;
    var dup = body.querySelector('.y27m-more');
    if (dup) dup.remove();
    Array.prototype.forEach.call(body.querySelectorAll('[id]'), function (el) { el.removeAttribute('id'); });
    Array.prototype.forEach.call(body.querySelectorAll('.y27d-wrap,[data-y27-pageonly]'), function (el) { el.style.setProperty('display', 'block', 'important'); });
    Array.prototype.forEach.call(body.querySelectorAll('.y27d-more'), function (el) { el.style.setProperty('display', 'none', 'important'); });
    pg.classList.add('on');
    pg.setAttribute('aria-hidden', 'false');
    var sc = pg.querySelector('.aqm-sheet-body');
    if (sc) sc.scrollTop = 0;
    document.documentElement.style.overflow = 'hidden';
    opened = true;
    if (!pushed) { try { history.pushState({ y27m: 1 }, ''); pushed = true; } catch (_) { } }
    var x = sh.querySelector('.aqm-sheet-x');
    if (x) x.click();
  }

  function sync(sh) {
    if (!sh || sh.hidden) return;
    var body = sh.querySelector('.y27-modal-body');
    if (!body) return;
    var content = sh.querySelector('.y27-modal-content');
    var bar = body.querySelector('.y27m-more');
    /* الأقسام المقفولة: تفضل بطاقة الفتح زي ما هي، ومن غير «عرض المزيد» */
    if (sh.dataset.lock === 'locked') {
      if (bar) bar.remove();
      if (content) content.classList.remove('y27m-clamp');
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'y27m-more';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'y27m-btn';
      b.setAttribute('aria-label', 'عرض المزيد من تفاصيل هذا القسم');
      b.innerHTML = '<span>عرض المزيد</span><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v13M6 12l6 6 6-6"/></svg>';
      b.addEventListener('click', function () { lastBtn = b; open(sh); });
      bar.appendChild(b);
    }
    if (body.lastElementChild !== bar) body.appendChild(bar);
    set(body, { display: 'flex', 'flex-direction': 'column' });
    set(bar, { 'margin-top': 'auto' });
    if (content) {
      content.classList.remove('y27m-clamp');
      var h = content.scrollHeight || 0;
      if (sh.dataset.lock === 'open' && h > 420) content.classList.add('y27m-clamp');
    }
  }

  function hook() {
    var sh = document.querySelector('.y27-modal');
    if (!sh) return false;
    if (sh.__y27m) return true;
    sh.__y27m = 1;
    var mo = new MutationObserver(function () { sync(sh); });
    mo.observe(sh, { attributes: true, attributeFilter: ['hidden', 'data-lock'] });
    var body = sh.querySelector('.y27-modal-body');
    if (body) mo.observe(body, { childList: true });
    var content = sh.querySelector('.y27-modal-content');
    if (content) mo.observe(content, { childList: true });
    sync(sh);
    return true;
  }

  function start() {
    style();
    if (hook()) return;
    var mo = new MutationObserver(function () { if (hook()) mo.disconnect(); });
    mo.observe(document.body, { childList: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.AqYear2027More = { open: open, close: close };
})();
;
/* ==== assets/js/vedic-doshas-core.js ==== */
/* حساب الدوشا واليوغا والموكشا من الخريطة الفيدية (لاهيري، بيوت البرج الكامل). لا يلمس أي نص آخر. */
(function (root) {
  'use strict';
  var SG = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  var NM = { sun:'الشمس', moon:'القمر', mars:'المريخ', mercury:'عطارد', jupiter:'المشتري', venus:'الزهرة', saturn:'زحل', rahu:'راهو', ketu:'كيتو' };
  var LORD = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
  var EXALT = { sun:0, moon:1, mars:9, mercury:5, jupiter:3, venus:11, saturn:6 };
  var DEBIL = { sun:6, moon:7, mars:3, mercury:11, jupiter:9, venus:5, saturn:0 };
  var OWN = { sun:[4], moon:[3], mars:[0,7], mercury:[2,5], jupiter:[8,11], venus:[1,6], saturn:[9,10] };
  var ASP = { mars:[4,7,8], jupiter:[5,7,9], saturn:[3,7,10] };
  var KS_TYPES = ['أنانت','كوليك','فاسوكي','شانخبال','بادما','مها بادما','تاكشاك','كاركوتاك','شانخاتشود','غاتاك','فيشدهر','شيشناغ'];
  function norm(x) { return ((x % 360) + 360) % 360; }
  function sgn(l) { return Math.floor(norm(l) / 30); }
  function bodyLon(ch, key) {
    var list = (ch && ch.bodies) || [], i, k;
    if (key === 'rahu') key = 'node';
    if (key === 'ketu') { var n = bodyLon(ch, 'node'); return n == null ? null : norm(n + 180); }
    for (i = 0; i < list.length; i++) { k = String(list[i].key).toLowerCase(); if (k === key) return list[i].lon; }
    if (key === 'node') for (i = 0; i < list.length; i++) if (String(list[i].key).toLowerCase() === 'truenode') return list[i].lon;
    return null;
  }
  function setup(ch) {
    var P = {}, keys = ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'], i;
    for (i = 0; i < keys.length; i++) { var l = bodyLon(ch, keys[i]); if (Number.isFinite(l)) P[keys[i]] = { key: keys[i], lon: norm(l), sign: sgn(l), deg: norm(l) % 30 }; }
    if (!P.moon) return {P:P,known:false,lag:null};
    var known = !!ch.known && Number.isFinite(ch.asc), lag = known ? sgn(ch.asc) : null;
    keys.forEach(function (k) { if (P[k]) { P[k].house = known ? (P[k].sign - lag + 12) % 12 + 1 : null; P[k].fromMoon = (P[k].sign - P.moon.sign + 12) % 12 + 1; } });
    return { P: P, known: known, lag: lag };
  }
  function lordOfHouse(S, h) { return S.known ? LORD[(S.lag + h - 1) % 12] : null; }
  function aspects(S, a, b) { /* هل a ينظر إلى برج b بالنظرات الكاملة */
    var d = (S.P[b].sign - S.P[a].sign + 12) % 12 + 1; return (ASP[a] || [7]).indexOf(d) >= 0;
  }
  function conj(S, a, b) { return S.P[a] && S.P[b] && S.P[a].sign === S.P[b].sign; }
  function gap(S, a, b) { var d = Math.abs(S.P[a].lon - S.P[b].lon); return d > 180 ? 360 - d : d; }
  function nm(k) { return NM[k]; }
  function hn(h) { return 'البيت ' + h; }
  function inSigns(k, arr, S) { return arr.indexOf(S.P[k].sign) >= 0; }
  function res(present, lines, cancel, extra) { var o = { present: present, lines: lines || [], cancel: cancel || [] }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }

  // Shared Lahiri whole-sign rule. Mirrored in both standalone builds and checked for parity.
  function marsRule(sign, house, moonHouse, jupiter) {
    var houses = [1,2,4,7,8,12], special = {1:[0],2:[2,5],4:[0,7],7:[3,9],8:[8,11],12:[1,6]};
    var from = [], lines = [], cancel = [], refs = [];
    var valid = Number.isInteger(sign) && sign >= 0 && sign < 12;
    var complete = valid && house != null && moonHouse != null;
    if (valid) {
      lines.push('المريخ في ' + SG[sign] + '.');
      [[house,'الطالع'],[moonHouse,'القمر']].forEach(function(pair){
        var h=pair[0], ref=pair[1];
        if (h == null) { lines.push('تعذّر العدّ من ' + ref + (ref==='الطالع' ? ' لغياب وقت ميلاد دقيق.' : '.')); return; }
        var hit = houses.indexOf(h)!==-1;
        lines.push('من ' + ref + ' · البيت ' + h + (hit ? ' ضمن بيوت الفحص.' : ' خارج بيوت الفحص.'));
        if(hit){refs.push(ref);from.push('المريخ في البيت '+h+' من '+ref);}
      });
    } else lines.push('موضع المريخ غير متاح لهذا الحساب.');
    if (refs.length) {
      if (sign===0 || sign===7) cancel.push('المريخ في برج حكمه، '+SG[sign]+'.');
      if (sign===9) cancel.push('المريخ في الجدي، برج شرفه.');
      if ((special[house]||[]).indexOf(sign)!==-1) cancel.push('تأخذ هذه القراءة باستثناء المريخ في '+SG[sign]+' في البيت '+house+' من الطالع. يختلف هذا الاستثناء بين المدارس.');
      if(jupiter!=null){
        var d = (sign-jupiter+12)%12+1;
        if(d===1) cancel.push('المشتري والمريخ في البرج نفسه، '+SG[sign]+'.');
        if([5,7,9].indexOf(d)!==-1) cancel.push('ينظر المشتري من '+SG[jupiter]+' إلى المريخ بالنظرة '+({5:'الخامسة',7:'السابعة',9:'التاسعة'})[d]+'.');
      }
    }
    var level = !refs.length ? 'none' : cancel.length ? 'soft' : refs.length===2 ? 'full' : 'partial';
    var label = !complete ? (refs.length ? 'مؤشر أولي من القمر' : 'الفحص غير مكتمل') :
      ({none:'لم يظهر المؤشر',soft:'ظهر مع عامل تخفيف',full:'ظهر من الطالع والقمر',partial:'ظهر من '+refs[0]+' فقط'})[level];
    return {present:refs.length>0,level:level,from:from,refs:refs,lines:lines,cancel:cancel,house:house,fromMoon:moonHouse,
      signName:valid?SG[sign]:null,complete:complete,label:label};
  }
  function manglik(S) {
    var mars=S.P.mars, r=marsRule(mars.sign,mars.house,mars.fromMoon,S.P.jupiter.sign);
    r.from=r.refs;
    r.strength=r.level==='soft'?'مخففة':r.level==='full'?'من مرجعين':r.present?'من مرجع واحد':'';
    if(r.level==='soft') r.present='partial';
    return r;
  }
  function kaalsarp(S) {
    var R = S.P.rahu.lon, ks = ['sun','moon','mars','mercury','jupiter','venus','saturn'], inside = 0, out = [];
    ks.forEach(function (k) { var d = norm(S.P[k].lon - R); if (d < 180) inside++; else out.push(k); });
    var full = inside === 7 || inside === 0;
    var typ = S.known ? KS_TYPES[S.P.rahu.house - 1] : null;
    if (full) {
      var dir = inside === 7 ? 'من راهو إلى كيتو' : 'من كيتو إلى راهو';
      return res(true, ['الكواكب السبعة كلها (الشمس إلى زحل) على جانب واحد من محور راهو وكيتو، في القوس الممتد ' + dir + '.', S.known ? 'راهو في البيت ' + S.P.rahu.house + '، فنوعها «' + typ + '».' : 'وقت الميلاد غير معروف فلا يتحدد نوعها.'], [], { type: typ });
    }
    if (out.length === 1 || inside === 1) {
      var o = inside === 1 ? ks.filter(function (k) { return norm(S.P[k].lon - R) < 180; })[0] : out[0];
      return res('partial', ['ستة كواكب على جانب واحد من المحور، والسابع (' + nm(o) + ') خارجه. تسميها الكتب كال سارب جزئية.'], ['خروج كوكب واحد يخفف الصورة الكاملة عند أغلب المدارس.'], { type: typ });
    }
    return res(false, ['الكواكب موزعة على جانبي محور راهو وكيتو (' + inside + ' من السبعة في جهة و' + (7 - inside) + ' في الأخرى).']);
  }
  function pitru(S) {
    var L = [], hasNine = S.known, strong = 0;
    if (conj(S, 'sun', 'rahu')) { L.push('الشمس مع راهو في برج ' + SG[S.P.sun.sign] + '.'); strong++; }
    if (conj(S, 'sun', 'ketu')) { L.push('الشمس مع كيتو في برج ' + SG[S.P.sun.sign] + '.'); }
    if (conj(S, 'sun', 'saturn')) { L.push('الشمس مع زحل في برج ' + SG[S.P.sun.sign] + '.'); }
    if (hasNine) {
      ['rahu','ketu','saturn'].forEach(function (k) { if (S.P[k].house === 9) { L.push(nm(k) + ' في البيت التاسع (بيت الأب والأجداد).'); strong++; } });
      var l9 = lordOfHouse(S, 9), p9 = S.P[l9];
      if (p9 && l9 !== 'rahu') {
        if (conj(S, l9, 'rahu') || conj(S, l9, 'ketu')) { L.push('حاكم البيت التاسع (' + nm(l9) + ') مع ' + (conj(S, l9, 'rahu') ? 'راهو' : 'كيتو') + '.'); strong++; }
        if (inSigns(l9, [DEBIL[l9]], S) && DEBIL[l9] != null) L.push('حاكم البيت التاسع (' + nm(l9) + ') في برج ضعفه.');
        if ([6,8,12].indexOf(p9.house) >= 0) L.push('حاكم البيت التاسع (' + nm(l9) + ') في البيت ' + p9.house + ' من البيوت الصعبة.');
      }
    }
    if (!L.length) return res(false, [hasNine ? 'لا شمس مقترنة براهو أو كيتو أو زحل، ولا كوكب مؤذٍ في البيت التاسع، وحاكمه سليم الموضع.' : 'لا شمس مقترنة براهو أو كيتو أو زحل. (وقت الميلاد غير معروف فلم يفحص البيت التاسع.)']);
    /* بيتري ليست نتيجة ثنائية من علامة واحدة. هذه الشاشة تفحص D1 فقط؛
       الحكم التقليدي الأشد يحتاج مراجعة الشمس وD12 والنظرات والتخفيفات. */
    return res('partial', L, ['هذه علامة أولية في D1 وليست إثباتًا لبيتري دوشا كاملة. يُراجع الحكم مع الشمس وD12 والنظرات والتخفيفات.']);
  }
  function guruchandal(S) {
    if (!conj(S, 'jupiter', 'rahu')) return res(false, ['المشتري في ' + SG[S.P.jupiter.sign] + ' وراهو في ' + SG[S.P.rahu.sign] + '، لا اقتران بينهما.']);
    var g = gap(S, 'jupiter', 'rahu');
    return res(true, ['المشتري مع راهو في برج ' + SG[S.P.jupiter.sign] + (S.known ? '، في البيت ' + S.P.jupiter.house : '') + '، والفاصل بينهما ' + g.toFixed(1) + ' درجة.'], g > 12 ? ['الفاصل واسع (فوق ١٢ درجة)، فيخف الاقتران عند كثير من القراء.'] : []);
  }
  function grahan(S) {
    var L = [], c = [];
    [['sun','rahu'],['sun','ketu'],['moon','rahu'],['moon','ketu']].forEach(function (p) {
      if (conj(S, p[0], p[1])) { var g = gap(S, p[0], p[1]); L.push(nm(p[0]) + ' مع ' + nm(p[1]) + ' في ' + SG[S.P[p[0]].sign] + '، والفاصل ' + g.toFixed(1) + ' درجة.'); if (g > 12) c.push('فاصل ' + nm(p[0]) + ' و' + nm(p[1]) + ' فوق ١٢ درجة، فاقتران ضعيف.'); }
    });
    if (!L.length) return res(false, ['لا الشمس ولا القمر يقترنان براهو أو كيتو.']);
    return res(c.length === L.length ? 'partial' : true, L, c);
  }
  function shrapit(S) {
    if (!conj(S, 'saturn', 'rahu')) return res(false, ['زحل في ' + SG[S.P.saturn.sign] + ' وراهو في ' + SG[S.P.rahu.sign] + '، لا اقتران بينهما.']);
    var g = gap(S, 'saturn', 'rahu');
    return res(g > 12 ? 'partial' : true, ['زحل مع راهو في برج ' + SG[S.P.saturn.sign] + (S.known ? '، في البيت ' + S.P.saturn.house : '') + '، والفاصل ' + g.toFixed(1) + ' درجة.'], g > 12 ? ['الفاصل فوق ١٢ درجة، فاقتران واسع.'] : []);
  }
  function kemadruma(S) {
    var mo = S.P.moon.sign, cand = ['mars','mercury','jupiter','venus','saturn'], near = [];
    cand.forEach(function (k) { var d = (S.P[k].sign - mo + 12) % 12; if (d === 0 || d === 1 || d === 11) near.push(k); });
    if (near.length) return res(false, ['حول القمر كوكب أو أكثر (' + near.map(nm).join('، ') + ') في برجه أو في البرج الذي قبله أو بعده، فلا تتشكل.']);
    var c = [];
    var kM = cand.concat(['sun']).filter(function (k) { return [1,4,7,10].indexOf(S.P[k].fromMoon) >= 0; });
    if (kM.length) c.push('كوكب (' + kM.map(nm).join('، ') + ') في ركن من القمر، وهذا من أسباب الإلغاء.');
    if (S.known && [1,4,7,10].indexOf(S.P.moon.house) >= 0) c.push('القمر نفسه في ركن من الطالع (البيت ' + S.P.moon.house + ').');
    if (conj(S, 'moon', 'jupiter') || aspects(S, 'jupiter', 'moon') || conj(S, 'moon', 'venus')) c.push('القمر مقترن بالمشتري أو الزهرة أو ينظر إليه المشتري.');
    return res(c.length ? 'partial' : true, ['لا كوكب (غير الشمس وراهو وكيتو) في برج القمر ولا في البرج الذي قبله أو بعده.'], c);
  }
  function moksha(S) {
    var L = [], pts = 0;
    if (S.known) {
      [4,8,12].forEach(function (h) {
        var occ = Object.keys(S.P).filter(function (k) { return S.P[k].house === h; });
        if (occ.length) { L.push('في البيت ' + h + ' (من بيوت الموكشا): ' + occ.map(nm).join('، ') + '.'); pts += occ.length; }
      });
      var l12 = lordOfHouse(S, 12), p12 = S.P[l12];
      L.push('حاكم البيت الثاني عشر هو ' + nm(l12) + ' في البيت ' + p12.house + ' (برج ' + SG[p12.sign] + ').');
      if ([4,8,12].indexOf(p12.house) >= 0) pts++;
      L.push('كيتو، كوكب التحرر، في البيت ' + S.P.ketu.house + ' (برج ' + SG[S.P.ketu.sign] + ').');
      if ([4,8,12].indexOf(S.P.ketu.house) >= 0) pts += 2;
      if (S.P.jupiter.house === 12) { L.push('المشتري في البيت الثاني عشر.'); pts++; }
    } else {
      L.push('كيتو، كوكب التحرر، في برج ' + SG[S.P.ketu.sign] + ' (البيت يحتاج وقت ميلاد).');
    }
    if (conj(S, 'ketu', 'jupiter')) { L.push('كيتو مع المشتري في برج ' + SG[S.P.ketu.sign] + '.'); pts += 2; }
    if (conj(S, 'ketu', 'moon')) { L.push('كيتو مع القمر.'); }
    var ranks = ['sun','moon','mars','mercury','jupiter','venus','saturn'].sort(function (a, b) { return (S.P[b].deg) - (S.P[a].deg); });
    var ak=ranks[0];
    if(Math.abs(S.P[ak].deg-S.P[ranks[1]].deg)<1e-10){ak=null;L.push('تساوت أعلى درجتين، لذلك لم نرجّح أتماكاراكا.');}
    else L.push('كوكب الروح (أتماكاراكا) هو ' + nm(ak) + ' بأعلى درجة داخل برجه (' + (Math.floor(S.P[ak].deg*100)/100).toFixed(2) + '°)، في برج ' + SG[S.P[ak].sign] + '.');
    return res(true, L, [], { score: pts, ak: ak });
  }
  /* اليوغا */
  function yogas(S) {
    var out = [], P = S.P, known = S.known;
    function add(id, line) { out.push({ id: id, line: line }); }
    if ([1,4,7,10].indexOf((P.jupiter.sign - P.moon.sign + 12) % 12 + 1) >= 0) add('gajakesari', 'المشتري في برج ' + SG[P.jupiter.sign] + '، وهو في ركن من قمرك في ' + SG[P.moon.sign] + '.');
    if (conj(S, 'sun', 'mercury')) { var g = gap(S, 'sun', 'mercury'); add('budhaaditya', 'الشمس وعطارد معًا في ' + SG[P.sun.sign] + (g < 14 ? '، لكن عطارد قريب جدًا من الشمس (' + g.toFixed(1) + '°) فيضعف أثره عند بعض المدارس.' : '، وبينهما ' + g.toFixed(1) + ' درجة.')); }
    if (conj(S, 'moon', 'mars')) add('chandramangal', 'القمر والمريخ معًا في برج ' + SG[P.moon.sign] + '.');
    if (known) {
      var kend = [1,4,7,10], m5 = [
        ['mars', [0,7,9], 'ruchaka'], ['mercury', [2,5], 'bhadra'], ['jupiter', [3,8,11], 'hamsa'], ['venus', [1,6,11], 'malavya'], ['saturn', [6,9,10], 'shasha']
      ];
      m5.forEach(function (m) { if (m[1].indexOf(P[m[0]].sign) >= 0 && kend.indexOf(P[m[0]].house) >= 0) add(m[2], nm(m[0]) + ' في برج ' + SG[P[m[0]].sign] + ' (حكمه أو شرفه) وفي البيت ' + P[m[0]].house + ' وهو ركن من الطالع.'); });
      var vr = [];
      [6,8,12].forEach(function (h) { var l = lordOfHouse(S, h), ph = P[l].house; if ([6,8,12].indexOf(ph) >= 0 && ph !== h) vr.push('حاكم البيت ' + h + ' (' + nm(l) + ') في البيت ' + ph); });
      if (vr.length) add('viparita', vr.join('، ') + '.');
      var kl = [4,7,10].map(function (h) { return [h, lordOfHouse(S, h)]; }), tl = [5,9].map(function (h) { return [h, lordOfHouse(S, h)]; }), rj = [];
      kl.forEach(function (a) { tl.forEach(function (b) { if (a[1] !== b[1] && conj(S, a[1], b[1])) rj.push('حاكم البيت ' + a[0] + ' (' + nm(a[1]) + ') مع حاكم البيت ' + b[0] + ' (' + nm(b[1]) + ') في ' + SG[P[a[1]].sign]); }); });
      var l9 = lordOfHouse(S, 9), l10 = lordOfHouse(S, 10);
      if (l9 !== l10 && conj(S, l9, l10) && !rj.some(function (x) { return x.indexOf('حاكم البيت 10') >= 0 && x.indexOf('حاكم البيت 9') >= 0; })) rj.push('حاكم البيت 9 (' + nm(l9) + ') مع حاكم البيت 10 (' + nm(l10) + ') في ' + SG[P[l9].sign]);
      if (rj.length) add('raja', rj.slice(0, 3).join('، ') + '.');
      var dk = [2,5,9,11].map(function (h) { return [h, lordOfHouse(S, h)]; }), dh = [];
      for (var i = 0; i < dk.length; i++) for (var j = i + 1; j < dk.length; j++) if (dk[i][1] !== dk[j][1] && conj(S, dk[i][1], dk[j][1])) dh.push('حاكم البيت ' + dk[i][0] + ' (' + nm(dk[i][1]) + ') مع حاكم البيت ' + dk[j][0] + ' (' + nm(dk[j][1]) + ')');
      if (dh.length) add('dhana', dh.slice(0, 3).join('، ') + '.');
      var good = [1,2,4,5,7,9,10];
      if (['jupiter','venus','mercury'].every(function (k) { return good.indexOf(P[k].house) >= 0; }) && [0,3,4,7,8,11].indexOf(P.jupiter.sign) >= 0) add('saraswati', 'المشتري والزهرة وعطارد كلها في بيوت قوية (' + P.jupiter.house + '، ' + P.venus.house + '، ' + P.mercury.house + ') والمشتري في برج ' + SG[P.jupiter.sign] + '.');
    }
    var nb = [];
    ['sun','moon','mars','mercury','jupiter','venus','saturn'].forEach(function (k) {
      if (P[k].sign !== DEBIL[k]) return;
      var dl = LORD[DEBIL[k]], ex = null; Object.keys(EXALT).forEach(function (q) { if (EXALT[q] === DEBIL[k]) ex = q; });
      var okk = [dl, ex].filter(function (z) { return z && P[z] && ([1,4,7,10].indexOf(P[z].fromMoon) >= 0 || (known && [1,4,7,10].indexOf(P[z].house) >= 0)); });
      if (okk.length) nb.push(nm(k) + ' في برج ضعفه (' + SG[P[k].sign] + ') وإلغاء الضعف قائم لأن ' + nm(okk[0]) + ' في ركن من الطالع أو من القمر');
    });
    if (nb.length) add('neecha', nb.join('، ') + '.');
    return out;
  }
  function compute(ch) {
    var S = setup(ch); if (Object.keys(S.P).length !== 9) return null;
    return { known: S.known, doshas: { manglik: manglik(S), kaalsarp: kaalsarp(S), pitru: pitru(S), guruchandal: guruchandal(S), grahan: grahan(S), shrapit: shrapit(S), kemadruma: kemadruma(S) }, moksha: moksha(S), yogas: yogas(S) };
  }
  var API = { compute: compute, setup: setup, SG: SG, NM: NM };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.AqDoshaCore = API;
})(typeof window !== 'undefined' ? window : this);
;
/* ==== assets/js/vedic-doshas-data.js ==== */
/* نصوص الدوشا واليوغا والموكشا ودليل الخرائط الفيدية. */
window.AqDoshaTexts = {"doshas":{"manglik":{"name":"مانجليك دوشا","sk":"مانجل · كوجا","tag":"المريخ والعلاقات","what":"نعدّ برج الطالع بيتًا أول، ثم نعيد العدّ من برج القمر. نبحث عن المريخ في البيوت ١ و٢ و٤ و٧ و٨ و١٢ من أيّ منهما. تتّبع بعض المدارس مرجع الزهرة أيضًا، وهو خارج هذا الفحص.","meaning":"يدعوك موضع المريخ إلى ملاحظة طريقة الدفاع عن احتياجاتك. هل تشرح ما أزعجك أم تتعامل مع اعتراض الشريك كأنه تحدٍّ لمكانتك؟","cancel":"نراجع حكم المريخ وشرفه، والاستثناءات التي تجمع البرج والبيت من الطالع، واقتران المشتري به أو نظره إليه. التخفيف لا يمحو الموضع، ووجوده عند الطرفين لا يحسم التوافق.","tradition":""},"kaalsarp":{"name":"كال سارب دوشا","sk":"كالا · سارب","tag":"الكواكب بين راهو وكيتو","what":"تتشكل حين تقع الكواكب السبعة من الشمس إلى زحل كلها على جانب واحد من محور راهو وكيتو، فتبدو كأنها محبوسة بينهما كما تحيط الحية بفريستها.","meaning":"راهو وكيتو لا يحملان جسدًا، فهما نقطتا الرغبة والتفريغ. وحين تُحاصر الكواكب كلها بينهما يعيش الإنسان حياة على موجات: صعود سريع ثم هبوط مفاجئ، وجهد كبير قبل أن تنفتح الأبواب، وإحساس بأن شيئًا غير مرئي يؤخر الثمرة.","cancel":"إذا خرج كوكب واحد من المحور سُميت جزئية وخفّ أثرها. وتخف كذلك إذا وقف كوكب كبير في برج حكمه قرب المحور، أو إذا كانت فترة داشا الإنسان لكوكب قوي بعيد عن راهو وكيتو.","tradition":"يذكر التقليد زيارة معابد شيفا وتلاوة مانترا شيفا وسقي الشجر ورعاية الحيوان، ويُنسب الثواب إلى الصدقة يوم الثلاثاء والسبت."},"pitru":{"name":"بيتري دوشا","sk":"بيتري · أسلاف","tag":"الشمس والجذور العائلية","what":"فحص أولي لروابط الشمس والعقد وزحل، ومع وقت معلوم نراجع البيت التاسع وحاكمه. يحتاج التفسير إلى مقارنة مع D12 والسياق العائلي.","meaning":"اسأل نفسك عن دور ورثته داخل البيت. قد تكون الشخص الذي يُنتظر منه إصلاح كل خلاف حتى حين لا يكون طرفًا فيه. أيّ مسؤولية تختار الاحتفاظ بها؟","cancel":"يخف الأثر إذا وقف المشتري في البيت التاسع أو نظر إليه، وإذا كان حاكم البيت التاسع في ركن أو مثلث قوي، وإذا كانت الشمس في برجها أو في برج صديق.","tradition":""},"guruchandal":{"name":"غورو تشاندال يوغا","sk":"غورو · تشاندال","tag":"المشتري مع راهو","what":"يقترن فيها المشتري، كوكب الحكمة والمعلم، براهو، كوكب الرغبة والتجاوز. ويسميها الهنود يوغا غير مريحة لأن المعلم يقف جنبًا إلى جنب مع من يشكك في كل ما تعلمه.","meaning":"صاحبها يشك في المسلّمات ويفكر خارج الصندوق، ولا يقبل الجواب الجاهز من معلم أو دين أو عرف. يتعلم من الشارع والتجربة أكثر مما يتعلم من الكتاب، وكثيرًا ما يخرج بفكرة غير مألوفة تصنع له اسمًا.","cancel":"تخف إذا كان الفاصل بين الكوكبين واسعًا، أو إذا كان المشتري في برج حكمه أو شرفه، أو إذا وقف في ركن قوي.","tradition":"تذكر الكتب خدمة المعلمين والتصدق على الفقراء والعناية بالأب والكبار وترتيل مانترا المشتري يوم الخميس."},"grahan":{"name":"غراهان دوشا","sk":"غراهان · كسوف","tag":"أحد النيّرين مع إحدى العقدتين","what":"تعني الخسوف والكسوف في الاصطلاح الهندي: اقتران الشمس أو القمر براهو أو كيتو في الخريطة. تنسب إلى ميلاد وقع قرب محور الكسوف.","meaning":"مع الشمس: يتأثر الإحساس بالقيمة الذاتية والعلاقة بالأب والظهور بين الناس، فيعيش الإنسان صراعًا بين رغبة الظهور وشعور داخلي أن شيئًا يحجب صوته. ومع القمر: يتأثر القلب، فتأتي موجات قلق وأفكار كثيرة وحدس شديد وصعوبة في الاستقرار الداخلي والعلاقة بالأم.","cancel":"كلما اتسع الفاصل بين النجم والمحور خف أثرها. وتخف كذلك إذا نظر المشتري إلى الشمس أو القمر.","tradition":"تذكر الكتب الصدقة والصوم يوم الأحد للشمس ويوم الاثنين للقمر، وتلاوة المانترا المناسبة، وتجنب الأعمال الحاسمة في ساعات الكسوف."},"shrapit":{"name":"شرابيت دوشا","sk":"شرابيت · مقيّد","tag":"زحل مع راهو","what":"اقتران زحل براهو في برج واحد. اسمها يعني الإنسان المقيّد بأثر قديم، وتتبع الكتب أصلها إلى الكرما السابقة التي ما زالت تطلب إيفاءً.","meaning":"زحل ثقل وصبر، وراهو رغبة وسرعة، فيصطدم الاثنان: يريد الإنسان الكثير بسرعة فيجد الواقع يطلب منه وقتًا أطول وجهدًا أكبر. يعيشها بصورة تأخير في الإنجاز وشعور بأن الباب يغلق قبل أن يفتح، وبأن عليه أن يثبت نفسه مرتين، وخوف مبهم من الفشل رغم الاجتهاد.","cancel":"تخف إذا كان زحل في برج حكمه أو شرفه (الجدي والدلو والميزان)، أو إذا كان الفاصل بين الكوكبين واسعًا، أو إذا نظر المشتري إلى الاقتران.","tradition":"تذكر الكتب خدمة العمال والفقراء والتصدق السبت وسقي شجرة البيبال وترتيل مانترا زحل."},"kemadruma":{"name":"كيمادروما يوغا","sk":"كيما · دروما","tag":"الكواكب حول القمر","what":"تتشكل حين لا يقف أي كوكب (غير الشمس وراهو وكيتو) في برج القمر ولا في البرج الذي قبله ولا الذي بعده، فيبقى القمر معزولًا بلا جيران.","meaning":"القمر هو الإحساس بالأمان. وحين يخلو محيطه من الكواكب يشعر الإنسان بوحدة داخلية حتى بين الناس، ويحمل همّه وحده، ويتعلم الاعتماد على نفسه مبكرًا. تأتي فترات يحس فيها أن لا أحد يفهمه، وأن عليه أن يصنع مكانه من الصفر.","cancel":"تُلغى كاملة إذا وقف كوكب في ركن من القمر أو من الطالع، أو إذا اقترن القمر بالمشتري أو الزهرة أو نظر إليه المشتري. وهذه الأسباب كثيرة الوقوع، فمعظم من يملك الدوشا ظاهرًا يملك إلغاءها.","tradition":"تذكر الكتب خدمة الأم وصوم الاثنين وتلاوة مانترا القمر وقضاء وقت عند الماء."}},"yogas":{"gajakesari":{"name":"غاجاكيساري يوغا","sk":"غاجا · كيساري","tag":"المشتري في ركن من القمر","what":"اسمها الفيل والأسد. تتشكل حين يقف المشتري في البيت الأول أو الرابع أو السابع أو العاشر من القمر.","meaning":"من أشهر يوغات الشهرة والاحترام. يمنح صاحبها حضورًا وسمعة طيبة وقدرة على كسب ثقة الناس ومعرفة تفتح له الأبواب. قوتها تكبر إذا كان المشتري والقمر كلاهما قويين غير ضعيفين ولا محترقين."},"budhaaditya":{"name":"بودها أديتيا يوغا","sk":"بودها · أديتيا","tag":"الشمس مع عطارد","what":"اقتران الشمس وعطارد في برج واحد.","meaning":"عقل حاد ولسان بليغ وقدرة على التحليل والتخطيط. صاحبها يفهم بسرعة ويعرف كيف يعرض فكرته، ويصلح للتعليم والكتابة والتجارة والإدارة. إذا اقترب عطارد جدًا من الشمس (احتراق) خف أثرها عند بعض المدارس ويبقى الذكاء لكنه يميل للتركيز على النفس."},"chandramangal":{"name":"تشاندرا مانغال يوغا","sk":"تشاندرا · مانغال","tag":"القمر مع المريخ","what":"اقتران القمر والمريخ في برج واحد.","meaning":"عاطفة تتحول إلى فعل. صاحبها يعرف كيف يحول المشاعر إلى مشروع، ولديه شهية للمال والعمل، وجرأة في المبادرة. التقاليد تربطها بالنجاح في التجارة وكسب الرزق بيده. ثمنها حدة في المزاج وسرعة غضب."},"ruchaka":{"name":"روتشاكا يوغا","sk":"بانتشا مهابوروشا","tag":"المريخ القوي في ركن","what":"إحدى يوغات الشخصيات الخمس الكبرى. المريخ في برج حكمه أو شرفه (الحمل والعقرب والجدي) وفي ركن من الطالع.","meaning":"جسد قوي وشجاعة وقيادة ميدانية. يليق بها العسكرية والرياضة والهندسة والإدارة الحازمة. صاحبها لا ينتظر الإذن ليتحرك."},"bhadra":{"name":"بهادرا يوغا","sk":"بانتشا مهابوروشا","tag":"عطارد القوي في ركن","what":"عطارد في الجوزاء أو العذراء وفي ركن من الطالع.","meaning":"ذكاء لافت وكلام مقنع وقدرة على التجارة والتعليم والكتابة. صاحبها يلتقط الفرص بسرعة ويعرف كيف يتحدث لكل نوع من الناس."},"hamsa":{"name":"هامسا يوغا","sk":"بانتشا مهابوروشا","tag":"المشتري القوي في ركن","what":"المشتري في السرطان أو القوس أو الحوت وفي ركن من الطالع.","meaning":"أخلاق عالية وحكمة وسمعة نقية. يمنح صاحبها احترام الناس وقربًا من العلم والدين والنصيحة، وغالبًا حظًا وافرًا في الأبناء والمعلمين."},"malavya":{"name":"مالافيا يوغا","sk":"بانتشا مهابوروشا","tag":"الزهرة القوية في ركن","what":"الزهرة في الثور أو الميزان أو الحوت وفي ركن من الطالع.","meaning":"جاذبية وذوق رفيع وحب للجمال والفن والراحة. يمنح صاحبها حياة مريحة وعلاقات جميلة وحضورًا مؤثرًا، وغالبًا ما تظهر في أهل الفن والموضة والضيافة."},"shasha":{"name":"شاشا يوغا","sk":"بانتشا مهابوروشا","tag":"زحل القوي في ركن","what":"زحل في الميزان أو الجدي أو الدلو وفي ركن من الطالع.","meaning":"انضباط وصبر وسلطة هادئة. يبني صاحبها نجاحه بطيئًا وثابتًا وقد يصل إلى مناصب كبيرة في الإدارة والقانون والعمل المنظم. شخصية لا تتزحزح أمام الضغط."},"viparita":{"name":"فيباريتا راجا يوغا","sk":"فيباريتا · راجا","tag":"من الضيق يأتي الصعود","what":"يقف حاكم أحد البيوت الصعبة (السادس أو الثامن أو الثاني عشر) في بيت صعب آخر.","meaning":"يُسقط الصعب بعضه بعضًا فيخرج الصعود من قلب الأزمة. صاحبها يمر بخسارة أو منافسة أو أزمة ثم يرتفع بعدها أعلى مما كان، وغالبًا ما تأتي نتائجها في فترة داشا الكوكب المعني."},"neecha":{"name":"نيشا بهانغا راجا يوغا","sk":"نيشا · بهانغا","tag":"إلغاء ضعف الكوكب","what":"يقف كوكب في برج ضعفه، ثم يقف حاكم ذلك البرج أو حاكم برج شرفه في ركن من الطالع أو القمر فيُلغى الضعف.","meaning":"ضعف يتحول إلى قوة. يبدأ صاحبها في الميدان الذي يمثله الكوكب من نقطة غير مريحة، ثم يتحول إلى مكان تفوق بعد جهد ونضج، وكثيرًا ما تظهر في من ارتفعوا من بدايات صعبة."},"raja":{"name":"راجا يوغا","sk":"راجا · ملك","tag":"حاكم ركن مع حاكم مثلث","what":"اقتران حاكم ركن (الرابع أو السابع أو العاشر) بحاكم مثلث (الخامس أو التاسع)، أو حاكم التاسع بحاكم العاشر.","meaning":"اتحاد الجهد (الركن) بالحظ (المثلث). تمنح صاحبها صعودًا في المكانة والعمل والاحترام، وقوتها تتجلى في فترات داشا الكوكبين المقترنين."},"dhana":{"name":"دانا يوغا","sk":"دانا · مال","tag":"اتحاد بيوت المال","what":"اقتران حكام بيوت المال والحظ (الثاني والخامس والتاسع والحادي عشر) ببعضهم.","meaning":"تدفق في الرزق والمكسب، وفرص مالية تتكرر. تظهر قوتها في فترات داشا الكوكبين المقترنين، وتحتاج جهدًا عمليًا لتتحول إلى مال فعلي."},"saraswati":{"name":"ساراسواتي يوغا","sk":"ساراسواتي · علم","tag":"العلم والفن والبيان","what":"المشتري والزهرة وعطارد كلهم في بيوت قوية (الأول أو الثاني أو الرابع أو الخامس أو السابع أو التاسع أو العاشر) والمشتري في برج قوي.","meaning":"موهبة في العلم والكلام والفن. صاحبها يتعلم بسرعة ويعرف كيف يشرح ويؤلف ويبدع، ويُعرف بالفصاحة والذوق."}},"moksha":{"name":"الموكشا: بيوت التحرر","sk":"موكشا · تريكونا","what":"الموكشا هي الغاية الرابعة في الفلسفة الهندية بعد الدارما والأرثا والكاما: التحرر من الدائرة والعودة إلى الأصل.","meaning":"هذه ليست خريطة لزهد إجباري. هي مكان في حياتك تتحرر فيه حين تتعلم أن تترك: من التعلق بالناس والنتائج والهوية القديمة."},"charts":{"1":"خريطة الميلاد (راشي · D1): الخريطة الأم. فيها الطالع والكواكب في أبراجها وبيوتها الاثني عشر. منها تقرأ شخصيتك وجسدك وبداية الطريق، وكل خريطة فرعية تكمل ما فيها وتفصل جانبًا واحدًا منها.","2":"خريطة المال (هورا · D2): تقسم كل برج إلى نصفين، نصف للشمس ونصف للقمر. تقرأ منها كيف تكسب وكيف تحفظ المال: الشمس لما تبنيه بجهدك، والقمر لما يأتيك من الناس والدعم.","3":"خريطة الإخوة والشجاعة (دريكانا · D3): تقسم البرج إلى ثلاثة أجزاء. تقرأ منها الإخوة والأقارب القريبين والمبادرة والمهارة اليدوية وقدرتك على المخاطرة.","4":"خريطة البيت والاستقرار (تشاتورثامشا · D4): تقسم البرج إلى أربعة. تقرأ منها السكن والعقار والأرض وإحساس الأمان وما يستقر لك في الحياة.","5":"خريطة النفوذ (بانتشامشا · D5): تقسم البرج إلى خمسة. تقرأ منها المكانة والسلطة والتأثير بين الناس وقدرتك على أن يسمعك الآخرون.","6":"خريطة الضغوط (شاشثامشا · D6): تقسم البرج إلى ستة. تقرأ منها ما يرهقك: الخصوم والديون والصراعات وكيف تواجهها.","7":"خريطة الأبناء (سابتامشا · D7): تقسم البرج إلى سبعة. تقرأ منها الأبناء والإبداع وما تتركه بعدك في الناس والأعمال.","8":"خريطة التحولات (أشتامشا · D8): تقسم البرج إلى ثمانية. تقرأ منها المفاجآت والتحولات الكبيرة والأزمات التي تغير مسار الحياة دفعة واحدة.","9":"خريطة الارتباط والنضج (نافامشا · D9): تقسم البرج إلى تسعة. أهم خريطة بعد D1: تقرأ منها الزواج والشريك وحقيقة قوة كل كوكب، وتبين الدارما والنضج الذي يأتي مع العمر.","10":"خريطة المهنة (داشامشا · D10): تقسم البرج إلى عشرة. تقرأ منها الطريق المهني والسمعة وما تُعرف به في عملك.","11":"خريطة المكاسب والدوائر (إيكاداشامشا · D11): تقسم البرج إلى أحد عشر. تقرأ منها المكاسب والأصدقاء والدوائر الاجتماعية وتحقق الأمنيات.","12":"خريطة الوالدين (دوادشامشا · D12): تقسم البرج إلى اثني عشر. تقرأ منها ما ورثته من أبويك وأصلك وعلاقتك بهما وجذور العائلة.","16":"خريطة الراحة (شوداشامشا · D16): تقرأ منها الرفاهية والسيارات والمتع المادية ومدى ارتياحك في الحياة اليومية.","20":"خريطة الروح (فيمشامشا · D20): تقرأ منها الجانب الروحي والعبادة والتأمل والصفاء الداخلي، وهي الخريطة التي تُقرأ مع الموكشا.","24":"خريطة التعليم (سيدهامشا · D24): تقرأ منها الدراسة والمعرفة والشهادات وقدرتك على التحصيل والنجاح العلمي.","27":"خريطة القوة (بهامشا · D27): تقرأ منها القوة والتحمل والطاقة الجسدية والنفسية ونقاط الصلابة في طبعك.","30":"خريطة التحديات (تريمشامشا · D30): تقرأ منها الاختبارات الخفية ونقاط الضعف والعقد التي تتعبك دون أن تظهر.","40":"خريطة التيسير والتعقيد (خافيدامشا · D40): تقرأ منها ما يسند مسارك وما يعطله، وما تحمله من أثر خط الأم في الحياة.","45":"خريطة اتساق الاختيارات (أكشافيدامشا · D45): تقرأ منها أخلاقك وثبات اختياراتك وما يتصل بخط الأب.","60":"خريطة الأنماط العميقة (شاشتيامشا · D60): أدق الخرائط وأعمقها. تقرأ منها أثر الجذور القديمة والكرما العميقة، وتحتاج وقت ميلاد دقيقًا جدًا.","moon":"خريطة القمر (تشاندرا لاغنا): نفس مواضع الكواكب لكن البيت الأول فيها هو برج قمرك. تقرأ منها المشاعر والعقل والأمان الداخلي، وتُستعمل كثيرًا في توقيت الأحداث والعبور.","sun":"خريطة الشمس (سوريا لاغنا): نفس المواضع لكن البيت الأول هو برج شمسك. تقرأ منها الجوهر والإرادة والمكانة وعلاقتك بالأب والسلطة."}};
  /* قفل النصوص (دفعة 4): النص الكامل من assets/data/texts-small/vedic-doshas.json عبر astro-lock-v1، والمعروض هنا hook بنفس الشكل */
  (function(){var T={"AqDoshaTexts":window.AqDoshaTexts};
    function same(a,b){if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every(function(x,i){return same(x,b[i]);});if(a&&typeof a==='object')return !!b&&typeof b==='object'&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(function(k){return k in b&&same(a[k],b[k]);});return typeof a===typeof b;}
    function put(d,s){Object.keys(d).forEach(function(k){if(d[k]&&typeof d[k]==='object')put(d[k],s[k]);else{try{d[k]=s[k];}catch(e){}}});}
    var busy=false,again=false;
    /* لا نطلب texts-small/vedic-doshas.json: الملف غير موجود في المستودع ولا على الموقع، فكل طلب له كان يفشل.
      المعروض هنا هو النص الكامل بذاته. عند نشر الملف استعد جسم الدالة من تاريخ git. */
    function load(){ return; }
    load();
    (function watch(){var sb=window.aqeeqSupabase;if(!sb||!sb.auth||!sb.auth.onAuthStateChange){if((watch.n=(watch.n||0)+1)<40)setTimeout(watch,500);return;}sb.auth.onAuthStateChange(function(){setTimeout(load,400);});})();
  })();
;
/* ==== assets/js/vedic-doshas-ui.js ==== */
/* يضيف بعد قراءة الفترات: «الدوشا واليوغا والموكشا» ثم «دليل الخرائط». */
(function () {
  'use strict';
  var C = window.AqDoshaCore, T = window.AqDoshaTexts;
  if (!C || !T || !window.AqVedic || window.AqVedic.__dosha) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ST = { true: ['موجودة', 'on'], partial: ['موجودة بشكل خفيف', 'part'], false: ['غير موجودة', 'off'] };
  var NOTE = 'الحساب على نظام لاهيري وبيوت البرج الكامل، وتختلف المدارس في بعض الشروط.';
  function row(t, r, kind) {
    var key = String(r.present), st = ST[key];
    var label = kind === 'yoga' ? 'موجودة' : st[0], cls = kind === 'yoga' ? 'off' : st[1];
    if (kind === 'dosha' && t && t.sk === 'بيتري · أسلاف' && key === 'partial') label = 'مؤشر بيتري محتمل';
    if (r.label) label=esc(r.label);
    var h = '<details class="dq-it dq-' + cls + '"><summary><span class="dq-n">' + esc(t.name) + '</span><span class="dq-t">' + esc(t.tag) + '</span><span class="dq-s">' + label + '</span></summary><div class="dq-b">';
    if (r.lines && r.lines.length) h += '<div class="dq-y"><b>في خريطتك</b>' + r.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>';
    if (r.cancel && r.cancel.length) h += '<div class="dq-c"><b>ما الذي يغيّر القراءة؟</b>' + r.cancel.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>';
    h += '<p><b>ما هي؟</b> ' + esc(t.what) + '</p>';
    if (t.meaning && (kind!=='dosha' || r.present)) h += '<p><b>ماذا تعني؟</b> ' + esc(t.meaning) + '</p>';
    if (t.cancel) h += '<p><b>كيف نراجع التخفيف؟</b> ' + esc(t.cancel) + '</p>';
    if (r.refs && r.present) {
      var tips={1:'كيف تبدأ الخلاف؟ جرّب وصف الموقف قبل الدفاع عن نفسك.',2:'هل تتغير نبرة صوتك عند الحديث عن المال أو الأهل؟ اتفقا على حدود واضحة للإنفاق والتدخل.',4:'ما الذي تحتاجه كي تشعر بالراحة في البيت؟ قسّما المهام بدل انتظار أن يلاحظ الطرف الآخر التعب.',7:'هل تتحول المفاوضة إلى محاولة للانتصار؟ ابدأ بسؤال شريكك عمّا يريد حمايته.',8:'كيف تتعامل مع الغموض في الثقة أو المال المشترك؟ اطلب توضيحًا قبل افتراض نية الطرف الآخر.',12:'هل تنسحب عند التوتر؟ حدّد وقتًا للعودة إلى الحوار حتى لا يبدو الصمت عقابًا.'};
      var focus=r.refs.indexOf('الطالع')>=0?r.house:r.fromMoon;
      h+='<p><b>درس محتمل في العلاقة</b> '+esc(tips[focus])+'</p><p>للتعمّق، راجع السابع وحاكمه والزهرة ونافامشا D9. لا يحدّد المؤشر وحده موعد الزواج أو نجاحه.</p>';
    }
    if (t.tradition && r.present) h += '<p><b>ما يذكره التقليد</b> ' + esc(t.tradition) + '</p>';
    return h + '</div></details>';
  }
  function html(res) {
    var h = '<section class="eam-card vx dq"><h4>الدوشا واليوغا والموكشا</h4><p class="dq-lead">افتح كل اسم لرؤية موضعه في خريطتك وشروطه. اقرأ الدوشا كتحدٍّ محتمل، واليوغا كتركيب يحتاج إلى تقييم قوة كواكبه.</p>';
    h += '<h5 class="dq-gh">الدوشا والتحديات الفيدية</h5>' + Object.keys(T.doshas).map(function (k) { return row(T.doshas[k], res.doshas[k], 'dosha'); }).join('');
    h += '<h5 class="dq-gh">اليوغا والمواهب والبركات</h5>';
    if (res.yogas.length) h += res.yogas.map(function (y) { return row(T.yogas[y.id], { present: true, lines: [y.line], cancel: [] }, 'yoga'); }).join('');
    else h += '<p class="dq-none">لم يظهر تركيب ضمن ما أمكن فحصه من اليوغات الثلاث عشرة. يحتاج بعضها إلى وقت ميلاد دقيق.</p>';
    h += '<h5 class="dq-gh">الموكشا</h5>' + row(T.moksha, res.moksha, 'moksha').replace('dq-on', 'dq-mk').replace('>موجودة<', '>اقرأها<');
    return h + '<p class="eam-note">' + NOTE + (res.known ? '' : ' وقت الميلاد غير معروف. تعذّر العدّ من الطالع، وقراءة القمر تقريبية إذا تغيّر برجه خلال يوم الميلاد.') + '</p></section>';
  }
  function guide() {
    var h = '<section class="eam-card vx dq"><h4>دليل الخرائط الفيدية</h4><p class="dq-lead">ماذا تقرأ من كل خريطة.</p>';
    h += Object.keys(T.charts).map(function (k) { var s = T.charts[k], i = s.indexOf(':'); return '<details class="dq-it dq-g"><summary><span class="dq-n">' + esc(s.slice(0, i)) + '</span></summary><div class="dq-b"><p>' + esc(s.slice(i + 1).trim()) + '</p></div></details>'; }).join('');
    return h + '</section>';
  }
  var orig = window.AqVedic.render;
  window.AqVedic.render = function (result, ch, natal, helpers) {
    orig.apply(this, arguments);
    try {
      var res = C.compute(ch); if (!res) return;
      var box = document.createElement('div'); box.className = 'vx-wrap dq-wrap'; box.innerHTML = html(res) + guide();
      var host = result.querySelector('.vx-wrap:not(.vx-top)') ; if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling); else result.appendChild(box);
      if (window.AqeeqGender) window.AqeeqGender.apply(box, natal && natal.gender);
    } catch (e) { console.warn(e); }
  };
  window.AqVedic.__dosha = true;
})();
;
/* ==== assets/js/vedic-pairs-inchart.js ==== */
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
;
/* ==== assets/js/moon-drag-fix-v1.js ==== */
/* The Moon changes day when dragged; the reading sheet itself never pans
   sideways. Keep ordinary vertical swipes and the native date slider. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = 'html:has(body > .mn-sheet:not([hidden])),html:has(body > .mn-sheet:not([hidden])) body{overflow:hidden!important;overscroll-behavior:none!important}' +
    '.mn-sheet:not([hidden]) .aqm-sheet-body{overscroll-behavior:contain!important}' +
    '.mn-sheet #mn-moon,.mn-sheet .mn-stage{touch-action:pan-y pinch-zoom!important;-webkit-user-select:none;user-select:none}';
  document.head.appendChild(st);

  var start = null;
  document.addEventListener('touchstart', function (e) {
    start = null;
    if (e.touches.length !== 1 || !e.target.closest ||
        !e.target.closest('.mn-sheet:not([hidden])') || e.target.closest('input[type="range"]')) return;
    var t = e.touches[0];
    start = { x:t.clientX, y:t.clientY, id:t.identifier, axis:null };
  }, {capture:true, passive:true});
  document.addEventListener('touchmove', function (e) {
    if (!start || e.touches.length !== 1) { start = null; return; }
    var t = e.touches[0];
    if (t.identifier !== start.id) { start = null; return; }
    if (!start.axis) {
      var x = Math.abs(t.clientX - start.x), y = Math.abs(t.clientY - start.y);
      if (Math.max(x, y) < 6) return;
      start.axis = x > y ? 'x' : 'y';
    }
    if (start.axis === 'x' && e.cancelable) e.preventDefault();
  }, {capture:true, passive:false});
  function reset() { start = null; }
  document.addEventListener('touchend', reset, true);
  document.addEventListener('touchcancel', reset, true);
  window.AQMoonDragFix = true;
})();
;
/* ==== assets/js/sky-sheet-glass-v1.js ==== */
/* شيت «السماء الآن»: خلفية بيضا ونص أسود، وكل الشرح العلوي (بنر الكوكب + شريط الدرجة +
   «منتصف الرحلة» + كارت «متبقٍّ … يومًا») داخل بنر زجاجي واحد. النص التفسيري تحت البنر.
   التعديل على العرض بس — مفيش أي تغيير في النصوص أو الأرقام. */
(function () {
  'use strict';
  if (window.__aqSkyGlass) return;
  /* preview only: runs only with ?skyglass=1 until approved */
  if (!/[?&]skyglass=1/.test(location.search)) return;
  window.__aqSkyGlass = true;

  var CSS = [
    '.aqm-sheet-panel{background:#fff!important;color:#14110f!important}',
    '.aqm-sheet-body.swp-body{background:#fff!important}',
    '#sky-panel{background:#fff!important;color:#14110f!important}',
    '#sky-panel .swp-hero{background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:0!important;margin:0 0 12px!important;display:block!important}',
    '#sky-panel .swp-hero *{color:#14110f!important;-webkit-text-fill-color:#14110f!important;background-image:none!important}',
    '#sky-panel .swp-hero .swp-med,#sky-panel .swp-hero .swp-med *,#sky-panel .swp-hero svg,#sky-panel .swp-hero svg *{color:#B08A3E!important;-webkit-text-fill-color:#B08A3E!important}',
    '#sky-panel .swp-hero .swp-med{background:rgba(255,255,255,.9)!important;border:1px solid rgba(176,138,62,.28)!important;border-radius:999px!important}',
    '#sky-panel .swp-hero small{font:700 10.5px/1 Cairo,sans-serif!important;letter-spacing:.14em;color:#8a7a6a!important;-webkit-text-fill-color:#8a7a6a!important}',
    '#sky-panel .swp-hero h3{font:700 21px/1.35 Cairo,sans-serif!important;letter-spacing:-.2px}',
    '#sky-panel .swp-hero span{border-color:rgba(20,17,15,.14)!important;background:rgba(255,255,255,.85)!important;color:#14110f!important;font:700 11.5px/1 Cairo,sans-serif!important;border-radius:999px!important;padding:5px 9px!important}',
    '#sky-panel .swp-deg{margin:4px 0 10px!important;padding:0!important;background:transparent!important}',
    '#sky-panel .swp-deg *{color:#4a423a!important;-webkit-text-fill-color:#4a423a!important}',
    '#sky-panel .swp-deg .swp-track{background:rgba(20,17,15,.10)!important}',
    '#sky-panel .swp-deg .swp-dot{background:#B08A3E!important;border-color:#fff!important}',
    '#sky-panel .swp-deg p{font:700 13px/1.75 Cairo,sans-serif!important;color:#14110f!important;-webkit-text-fill-color:#14110f!important}',
    '#sky-panel .swp-deg p b{color:#14110f!important;-webkit-text-fill-color:#14110f!important}',
    '.swp-glass{position:relative;margin:0 0 6px;padding:0;border-radius:0;background:transparent;border:0;box-shadow:none}',
    '.swp-banner{position:relative;margin:0 0 14px;padding:16px 15px 12px;border-radius:22px;isolation:isolate;',
    'background:linear-gradient(158deg,rgba(252,249,243,.97) 0%,rgba(243,236,224,.88) 100%);',
    '-webkit-backdrop-filter:blur(18px) saturate(1.25);backdrop-filter:blur(18px) saturate(1.25);',
    'border:1px solid rgba(176,138,62,.22);box-shadow:0 16px 36px rgba(96,74,42,.12),inset 0 1px 0 rgba(255,255,255,.9)}',
    '.swp-banner .swp-hero{margin:0 0 12px!important}',
    '.swp-banner .trm-ring{margin:2px 0 0!important;padding:10px 12px!important;border-radius:16px!important;background:rgba(255,255,255,.66)!important;border:1px solid rgba(20,17,15,.06)!important;display:flex!important;align-items:center!important;gap:12px!important}',
    '.swp-banner .trm-ring-t b{font:700 15px/1.45 Cairo,sans-serif!important;color:#14110f!important;-webkit-text-fill-color:#14110f!important}',
    '.swp-banner .trm-ring-t small{font:400 11.5px/1.6 Cairo,sans-serif!important;color:#6f665c!important;-webkit-text-fill-color:#6f665c!important}',
    '#sky-panel .trm-lead,#sky-panel .trm-tz,#sky-panel .swp-read{color:#14110f!important;-webkit-text-fill-color:#14110f!important;font:400 15px/1.95 Cairo,sans-serif!important}',
    '#sky-panel .trm-lead{font-weight:700!important;margin:0 0 12px!important}',
    '#sky-panel .trm-tl p,#sky-panel .trm-full p,#sky-panel .swp-full p,#sky-panel .swp-full{color:#14110f!important;-webkit-text-fill-color:#14110f!important;font:400 14.5px/1.95 Cairo,sans-serif!important}',
    '#sky-panel .swp-ing-out{display:block!important;margin:0 0 14px!important;color:#14110f!important;-webkit-text-fill-color:#14110f!important;font:400 14.5px/1.95 Cairo,sans-serif!important}',
    '#sky-panel .swp-banner .swp-ing,#sky-panel .swp-glass .swp-ing{display:none!important}',
    '#sky-panel .swp-ing{color:#14110f!important;-webkit-text-fill-color:#14110f!important;font:400 14.5px/1.95 Cairo,sans-serif!important}',
    '.aqm-sheet-foot{background:#fff!important;border-top:1px solid rgba(20,17,15,.07)!important}',
    '.aqm-sheet-foot .aqm-foot-next{background:#14110f!important;color:#fff!important;border-radius:14px!important}'
  ].join('');

  var st = document.createElement('style');
  st.id = 'aq-sky-glass-css';
  st.textContent = CSS;
  (document.head || document.documentElement).appendChild(st);


  /* site CSS wins otherwise, so colours are set inline with !important */
  function set(el, o) { for (var k in o) el.style.setProperty(k, o[k], 'important'); }
  function paint(hero) {
    set(hero, { background: 'transparent', 'background-image': 'none', border: '0', 'border-radius': '0', 'box-shadow': 'none', padding: '0', margin: '0 0 12px', display: 'block' });
    [].forEach.call(hero.querySelectorAll('*'), function (el) {
      set(el, { color: '#14110f', '-webkit-text-fill-color': '#14110f', 'background-image': 'none', 'background-color': 'transparent' });
    });
    [].forEach.call(hero.querySelectorAll('svg, svg *'), function (el) { set(el, { color: '#B08A3E', '-webkit-text-fill-color': '#B08A3E' }); });
    [].forEach.call(hero.querySelectorAll('span'), function (el) {
      set(el, { 'background-color': 'rgba(255,255,255,.85)', border: '1px solid rgba(20,17,15,.14)', 'border-radius': '999px', color: '#14110f', '-webkit-text-fill-color': '#14110f' });
    });
    var med = hero.querySelector('.swp-med');
    if (med) set(med, { 'background-color': 'rgba(255,255,255,.92)', border: '1px solid rgba(176,138,62,.28)' });
    var sm = hero.querySelector('small');
    if (sm) set(sm, { color: '#8a7a6a', '-webkit-text-fill-color': '#8a7a6a' });
    var h = hero.querySelector('h3');
    if (h) set(h, { color: '#14110f', '-webkit-text-fill-color': '#14110f' });
  }

  /* قمر حقيقي: قرص بالطور الحالي حسب النسبة المضيئة فعلياً */
  function moonSVG() {
    var SYN = 29.530588853, NEW = Date.UTC(2000, 0, 6, 18, 14, 0);
    var age = (((Date.now() - NEW) / 86400000) % SYN + SYN) % SYN;
    var p = age / SYN;
    var f = (1 - Math.cos(2 * Math.PI * p)) / 2;
    var waxing = p < 0.5;
    var rx = (50 * Math.abs(1 - 2 * f)).toFixed(2);
    var outer = waxing ? 1 : 0;
    var term = waxing ? (f < 0.5 ? 0 : 1) : (f < 0.5 ? 1 : 0);
    var d = 'M50,2 A48,48 0 0 ' + outer + ' 50,98 A' + rx + ',48 0 0 ' + term + ' 50,2 Z';
    return '<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">'
      + '<defs><radialGradient id="aqm-lit" cx="38%" cy="32%" r="72%"><stop offset="0%" stop-color="#fbf6ea"/><stop offset="100%" stop-color="#ddd2bb"/></radialGradient></defs>'
      + '<circle cx="50" cy="50" r="48" fill="#2a2333"/>'
      + '<path d="' + d + '" fill="#f4ecd8"/>'
      + '<circle cx="50" cy="50" r="48" fill="none" stroke="rgba(20,17,15,.18)" stroke-width="1"/></svg>';
  }
  function paintMoon(hero) {
    var h = hero.querySelector('h3');
    if (!h || h.textContent.indexOf('القمر') < 0) return;
    var med = hero.querySelector('.swp-med');
    if (!med) return;
    med.style.setProperty('width', '60px', 'important');
    med.style.setProperty('height', '60px', 'important');
    med.style.setProperty('min-width', '60px', 'important');
    med.style.setProperty('display', 'flex', 'important');
    med.style.setProperty('align-items', 'center', 'important');
    med.style.setProperty('justify-content', 'center', 'important');
    med.style.setProperty('padding', '0', 'important');
    med.style.setProperty('background', 'transparent', 'important');
    med.style.setProperty('border', '0', 'important');
    med.style.setProperty('overflow', 'hidden', 'important');
    med.style.setProperty('border-radius', '50%', 'important');
    med.innerHTML = moonSVG();
  }

  function build() {
    var panel = document.getElementById('sky-panel');
    if (!panel) return;
    var hero = panel.querySelector('.swp-hero');
    if (!hero) return;
    var deg = panel.querySelector('.swp-deg');
    var ring = panel.querySelector('.trm-ring');
    var glass = panel.querySelector('.swp-glass');
    if (!glass) {
      glass = document.createElement('div');
      glass.className = 'swp-glass';
      panel.insertBefore(glass, hero);
    }
    var banner = glass.querySelector('.swp-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.className = 'swp-banner';
      glass.appendChild(banner);
    }
    paint(hero);
    paintMoon(hero);
    if (hero.parentNode !== banner) banner.appendChild(hero);
    if (deg && deg.parentNode !== banner) banner.appendChild(deg);
    if (ring && ring.parentNode !== banner) banner.appendChild(ring);
    /* النص التفسيري كله تحت البنر: محتوى الطية يخرج من البنر */
    /* explanatory text must sit below the banner, never inside it */
    ['trm-lead','trm-tl','trm-tz','trm-full','swp-read','swp-ingwrap','swp-full'].forEach(function (cls) {
      [].forEach.call(panel.querySelectorAll('.' + cls), function (el) {
        if (!glass.contains(el)) return;
        panel.insertBefore(el, glass.nextSibling);
      });
    });
    /* الجملة التفسيرية بره البانر دايماً */
    /* الجملة التفسيرية: الأصل بيتخفي، ونسخة منه بتتعرض تحت البانر */
    var src = panel.querySelector('.swp-ing');
    if (src) {
      set(src, { display: 'none' });
      var out = panel.querySelector('.swp-ing-out');
      if (!out) {
        out = document.createElement('div');
        out.className = 'swp-ing-out';
      }
      if (out.parentNode !== panel || out.previousSibling !== glass) {
        panel.insertBefore(out, glass.nextSibling);
      }
      if (out.getAttribute('data-txt') !== src.textContent.trim()) {
        out.innerHTML = src.innerHTML;
        out.setAttribute('data-txt', src.textContent.trim());
      }
    }
    [].forEach.call(panel.children, function (c) {
      if (c === glass) return;
      if (c.classList && (c.classList.contains('swp-fold') || c.classList.contains('trm'))) {
        /* نقل محتوى الطية بعد البنر، وترك الطية فاضية */
        while (c.firstChild) panel.insertBefore(c.firstChild, c);
        c.parentNode.removeChild(c);
      }
    });
  }

  function boot() {
    build();
    if (window.MutationObserver) {
      var pend = false;
      new MutationObserver(function () {
        if (pend) return;
        pend = true;
        setTimeout(function () { pend = false; build(); }, 120);
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
    var n = 0, t = setInterval(function () { build(); if (++n > 1500) clearInterval(t); }, 250);
    document.addEventListener('click', function () { setTimeout(build, 120); setTimeout(build, 500); }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
;
/* ==== assets/js/sky-cta-v1.js ==== */
/* aqeeq: highlight planet-card arrows + glossy maroon buttons - live for all visitors (approved 2026-12-05). ?skycta=0 restores the old look. */
(function () {
  'use strict';
  if (/[?&]skycta=0/.test(location.search)) return;
  var css = ''
    + '.swc-pc .swc-pc-go{width:20px!important;height:20px!important;min-width:20px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;border-radius:0!important;border:0!important;'
    + 'background:none!important;box-shadow:none!important;border:0!important;'
    + 'color:#6A2038!important;opacity:1!important;transform:none!important;margin-inline-start:auto!important}'
    + '.swc-pc .swc-pc-go svg{width:10px!important;height:10px!important;stroke:#c2ac86!important;fill:none!important;stroke-width:2!important;stroke-linecap:round!important;stroke-linejoin:round!important;display:block!important}'
    + '.swc-pc:hover .swc-pc-go,.swc-pc:focus-visible .swc-pc-go{background:none!important;box-shadow:none!important;color:#8A2646!important}'
    + '.swc-pc:not(.aq-sky-planet-row) .swc-pc-m,.swc-pc:not(.aq-sky-planet-row) .swc-pc-m *{color:#B08A3E!important;-webkit-text-fill-color:#B08A3E!important}'
    + '.swc-pc:not(.aq-sky-planet-row) .swc-pc-m svg,.swc-pc:not(.aq-sky-planet-row) .swc-pc-m svg *{stroke:#B08A3E!important}'
    + '.swc-pc:not(.aq-sky-planet-row) .swc-pc-m svg [fill]:not([fill="none"]){fill:#B08A3E!important}'
    + '.aq-shine{background-image:linear-gradient(165deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.10) 32%,rgba(0,0,0,.06) 62%,rgba(0,0,0,.16) 100%)!important;'
    + 'background-color:#7E2340!important;box-shadow:0 4px 12px rgba(92,21,48,.30),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 0 rgba(0,0,0,.20)!important;'
    + 'border:1px solid rgba(255,255,255,.18)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}';
  var st = document.createElement('style'); st.id = 'aq-skycta'; st.textContent = css; document.head.appendChild(st);
  if(document.documentElement.hasAttribute('data-aq-native-performance')&&/^\/live-sky(?:\/|$)/.test(location.pathname)){
    var rules='.aq-live-sky-tabs #sky .swc-quick button[aria-pressed="true"],.aq-live-sky-tabs .aqm-sheet-foot .aqm-foot-next{background-image:linear-gradient(165deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.10) 32%,rgba(0,0,0,.06) 62%,rgba(0,0,0,.16) 100%)!important;background-color:#7E2340!important;box-shadow:0 4px 12px rgba(92,21,48,.30),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 0 rgba(0,0,0,.20)!important;color:#fff!important}';
    st.appendChild(document.createTextNode(rules));
    return;
  }
  function maroon(c) {
    var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); if (!m) return false;
    var r = +m[1], g = +m[2], b = +m[3];
    return r > 70 && r < 145 && g < 70 && b > 30 && b < 95 && (r - g) > 35;
  }
  function arrow(el) {
    if (el.getAttribute('data-cta') === '1') return;
    el.setAttribute('data-cta', '1');
    var S = el.style;
    S.setProperty('width', '20px', 'important');
    S.setProperty('height', '20px', 'important');
    S.setProperty('min-width', '20px', 'important');
    S.setProperty('display', 'inline-flex', 'important');
    S.setProperty('align-items', 'center', 'important');
    S.setProperty('justify-content', 'center', 'important');
    S.setProperty('border-radius', '0', 'important');
    S.setProperty('background-image', 'none', 'important');
    S.setProperty('background-color', 'transparent', 'important');
    S.setProperty('background-image', 'none', 'important');
    S.setProperty('border', '0', 'important');
    S.setProperty('border-radius', '0', 'important');
    S.setProperty('box-shadow', 'none', 'important');
    S.setProperty('opacity', '1', 'important');
    S.setProperty('transform', 'none', 'important');
    S.setProperty('position', 'relative', 'important');
    S.setProperty('inset', 'auto', 'important');
    S.setProperty('margin-inline-start', 'auto', 'important');
    S.setProperty('margin-inline-end', '2px', 'important');
    S.setProperty('left', '10px', 'important');
    S.setProperty('right', 'auto', 'important');
    S.setProperty('align-self', 'center', 'important');
    S.setProperty('flex', '0 0 auto', 'important');
    S.setProperty('color', '#6A2038', 'important');
    var svg = el.querySelector('svg');
    if (svg) {
      svg.style.setProperty('width', '10px', 'important');
      svg.style.setProperty('height', '10px', 'important');
      svg.style.setProperty('stroke', '#c2ac86', 'important');
      svg.style.setProperty('stroke-width', '2', 'important');
      svg.style.setProperty('fill', 'none', 'important');
      svg.style.setProperty('display', 'block', 'important');
    }
  }
  function paint() {
    if (/^\/(?:index\.html)?$/.test(location.pathname) && document.documentElement.hasAttribute("data-aq-home-stable") && document.documentElement.getAttribute("data-aqr") !== "sky") return;
    [].forEach.call(document.querySelectorAll('.swc-pc-go'), arrow);
    [].forEach.call(document.querySelectorAll('.swc-pc:not(.aq-sky-planet-row) .swc-pc-m'), function (m) {
      m.style.setProperty('color', '#B08A3E', 'important');
      m.style.setProperty('-webkit-text-fill-color', '#B08A3E', 'important');
      [].forEach.call(m.querySelectorAll('*'), function (el) {
        el.style.setProperty('color', '#B08A3E', 'important');
        el.style.setProperty('-webkit-text-fill-color', '#B08A3E', 'important');
        el.style.setProperty('stroke', '#B08A3E', 'important');
        if (el.tagName.toLowerCase() === 'path' && el.getAttribute('fill') && el.getAttribute('fill') !== 'none') el.style.setProperty('fill', '#B08A3E', 'important');
      });
    });
    [].forEach.call(document.querySelectorAll('#sky button, #sky [class*=tab], .aqm-sheet button'), function (el) {
      if (el.closest('.swc-pc')) return;
      var cs = getComputedStyle(el);
      if (cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.backgroundImage === 'none') return;
      if (el.classList.contains('aq-shine')) return;
      if (maroon(cs.backgroundColor)) {
        el.classList.add('aq-shine');
        var S = el.style;
        S.setProperty('background-image', 'linear-gradient(165deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.10) 32%,rgba(0,0,0,.06) 62%,rgba(0,0,0,.16) 100%)', 'important');
        S.setProperty('background-color', '#7E2340', 'important');
        S.setProperty('box-shadow', '0 4px 12px rgba(92,21,48,.30), inset 0 1px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(0,0,0,.20)', 'important');
      }
    });
  }
  var n = 0, t = setInterval(function () { paint(); if (++n > 400) clearInterval(t); }, 400);
  document.addEventListener('click', function () { setTimeout(paint, 150); setTimeout(paint, 600); }, true);
})();
;
/* ==== assets/js/sky-read-v1.js ==== */
/* شيت «السماء الآن»: وضوح الكلام — نفس التصميم بالحرف (بانر عنابي + قمر صغير).
   يظهر التنسيق النهائي من أول رسم، دون تبديل مؤقت إلى الشكل القديم. */
(function () {
  'use strict';
  if (window.__aqSkyRead) return;
  window.__aqSkyRead = true;

  var CSS = [
    /* بلوك واحد مظلل: السطر العلوي + العنوان + الشرائح + شريط الدرجة + جملة الدخول */
    '#sky-panel .aqr-block{background:#FBF4E8!important;background-image:none!important;border:1px solid rgba(176,138,62,.42)!important;border-radius:18px!important;padding:12px 14px 10px!important;margin:0 0 16px!important;box-shadow:0 4px 12px rgba(90,24,40,.06)!important}',
    '#sky-panel .aqr-block .swp-hero{background:#6A2038!important;background-image:none!important;border:1.4px solid rgba(232,204,142,.85)!important;border-radius:14px!important;padding:12px 14px!important;margin:0 0 10px!important;box-shadow:none!important}',
    '#sky-panel .aqr-block .swp-deg{background:#fff!important;background-image:none!important;border:1px solid rgba(210,174,108,.55)!important;margin:0 0 10px!important}',
    '#sky-panel .aqr-block .swp-ingwrap{margin:0!important}',
    '#sky-panel .aqr-block .swp-ing,#sky-panel .aqr-block .swp-ing *{color:#14110F!important;-webkit-text-fill-color:#14110F!important;font:700 15px/1.85 Cairo,sans-serif!important}',
    '#sky-panel .swp-ht small{font:700 12.5px/1.5 Cairo,sans-serif!important;letter-spacing:.02em!important;color:#F7E4C4!important;-webkit-text-fill-color:#F7E4C4!important;text-shadow:none!important}',
    '#sky-panel .swp-ht h3{font:700 22px/1.35 Cairo,sans-serif!important;color:#fff!important;-webkit-text-fill-color:#fff!important;letter-spacing:0!important;white-space:nowrap!important;text-shadow:none!important;margin:2px 0 6px!important}',
    '#sky-panel .swp-ht{display:flex!important;flex-direction:column!important;justify-content:center!important;min-width:0!important;gap:0!important}',
    '#sky-panel .swp-hero{display:grid!important;grid-template-columns:44px minmax(0,1fr)!important;align-items:center!important;column-gap:10px!important;row-gap:0!important}',
    '#sky-panel .swp-med{justify-self:end!important;align-self:center!important;flex:none!important}',
    '#sky-panel .swp-pills{display:flex!important;flex-wrap:wrap!important;gap:6px!important;max-width:100%!important}',
    '#sky-panel .swp-pill{max-width:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '#sky-panel .swp-pill{font:700 13.5px/1.45 Cairo,sans-serif!important;padding:6px 13px!important;border-radius:999px!important;background:#fff!important;border:1px solid #E7C98E!important;color:#3F0A1B!important;-webkit-text-fill-color:#3F0A1B!important;opacity:1!important;text-shadow:none!important;box-shadow:0 1px 3px rgba(0,0,0,.18)!important}',
    '#sky-panel .swp-pill *{color:inherit!important;-webkit-text-fill-color:inherit!important;opacity:1!important}',
    '#sky-panel .swp-pills{display:flex!important;flex-wrap:nowrap!important;gap:8px!important;width:100%!important}',
    '#sky-panel .swp-pill{flex:1 1 0!important;min-width:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;height:32px!important;padding:0 10px!important;box-sizing:border-box!important}',
    '#sky-panel .aqr-block .swp-deg{padding:12px 14px!important;border-radius:14px!important}',
    '#sky-panel .aqr-block .swp-ing{padding:12px 14px!important;border-radius:14px!important;border:1px solid rgba(210,174,108,.55)!important;background:#fff!important}',
    '#sky-panel .swp-deg p{display:flex!important;flex-direction:column!important;gap:5px!important;text-align:right!important}',
    '#sky-panel .swp-deg p .swp-rem{font:700 14.5px/1.6 Cairo,sans-serif!important;color:#3A0C1A!important;-webkit-text-fill-color:#3A0C1A!important}',
    '#sky-panel .swp-deg p .swp-nrg{font:600 14.5px/1.75 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .aqrd{position:fixed!important;inset:0!important;background:#FBF6EA!important;z-index:2147482000!important;overflow:auto!important;-webkit-overflow-scrolling:touch!important}',
    '#sky-panel .aqrd[hidden]{display:none!important}',
    '#sky-panel .aqrd-h{position:sticky!important;top:0!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;background:#6A2038!important;color:#fff!important;padding:14px 16px!important;font:700 16px/1.4 Cairo,sans-serif!important;z-index:2!important}',
    '#sky-panel .aqrd-x{background:#fff!important;color:#6A2038!important;border:0!important;border-radius:999px!important;padding:8px 16px!important;font:700 13.5px/1 Cairo,sans-serif!important}',
    '#sky-panel .aqrd .swp-ingwrap:empty{display:none!important}'
    + '#sky-panel .aqrd .trm-ring:empty{display:none!important}'
    + '#sky-panel .aqrd-b{padding:14px 14px 40px!important;display:flex!important;flex-direction:column!important;gap:12px!important}',
    '#sky-panel .aqrd-open{display:block!important;width:100%!important;margin:16px 0 6px!important;padding:15px 16px!important;border:0!important;border-radius:14px!important;background:#6A2038!important;color:#fff!important;font:700 16px/1.3 Cairo,sans-serif!important}',
    '#sky-panel .trm-ring{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:10px!important;padding:12px 14px!important;border-radius:14px!important}',
    '#sky-panel .trm-ring,#sky-panel .swp-pdeg{display:none!important}',
    '#sky-panel .aqrd .trm-ring:empty{display:none!important}',
    '#sky-panel .trm-ring-t{width:100%!important}',
    '#sky-panel .trm-ring .swp-pdeg{background:transparent!important;border:0!important;margin:0!important;padding:0!important}',
    '#sky-panel .swp-pdeg .swp-scale{justify-content:space-between!important}',
    '#sky-panel .swp-pill.is-retro{background:#8E2620!important;border-color:#8E2620!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    '#sky-panel .swp-pill.is-direct{background:#24512F!important;border-color:#24512F!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    '#sky-panel .aqr-block [style*="opacity"]{opacity:1!important}',
    '#sky-panel .swp-deg p{font:600 15px/1.85 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-deg p b{color:#6A2038!important;-webkit-text-fill-color:#6A2038!important}',
    '#sky-panel .swp-deg .swp-scale span{font:600 12px/1 Cairo,sans-serif!important;color:#6B5B4C!important;-webkit-text-fill-color:#6B5B4C!important}',
    '#sky-panel .swp-scale{display:flex!important;justify-content:space-between!important;align-items:center!important;gap:0!important;padding:0 3px!important;box-sizing:border-box!important;overflow:visible!important}',
    '#sky-panel .swp-scale span{white-space:nowrap!important;flex:0 0 auto!important;letter-spacing:0!important}',
    '#sky-panel .trm-lead,#sky-panel .swp-read,#sky-panel .swp-full,#sky-panel .swp-full p,#sky-panel .trm-tl p,#sky-panel .trm-full p{font:400 16px/2 Cairo,sans-serif!important;color:#14110F!important;-webkit-text-fill-color:#14110F!important;text-align:right!important}',
    '#sky-panel .trm-lead{font-weight:700!important}',
    '#sky-panel .swp-mv b{font:700 15px/1.8 Cairo,sans-serif!important;color:#14110F!important}',
    '#sky-panel .swp-mv p{font:400 15.5px/1.95 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-h2,#sky-panel .swp-q h4{font:700 16px/1.6 Cairo,sans-serif!important;color:#6A2038!important;-webkit-text-fill-color:#6A2038!important}',
    '#sky-panel .swp-q p{font:400 15.5px/1.95 Cairo,sans-serif!important;color:#2A1A14!important;-webkit-text-fill-color:#2A1A14!important}',
    '#sky-panel .swp-hero *{text-shadow:none!important}',
    /* نقطة اللون: الكلام بيشاور على لون، فاللون يبان جنبه */
    '#sky-panel .aqr-c{display:inline-block!important;width:12px!important;height:12px!important;border-radius:50%!important;margin:0 5px!important;vertical-align:-1px!important;border:1px solid rgba(20,17,15,.28)!important;box-shadow:none!important}'
  ].join('');

  var COLORS = [
    ['الأخضر', '#3E7A46'], ['أخضر', '#3E7A46'],
    ['الأحمر', '#B23A32'], ['أحمر', '#B23A32'],
    ['الأزرق', '#2F5E9E'], ['أزرق', '#2F5E9E'],
    ['الأصفر', '#D9A62E'], ['أصفر', '#D9A62E'],
    ['الذهبي', '#B08A3E'], ['ذهبي', '#B08A3E'],
    ['البنفسجي', '#6A4C93'], ['بنفسجي', '#6A4C93'],
    ['البرتقالي', '#D2742A'], ['برتقالي', '#D2742A'],
    ['الوردي', '#C4657F'], ['وردي', '#C4657F'],
    ['الأبيض', '#FFFFFF'], ['أبيض', '#FFFFFF'],
    ['الأسود', '#1A1A1A'], ['أسود', '#1A1A1A'],
    ['الفضي', '#B9B9B9'], ['فضي', '#B9B9B9']
  ];

  /* الشيت الواحد الكامل بقى الشكل الافتراضي؛ ?aqrd=0 يرجّع الشكل القديم. */
  var FLAG_D = !/[?&]aqrd=0/.test(location.search);
  function inject() {
    var st = document.getElementById('aq-skyread');
    if (!st) { st = document.createElement('style'); st.id = 'aq-skyread'; document.head.appendChild(st); }
    if (st.textContent !== CSS) st.textContent = CSS;
  }

  /* كل الكلام العلوي في بلوك واحد مظلل قبل الرسالة */
  function group() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var hero = p.querySelector('.swp-hero'), deg = p.querySelector('.swp-deg'), ing = p.querySelector('.swp-ingwrap') || p.querySelector('.swp-ing');
    if (!hero || !deg) return;
    var block = p.querySelector('.aqr-block');
    if (!block) { block = document.createElement('div'); block.className = 'aqr-block'; p.insertBefore(block, hero); }
    if (FLAG_D) {
      if (p.firstElementChild !== block) p.insertBefore(block, p.firstElementChild);
      if (hero.parentNode !== block) block.appendChild(hero);
      if (deg && !deg.closest('.aqrd') && deg.parentNode !== block) block.appendChild(deg);
      if (ing && !ing.closest('.aqrd') && ing.parentNode !== block) block.appendChild(ing);
    } else {
      if (block.previousElementSibling !== null) p.insertBefore(block, p.firstElementChild);
      if (hero.parentNode !== block) block.appendChild(hero);
      if (deg.parentNode !== block) block.appendChild(deg);
      if (ing && ing.parentNode !== block) block.appendChild(ing);
    }
    if (ing) {
      var src = ing.classList.contains('swp-ing') ? ing : ing.querySelector('.swp-ing');
      if (src) src.style.setProperty('display', 'block', 'important');
    }
  }

  function swatches() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null, false), n, jobs = [];
    while ((n = tw.nextNode())) {
      var t = n.nodeValue || '';
      if (!t || t.length < 3) continue;
      if (n.parentElement && (n.parentElement.classList.contains('aqr-c') || n.parentElement.tagName === 'SCRIPT' || n.parentElement.tagName === 'STYLE')) continue;
      for (var i = 0; i < COLORS.length; i++) { if (t.indexOf(COLORS[i][0]) > -1) { jobs.push(n); break; } }
    }
    jobs.forEach(function (node) {
      var t = node.nodeValue, frag = document.createDocumentFragment(), rest = t, guard = 0;
      while (guard++ < 12) {
        var best = null, at = -1;
        for (var i = 0; i < COLORS.length; i++) {
          var k = rest.indexOf(COLORS[i][0]);
          if (k > -1 && (at < 0 || k < at)) { at = k; best = COLORS[i]; }
        }
        if (!best || at < 0) { frag.appendChild(document.createTextNode(rest)); break; }
        if (at > 0) frag.appendChild(document.createTextNode(rest.slice(0, at)));
        var dot = document.createElement('span');
        dot.className = 'aqr-c'; dot.setAttribute('aria-hidden', 'true');
        dot.style.setProperty('background', best[1], 'important');
        frag.appendChild(dot);
        rest = rest.slice(at + best[0].length);
      }
      node.parentNode.replaceChild(frag, node);
    });
  }

  function lum(c) { var m = String(c || '').match(/[\d.]+/g); if (!m || m.length < 3) return null; var v = [0,1,2].map(function (i) { var x = +m[i] / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; }
  function bgOf(el) { var e = el; while (e && e.nodeType === 1) { var cs = getComputedStyle(e); var b = cs.backgroundColor; if (b && b !== 'transparent') { var m = b.match(/[\d.]+/g); if (!m || m.length < 4 || +m[3] > 0.55) return b; } var gi = cs.backgroundImage || ''; if (gi && gi.indexOf('gradient') > -1) { var g = gi.match(/rgba?\([^)]+\)/); if (g) return g[0]; } e = e.parentElement; } return 'rgb(255,255,255)'; }
  function fixContrast(root) {
    if (!root) return;
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length) continue;
      var txt = (el.textContent || '').trim();
      if (!txt) continue;
      var st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') continue;
      if (el.closest && el.closest('.swp-hero')) continue;
      if (+st.opacity < 1) { el.style.setProperty('opacity', '1', 'important'); }
      var lb = lum(st.color), lbg = lum(bgOf(el));
      if (lb === null || lbg === null) continue;
      var ratio = (Math.max(lb, lbg) + 0.05) / (Math.min(lb, lbg) + 0.05);
      if (ratio < 4.5) {
        var c = lbg > 0.35 ? '#3A0C1A' : '#FFFFFF';
        el.style.setProperty('color', c, 'important');
        el.style.setProperty('-webkit-text-fill-color', c, 'important');
      }
    }
  }
  function harden() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var glass = document.body.classList.contains('aq-live-sky-tabs');
    var t = p.querySelector('.swp-ht h3'); if (t) {
      t.style.setProperty('color', glass ? '#542034' : '#ffffff', 'important');
      t.style.setProperty('-webkit-text-fill-color', glass ? '#542034' : '#ffffff', 'important');
      t.style.setProperty('font-size', '22px', 'important');
      t.style.setProperty('line-height', '1.35', 'important');
      t.style.setProperty('white-space', glass ? 'normal' : 'nowrap', 'important');
      if (!glass && t.scrollWidth > t.clientWidth + 1) {
        var fs = 22;
        while (fs > 16 && t.scrollWidth > t.clientWidth + 1) { fs -= 1; t.style.setProperty('font-size', fs + 'px', 'important'); }
      }
    }
    var pills = p.querySelectorAll('.swp-pill');
    for (var i = 0; i < pills.length; i++) {
      var el = pills[i], cl = String(el.className || ''), bgc, fgc, edge = '';
      if (cl.indexOf('is-direct') > -1) { bgc = glass ? '#dfeadd' : '#24512F'; fgc = glass ? '#244831' : '#FFFFFF'; edge = glass ? '#aec4aa' : bgc; }
      else if (cl.indexOf('is-retro') > -1) { bgc = '#8E2620'; fgc = '#FFFFFF'; }
      else { bgc = glass ? '#eee1ce' : '#FFFFFF'; fgc = glass ? '#561e35' : '#3F0A1B'; edge = glass ? '#ceb280' : bgc; }
      el.style.setProperty('background', bgc, 'important');
      el.style.setProperty('border-color', edge || bgc, 'important');
      el.style.setProperty('color', fgc, 'important');
      el.style.setProperty('-webkit-text-fill-color', fgc, 'important');
      el.style.setProperty('opacity', '1', 'important');
      el.style.setProperty('text-shadow', 'none', 'important');
      var kids = el.querySelectorAll('*');
      for (var k = 0; k < kids.length; k++) { kids[k].style.setProperty('color', fgc, 'important'); kids[k].style.setProperty('-webkit-text-fill-color', fgc, 'important'); kids[k].style.setProperty('opacity', '1', 'important'); }
    }
    var sm = p.querySelector('.swp-ht small'); if (sm) {
      sm.style.setProperty('color', glass ? '#534034' : '#F7E4C4', 'important');
      sm.style.setProperty('-webkit-text-fill-color', glass ? '#534034' : '#F7E4C4', 'important');
      sm.style.setProperty('font-size', '12.5px', 'important');
    }
  }

  function arDigits(v) { return String(v).replace(/[\u0660-\u0669]/g, function (d) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)); }); }
  function arNum(n) { try { return n.toLocaleString('ar-EG'); } catch (e) { return String(n); } }
  function spanText(left) {
    var h = left / 36e5, d = h / 24;
    if (d < 2) { var hh = Math.max(1, Math.round(h)); return hh === 2 ? 'ساعتان' : 'نحو ' + arNum(hh) + ' ساعة'; }
    if (d < 60) { var dd = Math.round(d); return dd === 2 ? 'يومان' : arNum(dd) + ' يومًا'; }
    var mo = d / 30.44; if (mo < 24) { var mm = Math.round(mo); return mm === 2 ? 'شهران' : arNum(mm) + ' شهرًا'; }
    return arNum(Math.round(d / 365.25 * 10) / 10) + ' سنة';
  }
  function heroKey() {
    var p = document.getElementById('sky-panel'); if (!p) return '';
    var h = p.querySelector('.swp-hero h3'), D = window.AqSky;
    if (!h || !D || !D.PLANETS) return '';
    var t = String(h.textContent).replace(/\s+/g, ' ').trim();
    for (var k in D.PLANETS) { if (D.PLANETS[k] && D.PLANETS[k].n && t.indexOf(D.PLANETS[k].n) === 0) return k; }
    return '';
  }
  /* Use the same residence calculation as the current reading, never the previous planet’s caption. */
  function calcCountdown(p) {
    var k = heroKey(), R = window.AqReadingBlock, D = window.AqSky;
    if (!k || !R || !R.stay || !D || !D.PLANETS[k]) return '';
    var slot = p.querySelector('.trm-slot[data-ms]'), d = document.getElementById('sky-date');
    var ms = (slot && +slot.getAttribute('data-ms')) || (d && d.value ? Date.parse(d.value + 'T12:00:00Z') : Date.now());
    if (!Number.isFinite(ms)) return '';
    var period = R.stay(k, ms);
    if (!period || !D.SIGNS[period.next] || period.end <= ms) return '';
    return 'متبقٍّ ' + spanText(period.end - ms) + ' حتى انتقال ' + D.PLANETS[k].n + ' إلى برج ' + D.SIGNS[period.next].n;
  }
  function caption() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var t = calcCountdown(p);
    if (!t) return;
    var cap = p.querySelector('.swp-deg p');
    if (!cap) return;
    var ex = cap.querySelector('.swp-rem');
    if (ex) { if (String(ex.textContent).trim() !== t) ex.textContent = t; return; }
    var leadEl = cap.querySelector('b');
    var lead = leadEl ? String(leadEl.textContent).trim() : '';
    var rest = String(cap.textContent).trim();
    if (lead) rest = rest.replace(lead, '').replace(/^[\s\u00b7]+/, '').trim();
    var html = (lead ? '<b>' + lead + '</b>' : '') + '<span class="swp-rem">' + t + '</span>';
    if (rest) html += '<span class="swp-nrg">' + rest + '</span>';
    cap.innerHTML = html;
  }
  /* شريط الدرجة: ٣ ليبلات بس (البداية / المنتصف / النهاية) عشان مفيش ليبل يتقطع */
  function scale3() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var ss = p.querySelectorAll('.swp-scale');
    for (var i = 0; i < ss.length; i++) {
      var s = ss[i], kids = [].slice.call(s.children);
      if (kids.length < 4) continue;
      var a = arDigits(kids[0].textContent).replace(/[^0-9]/g, '');
      var z = arDigits(kids[kids.length - 1].textContent).replace(/[^0-9]/g, '');
      if (!a || !z) { s.removeChild(kids[1]); continue; }
      var unit = kids[kids.length - 1].textContent.replace(/[0-9\u0660-\u0669\s]/g, '');
      var mid = Math.round((parseInt(a, 10) + parseInt(z, 10)) / 2);
      kids[1].textContent = arNum(mid) + unit;
      s.removeChild(kids[2]);
    }
  }
  function progress() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var rings = p.querySelectorAll('.trm-ring');
    for (var i = 0; i < rings.length; i++) {
      var r = rings[i];
      if (r.getAttribute('data-pbar') === '1') continue;
      var small = r.querySelector('.trm-ring-t small');
      var pct = null, m = small ? arDigits(small.textContent).match(/(\d{1,3})\s*[%\u066a]/) : null;
      if (m) pct = Math.max(0, Math.min(100, parseInt(m[1], 10)));
      if (pct === null) {
        var done = r.querySelector('.trm-done');
        if (done) { var da = parseFloat(done.getAttribute('stroke-dasharray')) || 0; pct = Math.round(da / (2 * Math.PI * 24) * 100); }
      }
      if (pct === null) pct = 0;
      var dial = r.querySelector('.trm-dial'); if (dial && dial.parentNode) dial.parentNode.removeChild(dial);
      var bar = document.createElement('div');
      bar.className = 'swp-deg swp-pdeg';
      bar.innerHTML = '<div class="swp-track"><span class="swp-dot" style="--p:' + pct + '%"></span></div><div class="swp-scale"><span>\u0627\u0644\u0628\u062f\u0627\u064a\u0629</span><span>\u0627\u0644\u0622\u0646</span><span>\u0627\u0644\u0627\u0646\u062a\u0642\u0627\u0644</span></div>';
      var t = r.querySelector('.trm-ring-t');
      if (t && t.nextSibling) r.insertBefore(bar, t.nextSibling); else r.appendChild(bar);
      var tt = r.querySelector('.trm-ring-t'); if (tt) { tt.setAttribute('data-hid', '1'); tt.style.setProperty('display', 'none', 'important'); }
      r.setAttribute('data-pbar', '1');
    }
  }
  function buildRest(page, p) {
    var rest = page.querySelector('.aqrd-rest'); if (!rest) return;
    rest.innerHTML = '';
    var kids = [].slice.call(p.children);
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (k === page || k.classList.contains('aqrd') || k.classList.contains('aqrd-open')) continue;
      if (k.classList.contains('swp-hero') || k.classList.contains('aqr-block')) continue;
      rest.appendChild(k.cloneNode(true));
    }
  }
  /* محمد طلب شيت واحد كامل: مفيش زر «عرض التفاصيل» ولا صفحة مستقلة. */
  function details() {
    return;
    var p = document.getElementById('sky-panel'); if (!p) return;
    var page = p.querySelector('.aqrd');
    if (!page) {
      page = document.createElement('div');
      page.className = 'aqrd'; page.setAttribute('hidden', '');
      page.innerHTML = '<div class="aqrd-h"><b>تفاصيل اليوم</b><button type="button" class="aqrd-x">إغلاق</button></div><div class="aqrd-b"><div class="aqrd-top"></div><div class="aqrd-rest"></div></div>';
      p.appendChild(page);
      page.querySelector('.aqrd-x').addEventListener('click', function () { page.setAttribute('hidden', ''); });
    }
    var top = page.querySelector('.aqrd-top');
    var sels = ['.swp-deg', '.swp-ingwrap', '.swp-ing', '.trm-ring'];
    for (var si = 0; si < sels.length; si++) {
      var ns = p.querySelectorAll(sels[si]);
      for (var ni = 0; ni < ns.length; ni++) {
        var nn = ns[ni];
        if (nn.closest('.aqrd')) continue;
        if (nn.classList.contains('swp-ingwrap') && !(nn.innerText || '').trim()) { nn.style.setProperty('display', 'none', 'important'); continue; }
        top.appendChild(nn);
      }
    }
    var btn = p.querySelector('.aqrd-open');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'aqrd-open'; btn.textContent = 'عرض التفاصيل';
      p.appendChild(btn);
      btn.addEventListener('click', function () { buildRest(page, p); page.removeAttribute('hidden'); page.scrollTop = 0; });
    }
    if (!page.hasAttribute('hidden')) buildRest(page, p);
  }
  function build() { group(); swatches(); harden(); scale3(); caption(); progress(); details(); try { fixContrast(document.getElementById('sky-panel')); } catch (e) {} }

  function boot() {
    inject();
    var panel = document.getElementById('sky-panel');
    if (!panel) return;
    var root = document.documentElement;
    var opts = { childList: true, subtree: true };
    var nativePage = !!window.AqNativeRoute || root.hasAttribute('data-aq-native-performance');
    var gated = nativePage || (/^\/(?:index\.html)?$/.test(location.pathname) && root.hasAttribute("data-aq-home-stable"));
    var frame = 0;
    function visibleRoute() {
      return !gated || root.getAttribute('data-aqr') === 'sky';
    }
    function schedule() {
      if (!gated) { update(); return; }
      if (!frame) frame = requestAnimationFrame(function () { frame = 0; update(); });
    }
    var observer = window.MutationObserver && new MutationObserver(schedule);
    function update() {
      if (observer) observer.disconnect();
      if (!visibleRoute()) return;
      try { build(); }
      finally { if (observer) observer.observe(panel, opts); }
    }
    update();
    if (gated) {
      if (window.MutationObserver) new MutationObserver(schedule).observe(root, { attributes: true, attributeFilter: ['data-aqr'] });
      else window.addEventListener('hashchange', schedule);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
;
/* ==== assets/js/aq-style-preview.js ==== */
/* معاينة شكلين على شيت السما والخريطة الفلكية — مش شغال للزوار
   ?aqw=1 : لف نص القراءة ٤–٥ كلمات في السطر بخط أكبر
   ?aqg=1 : رموز الكواكب والأبراج بخطوط رفيعة جوه مربعات مدورة */
(function () {
  'use strict';
  var Q = location.search;
  var WRAP = /[?&]aqw=1/.test(Q);
  var GLYPH = /[?&]aqg=1/.test(Q);
  if (!WRAP && !GLYPH) return;

  var NS = 'http://www.w3.org/2000/svg';

  /* ---------- ١) اللف ---------- */
  var WRAP_CSS = [
    '#sky-panel .aqw-l{display:block!important}',
    '#sky-panel .aqw-p{font-size:19px!important;line-height:2!important;letter-spacing:0!important;text-align:right!important}',
    '#sky-panel .swp-deg p.aqw-p,#sky-panel .swp-ing.aqw-p{font-size:17.5px!important;line-height:1.95!important}',
    '#sky-panel .aqw-p .aqw-l+.aqw-l{margin-top:0!important}',
    '#sky-panel .aqw-p b,#sky-panel .aqw-p strong{font-size:inherit!important}'
  ].join('');

  function tokenize(root) {
    var out = [], cur = null;
    function flush() { if (cur && cur.length) out.push(cur); cur = null; }
    function ensure() { if (!cur) cur = []; return cur; }
    function wordNode(text, sh) {
      if (sh) { var c = sh.cloneNode(false); c.appendChild(document.createTextNode(text)); return c; }
      return document.createTextNode(text);
    }
    function atom(n, sh) {
      if (sh) { var c = sh.cloneNode(false); c.appendChild(n.cloneNode(true)); return c; }
      return n.cloneNode(true);
    }
    function walk(node, sh) {
      for (var i = 0; i < node.childNodes.length; i++) {
        var n = node.childNodes[i];
        if (n.nodeType === 3) {
          var parts = String(n.nodeValue).split(/\s+/);
          for (var j = 0; j < parts.length; j++) {
            var w = parts[j];
            if (!w) continue;
            if (w === '\u00b7' || w === '|' || w === '-') { flush(); continue; }
            ensure().push(wordNode(w, sh));
            flush();
          }
        } else if (n.nodeType === 1) {
          if (n.tagName === 'BR') { flush(); continue; }
          var cls = n.getAttribute('class') || '';
          var txt = (n.textContent || '').trim();
          if (!txt) continue;
          if (/\b(sg|aqr-c|swp-ing-ic|aqw-l)\b/.test(cls)) { ensure().push(atom(n, sh)); flush(); continue; }
          var words = txt.split(/\s+/).length;
          if (n.children.length || words > 1) walk(n, sh || n.cloneNode(false));
          else { ensure().push(atom(n, sh)); flush(); }
        }
      }
    }
    walk(root, null);
    flush();
    return out;
  }

  function wrapOne(p) {
    if (!p || p.getAttribute('data-aqw') === '1') return;
    var txt = (p.textContent || '').replace(/\s+/g, ' ').trim();
    if (txt.length < 24) return;
    var tk = tokenize(p);
    if (tk.length < 6) { p.setAttribute('data-aqw', '1'); return; }
    var lines = [], i = 0;
    while (i < tk.length) {
      var left = tk.length - i, n = 5;
      if (left <= 5) n = left;
      else if (left - 5 === 1) n = 4;
      lines.push(tk.slice(i, i + n));
      i += n;
    }
    while (p.firstChild) p.removeChild(p.firstChild);
    lines.forEach(function (line) {
      var sp = document.createElement('span');
      sp.className = 'aqw-l';
      line.forEach(function (tok, idx) {
        if (idx) sp.appendChild(document.createTextNode(' '));
        tok.forEach(function (node) { sp.appendChild(node); });
      });
      p.appendChild(sp);
    });
    p.classList.add('aqw-p');
    p.setAttribute('data-aqw', '1');
  }

  var WRAP_SEL = [
    '#sky-panel .swp-read',
    '#sky-panel .swp-fold p',
    '#sky-panel .swp-psy p',
    '#sky-panel .swp-q p',
    '#sky-panel .trm-lead',
    '#sky-panel .trm-full p'
  ].join(',');

  function scanWrap() {
    var list = document.querySelectorAll(WRAP_SEL);
    for (var i = 0; i < list.length; i++) wrapOne(list[i]);
  }

  /* ---------- ٢) الرموز ---------- */
  var GLYPH_CSS = [
    '#sky-panel .sg{display:inline-flex!important;align-items:center!important;justify-content:center!important;',
    'width:1.6em!important;height:1.6em!important;box-sizing:border-box!important;',
    'border:1.1px solid var(--aqg-c,currentColor)!important;border-radius:.4em!important;',
    'color:transparent!important;-webkit-text-stroke:.62px var(--aqg-c,currentColor)!important;',
    'background:transparent!important;vertical-align:-.4em!important;line-height:1!important}',
    '.aq-wheel-svg text.aq-wheel-sign,.aq-wheel-svg text.aq-wheel-planet-glyph{fill:none!important;paint-order:stroke}',
    '.aq-wheel-svg rect.aqg-sq{fill:none}',
    '#sky-panel .swp-med{border-color:transparent!important;background:transparent!important;box-shadow:none!important}'
  ].join('');

  function colorOf(e) {
    try { return getComputedStyle(e).color; } catch (x) { return '#7a1f2b'; }
  }

  function styleSheetGlyphs() {
    var list = document.querySelectorAll('#sky-panel .sg');
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.getAttribute('data-aqg') === '1') continue;
      var c = colorOf(e);
      e.style.setProperty('--aqg-c', c);
      e.setAttribute('data-aqg', '1');
    }
  }

  var GLYPH_RE = /^[\u2600-\u27BF\u2648-\u2653\u2297]\uFE0E?$/;

  function styleWheelSvg(svg) {
    if (!svg) return;
    var texts = svg.querySelectorAll('text');
    var circles = svg.querySelectorAll('circle');
    for (var i = 0; i < texts.length; i++) {
      var t = texts[i];
      var txt = (t.textContent || '').trim();
      if (!GLYPH_RE.test(txt)) continue;
      if (t.getAttribute('data-aqg') === '1') continue;
      var col = getComputedStyle(t).fill || '#8a5a22';
      var bb;
      try { bb = t.getBBox(); } catch (e) { bb = null; }
      if (!bb || !bb.width) continue;
      var cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
      /* الدايرة الصغيرة حوالين الكوكب تتشال، والمربع المدور ياخد مكانها */
      for (var c = 0; c < circles.length; c++) {
        var cc = circles[c];
        var r = parseFloat(cc.getAttribute('r')) || 0;
        var ccx = parseFloat(cc.getAttribute('cx')) || 0;
        var ccy = parseFloat(cc.getAttribute('cy')) || 0;
        if (r > 0 && r <= 9 && Math.abs(ccx - cx) < 3.5 && Math.abs(ccy - cy) < 3.5) {
          cc.setAttribute('data-aqg-hide', '1');
          cc.style.display = 'none';
        }
      }
      var pad = Math.max(2.4, bb.height * 0.22);
      var rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('class', 'aqg-sq');
      rect.setAttribute('x', (bb.x - pad).toFixed(1));
      rect.setAttribute('y', (bb.y - pad).toFixed(1));
      rect.setAttribute('width', (bb.width + pad * 2).toFixed(1));
      rect.setAttribute('height', (bb.height + pad * 2).toFixed(1));
      rect.setAttribute('rx', (Math.min(bb.width, bb.height) * 0.28).toFixed(1));
      rect.setAttribute('fill', 'none');
      rect.setAttribute('stroke', col);
      rect.setAttribute('stroke-width', (bb.height > 18 ? 0.9 : 0.7).toFixed(2));
      t.parentNode.insertBefore(rect, t);
      t.setAttribute('fill', 'none');
      t.setAttribute('stroke', col);
      t.setAttribute('stroke-width', (bb.height > 18 ? 0.5 : 0.42).toFixed(2));
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('data-aqg', '1');
    }
  }

  function styleWheel() {
    var svgs = document.querySelectorAll('svg');
    for (var s = 0; s < svgs.length; s++) styleWheelSvg(svgs[s]);
  }

  /* ---------- التشغيل ---------- */
  function inject(id, css) {
    var st = document.getElementById(id);
    if (!st) { st = document.createElement('style'); st.id = id; document.head.appendChild(st); }
    if (st.textContent !== css) st.textContent = css;
  }

  function scan() {
    if (WRAP) { inject('aq-preview-wrap', WRAP_CSS); scanWrap(); }
    if (GLYPH) { inject('aq-preview-glyph', GLYPH_CSS); styleSheetGlyphs(); styleWheel(); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  else scan();
  var n = 0, t = setInterval(function () { scan(); if (++n > 60) clearInterval(t); }, 800);
  document.addEventListener('click', function () {
    var k = 0, tt = setInterval(function () { scan(); if (++k > 8) clearInterval(tt); }, 500);
  }, true);
})();
;
/* ==== i18n/i18n.js ==== */
/*!
 * Aqeeq Astro — i18n runtime (English UI layer)
 * ---------------------------------------------------------------
 * Arabic stays the source of truth and the default. This script does
 * nothing at all unless English is selected, so Arabic visitors see
 * exactly the same page as before.
 *
 * English is chosen by, in order:
 *   1. ?lang=en / ?lang=ar in the URL (remembered in localStorage)
 *   2. a saved choice from a previous visit
 *   3. the phone or browser language (en* -> English)
 *   4. the country guessed from the device time zone (English-speaking
 *      countries only)
 *
 * It then translates visible text and a few attributes using
 * i18n/en.json, whose keys are the exact Arabic strings. Anything not
 * in the dictionary is left in Arabic, never blanked.
 *
 * Exposed for other scripts:
 *   AQ_i18n.lang            'ar' | 'en'
 *   AQ_i18n.t(arabicText)   English for that Arabic string, or the input
 *   AQ_i18n.set('en'|'ar')  switch and remember
 *   AQ_i18n.missing         Arabic strings seen on this page with no English
 */
(function () {
  'use strict';

  var STORE_KEY = 'aq-lang';
  // Auto-detection is OFF until the English layout is approved. With this
  // false, English only opens through ?lang=en or a saved choice.
  var AUTODETECT = false;
  var CSS_HREF = 'en.css';
  var SKIP_SELECTOR = [
    '[data-no-i18n]',
    '#featured-content',
    '#featured-reader',
    '.fc-page',
    '#library',
    '.lib-text',
    'script',
    'style',
    'noscript'
  ].join(',');
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'value'];
  var META = [
    ['meta[name="description"]', 'content'],
    ['meta[property="og:title"]', 'content'],
    ['meta[property="og:description"]', 'content'],
    ['meta[name="twitter:title"]', 'content'],
    ['meta[name="twitter:description"]', 'content']
  ];

  // Countries where English is the working language of most phones.
  var EN_COUNTRIES = {
    US: 1, GB: 1, CA: 1, AU: 1, NZ: 1, IE: 1, SG: 1, ZA: 1, IN: 1, PH: 1,
    NG: 1, KE: 1, GH: 1, PK: 1, MY: 1, AE: 1, QA: 1, KW: 1, BH: 1, OM: 1, SA: 1
  };
  // Time zone -> country, only for the zones that decide English vs Arabic.
  var TZ_COUNTRY = {
    'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US',
    'America/Los_Angeles': 'US', 'America/Phoenix': 'US', 'America/Anchorage': 'US',
    'Pacific/Honolulu': 'US', 'America/Toronto': 'CA', 'America/Vancouver': 'CA',
    'Europe/London': 'GB', 'Europe/Dublin': 'IE', 'Australia/Sydney': 'AU',
    'Australia/Melbourne': 'AU', 'Australia/Perth': 'AU', 'Pacific/Auckland': 'NZ',
    'Asia/Singapore': 'SG', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN',
    'Asia/Manila': 'PH', 'Asia/Jakarta': 'ID', 'Asia/Karachi': 'PK',
    'Asia/Kuala_Lumpur': 'MY', 'Africa/Lagos': 'NG', 'Africa/Nairobi': 'KE',
    'Africa/Accra': 'GH', 'Africa/Johannesburg': 'ZA', 'Asia/Dubai': 'AE',
    'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH',
    'Asia/Muscat': 'OM', 'Asia/Riyadh': 'SA', 'Africa/Cairo': 'EG',
    'Africa/Casablanca': 'MA', 'Africa/Algiers': 'DZ', 'Africa/Tunis': 'TN',
    'Asia/Amman': 'JO', 'Asia/Beirut': 'LB', 'Asia/Baghdad': 'IQ'
  };

  var dict = null;
  var lang = 'ar';
  var applying = false;
  var missing = [];
  var missingSeen = {};

  function norm(s) {
    return String(s).replace(/\s+/g, ' ').trim();
  }

  function detectCountry() {
    try {
      var tz = (Intl.DateTimeFormat().resolvedOptions() || {}).timeZone || '';
      if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
      var parts = String(navigator.language || '').split('-');
      if (parts[1]) return parts[1].toUpperCase();
    } catch (e) {}
    return '';
  }

  function detect() {
    /* الترجمة بالطلب فقط: ?lang=en أو ?lang=ar. مفيش اكتشاف تلقائي ومفيش تذكّر،
       فالزائر العادي بيفضل عربي لحد ما محمد يوافق. */
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'en' || q === 'ar') return q;
      if (!AUTODETECT) return 'ar';

      var langs = navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language || ''];
      for (var i = 0; i < langs.length; i++) {
        var l = String(langs[i] || '').toLowerCase();
        if (l.indexOf('ar') === 0) return 'ar';
        if (l.indexOf('en') === 0) return 'en';
      }
      if (EN_COUNTRIES[detectCountry()]) return 'en';
    } catch (e) {}
    return 'ar';
  }

  function dictUrl() {
    var s = document.currentScript;
    if (!s) {
      var all = document.getElementsByTagName('script');
      for (var i = all.length - 1; i >= 0; i--) {
        if (all[i].src && all[i].src.indexOf('i18n.js') !== -1) { s = all[i]; break; }
      }
    }
    if (!s || !s.src) return 'i18n/en.json';
    return s.src.replace(/i18n\.js.*$/, 'en.json');
  }

  function lookup(text) {
    if (!dict) return null;
    var key = norm(text);
    if (!key) return null;
    var hit = dict[key];
    if (hit) return hit;
    // Trailing punctuation variants ("..." / "؟") often differ by one char.
    var alt = key.replace(/[.،,؛;:!?؟]+$/, '');
    if (alt && alt !== key && dict[alt]) return dict[alt];
    if (key.length > 1 && !missingSeen[key]) {
      missingSeen[key] = 1;
      missing.push(key);
    }
    return null;
  }

  function translateText(node) {
    var raw = node.nodeValue;
    if (!raw || !/[^\s]/.test(raw)) return;
    var tr = lookup(raw);
    if (!tr) return;
    var key = norm(raw);
    var at = raw.indexOf(key);
    if (at < 0) return;
    node.nodeValue = raw.slice(0, at) + tr + raw.slice(at + key.length);
  }

  function translateAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      var v = el.getAttribute(a);
      if (!v) continue;
      var tr = lookup(v);
      if (tr) el.setAttribute(a, tr);
    }
  }

  function skipped(el) {
    try { return !!(el.closest && el.closest(SKIP_SELECTOR)); } catch (e) { return false; }
  }

  /* An element that carries its own English copy (data-i18n-en) is translated as a
     whole: the dictionary walk would otherwise translate its inner text nodes one by
     one, which splits a sentence that the Arabic original breaks across a <strong>. */
  function applyTagged(root) {
    var list = [];
    if (root.nodeType === 1 && root.hasAttribute && root.hasAttribute('data-i18n-en')) list.push(root);
    if (root.querySelectorAll) list = list.concat([].slice.call(root.querySelectorAll('[data-i18n-en]')));
    for (var i = 0; i < list.length; i++) {
      var el = list[i], en = el.getAttribute('data-i18n-en');
      if (!en || !el.textContent.replace(/\s+/g, ' ').trim()) continue;
      if (el.getAttribute('data-i18n-done') === en) continue;
      el.textContent = en;
      el.setAttribute('data-i18n-done', en);
    }
  }

  function walk(root) {
    if (!root) return;
    applyTagged(root);
    if (root.nodeType === 3) {
      if (!skipped(root.parentElement)) translateText(root);
      return;
    }
    if (root.nodeType !== 1) return;
    if (root.closest && root.closest(SKIP_SELECTOR)) return;

    translateAttrs(root);
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var n;
    while ((n = tw.nextNode())) {
      if (n.parentElement && skipped(n.parentElement)) continue;
      translateText(n);
    }
    var tagged = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label],[title],[alt]') : [];
    for (var i = 0; i < tagged.length; i++) {
      if (!skipped(tagged[i])) translateAttrs(tagged[i]);
    }
  }

  function translateMeta() {
    var title = document.querySelector('title');
    if (title) translateText(title.firstChild || title);
    if (document.title) {
      var tr = lookup(document.title);
      if (tr) document.title = tr;
    }
    for (var i = 0; i < META.length; i++) {
      var el = document.querySelector(META[i][0]);
      if (!el) continue;
      var v = el.getAttribute(META[i][1]);
      var e = lookup(v);
      if (e) el.setAttribute(META[i][1], e);
    }
  }

  function loadCss() {
    try {
      var href = dictUrl().replace(/en\.json.*$/, CSS_HREF);
      if (document.querySelector('link[data-aq-i18n-css]')) return;
      var l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = href;
      l.setAttribute('data-aq-i18n-css', '1');
      document.head.appendChild(l);
    } catch (e) {}
  }

  // Back arrows point the other way once the page reads left to right.
  function flipArrows(root) {
    var tw = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null, false);
    var n;
    while ((n = tw.nextNode())) {
      var v = n.nodeValue;
      if (!v || v.indexOf('\u2190') === -1) continue;
      n.nodeValue = v.replace(/\u2190/g, '\u2192');
    }
  }

  function applyDocument() {
    var html = document.documentElement;
    html.setAttribute('lang', 'en');
    html.setAttribute('dir', 'ltr');
    html.classList.add('aq-i18n-en');
    loadCss();
    translateMeta();
    applying = true;
    walk(document.body);
    flipArrows(document.body);
    applying = false;
  }

  // The header already has an AR / EN button; in English mode it switches to
  // Arabic, and in Arabic mode to English. The old direction toggle is stopped.
  function bindSwitcher() {
    var btn = document.getElementById('aq-lang-toggle');
    if (!btn || btn.getAttribute('data-aq-i18n') === '1') return;
    btn.setAttribute('data-aq-i18n', '1');
    btn.textContent = lang === 'en' ? 'EN / AR' : 'AR / EN';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      set(lang === 'en' ? 'ar' : 'en');
    }, true);
  }

  function observe() {
    if (!window.MutationObserver || !document.body) return;
    var queued = false;
    var pending = [];
    var obs = new MutationObserver(function (records) {
      if (applying) return;
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === 'characterData') pending.push(r.target);
        else if (r.addedNodes && r.addedNodes.length) {
          for (var j = 0; j < r.addedNodes.length; j++) pending.push(r.addedNodes[j]);
        }
      }
      if (queued || !pending.length) return;
      queued = true;
      var run = function () {
        queued = false;
        applying = true;
        var batch = pending.splice(0, pending.length);
        for (var k = 0; k < batch.length; k++) {
          try { walk(batch[k]); } catch (e) {}
        }
        applying = false;
      };
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 800 });
      else setTimeout(run, 120);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    lang = detect();
    bindSwitcher();
    if (lang !== 'en') {
      window.AQ_i18n = { lang: 'ar', t: function (s) { return s; }, set: set, missing: missing };
      return;
    }
    fetch(dictUrl(), { credentials: 'same-origin' })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        dict = (json && json.strings) || json || {};
        window.AQ_i18n = {
          lang: 'en',
          t: function (s) { return lookup(s) || s; },
          set: set,
          missing: missing,
          ready: true
        };
        applyDocument();
        bindSwitcher();
        observe();
        document.documentElement.classList.add('aq-i18n-ready');
      })
      .catch(function () {
        // Dictionary failed to load: stay in Arabic rather than showing a half page.
        window.AQ_i18n = { lang: 'ar', t: function (s) { return s; }, set: set, missing: missing };
      });
  }

  function set(next) {
    try { localStorage.setItem(STORE_KEY, next); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.set('lang', next);
    location.href = u.toString();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
;
/* ==== assets/js/chart-patterns-tab-v1.js ==== */
/* صفحة الخريطة الفلكية: كروت الأكورديونات أبيض فاتح + شيل قسم «ما هي الخريطة الفلكية؟».
   تعديل عرض بس — مفيش أي لمس لنص أو حساب. (6 ديسمبر، بطلب محمد) */
(function () {
  'use strict';
  if (window.__aqChartPolish) return;
  window.__aqChartPolish = true;

  /* الكريمي جاي من تدرّج على الصف نفسه (#FFFDF7→#FAF1DC) — نلغي التدرّج ونحط أبيض فاتح */
  function recolor() {
    if (document.getElementById('aq-cpt-css')) return;
    var st = document.createElement('style');
    st.id = 'aq-cpt-css';
    /* لازم نطابق قوة المحدِّد الأصلي: html.ndr-on body #result .nd-list .nd-row */
    st.textContent = 'html.ndr-on body #result .nd-list .nd-row,html body #result .nd-list .nd-row,#result .nd-row{background:linear-gradient(180deg,#FFFFFF 0%,#FFFEFC 55%,#FFFCF7 100%)!important;background-image:linear-gradient(180deg,#FFFFFF 0%,#FFFEFC 55%,#FFFCF7 100%)!important}' +
      /* رقم البيت وعنوانه بدرجة وسط (#8A3350) — مش باهت ومش غامق */
      /* رقم البيت وعنوانه بدرجة وسط (#8A3350) — مش باهت ومش غامق (بدون html.ndr-on لأن الكلاس مش دايمًا موجود) */
      'html.ndr-on body #result .nd-list .nd-row b,html body #result .nd-list .nd-row b,#result .nd-list .nd-row b{color:#8A3350!important}' +
      /* دايرة رقم البيت: خلفية بيضاء، الرقم عنابي، الحلقة الذهبية زي ما هي */
      'html.ndr-on body #result .nd-list .nd-row .nd-rg.nd-hnum,html body #result .nd-list .nd-row .nd-rg.nd-hnum,#result .nd-list .nd-row .nd-rg.nd-hnum{background:#FFFFFF!important;background-image:none!important;color:#8A3350!important;border-color:#C8A15A!important}';
    document.head.appendChild(st);
  }

  /* قسم «ما هي الخريطة الفلكية؟» تحت الأكورديونات — يتشال من صفحة الخريطة بس */
  function dropSeo() {
    var sec = document.getElementById('chart');
    if (!sec) return;
    var heads = sec.querySelectorAll('h2,h3,h4,h5');
    for (var i = 0; i < heads.length; i++) {
      var h = heads[i];
      if (!/ما هي الخريطة الفلكية/.test(h.textContent || '')) continue;
      var box = h, guard = 0;
      while (box.parentNode && box.parentNode !== sec && guard++ < 6) {
        var p = box.parentNode;
        if (p.id === 'result' || p.querySelector('#result')) break;
        if ((p.innerText || '').length > 4000) break;
        box = p;
      }
      if (box.parentNode) box.parentNode.removeChild(box);
    }
  }

  function tick() { recolor(); dropSeo(); }
  tick();
  var n = 0, iv = setInterval(function () { tick(); if (++n > 120) clearInterval(iv); }, 800);
  document.addEventListener('click', function () { setTimeout(tick, 500); }, true);
})();
;
/* ==== assets/js/you-day-read-v1.js ==== */
/* «لك · نافذتك اليومية»: قراءة يوم حقيقية تُبنى من نصوص المكتبة (AqSignDaily) بدل الصفحة الفارغة.
   لا نصوص جديدة: كل فقرة تأتي من AqSignDaily.compose (بيت القمر + منزلة القمر + يوم الأسبوع + طور القمر + ختام البرج).
   مفتاح رجوع: ?youdread=0 */
(function () {
  'use strict';
  if (/[?&]youdread=0/.test(location.search)) return;
  var SGN = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };

  var CSS = ''
    + '#fy-body .ydr{margin:0 0 14px!important;background:#fff!important;border:1px solid rgba(210,174,108,.55)!important;border-radius:18px!important;padding:16px 16px 14px!important;box-shadow:0 6px 20px rgba(106,32,56,.07)!important;text-align:right!important}'
    + '#fy-body .ydr-k{display:block!important;font:700 12.5px/1.5 Cairo,sans-serif!important;color:#8A6A3A!important;letter-spacing:.02em!important;margin:0 0 6px!important}'
    + '#fy-body .ydr-lead{display:block!important;font:700 15.5px/1.85 Cairo,sans-serif!important;color:#3A0C1A!important;margin:0 0 10px!important}'
    + '#fy-body .ydr-p{display:block!important;font:400 15px/1.95 Cairo,sans-serif!important;color:#2A1A14!important;margin:0 0 10px!important}'
    + '#fy-body .ydr-h4{display:block!important;font:700 16px/1.6 Cairo,sans-serif!important;color:#6A2038!important;margin:14px 0 8px!important;padding-top:12px!important;border-top:1px solid rgba(210,174,108,.45)!important}'
    + '#fy-body .ydr-q{background:#FBF4E6!important;border:1px solid rgba(210,174,108,.5)!important;border-radius:14px!important;padding:12px 14px!important;margin:12px 0 0!important}'
    + '#fy-body .ydr-q b{display:block!important;font:700 13px/1.5 Cairo,sans-serif!important;color:#8A6A3A!important;margin:0 0 4px!important}'
    + '#fy-body .ydr-q p{display:block!important;font:600 14.5px/1.85 Cairo,sans-serif!important;color:#3A0C1A!important;margin:0!important}'
    + '#fy-body .ydr-h4.ydr-first{margin-top:2px!important;padding-top:0!important;border-top:0!important}'
    + '#fy-body .ydr-cta{display:block!important;margin:12px 0 2px!important;padding:14px 16px!important;border-radius:14px!important;background:#6A2038!important;color:#fff!important;font:700 15.5px/1.3 Cairo,sans-serif!important;text-align:center!important;text-decoration:none!important}'
    + '#fy-body .ydr-sg{font:700 12.5px/1.5 Cairo,sans-serif!important;color:#6A2038!important;background:#FBF4E6!important;border-radius:999px!important;padding:3px 10px!important;display:inline-block!important;margin:0 0 10px!important}';

  function inject() { if (document.getElementById('ydr-css')) return; var s = document.createElement('style'); s.id = 'ydr-css'; s.textContent = CSS; document.head.appendChild(s); }

  function signIdx() {
    try {
      var cards = document.querySelectorAll('#dfx .dfx-daily');
      for (var ci = 0; ci < cards.length; ci++) {
        var tx = (cards[ci].innerText || '').trim();
        for (var si = 0; si < SGN.length; si++) if (tx.indexOf(SGN[si]) > -1) return si;
      }
    } catch (e) {}
    try { var sk = window.AqSky && window.AqSky.getSign && window.AqSky.getSign(); if (sk != null && sk >= 0 && sk < 12) return sk; } catch (e) {}
    try {
      var ctx = window.AqeeqChartContext, m = ctx && ctx.getMine && ctx.getMine();
      var ch = m && m.ch, su = ch && (ch.bodies || []).filter(function (b) { return b.key === 'sun'; })[0];
      if (su && su.sign != null) return su.sign;
    } catch (e) {}
    try { var v = parseInt(localStorage.getItem('aq-sky-sign'), 10); if (v >= 0 && v < 12) return v; } catch (e) {}
    try {
      var c = window.Astro && window.Astro.chart({ utcMs: Date.now(), lat: 30, lon: 31, known: false });
      var s2 = c && (c.bodies || []).filter(function (b) { return b.key === 'sun'; })[0];
      if (s2 && s2.sign != null) return s2.sign;
    } catch (e) {}
    return null;
  }

  function dateLine() {
    try { return new Date().toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; }
  }

  function layers() {
    if (/[?&]youdlayers=0/.test(location.search)) return null;
    if (!signedIn()) return null;
    try {
      var L = window.AqDayLayers; if (!L || !L.compute) return null;
      var ctx = window.AqeeqChartContext, m = ctx && ctx.getMine && ctx.getMine();
      var ch = m && m.ch; if (!ch || !ch.bodies || !ch.bodies.length) return null;
      var d = L.compute(ch);
      if (!d || !d.title || !d.paras || !d.paras.length) return null;
      return d;
    } catch (e) { return null; }
  }

  function buildLayers(host, d) {
    var p = d.paras.filter(function (x) { return x && x !== d.lead; });
    var el = document.createElement('section');
    el.className = 'ydr';
    el.setAttribute('data-mode', 'layers');
    el.innerHTML = '<span class="ydr-k">يومك · ' + esc(dateLine()) + '</span>'
      + '<h4 class="ydr-h4 ydr-first">رسالة اليوم</h4>'
      + '<p class="ydr-lead">' + esc(d.title) + '</p>'
      + (d.lead ? '<p class="ydr-p">' + esc(d.lead) + '</p>' : '')
      + (p[0] ? '<h4 class="ydr-h4">تذكير بطبيعتك</h4><p class="ydr-p">' + esc(p[0]) + '</p>' : '')
      + (p[1] ? '<h4 class="ydr-h4">أهم ما تمر به الآن</h4><p class="ydr-p">' + esc(p[1]) + '</p>' : '')
      + (p[2] ? '<p class="ydr-p">' + esc(p[2]) + '</p>' : '')
      + (d.q ? '<div class="ydr-q"><b>سؤال اليوم</b><p>' + esc(d.q) + '</p></div>' : '');
    host.insertBefore(el, host.firstChild);
  }

  function signedIn() {
    try { if (window.AqSession && window.AqSession.user) return true; } catch (e) {}
    return !!(document.querySelector('.yp-on') || document.body.classList.contains('yp-on'));
  }

  function buildInvite(host) {
    var el = document.createElement('section');
    el.className = 'ydr';
    el.setAttribute('data-mode', 'invite');
    el.innerHTML = '<span class="ydr-k">يومك · ' + esc(dateLine()) + '</span>'
      + '<h4 class="ydr-h4 ydr-first">يومك من خريطتك</h4>'
      + '<p class="ydr-p">نافذتك اليومية تُكتب من خريطة ميلادك وعبوراتك: منزلة قمرك اليوم، وبرج قمرك، ورقم يومك. أدخل بيانات ميلادك مرة واحدة، ونكتب لك يومك كل صباح.</p>'
      + '<a class="ydr-cta" href="#chart">أدخل تاريخ ميلادك</a>';
    host.insertBefore(el, host.firstChild);
  }

  function build() {
    var host = document.getElementById('fy-body'); if (!host) return;
    if (!signedIn()) { var g = host.querySelector('.ydr'); if (g) g.remove(); return; }
    var cur = host.querySelector('.ydr');
    var lay = layers();
    if (lay) { if (cur && cur.getAttribute('data-mode') === 'layers') return; if (cur) cur.remove(); buildLayers(host, lay); return; }
    if (cur) { if (cur.getAttribute('data-mode') === 'invite') return; cur.remove(); }
    buildInvite(host);
    return;
    var D = window.AqSignDaily; if (!D || !D.compose) return;
    var i = signIdx(); if (i == null) return;
    var c = D.compose(i); if (!c || !c.paras || !c.paras.length) return;
    var p = c.paras.filter(Boolean);
    var el = document.createElement('section');
    el.className = 'ydr';
    el.setAttribute('data-mode', 'sign');
    el.innerHTML = '<span class="ydr-k">يومك · ' + esc(dateLine()) + '</span>'
      + '<span class="ydr-sg">توقع برج ' + esc(SGN[i]) + ' اليوم</span>'
      + '<h4 class="ydr-h4 ydr-first">رسالة اليوم</h4>'
      + (c.lead ? '<p class="ydr-lead">' + esc(c.lead) + '</p>' : '')
      + (p[0] ? '<p class="ydr-p">' + esc(p[0]) + '</p>' : '')
      + (p[1] ? '<h4 class="ydr-h4">تذكير بطبيعتك</h4><p class="ydr-p">' + esc(p[1]) + '</p>' : '')
      + (p[2] ? '<h4 class="ydr-h4">أهم ما تمر به الآن</h4><p class="ydr-p">' + esc(p[2]) + '</p>' : '')
      + (p[3] ? '<p class="ydr-p">' + esc(p[3]) + '</p>' : '')
      + (p[4] ? '<p class="ydr-p">' + esc(p[4]) + '</p>' : '')
      + (c.q ? '<div class="ydr-q"><b>سؤال اليوم</b><p>' + esc(c.q) + '</p></div>' : '');
    host.insertBefore(el, host.firstChild);
  }

  function boot() {
    inject(); build();
    var n = 0, t = setInterval(function () { inject(); build(); if (++n > 240) clearInterval(t); }, 500);
    window.addEventListener('aq:sky-texts', function () { setTimeout(build, 300); });
    document.addEventListener('aq:live-full', function () { setTimeout(build, 300); });
    document.addEventListener('aqeeq:natal-ready', function () { setTimeout(build, 400); });
    window.addEventListener('aqeeq:natal-ready', function () { setTimeout(build, 400); });
    document.addEventListener('click', function () { setTimeout(build, 500); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.AqYouDayRead = { build: build };
})();
;
/* ==== assets/js/aq-day-card.js ==== */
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
