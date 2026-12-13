/* شيت «السماء الآن»: وضوح الكلام — نفس التصميم بالحرف (بانر عنابي + قمر صغير).
   شغال للزوار. ?skyread=0 يرجّع الشكل القديم بالكامل. */
(function () {
  'use strict';
  if (window.__aqSkyRead) return;
  if (/[?&]skyread=0/.test(location.search)) return;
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
    var t = p.querySelector('.swp-ht h3'); if (t) {
      t.style.setProperty('color', '#ffffff', 'important');
      t.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
      t.style.setProperty('font-size', '22px', 'important');
      t.style.setProperty('line-height', '1.35', 'important');
      t.style.setProperty('white-space', 'nowrap', 'important');
      if (t.scrollWidth > t.clientWidth + 1) {
        var fs = 22;
        while (fs > 16 && t.scrollWidth > t.clientWidth + 1) { fs -= 1; t.style.setProperty('font-size', fs + 'px', 'important'); }
      }
    }
    var pills = p.querySelectorAll('.swp-pill');
    for (var i = 0; i < pills.length; i++) {
      var el = pills[i], cl = String(el.className || ''), bgc, fgc;
      if (cl.indexOf('is-direct') > -1) { bgc = '#24512F'; fgc = '#FFFFFF'; }
      else if (cl.indexOf('is-retro') > -1) { bgc = '#8E2620'; fgc = '#FFFFFF'; }
      else { bgc = '#FFFFFF'; fgc = '#3F0A1B'; }
      el.style.setProperty('background', bgc, 'important');
      el.style.setProperty('border-color', bgc, 'important');
      el.style.setProperty('color', fgc, 'important');
      el.style.setProperty('-webkit-text-fill-color', fgc, 'important');
      el.style.setProperty('opacity', '1', 'important');
      el.style.setProperty('text-shadow', 'none', 'important');
      var kids = el.querySelectorAll('*');
      for (var k = 0; k < kids.length; k++) { kids[k].style.setProperty('color', fgc, 'important'); kids[k].style.setProperty('-webkit-text-fill-color', fgc, 'important'); kids[k].style.setProperty('opacity', '1', 'important'); }
    }
    var sm = p.querySelector('.swp-ht small'); if (sm) {
      sm.style.setProperty('color', '#F7E4C4', 'important');
      sm.style.setProperty('-webkit-text-fill-color', '#F7E4C4', 'important');
      sm.style.setProperty('font-size', '12.5px', 'important');
    }
  }

  function arDigits(v) { return String(v).replace(/[\u0660-\u0669]/g, function (d) { return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)); }); }
  var remText = '';
  var STEP = { moon: 0.25, sun: 1, mercury: 1, venus: 1, mars: 2, jupiter: 8, saturn: 20, uranus: 40, neptune: 60, pluto: 60 };
  var CAP = { moon: 6, sun: 40, mercury: 60, venus: 90, mars: 120, jupiter: 450, saturn: 1300, uranus: 3200, neptune: 6500, pluto: 9500 };
  var calcCache = { at: 0, v: '', k: '' };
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
  /* جملة العد: من كارت المدة لو موجود، وإلا نحسبها بنفس أرقام الموقع */
  function calcCountdown() {
    var k = heroKey();
    if (calcCache.v && calcCache.k === k && Date.now() - calcCache.at < 6e5) return calcCache.v;
    var A = window.Astro, D = window.AqSky;
    if (!k || !A || !D || !A.lonOf || !A.jdFromMs) return calcCache.v || '';
    var out = '';
    try {
      var now = Date.now();
      var at = function (ms) { var jd = A.jdFromMs(ms), jde = jd + A.deltaT(A.yearOf(jd)) / 86400; return Math.floor(A.norm(A.lonOf(k, jde)) / 30); };
      var sg = at(now), DAY = 864e5, st = (STEP[k] || 1) * DAY, cap = (CAP[k] || 100) * DAY, a = now, b = now, n = 0;
      while (n * st < cap) { b = now + (++n) * st; if (at(b) !== sg) break; a = b; }
      if (n * st < cap) {
        for (var i = 0; i < 11; i++) { var m = (a + b) / 2; if (at(m) === sg) a = m; else b = m; }
        var end = (a + b) / 2, nx = at(b);
        out = 'يتبقّى ' + spanText(end - now) + ' على انتقال ' + D.PLANETS[k].n + ' إلى برج ' + D.SIGNS[nx].n;
      }
    } catch (e) { out = ''; }
    calcCache.at = Date.now(); calcCache.v = out; calcCache.k = k;
    return out;
  }
  function caption() {
    var p = document.getElementById('sky-panel'); if (!p) return;
    var card = p.querySelector('.trm-ring-t'), t = '';
    if (card) {
      var b = card.querySelector('b'), sm = card.querySelector('small');
      var head = b ? String(b.textContent).trim() : '';
      var tail = sm ? String(sm.textContent).split('\u00b7')[0].trim() : '';
      t = (head + ' ' + tail).replace(/\s+/g, ' ').trim();
    }
    if (!t) t = remText || calcCountdown();
    if (!t) return;
    remText = t;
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
  function build() {
    var panel = document.getElementById('sky-panel');
    if (!panel || !panel.childElementCount || !panel.getClientRects().length) return;
    group(); swatches(); harden(); scale3(); caption(); progress(); details();
    try { fixContrast(panel); } catch (e) {}
  }

  function boot() {
    inject(); build();
    var n = 0, t = setInterval(function () { inject(); build(); if (++n > 1200) clearInterval(t); }, 300);
    document.addEventListener('click', function () { setTimeout(build, 150); setTimeout(build, 600); }, true);
    if (window.MutationObserver) {
      var pend = false;
      new MutationObserver(function (records) {
        var panel = document.getElementById('sky-panel');
        if (pend || !panel || !records.some(function (record) { return panel.contains(record.target); })) return;
        pend = true; setTimeout(function () { pend = false; build(); }, 150);
      })
        .observe(document.documentElement, { childList: true, subtree: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
