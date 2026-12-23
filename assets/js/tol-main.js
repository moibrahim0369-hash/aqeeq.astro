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
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" class="aq-tol-tree" viewBox="0 0 550 925" width="100%" role="img" aria-label="شجرة الحياة الفلكية: الدوائر العشر والمعرفة الخفية ومساراتها" font-family="Cairo, Tahoma, Arial, sans-serif" style="display:block;max-width:590px;height:auto;margin:0 auto">'+
    '<defs><linearGradient id="tol-paper" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffefa"/><stop offset="1" stop-color="#f8f3e9"/></linearGradient><linearGradient id="tol-glass" x1="0" y1="0" x2="0.75" y2="1"><stop stop-color="#ffffff"/><stop offset=".58" stop-color="#fffdf8"/><stop offset="1" stop-color="#f0e9db"/></linearGradient><linearGradient id="tol-solar" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff5d8"/><stop offset="1" stop-color="#dfbd75"/></linearGradient></defs>'+
    '<rect x="4" y="4" width="542" height="917" rx="22" fill="url(#tol-paper)" stroke="#e2d3b5"/>'+
    '<g fill="none" stroke="#c8ad75" stroke-opacity=".24"><rect x="15" y="15" width="520" height="895" rx="15"/><path d="M89 45V885M275 45V885M461 45V885" stroke-dasharray="2 7"/><circle cx="275" cy="464" r="202"/><circle cx="275" cy="464" r="220" stroke-dasharray="1 7"/></g>'+
    '<g text-anchor="middle" fill="#786646" font-size="15" font-weight="700"><text x="89" y="35" direction="rtl">الصرامة</text><text x="275" y="35" direction="rtl">التوازن</text><text x="461" y="35" direction="rtl">الرحمة</text></g>'+
    '<g stroke="#c0a068" stroke-width="2" stroke-linecap="round" fill="none">';
  var sunPath=T.path[r.seph.tiphareth.sign].p, ascPath=T.path[r.seph.malkuth.sign].p;
  paths.forEach(function (e) { var a=pos[e[0]], b=pos[e[1]], hi=e[2]===sunPath||e[2]===ascPath; svg += '<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" data-path="'+e[0]+'-'+e[1]+'"'+(hi?' stroke="#862946" stroke-width="3"':'')+'/>'; });
  svg += '</g>';
  var elements={Air:'M-8 6L0-7 8 6ZM-5 1H5',Water:'M-8-6L0 7 8-6Z',Fire:'M-8 6L0-7 8 6Z',Earth:'M-8-6L0 7 8-6ZM-5-1H5'};
  var pathNames={Air:'الهواء',Water:'الماء',Fire:'النار',Earth:'الأرض / زحل',Mercury:'عطارد',Moon:'القمر',Venus:'الزهرة',Jupiter:'المشتري',Mars:'المريخ',Sun:'الشمس'};
  paths.forEach(function(e){
    var n=e[2],sym=e[3],x=e[4],y=e[5],hi=n===sunPath||n===ascPath,c=hi?'#792941':'#79623c';
    svg+='<g data-tree-path="'+n+'"><title>'+esc('الطريق '+n+' · '+(typeof sym==='number'?SG[sym]:pathNames[sym])+(n===sunPath?' · طريق الشمس':'')+(n===ascPath?' · طريق الطالع':''))+'</title>'+
      '<circle cx="'+x+'" cy="'+y+'" r="16.5" fill="'+(hi?'#792941':'#fffefa')+'" stroke="'+(hi?'#b68c46':'#c6aa73')+'" stroke-width="'+(hi?2.5:1.2)+'"/>'+
      (typeof sym==='number'||elements[sym]?'<path d="'+(typeof sym==='number'?zodiac[sym]:elements[sym])+'" transform="translate('+x+' '+(y-3)+') scale(.83)" fill="none" stroke="'+(hi?'#fff':c)+'" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>':'<text x="'+x+'" y="'+(y+2)+'" text-anchor="middle" font-size="17" font-family="DejaVu Sans, Segoe UI Symbol, sans-serif" fill="'+(hi?'#fff':c)+'">'+glyph[sym]+'</text>')+
      '<text x="'+x+'" y="'+(y+12)+'" text-anchor="middle" font-size="9.5" font-weight="800" fill="'+(hi?'#fff':c)+'">'+n+'</text></g>';
  });
  r.order.forEach(function (k) {
    var s=r.seph[k], p=pos[k], x=p[0], y=p[1], special=k==='daat', solar=k==='tiphareth', radius=special?34:solar?53:49, color=tones[k];
    var label=T.seph[k], sign=SG[s.sign], degree=Math.floor(s.deg)+'°';
    svg += '<g data-seph="'+k+'"><title>'+esc(label.n+' · '+label.mean+' · '+label.pl+' · '+sign+' '+degree)+'</title>'+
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
  var sec = function (h, t) { return '<h6 class="aqm-g-h2">' + h + '</h6><p class="aqm-g-p">' + t + '</p>'; };
  items.push({ id: 'tol-acc-pillar', ic: n++, title: P[r.dominantPillar].n + ' هو الأقوى عندك', sub: 'أعمدة الشجرة', badges: [], body: '<p class="aqm-g-p">' + P[r.dominantPillar].t + '</p>' + (window.AQ_TREEX && AQ_TREEX.pillar2 ? '<p class="aqm-g-p">' + AQ_TREEX.pillar2[r.dominantPillar] + '</p>' : '') });
  r.order.forEach(function (k) {
    var s = r.seph[k], x = T.seph[k], dx = window.AQ_TREEX && AQ_TREEX.seph ? AQ_TREEX.seph[k] : null;
    var body = '<p class="aqm-g-p">' + x.t + '</p><p class="aqm-g-p">' + T.sign[k][s.sign] + '</p><p class="aqm-g-p">' + T.dignity[s.dig] + '</p>' +
      (dx ? sec('مشهد من يومك', dx.sc) + sec('كيف تستثمر هذه الدائرة', dx.use) + sec('ما تتجنبه', dx.av) : '');
    items.push({ id: 'tol-acc-' + k, ic: n++, title: x.n, sub: x.mean + ' · ' + x.pl, badges: [{ n: Math.floor(s.deg) + '°', l: SG[s.sign] }], body: body });
  });
  var sp = T.path[r.seph.tiphareth.sign], ap = T.path[r.seph.malkuth.sign];
  items.push({ id: 'tol-acc-sunpath', ic: n++, title: 'طريق الشمس: ' + sp.l, sub: 'الطريق ' + sp.p, badges: [], body: '<p class="aqm-g-p">' + sp.t + '</p>' });
  items.push({ id: 'tol-acc-ascpath', ic: n++, title: 'طريق الطالع: ' + ap.l, sub: 'الطريق ' + ap.p, badges: [], body: '<p class="aqm-g-p">' + ap.t + '</p>' });
  var sm = function (k, lab) { var s = r.seph[k], x = T.seph[k]; return { num: Math.floor(s.deg) + '°', label: lab, name: SG[s.sign], arch: x.n }; };
  return AQMX.result({ kicker: 'شجرة الحياة · كواكبك على الدوائر', name: name || 'شجرتك', pills: dv ? ['الميلاد: ' + dv] : [], summary: [sm('tiphareth', 'الشمس'), sm('yesod', 'القمر'), sm('malkuth', 'الطالع')], items: items, canvas: '<p class="aqm-g-p">الدوائر الكبيرة تعرض مواضع كواكبك والطالع. الدوائر الصغيرة هي الطرق التقليدية (11–32)، والعنابي يميز طريق الشمس والطالع في خريطتك.</p>' + svg });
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
