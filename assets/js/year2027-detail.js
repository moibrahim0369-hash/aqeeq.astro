/* تقرير 2027: مربعات التفاصيل تحت الخريطة (شهور/أوقات/سداسيات) + صفحة كاملة لزر «تفاصيل أكثر».
   يقرأ من نموذج التقرير المحسوب فقط، ولا يغيّر أي نص. */
(function () {
  'use strict';
  if (window.__y27dLabels) return; window.__y27dLabels = true;
  var MN = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var PN = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', rahu: 'راهو', ketu: 'كيتو', node: 'راهو', asc: 'الطالع', mc: 'وسط السماء', dsc: 'الغارب', ic: 'الرابع' };
  var CSS = '.y27d-wrap{margin-top:12px}'
    + '.y27d-wrap .y27d-b{border:1px solid #e2d3b6;border-radius:14px;background:#fff9ef;padding:10px 12px;margin-bottom:8px}'
    + '.y27d-wrap .y27d-b h4{margin:0 0 6px;font-size:12.5px;font-weight:800;color:#6b1a2c;display:flex;align-items:center;gap:6px}'
    + '.y27d-wrap .y27d-b h4 span{font-weight:700;font-size:10.5px;color:#8a6a2f;background:#f3e6cd;border-radius:9px;padding:1px 7px}'
    + '.y27d-note{margin:0 0 7px;font-size:12px;line-height:1.55;color:#5c473b}'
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
  function quieterCalendarMonths() {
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
  function longestPeriods(model) {
    var ps = (model.periods || []).filter(function(p){return Number.isFinite(p.s) && Number.isFinite(p.e) && p.e > p.s;});
    ps = ps.sort(function(a,b){return (b.e-b.s)-(a.e-a.s)||a.s-b.s;}).slice(0,3).sort(function(a,b){return a.s-b.s;});
    return ps.map(function(p){return {a:fmt(p.s)+' – '+fmt(p.e-1),b:(window.AqVedic && window.AqVedic.T && window.AqVedic.T.LORDS[p.lord]) || PN[p.lord] || ''};});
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
    var months = quieterCalendarMonths(), times = longestPeriods(model), pers = periodsBox(model);
    var h = '';
    if (months.length) h += box('شهور أهدأ في التقويم العام', months.length, '<p class="y27d-note">بحسب تراجع عطارد والكسوف والخسوف فقط، لا بحسب خريطة ميلادك.</p><div class="y27d-ch">' + months.map(function (m) { return '<b>' + m + '</b>'; }).join('') + '</div>');
    if (times.length) h += box('أطول الفترات الصغرى في خريطتك', times.length, '<p class="y27d-note">مرتبة بعد اختيارها بحسب طولها في ٢٠٢٧، لا باعتبارها الأفضل.</p><div class="y27d-r">' + times.map(function (r) { return '<i><span>' + r.a + '</span><em>' + esc(r.b) + '</em></i>'; }).join('') + '</div>');
    if (pers.length) h += box('فترات السنة', pers.length, '<div class="y27d-r">' + pers.map(function (r) { return '<i><span>' + r.a + '</span><em>' + esc(r.b) + '</em></i>'; }).join('') + '</div>');
    if (!h) return;
    h += '<div class="y27d-more"><button type="button" class="y27d-btn" id="y27d-more">تفاصيل أكثر ←</button></div>';
    var w = document.createElement('div'); w.id = 'y27-detail-boxes'; w.className = 'y27d-wrap'; w.innerHTML = h;
    host.parentNode.insertBefore(w, host.nextSibling);
    document.getElementById('y27d-more').onclick = function () { openPage('تفاصيل خريطتك'); };
  }
  window.AqYear2027Detail = { mount: mount };
})();
