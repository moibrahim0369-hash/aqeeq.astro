/* Home: glass signs banner (6s, swipe), chips moved under it, sky-now banner. Existing texts only:
   line = first sentence of AqLive.SIGNDAY[sign]; sky banner = moon row of the existing live sky card. */
(function () {
  'use strict';
  var NAMES = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var i = 0, box, timer, built = false, syncTimer;
  function first(t) { return String(t || '').split(/(?<=[.؟!۔])\s/)[0]; }
  function $(s, r) { return (r || document).querySelector(s); }
  function hide(e) { if (e) { e.classList.add('hsb-hidden'); e.style.setProperty('display', 'none', 'important'); } }
  function build() {
    var home = document.getElementById('home'), old = document.getElementById('sp-old-sky');
    var L = window.AqLive;
    if (!home || !old || !L || !L.SIGNDAY || L.SIGNDAY.length < 12) return false;
    box = document.createElement('section'); box.id = 'hsb';
    box.innerHTML = '<div class="hsb-glass"><div class="hsb-track"><div class="hsb-slide"><div class="hsb-tag"><i class="hsb-dot"></i><span>توقع يومك</span><b class="hsb-sign"></b></div><p class="hsb-line"></p></div></div><div class="hsb-dots">' + NAMES.map(function () { return '<i></i>'; }).join('') + '</div><a class="hsb-go" href="#signs">اعرف توقعات برجك</a></div>';
    home.insertBefore(box, old);
    var cat = $('.aqhc-catalog', home);
    if (cat) { var t = $('.aqhc-strip-title', cat); hide(t); box.after(cat); }
    var sky = document.createElement('section'); sky.id = 'hsk';
    sky.innerHTML = '<div class="hsk-glass"><div class="hsb-tag"><i class="hsb-dot"></i><span>السماء الآن</span></div><div class="hsk-slide"><div class="hsk-row"><b></b><small></small><em class="hsk-mv"><u></u><i></i></em></div><p class="hsk-line"></p></div><div class="hsk-dots"></div><a class="hsb-go" href="#sky">اعرف تأثير السماء عليك</a></div>';
    (cat || box).after(sky);
    hide(old); hide(document.getElementById('b3-zod'));
    show(0, 0); start(); swipe(); sync(); clearInterval(syncTimer); syncTimer = setInterval(sync, 20000); var gs = document.getElementById('hsk'); if (gs) { var g2 = gs.querySelector('.hsk-glass'), x1 = null; g2.addEventListener('pointerdown', function (e) { x1 = e.clientX; }); g2.addEventListener('pointerup', function (e) { if (x1 === null) return; var dx = e.clientX - x1; x1 = null; if (Math.abs(dx) > 40) { skyShow(k + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); clearInterval(skyTimer); skyTimer = setInterval(function () { if (!document.hidden) skyShow(k + 1, 1); }, 6000); } }); };
    built = true; wire(); layout(); document.documentElement.setAttribute('data-hsb-ready', '1'); return true;
  }
  window.addEventListener('hsx:tr', function () { layout(); });
  function layout() {
    var home = document.getElementById('home'), sky = document.getElementById('hsk'), cat = home && home.querySelector('.aqhc-catalog'); if (!box || !sky) return;
    var pair = document.getElementById('hsx-pair');
    if (!pair) { pair = document.createElement('div'); pair.id = 'hsx-pair'; box.before(pair); }
    pair.appendChild(sky); pair.appendChild(box);
    /* order: banners, centered «اكتشف», transits row, chips row, library */
    var disc = document.getElementById('hsx-disc');
    if (!disc) { disc = document.createElement('h2'); disc.id = 'hsx-disc'; disc.textContent = 'اكتشف'; var oh = document.getElementById('aqh-articles-h'); if (oh) { var cs = getComputedStyle(oh); disc.style.fontFamily = cs.fontFamily; disc.style.color = cs.color; } }
    pair.after(disc);
    var tr = document.getElementById('hsx-tr'); if (tr) disc.after(tr);
    if (cat) (tr || disc).after(cat);
  }
  var items = [], k = 0, skyTimer;
  function sync() {
    var rows = document.querySelectorAll('#aqh-energy .dbn-lv[data-planet]'), s = document.getElementById('hsk'); if (!rows.length || !s) return;
    var seen = {}, out = [];
    [].forEach.call(rows, function (r) {
      var key = r.getAttribute('data-planet'); if (seen[key]) return; seen[key] = 1;
      var b = $('b', r), sm = $('small', r), it = $('i:not(.dbn-lv-g)', r);
      var c = r.cloneNode(true); [].forEach.call(c.querySelectorAll('b,small,i,span,svg'), function (x) { x.remove(); });
      out.push({ k: key, n: b ? b.textContent : '', p: sm ? sm.textContent : '', m: it ? it.textContent : '', l: c.textContent.trim() });
    });
    out.sort(function (a, b) { return (a.k === 'moon' ? 0 : 1) - (b.k === 'moon' ? 0 : 1); });
    var first = !items.length; items = out;
    var d = $('.hsk-dots', s); if (d.children.length !== out.length) d.innerHTML = out.map(function () { return '<i></i>'; }).join('');
    if (first) { skyShow(0, 0); clearInterval(skyTimer); skyTimer = setInterval(function () { if (!document.hidden) skyShow(k + 1, 1); }, 6000); }
  }
  function fade(sl, fill) {
    sl.classList.add('hsx-out');
    setTimeout(function () { fill(); sl.classList.remove('hsx-out'); }, 430);
  }
  function skyShow(n, dir) {
    if (!items.length) return; k = (n + items.length) % items.length; var s = document.getElementById('hsk'), sl = $('.hsk-slide', s);
    function fill() {
      var it = items[k]; $('.hsk-row b', s).textContent = it.n + ' في ' + String(it.p || '').replace(/[\s\d\u0660-\u0669.\u00b0\u2032\u2033'"]+$/, ''); $('.hsk-row small', s).textContent = ''; $('.hsk-mv i', s).textContent = it.m; $('.hsk-line', s).textContent = it.l;
      var d = s.querySelectorAll('.hsk-dots i'); for (var j = 0; j < d.length; j++) d[j].classList.toggle('on', j === k);
    }
    if (!dir) { fill(); return; }
    fade(sl, fill);
  }
  function show(n, dir) {
    i = (n + 12) % 12; var sl = $('.hsb-slide', box);
    function fill() {
      $('.hsb-sign', box).textContent = NAMES[i];
      var DD = window.AqSignDaily && window.AqSignDaily.compose(i); $('.hsb-line', box).textContent = first(DD ? DD.paras[0] : window.AqLive.SIGNDAY[i]);
      var d = box.querySelectorAll('.hsb-dots i'); for (var k = 0; k < d.length; k++) d[k].classList.toggle('on', k === i);
    }
    if (!dir) { fill(); return; }
    fade(sl, fill);
  }
  function start() { clearInterval(timer); timer = setInterval(function () { if (!document.hidden) show(i + 1, 1); }, 6000); }
  function swipe() {
    var g = $('.hsb-glass', box), x0 = null, moved = false;
    g.addEventListener('pointerdown', function (e) { x0 = e.clientX; moved = false; });
    g.addEventListener('pointerup', function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { moved = true; show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); start(); } });
    g.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  }

  /* popups + pills */
  var SGT_SLUGS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  function sgtURL(n) { return '/signs/' + SGT_SLUGS[((n % 12) + 12) % 12] + '/today/'; }
  function sgtSaved() { var i = -1; try { i = parseInt(localStorage.getItem('aq-sky-sign'), 10); } catch (e) { } return (i >= 0 && i < 12) ? sgtURL(i) : '/signs/'; }

  function openSkyItem(idx) {
    if (!items.length) return; idx = (idx + items.length) % items.length; k = idx;
    location.href = sgtSaved();
  }
  function addNext() {
    var sh = document.querySelector('.fc-sheet'); if (!sh) return; sh.classList.add('y27-modal'); var f = $('.aqm-sheet-foot', sh); if (!f || $('.hsk-next', f)) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'aqm-foot-next hsk-next'; b.textContent = 'التالي';
    b.addEventListener('click', function () { openSkyItem(k + 1); });
    f.insertBefore(b, f.firstChild);
  }
  var shS = null, sIdx = 0;
  function signSheet(n) {
    sIdx = (n + 12) % 12;
    if (!shS) {
      shS = document.createElement('div'); shS.className = 'aqm-sheet swp-sheet y27-modal hsb-sheet'; shS.hidden = true;
      shS.innerHTML = '<div class="aqm-sheet-scrim" data-hc></div><div class="aqm-sheet-panel" role="dialog" aria-modal="true"><span class="aqm-sheet-grip"></span><button type="button" class="aqm-sheet-x" data-hc aria-label="إغلاق"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="aqm-sheet-body hsb-sbody"></div><div class="aqm-sheet-foot"><button type="button" class="aqm-foot-next" data-hn>التالي</button><button type="button" class="aqm-foot-close" data-hc>إغلاق</button></div></div>';
      document.body.appendChild(shS);
      shS.addEventListener('click', function (e) {
        if (e.target.closest('[data-hc]')) { shS.classList.add('is-closing'); setTimeout(function () { shS.hidden = true; shS.classList.remove('is-closing'); document.documentElement.classList.remove('aqm-sheet-open'); }, 230); }
        else if (e.target.closest('[data-hn]')) { signSheet(sIdx + 1); show(sIdx, 1); start(); }
      });
    }
    var b = $('.hsb-sbody', shS);
    var DD = window.AqSignDaily && window.AqSignDaily.compose(sIdx), esc = function (t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
    if (DD) b.innerHTML = '<h4 class="hsb-sh">' + NAMES[sIdx] + '</h4>' + (DD.lead ? '<p class="hsb-lead">' + esc(DD.lead) + '</p>' : '') + DD.paras.map(function (t) { return '<p class="hsb-st">' + esc(t) + '</p>'; }).join('') + (DD.q ? '<div class="hsb-q"><small>سؤال اليوم</small><p>' + esc(DD.q) + '</p></div>' : '');
    else { b.innerHTML = '<h4 class="hsb-sh">' + NAMES[sIdx] + '</h4><p class="hsb-st"></p>'; $('.hsb-st', b).textContent = window.AqLive.SIGNDAY[sIdx]; }
    b.scrollTop = 0;
    shS.classList.remove('is-closing'); shS.hidden = false; document.documentElement.classList.add('aqm-sheet-open');
  }
  function goSign(n) {
    location.hash = '#signs'; var t = 0;
    (function go() { var pk = document.querySelectorAll('#signs .sg-pick'); if (pk.length > n) { pk[n].click(); setTimeout(function () { window.scrollTo(0, 0); }, 150); } else if (t++ < 30) setTimeout(go, 150); })();
  }
  function wire() {
    var a = document.getElementById('hsb'), c = document.getElementById('hsk'); if (!a || !c) return;
    a.addEventListener('click', function (e) {
      if (e.target.closest('.hsb-go')) { e.preventDefault(); goSign(i); return; }
      if (e.target.closest('.hsb-slide')) { location.href = sgtURL(i); return; }
    });
    c.addEventListener('click', function (e) {
      if (e.target.closest('.hsb-go')) return;
      if (e.target.closest('.hsk-slide')) { location.href = sgtSaved(); return; }
    });
  }
  /* Never give up and never stay stale: if #home is re-rendered (login, session or sign change, refresh restore) and the banners vanish,
     or the old sky card / zodiac chip come back, rebuild the new banners. Cheap check once a second. */
  function ensure() {
    var home = document.getElementById('home'); if (!home) return;
    var alive = document.getElementById('hsb') && document.getElementById('hsk') && home.contains(document.getElementById('hsk'));
    if (built && !alive) { built = false; box = null; items = []; k = 0; document.documentElement.removeAttribute('data-hsb-ready'); document.querySelectorAll('#hsx-pair').forEach(function (n) { if (!n.children.length) n.remove(); }); }
    if (!built) { build(); return; }
    var old = document.getElementById('sp-old-sky'), z = document.getElementById('b3-zod');
    if (old && old.style.display !== 'none') hide(old); if (z && z.style.display !== 'none') hide(z);
    if (!items.length) sync();
  }
  var tries = 0, w = setInterval(function () { if (build()) { clearInterval(w); setInterval(ensure, 1000); } else if (++tries > 320) { clearInterval(w); setInterval(ensure, 1500); } }, 100);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) ensure(); });
  window.addEventListener('hashchange', function () { setTimeout(ensure, 50); });
  window.addEventListener('aqh:session', function () { setTimeout(ensure, 50); });
})();

/* banner swap: one section at a time (sky now <-> sign forecast) */
(function () {
  var cur = 0, timer = null, SWAP_MS = 12000;
  function pair() { return document.getElementById('hsx-pair'); }
  function apply() { var p = pair(); if (!p) return false; var b = p.querySelector('#hsk .hsk-row b'); var skyReady = !!(b && b.textContent && b.textContent.trim()); if (!skyReady) cur = 0; p.setAttribute('data-show', (cur || !skyReady) ? 'sign' : 'sky'); return true; }
  function tick() { if (document.hidden) return; if (!pair()) return; var b = document.querySelector('#hsk .hsk-row b'); if (!b || !b.textContent || !b.textContent.trim()) return; cur = cur ? 0 : 1; apply(); }
  function boot() { apply(); if (!timer) timer = setInterval(tick, SWAP_MS); }
  var tries = 0, w = setInterval(function () { tries++; if (apply() || tries > 60) { clearInterval(w); boot(); } }, 500);
})();
