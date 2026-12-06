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
          if (/\b(sg|aqr-c|swp-ing-ic|aqw-l)\b/.test(cls)) { ensure().push(atom(n, sh)); continue; }
          var words = txt.split(/\s+/).length;
          if (n.children.length || words > 1) walk(n, sh || n.cloneNode(false));
          else ensure().push(atom(n, sh));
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
    '#sky-panel .swp-deg p',
    '#sky-panel .swp-ing',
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
    '#sky-panel .swp-med{border:0!important;background:transparent!important;box-shadow:none!important;width:auto!important;height:auto!important;min-width:0!important}'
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

  function styleWheel() {
    var svgs = document.querySelectorAll('svg.aq-wheel-svg');
    for (var s = 0; s < svgs.length; s++) {
      var svg = svgs[s];
      /* الأبراج: خط رفيع + مربع مدور حوالين الرمز */
      var signs = svg.querySelectorAll('text.aq-wheel-sign');
      for (var i = 0; i < signs.length; i++) {
        var t = signs[i];
        if (t.getAttribute('data-aqg') === '1') continue;
        var fill = getComputedStyle(t).fill || '#7a1f2b';
        t.setAttribute('stroke', fill);
        t.setAttribute('stroke-width', '0.5');
        t.setAttribute('data-aqg', '1');
        var bb;
        try { bb = t.getBBox(); } catch (e) { bb = null; }
        if (bb && bb.width > 2) {
          var pad = 3.2;
          var r = document.createElementNS(NS, 'rect');
          r.setAttribute('class', 'aqg-sq');
          r.setAttribute('x', (bb.x - pad).toFixed(1));
          r.setAttribute('y', (bb.y - pad).toFixed(1));
          r.setAttribute('width', (bb.width + pad * 2).toFixed(1));
          r.setAttribute('height', (bb.height + pad * 2).toFixed(1));
          r.setAttribute('rx', '4');
          r.setAttribute('stroke', fill);
          r.setAttribute('stroke-width', '0.9');
          t.parentNode.insertBefore(r, t);
        }
      }
      /* الكواكب: الدايرة تبقى مربع مدور والرمز خط رفيع */
      var gs = svg.querySelectorAll('g.aq-wheel-planet');
      for (var j = 0; j < gs.length; j++) {
        var g = gs[j];
        if (g.getAttribute('data-aqg') === '1') continue;
        var gt = g.querySelector('text.aq-wheel-planet-glyph');
        var dot = g.querySelector('circle.aq-wheel-planet-dot');
        if (!gt) { g.setAttribute('data-aqg', '1'); continue; }
        var col = getComputedStyle(gt).fill || '#7a1f2b';
        gt.setAttribute('stroke', col);
        gt.setAttribute('stroke-width', '0.5');
        if (dot) {
          var cx = parseFloat(dot.getAttribute('cx')) || 0;
          var cy = parseFloat(dot.getAttribute('cy')) || 0;
          var rr = parseFloat(dot.getAttribute('r')) || 12;
          var sq = document.createElementNS(NS, 'rect');
          sq.setAttribute('class', 'aqg-sq');
          sq.setAttribute('x', (cx - rr).toFixed(1));
          sq.setAttribute('y', (cy - rr).toFixed(1));
          sq.setAttribute('width', (rr * 2).toFixed(1));
          sq.setAttribute('height', (rr * 2).toFixed(1));
          sq.setAttribute('rx', '5');
          sq.setAttribute('stroke', col);
          sq.setAttribute('stroke-width', '1');
          dot.style.display = 'none';
          g.insertBefore(sq, dot.nextSibling);
        }
        g.setAttribute('data-aqg', '1');
      }
    }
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
