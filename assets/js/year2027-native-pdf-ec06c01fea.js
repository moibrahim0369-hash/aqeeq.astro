/* تحميل التقرير كملف PDF مباشرة (بدون نافذة طباعة).
   يحوّل مستند التقرير الجاهز (AqYear2027Export.build) إلى صفحات مرسومة بالمتصفح نفسه (يدعم العربية والتشكيل)،
   ثم يضعها في ملف PDF بمكتبة pdf-lib. لا حسابات جديدة ولا نصوص جديدة: نفس محتوى التقرير. */
(function (root) {
  'use strict';
  var W = 1240, H = 1754, M = 96, TOP = 130, BOT = 120, CW = W - 2 * M; /* A4 تقريبًا 150dpi */
  var PAGE_BG = '#f1ebe4', INK = '#3e332d', ACC = '#a9775a', BURG = '#650d35';
  var TONES = { dark: '#3e332d', moss: '#6b705a', brick: '#8d4a3b', burg: '#650d35' };
  var BG = { card: '#ebe2d8', stepbox: '#dfe4d2', step: '#f5eedf', 't-move': '#dfe4d2', 't-slow': '#ecd3cb', 't-mix': '#f0e2bd', 'tile-ok': '#dfe4d2', 'tile-no': '#ecd3cb', mc: '#efe8de', house: '#efe8de', rrow: null };
  var fontsReady = null, pdfLibP = null;

  function base() { return new URL('.',document.baseURI).href; }
  function loadFonts() {
    if (fontsReady) return fontsReady;
    var b = base() + 'assets/fonts/';
    var defs = [['AqBody', 'IBMPlexSansArabic-Regular.woff2', '400'], ['AqBody', 'IBMPlexSansArabic-Bold.woff2', '700'], ['AqTitle', 'Amiri-Regular.woff2', '400'], ['AqTitle', 'Amiri-Bold.woff2', '700']];
    fontsReady = Promise.all(defs.map(function (d) {
      var f = new FontFace('AqPdf' + d[0].slice(2), 'url(' + b + d[1] + ')', { weight: d[2] });
      return f.load().then(function (x) { document.fonts.add(x); });
    }));
    return fontsReady;
  }
  function loadPdfLib() {
    if (root.PDFLib) return Promise.resolve(root.PDFLib);
    if (pdfLibP) return pdfLibP;
    pdfLibP = new Promise(function (ok, bad) {
      var s = document.createElement('script'); s.src = base() + 'assets/js/vendor/pdf-lib.min.js?v=' + (root.AQ_RELEASE || '1');
      s.onload = function () { root.PDFLib ? ok(root.PDFLib) : bad(Error('pdflib')); }; s.onerror = function () { bad(Error('pdflib')); };
      document.head.appendChild(s);
    });
    return pdfLibP;
  }

  /* ---------- تحويل HTML الجاهز إلى كتل ---------- */
  var SKIP = /^(script|style|svg|button|i|canvas|head)$/;
  function clsOf(el) { return (el.getAttribute && el.getAttribute('class')) || ''; }
  function has(el, c) { return (' ' + clsOf(el) + ' ').indexOf(' ' + c + ' ') > -1; }
  function runs(el) { /* نص الكتلة كأجزاء (عادي/غامق) */
    var out = [];
    (function walk(n, bold) {
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { var t = c.nodeValue.replace(/\s+/g, ' '); if (t) out.push({ t: t, b: bold }); }
        else if (c.nodeType === 1) {
          var tg = c.tagName.toLowerCase();
          if (SKIP.test(tg)) continue;
          if (tg === 'br') { out.push({ nl: true }); continue; }
          walk(c, bold || tg === 'b' || tg === 'strong' || tg === 'dt');
        }
      }
    })(el, false);
    return out;
  }
  function text(el) { return runs(el).map(function (r) { return r.nl ? ' ' : r.t; }).join('').replace(/\s+/g, ' ').trim(); }
  function toBlocks(doc) {
    var L = [];
    function bg(el) {
      var st = el.getAttribute('style') || '', m = st.match(/background:\s*(#[0-9a-f]{3,8})/i);
      if (m) return m[1];
      var cl = clsOf(el).split(/\s+/);
      for (var i = 0; i < cl.length; i++) if (BG[cl[i]]) return BG[cl[i]];
      return null;
    }
    function rule(el) { var c = clsOf(el); return /sec-use/.test(c) ? '#6b705a' : /sec-avoid|\bstop\b/.test(c) ? '#8d4a3b' : /\bgo\b/.test(c) ? '#6b705a' : null; }
    function walk(el) {
      var tg = el.tagName.toLowerCase();
      if (SKIP.test(tg) || has(el, 'toolbar') || has(el, 'cv-art')) return;
      if (has(el, 'cover')) { L.push({ k: 'cover', brand: text(el.querySelector('.cv-brand') || el), pill: text(el.querySelector('.pill') || el), name: text(el.querySelector('h2') || el), kicker: text(el.querySelector('.cv-k') || el), year: text(el.querySelector('strong') || el), sub: text(el.querySelector('.cv-sub') || el), foot: Array.prototype.map.call(el.querySelectorAll('p'), text).filter(Boolean) }); return; }
      if (has(el, 'bn')) { var tone = /moss/.test(clsOf(el)) ? 'moss' : /brick/.test(clsOf(el)) ? 'brick' : /burg/.test(clsOf(el)) ? 'burg' : 'dark'; var n = el.querySelector('.bnum'), h = el.querySelector('h2'), p = el.querySelector('p'); L.push({ k: 'banner', tone: tone, num: n ? text(n) : '', title: h ? text(h) : text(el), sub: p ? text(p) : '' }); return; }
      if (tg === 'section' && has(el, 'chapter')) L.push({ k: 'chapter' });
      if (tg === 'h2') { L.push({ k: 'h2', t: text(el) }); return; }
      if (tg === 'h3') { L.push({ k: 'h3', t: text(el) }); return; }
      if (tg === 'h4') { L.push({ k: 'h4', t: text(el) }); return; }
      if (tg === 'blockquote') { L.push({ k: 'quote', r: runs(el) }); return; }
      if (tg === 'p') { var c = clsOf(el); L.push({ k: /question|\bq\b/.test(c) ? 'question' : /meta|note|ref|eyebrow|layer/.test(c) ? 'meta' : 'p', r: runs(el) }); return; }
      if (tg === 'li') { var par = el.parentNode, dates = par && has(par, 'dates'); L.push({ k: dates ? 'date' : 'li', r: runs(el) }); return; }
      if (tg === 'dt') { L.push({ k: 'h4', t: text(el) }); return; }
      if (tg === 'dd') { L.push({ k: 'p', r: runs(el) }); return; }
      if (tg === 'tr') { if (el.querySelector('th')) return; var cells = Array.prototype.map.call(el.children, function (td) { var lab = td.getAttribute('data-label'); return (lab ? lab + ': ' : '') + text(td); }); L.push({ k: 'row', r: [{ t: cells.join('  ·  '), b: false }] }); return; }
      var color = bg(el), rl = rule(el);
      if (color || rl) L.push({ k: 'open', bg: color, rule: rl });
      var hasBlockChild = false;
      for (var ch = el.firstChild; ch; ch = ch.nextSibling) {
        if (ch.nodeType === 1) { hasBlockChild = true; walk(ch); }
        else if (ch.nodeType === 3 && ch.nodeValue.trim() && !hasBlockChild && /^(div|span|small|b|td|a|article|section|aside)$/.test(tg) && !el.querySelector('p,h2,h3,h4,li,div,table')) { L.push({ k: 'p', r: runs(el) }); break; }
      }
      if (color || rl) L.push({ k: 'close' });
    }
    walk(doc.body);
    return L;
  }

  /* ---------- الرسم ---------- */
  function Pager(onPage) {
    var self = this; this.pages = []; this.onPage = onPage;
    this.newPage = function () { self.c = document.createElement('canvas'); self.c.width = W; self.c.height = H; self.x = self.c.getContext('2d'); self.rects = []; self.y = TOP; self.bands = (self.bands || []).map(function (b) { return { bg: b.bg, rule: b.rule, y0: TOP - 14, d: b.d }; }); };
    this.closeBands = function (partial) { var y = self.y; self.bands.forEach(function (b) { if (y > b.y0) self.rects.push({ d: b.d, bg: b.bg, rule: b.rule, y0: b.y0, y1: Math.min(y + 14, H - BOT + 30) }); }); };
    this.flush = function () {
      self.closeBands();
      var x = self.x; x.save(); x.globalCompositeOperation = 'destination-over'; x.restore();
      /* الخلفيات تُرسم أولًا: نعيد الرسم على لوحة جديدة بالترتيب الصحيح */
      var out = document.createElement('canvas'); out.width = W; out.height = H; var o = out.getContext('2d');
      o.fillStyle = PAGE_BG; o.fillRect(0, 0, W, H);
      self.rects.sort(function (a, b) { return a.d - b.d; }).forEach(function (r) { if (r.bg) { o.fillStyle = r.bg; rr(o, M - 22, r.y0, CW + 44, r.y1 - r.y0, 22); o.fill(); } if (r.rule) { o.fillStyle = r.rule; o.fillRect(W - M + 14, r.y0 + 6, 6, r.y1 - r.y0 - 12); } });
      o.drawImage(self.c, 0, 0);
      /* رأس وتذييل */
      o.fillStyle = ACC; o.font = '400 22px AqPdfBody'; o.direction = 'rtl'; o.textAlign = 'right'; o.fillText('عقيق أسترو · سنتك ٢٠٢٧ بالفلك الفيدي النجمي', W - M, 78);
      o.textAlign = 'left'; o.fillText(String(self.pages.length + 1).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }), M, H - 62);
      self.pages.push(out); self.c = null;
      return self.onPage ? self.onPage(self.pages.length) : null;
    };
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  function lineWrap(x, rs, font, maxW) { /* كلمات بترتيب عربي (يمين إلى يسار) */
    var words = []; rs.forEach(function (r) { if (r.nl) { words.push({ nl: true }); return; } r.t.split(/(\s+)/).forEach(function (w) { if (w && !/^\s+$/.test(w)) words.push({ w: w, b: r.b }); else if (w) words.push({ sp: true, b: r.b }); }); });
    var lines = [], cur = [], curW = 0, sp = 0;
    function fnt(b) { return (b ? '700 ' : '400 ') + font; }
    words.forEach(function (w) {
      if (w.nl) { lines.push(cur); cur = []; curW = 0; return; }
      if (w.sp) { sp = 1; return; }
      x.font = fnt(w.b); var ww = x.measureText(w.w).width, gap = cur.length && sp ? x.measureText(' ').width : 0;
      if (cur.length && curW + gap + ww > maxW) { lines.push(cur); cur = []; curW = 0; gap = 0; }
      cur.push({ w: w.w, b: w.b, ww: ww, gap: gap }); curW += gap + ww; sp = 0;
    });
    if (cur.length) lines.push(cur);
    return lines;
  }

  function render(doc, onProgress) {
    var blocks = toBlocks(doc), P = new Pager(function (n) { return onProgress && onProgress(n); });
    var queue = Promise.resolve();
    P.newPage();
    var depth = 0, pending = [];
    function room(h) { return P.y + h <= H - BOT; }
    function brk() { P.flush(); P.newPage(); }
    function text(rs, o) {
      var rs0 = rs; if (o.bold) rs = rs.map(function (r) { return r.nl ? r : { t: r.t, b: true }; });
      var font = o.size + 'px ' + o.fam, lh = Math.round(o.size * (o.lh || 1.9)), w = (o.w || CW) - (o.indent || 0);
      var lines = lineWrap(P.x, rs, font, w);
      if (o.keep && lines.length && !room(lh * Math.min(lines.length, 2) + o.keep)) brk();
      lines.forEach(function (ln) {
        if (!room(lh)) { brk(); }
        var xr = W - M - (o.indent || 0); P.x.fillStyle = o.color; P.x.direction = 'rtl';
        var rtl = true, tw = ln.reduce(function (s, w, i) { return s + w.ww + (i ? w.gap : 0); }, 0), xx;
        if (o.center) { xx = (W + tw) / 2; } else xx = xr;
        ln.forEach(function (w, i) { if (i) xx -= w.gap; P.x.font = (w.b || o.bold ? '700 ' : '400 ') + font; P.x.textAlign = 'right'; P.x.fillText(w.w, xx, P.y + lh * 0.72); xx -= w.ww; });
        P.y += lh;
      });
      P.y += (o.after || 0);
    }
    var B = function (t) { return [{ t: t, b: false }]; };
    function step(i) {
      if (i >= blocks.length) { P.flush(); return null; }
      var b = blocks[i], r = null, ret;
      if (b.k === 'cover') { cover(b); P.flush(); P.newPage(); }
      else if (b.k === 'chapter') { if (P.y > TOP + 40) { brk(); } }
      else if (b.k === 'banner') {
        if (!room(300)) brk();
        var y0 = P.y, hgt = 190; P.rects.push({ d: 0, bg: TONES[b.tone] || TONES.dark, y0: y0, y1: y0 + hgt });
        P.x.fillStyle = '#d9c9ae'; P.x.font = '700 78px AqPdfBody'; P.x.direction = 'rtl'; P.x.textAlign = 'right'; P.x.fillText(b.num || '', W - M - 20, y0 + 122);
        P.x.fillStyle = '#f1ebe4'; P.x.font = '700 46px AqPdfBody'; P.x.fillText(b.title, W - M - 190, y0 + (b.sub ? 86 : 108));
        if (b.sub) { P.x.font = '400 26px AqPdfBody'; P.x.fillStyle = '#e3d8c8'; P.x.fillText(b.sub.slice(0, 90), W - M - 190, y0 + 138); }
        P.y = y0 + hgt + 44;
      }
      else if (b.k === 'h2') text(B(b.t), { size: 40, fam: 'AqPdfBody', bold: true, color: BURG, keep: 160, after: 10, lh: 1.6 });
      else if (b.k === 'h3') text(B(b.t), { size: 33, fam: 'AqPdfBody', bold: true, color: BURG, keep: 150, after: 4, lh: 1.7 });
      else if (b.k === 'h4') text(B(b.t), { size: 28, fam: 'AqPdfBody', bold: true, color: '#6b705a', keep: 130, lh: 1.7 });
      else if (b.k === 'quote') text(b.r, { size: 36, fam: 'AqPdfTitle', color: INK, indent: 28, after: 14, lh: 1.7 });
      else if (b.k === 'question') text(b.r, { size: 30, fam: 'AqPdfBody', bold: true, color: BURG, after: 12, lh: 1.85 });
      else if (b.k === 'meta') text(b.r, { size: 24, fam: 'AqPdfBody', color: '#8a7766', after: 6, lh: 1.7 });
      else if (b.k === 'date') text(b.r, { size: 23, fam: 'AqPdfBody', color: '#7a6a5a', lh: 1.6 });
      else if (b.k === 'li') { text(b.r, { size: 28, fam: 'AqPdfBody', color: INK, indent: 34, after: 6, lh: 1.8 }); }
      else if (b.k === 'row') text(b.r, { size: 26, fam: 'AqPdfBody', color: INK, after: 10, lh: 1.8 });
      else if (b.k === 'p') text(b.r, { size: 29, fam: 'AqPdfBody', color: INK, after: 14, lh: 1.95 });
      else if (b.k === 'open') { depth++; P.bands.push({ bg: b.bg, rule: b.rule, y0: P.y - 14, d: depth }); P.y += 12; }
      else if (b.k === 'close') { var bd = P.bands.pop(); if (bd) { P.rects.push({ d: bd.d, bg: bd.bg, rule: bd.rule, y0: bd.y0, y1: P.y + 8 }); } depth--; P.y += 14; }
      return (i % 40 === 0) ? new Promise(function (ok) { setTimeout(ok, 0); }) : null;
    }
    return new Promise(function (ok, bad) {
      var i = 0;
      (function loop() { try { while (i <= blocks.length) { var w = step(i++); if (w) { w.then(loop); return; } if (i > blocks.length) break; } ok(P.pages); } catch (e) { bad(e); } })();
    });
    function cover(b) {
      var x = P.x; x.fillStyle = BURG; x.fillRect(0, 0, W, H); P.rects.length = 0;
      x.direction = 'rtl'; x.textAlign = 'center';
      x.strokeStyle = 'rgba(217,201,174,.25)'; x.lineWidth = 2;
      for (var k = 0; k < 24; k++) { x.beginPath(); for (var a = 0; a <= 360; a += 5) { var t = a * Math.PI / 180, r = 40 + k * 17, w = 1 + .06 * Math.sin(3 * t + k * .7) + .04 * Math.sin(5 * t + k * 1.3); var px = W / 2 + r * w * Math.cos(t) * 1.05, py = 640 + r * w * Math.sin(t) * .9; a ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.stroke(); }
      x.fillStyle = '#e7c868'; x.font = '700 34px AqPdfBody'; x.fillText(b.brand || 'عقيق أسترو', W / 2, 150);
      x.fillStyle = '#fffdf7'; x.font = '400 54px AqPdfBody'; x.fillText(b.kicker || 'سنتك', W / 2, 1150);
      x.font = '700 190px AqPdfBody'; x.fillText(b.year || '٢٠٢٧', W / 2, 1340);
      x.font = '400 36px AqPdfBody'; x.fillText(b.sub || 'بالفلك الفيدي النجمي', W / 2, 1420);
      x.fillStyle = '#e7c868'; x.fillRect(W / 2 - 100, 1470, 200, 3);
      x.fillStyle = '#fffdf7'; x.font = '400 30px AqPdfBody'; x.fillText('أُعدّ خصيصًا لـ', W / 2, 1530);
      x.font = '700 52px AqPdfTitle'; x.fillText(b.name || '', W / 2, 1600);
    }
  }

  function toBytes(canvas) { return new Promise(function (ok, bad) { canvas.toBlob(function (bl) { bl ? bl.arrayBuffer().then(function (a) { ok(new Uint8Array(a)); }) : bad(Error('jpeg')); }, 'image/jpeg', 0.86); }); }

  function make(html, onProgress) {
    return Promise.all([loadFonts(), loadPdfLib()]).then(function (a) {
      var PDF = a[1], doc = new DOMParser().parseFromString(html, 'text/html');
      return render(doc, function (n) { if (onProgress) onProgress(n); }).then(function (pages) {
        return PDF.PDFDocument.create().then(function (pdf) {
          var i = 0;
          function next() {
            if (i >= pages.length) return pdf.save();
            var cv = pages[i++];
            return toBytes(cv).then(function (bytes) { return pdf.embedJpg(bytes); }).then(function (img) {
              var pg = pdf.addPage([595.28, 841.89]); pg.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 }); pages[i - 1] = null;
              if (onProgress) onProgress(i, pages.length);
              return new Promise(function (ok) { setTimeout(ok, 0); }).then(next);
            });
          }
          pdf.setTitle('عقيق أسترو · سنتك ٢٠٢٧'); pdf.setAuthor('عقيق أسترو');
          return next();
        });
      });
    });
  }
  root.AqYear2027Pdf = { make: make, toBlocks: toBlocks };
})(typeof window !== 'undefined' ? window : this);
