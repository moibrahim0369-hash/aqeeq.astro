/* AQEEQ ASTRO · شجرة الحياة — section mount, form (natal-chart template), render.
 * Loads tol-engine/texts/deep + gk-engine (for planet longitudes). Read-only reuse: window.Astro.localToUtcMs, AqeeqChartContext, __aqCITIES. */
(function () {
'use strict';
var ID = 'tol';
var DEPS = ['mx-kit.js', 'gk-engine.js', 'tol-engine.js', 'tol-texts-1.js', 'tol-texts-2.js', 'tol-deep.js'];
function $(i) { return document.getElementById(i); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function loadJs(list, done) {
  var i = 0;
  (function next() {
    if (i >= list.length) return done();
    var s = document.createElement('script');
    s.src = 'assets/js/' + list[i++] + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
    s.onload = next; s.onerror = next;
    document.head.appendChild(s);
  })();
}
function ensureCss() {
  if (!document.getElementById('tol-premium-ui')) { var style=document.createElement('style');style.id='tol-premium-ui';style.textContent="html body #tol#tol #tol-out .aqm-canvas-wrap {background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;}\nhtml body #tol#tol #tol-out .aqm-canvas-wrap > p {display:block!important;background:transparent!important;padding:0 8px!important;margin:0 0 10px!important;font:600 clamp(.87rem,3.2vw,1rem)/1.65 Cairo,sans-serif!important;text-align:center!important;color:#695b4d!important}\nhtml body #tol#tol #tol-out .aqm-accordion-container[data-tol-organized] {display:grid!important;gap:12px!important;padding:0!important}\nhtml body #tol#tol #tol-out .tol-group-title {font:800 clamp(1.15rem,4.5vw,1.5rem)/1.5 Cairo,sans-serif!important;color:#293d30!important;margin:16px 2px 0!important;padding:0 0 7px!important;border-bottom:1px solid #d4bc8d!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-item {background:#fff!important;border:1px solid #c7a56d!important;border-radius:16px!important;box-shadow:0 3px 9px #4834210a!important;margin:0!important;padding:0!important;overflow:hidden!important;min-width:0!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-header {grid-template-columns:36px minmax(0,1fr) max-content!important;grid-template-rows:auto auto!important;display:grid!important;gap:6px 8px!important;padding:12px 10px!important;background:white!important;min-height:86px!important;box-shadow:none!important;transform:none!important;transition:none!important;align-items:center!important;width:100%!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-header-left {display:contents!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-icon {grid-area:1/1/3/2!important;width:34px!important;height:34px!important;min-width:34px!important;display:grid!important;place-items:center!important;border:1px solid #ddc69e!important;border-radius:50%!important;background:#fff!important;color:#602238!important;box-shadow:none!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-title-group {grid-area:1/2!important;min-width:0!important;display:block!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-title {font:800 clamp(.98rem,4.05vw,1.22rem)/1.5 Cairo,sans-serif!important;color:#602238!important;-webkit-text-fill-color:#602238!important;white-space:normal!important;overflow:visible!important;text-align:start!important;margin:0!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-subtitle {display:block!important;font:600 clamp(.76rem,3.05vw,.9rem)/1.55 Cairo,sans-serif!important;color:#68594f!important;white-space:normal!important;margin:3px 0 0!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-badges {grid-area:2/2!important;display:flex!important;flex-wrap:wrap!important;gap:4px!important;margin:0!important;align-items:center!important;justify-content:flex-start!important;min-width:0!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-badge-arcana {min-width:0!important;padding:2px 6px!important;font:750 .72rem/1.5 Cairo,sans-serif!important;display:inline-flex!important;gap:3px!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-chevron {display:none!important}\nhtml body #tol#tol #tol-out .tol-detail-cue {grid-area:1/3/3/4!important;display:flex;flex-direction:column;align-items:center;gap:5px;white-space:nowrap;padding:7px 6px;border:1px solid #cfb17e;border-radius:10px;background:#fcf8ef;color:#602238;font:750 clamp(.65rem,2.6vw,.85rem)/1.4 Cairo,sans-serif}\nhtml body #tol#tol #tol-out .tol-detail-cue i {width:7px;height:7px;border:solid currentColor;border-width:0 1.8px 1.8px 0;transform:rotate(45deg)}\nhtml body #tol#tol #tol-out .open .tol-detail-cue i {transform:rotate(225deg)}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-item > .aqm-acc-body {display:none!important}\nhtml body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-item.open > .aqm-acc-body {display:block!important;position:static!important;max-height:none!important;height:auto!important;overflow:visible!important;opacity:1!important;transform:none!important;animation:none!important;padding:14px 12px!important;border-top:1px solid #e6d9c4!important;background:#fff!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-body :is(.aqm-content-grid,.aqm-slot) {display:block!important;min-width:0!important;max-height:none!important;overflow:visible!important;background:#fff!important;box-shadow:none!important;border:none!important;padding:0!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-g-h2 {font:800 clamp(1rem,4.2vw,1.22rem)/1.65 Cairo,sans-serif!important;color:#602238!important;margin:18px 0 8px!important}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-g-p {font:550 clamp(.97rem,4vw,1.12rem)/1.9 Cairo,sans-serif!important;color:#35261f!important;margin:0 0 12px!important;text-align:start!important}\nhtml body #tol#tol #tol-out .tol-close-detail {display:block!important;background:#f8f3e8!important;border:1px solid #d2b681!important;color:#602238!important;border-radius:10px!important;font:750 .9rem/1.5 Cairo,sans-serif!important;padding:9px 15px!important;margin:14px auto 0!important;cursor:pointer}\nhtml body #tol#tol #tol-out .tol-path-list {list-style:none!important;padding:0!important;display:grid;gap:6px;margin:12px 0!important}\nhtml body #tol#tol #tol-out .tol-path-row {display:flex;align-items:center;gap:10px;background:#fffdf8;border:1px solid #e1d2b4;border-radius:10px;padding:10px 8px;color:#392b2c;font:650 .92rem/1.5 Cairo,sans-serif}\nhtml body #tol#tol #tol-out .tol-path-row.is-personal {background:#f9eff2;border-color:#ab7485}\nhtml body #tol#tol #tol-out .tol-path-number {flex:0 0 34px;height:34px;display:grid;place-items:center;border:1px solid #c9a56b;border-radius:50%;color:#602238;background:#fff}\nhtml body #tol#tol #tol-out .tol-path-row span {min-width:0}\nhtml body #tol#tol #tol-out .tol-path-row small {display:block;color:#665347;font-weight:550;margin-top:3px}\n@media(max-width:360px){html body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-header {grid-template-columns:30px minmax(0,1fr) max-content!important;padding:10px 7px!important;gap:5px!important}html body #tol#tol#tol#tol#tol#tol #tol-out [data-tol-organized] .aqm-acc-icon {width:28px!important;height:28px!important;min-width:28px!important}}\n\nhtml body #tol#tol #tol-out svg.aq-tol-tree :is(g[data-seph],g[data-tree-path]){cursor:pointer;outline:none;touch-action:manipulation}\nhtml body #tol#tol #tol-out svg.aq-tol-tree :is(g[data-seph],g[data-tree-path]):is(:focus-visible,[data-tol-selected])>circle:first-of-type{stroke:#792941;stroke-width:3.2}\nhtml body #tol#tol #tol-out [data-tol-organized] .aqm-acc-header,html body #tol#tol #tol-out .tol-path-row summary {scroll-margin-top:155px!important}\nhtml body #tol#tol #tol-out .tol-path-row {display:block;padding:0!important;overflow:hidden}\nhtml body #tol#tol #tol-out .tol-path-row summary{display:flex;align-items:center;gap:10px;cursor:pointer;list-style:none;padding:10px 8px}\nhtml body #tol#tol #tol-out .tol-path-row summary::-webkit-details-marker{display:none}\nhtml body #tol#tol #tol-out .tol-path-row summary>i{font-style:normal;margin-inline-start:auto;color:#602238}\nhtml body #tol#tol #tol-out .tol-path-row[open] summary>i{transform:rotate(180deg)}\nhtml body #tol#tol #tol-out .tol-path-body{background:#fff;border-top:1px solid #e4d7bb;padding:10px 12px}\nhtml body #tol#tol #tol-out .tol-path-body p{font:550 .93rem/1.75 Cairo,sans-serif;color:#372b27;margin:0 0 5px}\n\nhtml body #tol#tol #tol-out svg.aq-tol-tree [data-tol-pillar],html body #tol#tol #tol-out svg.aq-tol-tree [data-tol-route]{cursor:pointer;outline:none}\nhtml body #tol#tol #tol-out svg.aq-tol-tree [data-tol-pillar]:focus-visible{text-decoration:underline}\n";document.head.appendChild(style); }

  if (!document.querySelector('link[href*="assets/css/mx-clone.css"]')) {
    var m = document.createElement('link'); m.rel = 'stylesheet'; m.href = 'assets/css/mx-clone.css' + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
    document.head.appendChild(m);
  }
  if (document.querySelector('link[href*="assets/css/tol.css"]')) return;
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/css/tol.css' + (window.AQ_RELEASE ? '?v=' + window.AQ_RELEASE : '');
  document.head.appendChild(l);
}
function offMin(tz, ms) {
  var p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000) / 60000;
}
function toUtc(y, m, d, h, mi, tz) {
  if (window.Astro && Astro.localToUtcMs) return Astro.localToUtcMs(y, m, d, h, mi, tz);
  var g = Date.UTC(y, m - 1, d, h, mi), o = offMin(tz, g), u = g - o * 60000, o2 = offMin(tz, u);
  if (o2 !== o) u = g - o2 * 60000;
  return u;
}
function ensureSection() {
  var s = $(ID);
  if (!s) {
    s = document.createElement('section');
    s.className = 'sec alt mxp'; s.id = ID;
    var f = document.querySelector('body>footer');
    if (f) f.parentNode.insertBefore(s, f); else document.body.appendChild(s);
  }
  if (!s.dataset.tolMounted) {
    s.dataset.tolMounted = '1';
    s.insertAdjacentHTML('afterbegin', AQMX.section('tol', { title: 'شجرة الحياة', sub: 'أين يقف كل كوكب من كواكبك على شجرة الحياة، وأي أعمدتها يثقل؟', btn: 'ارسم شجرتك' }));
  }
  return s;
}
function fillCities() {
  var sel = $('tol-f-city'); if (!sel || sel.options.length) return;
  var html = '';
  try { if (window.AqeeqChartContext && AqeeqChartContext.cityOptionsHTML) html = AqeeqChartContext.cityOptionsHTML(); } catch (e) {}
  if (html) { sel.innerHTML = html; return; }
  var C = (window.__aqCITIES ? window.__aqCITIES() : []) || [];
  sel.innerHTML = C.map(function (c, i) { return '<option value="' + i + '">' + esc(c.n) + '</option>'; }).join('');
}
function cityByIdx(i) {
  var C = (window.__aqCITIES ? window.__aqCITIES() : []) || [];
  return C[+i];
}
function wireSearch() {
  var q = $('tol-f-city-search'), sel = $('tol-f-city');
  if (!q || !sel) return;
  q.addEventListener('input', function () {
    var v = q.value.trim().toLocaleLowerCase('ar'), first = -1;
    for (var i = 0; i < sel.options.length; i++) {
      var op = sel.options[i], ok = !v || op.textContent.toLocaleLowerCase('ar').indexOf(v) >= 0;
      op.hidden = !ok; if (ok && first < 0) first = i;
    }
    if (v && first >= 0) sel.value = sel.options[first].value;
  });
}
function prefill() {
  var p = null;
  try { p = JSON.parse(localStorage.getItem('aqeeq_profile_cache_v1') || 'null'); } catch (e) {}
  if (!p || !p.date || !p.city) { try { p = JSON.parse(localStorage.getItem('aq-last-birth-v1') || 'null'); } catch (e) {} }
  if (!p || !p.date) return;
  if (p.name) $('tol-f-name').value = p.name;
  if (p.gender) $('tol-f-gender').value = p.gender;
  $('tol-f-date').value = p.date;
  if (p.time && !p.noTime) $('tol-f-time').value = p.time; else $('tol-f-unknown').checked = true;
  var sel = $('tol-f-city');
  for (var i = 0; i < sel.options.length; i++) if (sel.options[i].textContent.trim() === String(p.city).trim()) { sel.value = sel.options[i].value; break; }
}
function saveBirth(o) {
  try {
    if (window.AqSession && AqSession.known && !AqSession.user) return;
    localStorage.setItem('aq-last-birth-v1', JSON.stringify(o));
  } catch (e) {}
}
var SG = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
function trHTML(r, name, dv) {
  var T = AQ_TREE;
  // Vector artwork only: preserve the engine's eleven placements and twenty-two paths.
  var pos = { kether:[275,97], chokmah:[461,224], binah:[89,224], daat:[275,296], chesed:[461,379], geburah:[89,379], tiphareth:[275,464], netzach:[461,565], hod:[89,565], yesod:[275,675], malkuth:[275,837] };
  // Golden Dawn / Liber 777 traditional path indices; these are static
  // correspondences, not additional personal calculations. T.path determines
  // which two paths belong to the calculated Sun and Ascendant.
  var paths = [
    ['kether','chokmah',11,'Air',368,160],['kether','binah',12,'Mercury',182,160],['kether','tiphareth',13,'Moon',275,185],['chokmah','binah',14,'Venus',275,224],
    ['chokmah','tiphareth',15,0,368,344],['chokmah','chesed',16,1,461,307],['binah','tiphareth',17,2,182,344],['binah','geburah',18,3,89,307],
    ['chesed','geburah',19,4,275,379],['chesed','tiphareth',20,5,368,421.5],['chesed','netzach',21,'Jupiter',461,478],['geburah','tiphareth',22,6,182,421.5],
    ['geburah','hod',23,'Water',89,478],['tiphareth','netzach',24,7,368,514.5],['tiphareth','yesod',25,8,275,604],['tiphareth','hod',26,9,182,514.5],
    ['netzach','hod',27,'Mars',275,565],['netzach','yesod',28,10,368,620],['netzach','malkuth',29,11,391,667],['hod','yesod',30,'Sun',182,620],['hod','malkuth',31,'Fire',159,667],['yesod','malkuth',32,'Earth',275,764]
  ];
  var glyph = {Neptune:'♆',Uranus:'♅',Saturn:'♄',Pluto:'♇',Jupiter:'♃',Mars:'♂',Sun:'☉',Venus:'♀',Mercury:'☿',Moon:'☽',Asc:'⊕'};
  // Small zodiac glyphs are drawn as paths so exported PNGs do not depend on emoji fonts.
  var zodiac = ['M0 7V-1C-2-9-10-8-7-1M0-1C2-9 10-8 7-1','M-7-8Q0 2 7-8M0-2A5 5 0 1 0 0 8A5 5 0 1 0 0-2','M-6-8Q0-4 6-8M-6 8Q0 4 6 8M-3-6V6M3-6V6','M-7-2C-7-10 6-9 6-4M-7-2A3 3 0 1 0-1-2A3 3 0 1 0-7-2M7 2C7 10-6 9-6 4M7 2A3 3 0 1 0 1 2A3 3 0 1 0 7 2','M-8 1A3 3 0 1 0-2 1A3 3 0 1 0-8 1M-2 1C-1-9 9-10 5-1L2 5Q2 10 8 6','M-8 6V-5Q-5-10-2-5V5M-2-5Q1-10 4-5V5M4-4Q11-5 7 3L1 8','M-8 6H8M-8 1H-4A4 4 0 1 1 4 1H8','M-8 6V-5Q-5-10-2-5V5M-2-5Q1-10 4-5V3Q4 8 9 6M6 3L9 6 6 9','M-7 7L7-7M0-7H7V0M-5-1L1 5','M-8-6L-3 5L1-6Q3-10 5-5L4 2Q9-2 9 4Q9 10 4 8L1 5','M-9-2L-4-6 0-2 4-6 9-2M-9 5L-4 1 0 5 4 1 9 5','M-6-8Q2 0-6 8M6-8Q-2 0 6 8M-9 0H9'];
  var tones = {kether:'#806b91',chokmah:'#507e81',binah:'#75566f',daat:'#6a4058',chesed:'#345f70',geburah:'#943d47',tiphareth:'#ad7c2c',netzach:'#51775c',hod:'#a36545',yesod:'#657c97',malkuth:'#786a51'};
  var ink = {strong:'#a77a32',mid:'#bfa16b',weak:'#a26c7c'};
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" class="aq-tol-tree" viewBox="0 0 550 925" width="100%" role="group" aria-label="شجرة الحياة الفلكية التفاعلية: الدوائر العشر والمعرفة الخفية ومساراتها" data-tol-sun-path="'+T.path[r.seph.tiphareth.sign].p+'" data-tol-asc-path="'+T.path[r.seph.malkuth.sign].p+'" data-tol-dominant="'+esc(T.pillar[r.dominantPillar].n)+'" font-family="Cairo, Tahoma, Arial, sans-serif" style="display:block;max-width:590px;height:auto;margin:0 auto">'+
    '<defs><pattern id="tol-grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#c2a36b" stroke-width=".8" stroke-opacity=".28"/><circle cx="0" cy="0" r="1.35" fill="#c2a36b" fill-opacity=".27"/></pattern><linearGradient id="tol-paper" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffefa"/><stop offset="1" stop-color="#f8f3e9"/></linearGradient><linearGradient id="tol-glass" x1="0" y1="0" x2="0.75" y2="1"><stop stop-color="#ffffff"/><stop offset=".58" stop-color="#fffdf8"/><stop offset="1" stop-color="#f0e9db"/></linearGradient><linearGradient id="tol-solar" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff5d8"/><stop offset="1" stop-color="#dfbd75"/></linearGradient></defs>'+
    '<rect x="4" y="4" width="542" height="917" rx="22" fill="url(#tol-paper)" stroke="#e2d3b5"/>'+
    '<rect x="15" y="15" width="520" height="895" rx="15" fill="url(#tol-grid)"/>'+ 
    '<g fill="none" stroke="#c8ad75" stroke-opacity=".24"><rect x="15" y="15" width="520" height="895" rx="15"/><path d="M89 45V885M275 45V885M461 45V885" stroke-dasharray="2 7"/><circle cx="275" cy="464" r="202"/><circle cx="275" cy="464" r="220" stroke-dasharray="1 7"/></g>'+
    '<g text-anchor="middle" fill="#786646" font-size="15" font-weight="700"><text x="89" y="35" direction="rtl" data-tol-pillar="severity" role="button" tabindex="0" aria-label="عرض عمود الصرامة">الصرامة</text><text x="275" y="35" direction="rtl" data-tol-pillar="balance" role="button" tabindex="0" aria-label="عرض العمود الأوسط">التوازن</text><text x="461" y="35" direction="rtl" data-tol-pillar="mercy" role="button" tabindex="0" aria-label="عرض عمود الرحمة">الرحمة</text></g>'+
    '<g stroke="#c0a068" stroke-width="2" stroke-linecap="round" fill="none">';
  var sunPath=T.path[r.seph.tiphareth.sign].p, ascPath=T.path[r.seph.malkuth.sign].p;
  paths.forEach(function (e) { var a=pos[e[0]], b=pos[e[1]], hi=e[2]===sunPath||e[2]===ascPath; svg += '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" data-path="'+e[0]+'-'+e[1]+'"'+(hi?' stroke="#862946" stroke-width="3"':'')+'/>'; });
  svg += '</g>';
  svg+='<g fill="none" stroke="transparent" stroke-width="12">';
  paths.forEach(function(e){var a=pos[e[0]],b=pos[e[1]];svg+='<line data-tol-route="'+e[2]+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" pointer-events="stroke"/>';});svg+='</g>';
  var elements={Air:'M-8 6L0-7 8 6ZM-5 1H5',Water:'M-8-6L0 7 8-6Z',Fire:'M-8 6L0-7 8 6Z',Earth:'M-8-6L0 7 8-6ZM-5-1H5'};
  var pathNames={Air:'الهواء',Water:'الماء',Fire:'النار',Earth:'الأرض / زحل',Mercury:'عطارد',Moon:'القمر',Venus:'الزهرة',Jupiter:'المشتري',Mars:'المريخ',Sun:'الشمس'};
  paths.forEach(function(e){
    var n=e[2],sym=e[3],x=e[4],y=e[5],hi=n===sunPath||n===ascPath,c=hi?'#792941':'#79623c';
    svg+='<g data-tree-path="'+n+'" role="button" tabindex="0" aria-label="'+esc('عرض الطريق '+n+' · '+(typeof sym==='number'?SG[sym]:pathNames[sym]))+'" aria-controls="tol-acc-allpaths-b"><title>'+esc('الطريق '+n+' · '+(typeof sym==='number'?SG[sym]:pathNames[sym])+(n===sunPath?' · طريق الشمس':'')+(n===ascPath?' · طريق الطالع':''))+'</title>'+
      '<circle cx="'+x+'" cy="'+y+'" r="16.5" fill="'+(hi?'#792941':'#fffefa')+'" stroke="'+(hi?'#b68c46':'#c6aa73')+'" stroke-width="'+(hi?2.5:1.2)+'"/>'+
      (typeof sym==='number'||elements[sym]?'<path d="'+(typeof sym==='number'?zodiac[sym]:elements[sym])+'" transform="translate('+x+' '+(y-3)+') scale(.83)" fill="none" stroke="'+(hi?'#fff':c)+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>':'<text x="'+x+'" y="'+(y+2)+'" text-anchor="middle" font-size="17" font-family="DejaVu Sans, Segoe UI Symbol, sans-serif" fill="'+(hi?'#fff':c)+'">'+glyph[sym]+'</text>')+
      '<text x="'+x+'" y="'+(y+12)+'" text-anchor="middle" font-size="9.5" font-weight="800" fill="'+(hi?'#fff':c)+'">'+n+'</text></g>';
  });
  r.order.forEach(function (k) {
    var s=r.seph[k], p=pos[k], x=p[0], y=p[1], special=k==='daat', solar=k==='tiphareth', radius=special?34:solar?53:49, color=tones[k];
    var label=T.seph[k], sign=SG[s.sign], degree=Math.floor(s.deg)+'°';
    svg += '<g data-seph="'+k+'" data-tol-position="'+esc(sign+' '+degree)+'" role="button" tabindex="0" aria-label="'+esc('عرض تفاصيل '+label.n+' · '+label.pl+' · '+sign+' '+degree)+'" aria-controls="tol-acc-'+k+'-b"><title>'+esc(label.n+' · '+label.mean+' · '+label.pl+' · '+sign+' '+degree)+'</title>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+(radius+5)+'" fill="#fffdfa" stroke="'+ink[s.dig]+'" stroke-width="'+(s.dig==='strong'?2.6:1.35)+'"'+(special?' stroke-dasharray="3 4"':'')+'/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="'+(solar?'url(#tol-solar)':'url(#tol-glass)')+'" stroke="'+color+'" stroke-width="1.65"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="'+(radius-2)+'" fill="'+color+'" fill-opacity=".10"/>'+
      '<circle cx="'+x+'" cy="'+(y-17)+'" r="'+(special?13:20)+'" fill="'+color+'" fill-opacity="'+(solar?'.18':'.12')+'"/>'+
      '<text x="'+x+'" y="'+(y-7)+'" text-anchor="middle" font-size="'+(special?20:29)+'" font-family="DejaVu Sans, Segoe UI Symbol, Arial Unicode MS, sans-serif" fill="'+color+'" font-weight="600">'+glyph[s.body]+'</text>'+
      '<text x="'+x+'" y="'+(y+11)+'" text-anchor="middle" direction="rtl" unicode-bidi="plaintext" font-size="'+(special?14:17)+'" font-weight="800" fill="#392b2c">'+esc(label.n)+'</text>'+
      '<text x="'+x+'" y="'+(y+(special?23:31))+'" text-anchor="middle" font-size="'+(special?10:13)+'" font-weight="600" fill="#6b233d" direction="rtl">'+esc(label.pl==='الأرض (الطالع)'?'الطالع':label.pl)+'</text>'+
      '<rect x="'+(x-49)+'" y="'+(y+radius-8)+'" width="98" height="25" rx="12.5" fill="#fff" stroke="#cab184" stroke-width="1"/>'+
      '<path d="'+zodiac[s.sign]+'" transform="translate('+(x-35)+' '+(y+radius+4)+') scale(.78)" stroke="'+color+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'+
      '<text x="'+(x+1)+'" y="'+(y+radius+9)+'" font-size="12.5" text-anchor="middle" direction="rtl" fill="#392b2c" font-weight="700">'+esc(sign)+'</text>'+
      '<text x="'+(x+35)+'" y="'+(y+radius+9)+'" font-size="12" text-anchor="middle" direction="ltr" fill="#6b233d" font-weight="700">'+degree+'</text></g>';
  });
  svg += '<text x="275" y="916" text-anchor="middle" fill="#9b8152" font-size="10.5" letter-spacing="1.2" font-weight="600">AQEEQ ASTRO</text></svg>';
  var P = T.pillar, items = [], n = 0;
  var sec = function (h, t) { return '<h6 class="aqm-g-h2">' + esc(h) + '</h6><p class="aqm-g-p">' + t + '</p>'; };
  var cols = ['severity','balance','mercy'];
  var pillarBody = cols.map(function(k) {
    var mark = k===r.dominantPillar?' · العمود الغالب':'';
    return sec(P[k].n+' · '+r.pillars[k]+mark, P[k].t) +
      (window.AQ_TREEX && AQ_TREEX.pillar2 && AQ_TREEX.pillar2[k] ? '<p class="aqm-g-p">'+AQ_TREEX.pillar2[k]+'</p>' : '');
  }).join('');
  items.push({ id:'tol-acc-pillar', ic:n++, title:'أعمدة شجرة الحياة الثلاثة', sub:P[r.dominantPillar].n+' هو الأقوى عندك', badges:cols.map(function(k){return {n:r.pillars[k],l:P[k].n};}), body:pillarBody });
  var ranks={kether:1,chokmah:2,binah:3,chesed:4,geburah:5,tiphareth:6,netzach:7,hod:8,yesod:9,malkuth:10};
  var energy={strong:'قوة',weak:'تحدٍّ',mid:'محايدة'};
  r.order.forEach(function (k) {
    var s = r.seph[k], x = T.seph[k], dx = window.AQ_TREEX && AQ_TREEX.seph ? AQ_TREEX.seph[k] : null;
    var body = sec('معنى الدائرة',x.t) + sec('موضع الكوكب في برجك',T.sign[k][s.sign]) + sec('حالة الطاقة',T.dignity[s.dig]) +
      (dx ? sec('مشهد من يومك', dx.sc) + sec('كيف تستثمر هذه الدائرة', dx.use) + sec('ما تتجنبه', dx.av) : '');
    items.push({ id:'tol-acc-'+k, ic:n++, title:(ranks[k]?ranks[k]+' · ':'')+x.n+' · '+x.mean, sub:x.pl+' · '+P[s.pillar].n, badges:[{n:Math.floor(s.deg)+'°',l:SG[s.sign]},{n:energy[s.dig],l:''}], body:body });
  });
  var sp=T.path[r.seph.tiphareth.sign], ap=T.path[r.seph.malkuth.sign];
  function pathInfo(p) { var e=paths.find(function(t){return t[2]===p.p;});return e?T.seph[e[0]].n+' ↔ '+T.seph[e[1]].n:''; }
  items.push({ id:'tol-acc-sunpath',ic:n++,title:'طريق الشمس · '+sp.p,sub:pathInfo(sp),badges:[{n:sp.l,l:SG[r.seph.tiphareth.sign]}],body:sec('دلالة طريق الشمس',sp.t) });
  items.push({ id:'tol-acc-ascpath',ic:n++,title:'طريق الطالع · '+ap.p,sub:pathInfo(ap),badges:[{n:ap.l,l:SG[r.seph.malkuth.sign]}],body:sec('دلالة طريق الطالع',ap.t) });
  var pathRows=paths.map(function(e){
    var p=e[2], sym=e[3], mark=(p===sunPath?' · طريق الشمس':'')+(p===ascPath?' · طريق الطالع':'');
    return '<li data-tol-path-row="'+p+'"><details class="tol-path-row'+(mark?' is-personal':'')+'"><summary><b class="tol-path-number">'+p+'</b><span><strong>'+esc(T.seph[e[0]].n+' ↔ '+T.seph[e[1]].n)+'</strong><small>'+esc(typeof sym==='number'?SG[sym]:pathNames[sym])+esc(mark)+'</small></span><i aria-hidden="true">⌄</i></summary><div class="tol-path-body"><p><b>من:</b> '+esc(T.seph[e[0]].n+' · '+T.seph[e[0]].mean)+'</p><p><b>إلى:</b> '+esc(T.seph[e[1]].n+' · '+T.seph[e[1]].mean)+'</p><p><b>رمز الطريق:</b> '+esc(typeof sym==='number'?SG[sym]:pathNames[sym])+'</p>'+(p===sunPath||p===ascPath?'<p><b>'+esc(mark.replace(/^ · /,''))+'</b></p>':'')+'</div></details></li>';
  }).join('');
  items.push({id:'tol-acc-allpaths',ic:n++,title:'الطرق الاثنان والعشرون',sub:'مواقع الطرق والرموز التقليدية · 11–32',badges:[{n:22,l:'طريقًا'}],body:'<p class="aqm-g-p">هذه مواضع الطرق التقليدية على الشجرة. الطريقان بالعنابي هما طريق الشمس وطريق الطالع في خريطتك.</p><ol class="tol-path-list">'+pathRows+'</ol>'});
  var sm = function (k, lab) { var s = r.seph[k], x = T.seph[k]; return { num: Math.floor(s.deg) + '°', label: lab, name: SG[s.sign], arch: x.n }; };
  return AQMX.result({ kicker: 'شجرة الحياة · كواكبك على الدوائر', name: name || 'شجرتك', pills: dv ? ['الميلاد: ' + dv] : [], summary: [sm('tiphareth', 'الشمس'), sm('yesod', 'القمر'), sm('malkuth', 'الطالع')], items: items, canvas: '<p class="aqm-g-p">اضغط على أي دائرة أو طريق لعرض تفاصيله. الدوائر الكبيرة تعرض كواكبك والطالع، والصغيرة هي الطرق التقليدية (11–32). العنابي يميز طريق الشمس والطالع.</p>' + svg });
}
function wireTreeResults(out) {
  var list=out.querySelector('.aqm-accordion-container'); if(!list)return;
  list.setAttribute('data-tol-organized','1');
  var zones=[['tol-acc-pillar','الأعمدة الثلاثة'],['tol-acc-kether','الدوائر العشر والمعرفة الخفية'],['tol-acc-sunpath','مساراتك الشخصية'],['tol-acc-allpaths','دليل طرق الشجرة']];
  zones.forEach(function(x){var card=out.querySelector('#'+x[0]);if(card){var h=document.createElement('h3');h.className='tol-group-title';h.textContent=x[1];card.before(h);}});
  list.querySelectorAll('.aqm-acc-item').forEach(function(card){
    var head=card.querySelector('.aqm-acc-header'),body=card.querySelector('.aqm-acc-body');
    if(!head||!body)return;
    card.classList.remove('open');card.dataset.tolOpen='0';head.setAttribute('aria-expanded','false');body.hidden=true;body.style.setProperty('display','none','important');
    var cue=document.createElement('span');cue.className='tol-detail-cue';cue.setAttribute('aria-hidden','true');cue.innerHTML='<span>عرض التفاصيل</span><i></i>';head.appendChild(cue);
    var button=document.createElement('button');button.type='button';button.className='tol-close-detail';button.textContent='إغلاق التفاصيل';body.appendChild(button);
    button.addEventListener('click',function(){if(card.dataset.tolOpen==='1')head.click();head.focus({preventScroll:true});head.scrollIntoView({block:'center',behavior:'smooth'});});
    head.addEventListener('click',function(e){e.preventDefault();e.stopImmediatePropagation();var on=card.dataset.tolOpen!=='1';card.dataset.tolOpen=on?'1':'0';card.classList.toggle('open',on);head.setAttribute('aria-expanded',String(on));body.hidden=!on;body.style.setProperty('display',on?'block':'none','important');body.style.setProperty('visibility',on?'visible':'hidden','important');cue.firstElementChild.textContent=on?'إغلاق التفاصيل':'عرض التفاصيل';},true);
  });
  var chart=out.querySelector('svg.aq-tol-tree');if(!chart)return;
  function openCard(id, focus) {
    var card=out.querySelector('#'+id);if(!card)return null;
    var h=card.querySelector('.aqm-acc-header');if(!h)return null;
    if(card.dataset.tolOpen!=='1')h.click();
    if(focus){h.focus({preventScroll:true});h.scrollIntoView({behavior:'smooth',block:'start'});}
    return card;
  }
  function selectTarget(target) {
    if(target.closest('[data-tol-pillar]')){openCard('tol-acc-pillar',true);return;}
    var link=target.closest('[data-tol-route]');
    var node=link?chart.querySelector('g[data-tree-path="'+link.dataset.tolRoute+'"]'):target.closest('g[data-seph],g[data-tree-path]');
    if(!node||!chart.contains(node))return;
    chart.querySelectorAll('[data-tol-selected]').forEach(function(g){g.removeAttribute('data-tol-selected');});
    node.setAttribute('data-tol-selected','1');
    var k=node.dataset.seph,p=node.dataset.treePath;
    if(k){openCard('tol-acc-'+k,true);return;}
    if(p){
      var personal=p===chart.dataset.tolSunPath||p===chart.dataset.tolAscPath;
      if(personal){
        if(p===chart.dataset.tolAscPath)openCard('tol-acc-ascpath',p!==chart.dataset.tolSunPath);
        if(p===chart.dataset.tolSunPath)openCard('tol-acc-sunpath',true);
      }else{
        var group=openCard('tol-acc-allpaths',false),row=group&&group.querySelector('[data-tol-path-row="'+p+'"] details');
        if(row){row.open=true;var summary=row.querySelector('summary');summary.focus({preventScroll:true});summary.scrollIntoView({behavior:'smooth',block:'start'});}
      }
    }
  }
  chart.addEventListener('click',function(e){selectTarget(e.target);});
  chart.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){if(e.target.closest('g[data-seph],g[data-tree-path],[data-tol-pillar]')){e.preventDefault();selectTarget(e.target);}}});
}
function err(m) { var e = $('tol-ferr'); e.textContent = m; e.hidden = !m; }
function showResult(on) {
  $('tol-form').style.display = on ? 'none' : '';
  var hd = document.querySelector('#tol .mxp-head'); if (hd) hd.style.display = on ? 'none' : '';
  var o = $('tol-out'); o.hidden = !on; o.setAttribute('data-mtab','read');
}
function submit(e) {
  e.preventDefault(); err('');
  var dv = $('tol-f-date').value;
  if (!dv) return err('اختر تاريخ الميلاد.');
  var d = dv.split('-').map(Number);
  if (!d[0] || d[0] < 1900 || d[0] > 2100) return err('السنة لازم تكون بين 1900 و 2100.');
  var unknown = $('tol-f-unknown').checked, tv = $('tol-f-time').value, hh = 12, mm = 0;
  if (!unknown && tv) { var t = tv.split(':').map(Number); hh = t[0]; mm = t[1]; }
  var c = cityByIdx($('tol-f-city').value);
  if (!c || !c.tz) return err('اختر مدينة الميلاد.');
  var ms = toUtc(d[0], d[1], d[2], hh, mm, c.tz);
  var L = {};
  ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'].forEach(function (b) { L[b] = AqeeqGeneKeys.lonOf(b, ms); });
  var asc = AqeeqTree.ascendant(ms, c.lat, c.lon, Astronomy);
  var r = AqeeqTree.compute(L, asc);
  $('tol-out').innerHTML = trHTML(r, $('tol-f-name').value, dv);
  wireTreeResults($('tol-out'));
  $('tol-out').querySelector('[data-mx-edit]').addEventListener('click', function () { showResult(false); });
  showResult(true);
  saveBirth({ date: dv, time: unknown ? '' : tv, noTime: unknown, city: c.n, name: $('tol-f-name').value || '', gender: $('tol-f-gender').value || '' });
  try { $('tol-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e2) {}
}
function route() {
  if ((location.hash || '') !== '#' + ID) return;
  var has = $('tol-out') && !$('tol-out').hidden && $('tol-out').innerHTML.trim();
  if (!has) showResult(false);
}
function init() {
  ensureCss();
  loadJs(DEPS, function () {
    ensureSection(); fillCities(); wireSearch(); prefill();
    $('tol-form').addEventListener('submit', submit);
    var readyButton = $('tol-form').querySelector('button[type=submit]');
    if (readyButton) { readyButton.disabled = false; readyButton.removeAttribute('aria-busy'); }
    $('tol-f-unknown').addEventListener('change', function () { $('tol-f-time').disabled = this.checked; if (this.checked) $('tol-f-time').value = ''; });
    window.addEventListener('hashchange', route);
    route();
  });
}
var booted = 0;
function boot() { if (booted) return; booted = 1; init(); }
function want() { return (location.hash || '').replace('#', '').split(/[/?]/)[0] === ID; }
if (want()) boot(); else {
  window.addEventListener('hashchange', function () { if (want()) boot(); });
  window.addEventListener('load', function () {
    setTimeout(function () {
      // The guide links to the tools; its readers do not need either engine in the background.
      if (location.hash !== '#individual') boot();
    }, 4000);
  });
}
})();
