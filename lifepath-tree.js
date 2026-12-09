/* عقيق أسترو — شجرة مسار الحياة
   Adds a gold tree above the life-path result accordions. Numbers are read from
   the rendered result itself; nothing is recalculated or invented here. */
(function () {
  'use strict';
  var ROOT_ID = 'lptree';
  var VB = { x: 140, y: 100, w: 620, h: 600 };

  /* ---------- seeded random ---------- */
  function makeRng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- geometry ---------- */
  function catmull(pts, steps) {
    var p = [pts[0]].concat(pts, [pts[pts.length - 1]]);
    var out = [], i, s, t, t2, t3, p0, p1, p2, p3;
    for (i = 0; i < p.length - 3; i++) {
      p0 = p[i]; p1 = p[i + 1]; p2 = p[i + 2]; p3 = p[i + 3];
      for (s = 0; s < steps; s++) {
        t = s / steps; t2 = t * t; t3 = t2 * t;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  function taper(pts, w0, w1, pow) {
    var sm = catmull(pts, 10), left = [], right = [], i, dx, dy, L, nx, ny, t, w, a, b;
    pow = pow || 0.85;
    for (i = 0; i < sm.length; i++) {
      a = sm[i];
      if (i === 0) { b = sm[1]; dx = b[0] - a[0]; dy = b[1] - a[1]; }
      else if (i === sm.length - 1) { b = sm[i - 1]; dx = a[0] - b[0]; dy = a[1] - b[1]; }
      else { dx = sm[i + 1][0] - sm[i - 1][0]; dy = sm[i + 1][1] - sm[i - 1][1]; }
      L = Math.sqrt(dx * dx + dy * dy) || 1;
      nx = -dy / L; ny = dx / L;
      t = i / (sm.length - 1);
      w = (w0 + (w1 - w0) * Math.pow(t, pow)) / 2;
      left.push([a[0] + nx * w, a[1] + ny * w]);
      right.push([a[0] - nx * w, a[1] - ny * w]);
    }
    var poly = left.concat(right.reverse()), d = 'M';
    for (i = 0; i < poly.length; i++) d += poly[i][0].toFixed(1) + ' ' + poly[i][1].toFixed(1) + (i === poly.length - 1 ? 'Z' : 'L');
    return d;
  }

  /* ---------- the tree ---------- */
  function buildTree() {
    var rand = makeRng(11);
    var GROUND = 540, CX = 450;
    var wood = [], leaves = '', i, k, a, d, x, y, s, rot, cos, sin, j;

    wood.push(taper([[450, 560], [450, 480], [450, 400], [450, 336], [450, 300]], 74, 30, 0.8));
    [
      [[450, 528], [392, 568], [322, 590], [250, 598], 30, 4],
      [[450, 528], [508, 568], [578, 590], [650, 598], 30, 4],
      [[450, 528], [432, 590], [408, 624], [390, 652], 22, 3],
      [[450, 528], [470, 590], [494, 624], [512, 652], 22, 3],
      [[450, 528], [376, 556], [300, 562], [236, 556], 16, 3],
      [[450, 528], [524, 556], [600, 562], [664, 556], 16, 3]
    ].forEach(function (r) { wood.push(taper([[r[0][0], r[0][1]], [r[1][0], r[1][1]], [r[2][0], r[2][1]], [r[3][0], r[3][1]]], r[4], r[5])); });

    [
      [[450, 452], [372, 428], [306, 402], [250, 386], 30, 8],
      [[450, 430], [532, 406], [600, 386], [656, 374], 30, 8],
      [[450, 372], [386, 332], [330, 298], [292, 266], 26, 7],
      [[450, 356], [516, 320], [564, 290], [602, 262], 26, 7],
      [[450, 322], [428, 272], [416, 228], [410, 196], 22, 7],
      [[450, 318], [474, 268], [486, 226], [492, 192], 22, 7],
      [[450, 344], [394, 304], [356, 256], 18, 5],
      [[450, 334], [506, 296], [546, 252], 18, 5]
    ].forEach(function (l) {
      var pts = [], p;
      for (p = 0; p < l.length - 2; p++) pts.push([l[p][0], l[p][1]]);
      wood.push(taper(pts, l[l.length - 2], l[l.length - 1]));
    });

    var clusters = [
      [250, 386, 78, 64, 134], [656, 374, 78, 64, 134],
      [292, 266, 88, 70, 150], [602, 262, 88, 70, 150],
      [444, 176, 96, 78, 166], [356, 256, 60, 48, 80],
      [546, 252, 60, 48, 80], [400, 210, 68, 52, 96],
      [500, 212, 68, 52, 96], [450, 250, 74, 56, 96],
      [330, 320, 56, 44, 72], [570, 318, 56, 44, 72],
      [450, 330, 42, 32, 38], [410, 196, 46, 36, 54],
      [492, 192, 46, 36, 54], [450, 232, 48, 36, 54],
      [366, 226, 54, 42, 64], [534, 224, 54, 42, 64],
      [310, 350, 52, 42, 60], [592, 344, 52, 42, 60]
    ];

    for (k = 0; k < clusters.length; k++) {
      var c = clusters[k], n = c[4];
      for (i = 0; i < n; i++) {
        a = rand() * Math.PI * 2;
        d = Math.sqrt(rand());
        x = c[0] + Math.cos(a) * d * c[2];
        y = c[1] + Math.sin(a) * d * c[3];
        s = (0.42 + rand() * 0.44) * (1 - 0.18 * d);
        rot = rand() * 360;
        cos = Math.cos(rot * Math.PI / 180); sin = Math.sin(rot * Math.PI / 180);
        // leaf outline in local coords, rotated + scaled, appended as a subpath
        var pts = [[0, -6.5], [3.6, -2.2], [3.6, 2.2], [0, 6.5], [-3.6, 2.2], [-3.6, -2.2]];
        leaves += 'M';
        for (j = 0; j < pts.length; j++) {
          var lx = pts[j][0] * s, ly = pts[j][1] * s;
          leaves += (x + lx * cos - ly * sin).toFixed(1) + ' ' + (y + lx * sin + ly * cos).toFixed(1) + (j === pts.length - 1 ? 'Z' : 'L');
        }
      }
    }

    var woodPath = '', w;
    for (w = 0; w < wood.length; w++) woodPath += wood[w];

    return '<svg class="lpt-svg" viewBox="' + VB.x + ' ' + VB.y + ' ' + VB.w + ' ' + VB.h + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="lptWood" gradientUnits="userSpaceOnUse" x1="250" y1="650" x2="600" y2="120">' +
      '<stop offset="0%" stop-color="#9C7439"/><stop offset="45%" stop-color="#CBA66C"/><stop offset="100%" stop-color="#B08A4A"/></linearGradient>' +
      '<radialGradient id="lptCanopy"><stop offset="0%" stop-color="rgba(217,185,121,.22)"/><stop offset="70%" stop-color="rgba(217,185,121,.08)"/><stop offset="100%" stop-color="rgba(217,185,121,0)"/></radialGradient>' +
      '<filter id="lptBlur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>' +
      '</defs>' +
      '<ellipse cx="450" cy="248" rx="352" ry="232" fill="url(#lptCanopy)"/>' +
      '<ellipse cx="450" cy="548" rx="250" ry="26" fill="rgba(183,138,82,.10)"/>' +
      '<path d="M130 540 Q450 524 770 540" stroke="rgba(183,138,82,.34)" stroke-width="1.6" fill="none" stroke-dasharray="8 9"/>' +
      '<path d="' + woodPath + '" fill="url(#lptWood)"/>' +
      '<path d="M434 540 C434 470 434 400 434 320 C434 300 434 285 434 272" stroke="rgba(255,255,255,.30)" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<g stroke="rgba(126,90,42,.20)" stroke-width="2.2" fill="none" stroke-linecap="round">' +
      '<path d="M432 534 C437 470 439 408 441 348"/><path d="M462 530 C463 474 465 416 466 354"/>' +
      '<path d="M447 498 C449 468 449 438 450 408"/><path d="M418 512 C424 486 430 466 438 448"/>' +
      '<path d="M478 510 C474 484 468 464 460 446"/></g>' +
      '<g filter="url(#lptBlur)" fill="rgba(217,185,121,.20)">' +
      '<ellipse cx="444" cy="200" rx="120" ry="86"/><ellipse cx="330" cy="280" rx="105" ry="80"/>' +
      '<ellipse cx="576" cy="272" rx="105" ry="80"/><ellipse cx="262" cy="378" rx="92" ry="70"/>' +
      '<ellipse cx="646" cy="366" rx="92" ry="70"/><ellipse cx="450" cy="286" rx="120" ry="80"/>' +
      '</g>' +
      '<path d="' + leaves + '" fill="#9C7A3B" opacity=".26" transform="translate(-7,7)"/>' +
      '<path d="' + leaves + '" fill="#C9A469" opacity=".88"/>' +
      '<g class="lpt-lbls" font-family="Cairo,system-ui,sans-serif" font-size="15" font-weight="700" text-anchor="middle">' +
      [['الأوراق',450,140,61],['الفروع',700,300,58],['الجذع',356,470,53],['الأرض',706,566,59],['الجذور',450,676,60]].map(function (L) {
        var w = L[3];
        return '<rect x="' + (L[1] - w / 2) + '" y="' + (L[2] - 16) + '" width="' + w + '" height="22" rx="11" fill="#fff" fill-opacity=".92" stroke="rgba(183,138,82,.45)" stroke-width=".9"/>' +
          '<text x="' + L[1] + '" y="' + L[2] + '" fill="#7A5320">' + L[0] + '</text>';
      }).join('') +
      '</g>' +
      '</svg>';
  }

  /* ---------- helpers ---------- */
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }

  function ageLabel(s) {
    var nums = s.match(/\d+/g) || [];
    if (!nums.length) return '';
    if (/فصاعد|فصاعدًا|فما فوق|more/.test(s)) return nums[0] + '+';
    if (/الميلاد|الولادة|birth/i.test(s)) return '0–' + nums[0];
    return nums.length > 1 ? nums[0] + '–' + nums[1] : nums[0] + '';
  }

  function rows(sel) {
    var out = [], list = document.querySelectorAll('#lpresult ' + sel);
    Array.prototype.forEach.call(list, function (el) {
      var v = txt(el.querySelector('.v'));
      if (!v) return;
      out.push({ v: v, age: ageLabel(txt(el.querySelector('.tx span'))), current: el.getAttribute('data-status') === 'current' });
    });
    return out;
  }

  function readData() {
    var lpEl = document.querySelector('#lpresult .lph-n');
    var lp = txt(lpEl).replace(/[^\d]/g, '');
    var peaks = rows('#lpj-pc .lpj-card:not(.ch) .lpj-row');
    var chal = rows('#lpj-pc .lpj-card.ch .lpj-row');
    var name = [];
    Array.prototype.forEach.call(document.querySelectorAll('#lpresult .aqeq-name-readings .aqeq-name-group'), function (g) {
      var n = txt(g.querySelector('.aqeq-name-number')).replace(/[^\d]/g, '');
      var t = txt(g.querySelector('h4'));
      if (n) name.push({ n: n, t: t });
    });
    return { lp: lp, peaks: peaks, chal: chal, name: name.slice(0, 3) };
  }

  /* badge positions in % of the tree box (viewBox coords) */
  function pct(x, y) {
    return { l: ((x - VB.x) / VB.w * 100).toFixed(2) + '%', t: ((y - VB.y) / VB.h * 100).toFixed(2) + '%' };
  }
  var PEAK_POS = [[238, 392], [668, 378], [276, 256], [618, 252]];
  var CHAL_POS = [[250, 600], [650, 600], [390, 654], [512, 654]];

  function badge(pos, val, label, cls, name) {
    var p = pct(pos[0], pos[1]);
    return '<div class="lpt-bdg ' + cls + '" style="left:' + p.l + ';top:' + p.t + '">' +
      (name ? '<span class="lpt-nm">' + name + '</span>' : '') +
      '<span class="lpt-n">' + val + '</span>' + (label ? '<span class="lpt-lb" dir="ltr">' + label + '</span>' : '') + '</div>';
  }

  function buildCard(d) {
    var html = '<div class="lpt-card">';
    html += '<div class="lpt-head"><span class="lpt-k">خريطة مسارك</span><h3 class="lpt-h">شجرة مسار الحياة</h3></div>';
    html += '<div class="lpt-tree">' + buildTree();

    if (d.lp) {
      var tp = pct(450, 430);
      html += '<div class="lpt-bdg lpt-trunk" style="left:' + tp.l + ';top:' + tp.t + '"><span class="lpt-n">' + d.lp + '</span><span class="lpt-lb">مسار الحياة</span></div>';
    }
    var i, cur = -1;
    for (i = 0; i < d.peaks.length && i < 4; i++) {
      html += badge(PEAK_POS[i], d.peaks[i].v, d.peaks[i].age, 'lpt-p', 'قمة ' + (i + 1));
      if (d.peaks[i].current) cur = i;
    }
    for (i = 0; i < d.chal.length && i < 4; i++) html += badge(CHAL_POS[i], d.chal[i].v, '', 'lpt-c', 'تحدي ' + (i + 1));

    if (cur >= 0) {
      var hp = pct(PEAK_POS[cur][0], PEAK_POS[cur][1] + 52);
      html += '<div class="lpt-here" style="left:' + hp.l + ';top:' + hp.t + '"><i></i>أنت هنا</div>';
    }
    html += '</div>';

    html += '<div class="lpt-foot">';
    html += '<p class="lpt-key"><span class="lpt-dot d1"></span>الجذع: رقم مسار الحياة<span class="lpt-dot d2"></span>الأفرع: القمم الأربع وأعمارها<span class="lpt-dot d3"></span>الجذور: التحديات الأربع</p>';
    if (d.name.length) {
      html += '<div class="lpt-fp"><span class="lpt-fpk">بصمة الاسم</span>';
      for (i = 0; i < d.name.length; i++) {
        html += '<span class="lpt-fpi"><b>' + d.name[i].n + '</b><small>' + d.name[i].t + '</small></span>';
      }
      html += '</div>';
    }
    html += '</div></div>';
    return html;
  }

  var CSS = [
    'html.lpr-on,html.lpr-on body{background:#fff !important;background-image:none !important}',
    'html.lpr-on body section#lifepath.lpx{background:#fff !important;background-image:none !important}',
    'html.lpr-on body section#lifepath.lpx .wrap,html.lpr-on body section#lifepath.lpx .lpx-bottom{background:transparent !important}',
    'html.lpr-on body section#lifepath.lpx:has(#lpresult:not([hidden])){background:#fff !important;background-image:none !important}',
    '#lpresult .lpt-card{order:1;position:relative;contain:layout paint style;content-visibility:auto;contain-intrinsic-size:auto 700px;margin:0 auto 14px;padding:16px 14px 12px;border-radius:24px;border:1px solid #E7E6DE;background:rgba(255,255,255,.85);box-shadow:0 8px 30px rgba(37,43,53,.063),0 1px 0 #fff inset}',
    '#lpresult .lpt-tree{padding:6px 0;border-radius:18px;background:radial-gradient(120% 82% at 50% 14%,#FFFFFF 0%,#FBFBF9 62%,#F6F6F3 100%)}',
    '#lpresult .lpt-head{text-align:center;margin:0 0 6px}',
    '#lpresult .lpt-k{display:block;font:700 11px/1.6 Cairo,sans-serif;letter-spacing:.14em;color:#9a7435}',
    '#lpresult .lpt-h{margin:2px 0 0;font:700 1.28rem/1.5 Amiri,serif;color:#4A1224}',
    '#lpresult .lpt-tree{position:relative;width:100%;max-width:560px;margin:0 auto}',
    '#lpresult .lpt-svg{display:block;width:100%;height:auto}',
    '#lpresult .lpt-bdg{overflow:visible !important;position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:999px;background:#fff;border:1.4px solid rgba(183,138,82,.65);box-shadow:0 8px 18px -10px rgba(53,27,40,.45),0 0 0 5px rgba(255,255,255,.75);color:#8A6435;font:700 20px/1 Amiri,serif;font-variant-numeric:lining-nums}',
    '#lpresult .lpt-bdg .lpt-nm{position:absolute;top:-14px;left:50%;transform:translateX(-50%);font:700 10px/1.5 Cairo,sans-serif;color:#6B4A1E;background:rgba(255,255,255,.92);border:1px solid rgba(210,174,108,.55);border-radius:7px;padding:0 5px;white-space:nowrap;letter-spacing:.02em}',
    '#lpresult .lpt-c .lpt-nm{top:-13px;font-size:9px;padding:0 5px}',
    '#lpresult .lpt-bdg .lpt-lb{font:500 9.5px/1.2 Cairo,sans-serif;color:#8d7a6a;margin-top:2px;letter-spacing:.02em}',
    '#lpresult .lpt-p{width:54px;height:54px}',
    '#lpresult .lpt-c{width:28px;height:28px;font-size:14px;color:#642B3C;border-color:rgba(100,43,60,.42)}',
    '#lpresult .lpt-trunk{width:70px;height:70px;font-size:31px;color:#642B3C;border-color:rgba(183,138,82,.8);background:linear-gradient(160deg,#FFFDF8,#FBF3E4);box-shadow:0 12px 26px -14px rgba(53,27,40,.5),0 0 0 6px rgba(255,255,255,.82),0 0 30px rgba(217,185,121,.42)}',
    '#lpresult .lpt-trunk .lpt-lb{font-size:9px;color:#8d7a6a}',
    '#lpresult .lpt-here{position:absolute;transform:translate(-50%,0);display:inline-flex;align-items:center;gap:5px;padding:2px 9px 2px 8px;border-radius:999px;background:rgba(255,255,255,.94);border:1px solid rgba(100,43,60,.22);color:#642B3C;font:700 10.5px/1.5 Cairo,sans-serif;white-space:nowrap}',
    '#lpresult .lpt-here i{width:6px;height:6px;border-radius:50%;background:#642B3C;box-shadow:0 0 0 3px rgba(100,43,60,.14)}',
    '#lpresult .lpt-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 18px;margin-top:10px}',
    '#lpresult .lpt-key{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;margin:0;font:500 11.5px/1.7 Cairo,sans-serif;color:#7a5f50}',
    '#lpresult .lpt-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:6px}',
    '#lpresult .lpt-dot.d1{background:#8A6435}#lpresult .lpt-dot.d2{background:#D9B979}#lpresult .lpt-dot.d3{background:#642B3C}',
    '#lpresult .lpt-fp{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;padding:6px 12px;border-radius:16px;background:linear-gradient(160deg,#FFFDF8,#FBF4E4);border:1px solid rgba(210,174,108,.45)}',
    '#lpresult .lpt-fpk{font:700 11px/1.6 Cairo,sans-serif;color:#9a7435;letter-spacing:.04em}',
    '#lpresult .lpt-fpi{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#fff;border:1px solid rgba(210,174,108,.7)}',
    '#lpresult .lpt-fpi b{font:700 15px/1 Amiri,serif;color:#642B3C}',
    '#lpresult .lpt-fpi small{font:500 10.5px/1.3 Cairo,sans-serif;color:#8d7a6a}',
    '/* matrix parity: same metrics as the destiny-matrix page */',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row{padding:20px 18px !important;margin:0 0 12px !important;gap:14px !important;background:linear-gradient(#FFFEFA,#F8F2E6) !important;border:1px solid rgba(198,168,124,.22) !important;border-radius:20px !important;box-shadow:0 6px 20px rgba(90,24,42,.06),0 1px 3px rgba(90,24,42,.04) !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-ic{width:44px !important;height:44px !important;border-radius:15px !important;border:1px solid rgba(197,160,89,.7) !important;background:linear-gradient(145deg,rgba(255,255,255,.85),rgba(232,207,152,.35)) !important;color:#8A6A1E !important;font-size:19.2px !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-tx{gap:3px !important;font-family:Amiri,Georgia,serif !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-tx b{font:700 18.4px/1.5 Amiri,Georgia,serif !important;color:#4A1521 !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-tx small{font:500 15px/1.85 Amiri,Georgia,serif !important;color:#2D2D2D !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-go{font-size:26px !important;color:#C5A059 !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row[aria-expanded="true"]+.lpm-panel{padding:20px 16px 24px !important;background:#FFFEFA !important;border:1px solid rgba(198,168,124,.22) !important;border-top:0 !important;border-radius:0 0 20px 20px !important;margin:-12px 0 12px !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card .lph-m>span{padding:3px 9px !important;border-radius:999px !important;font:600 10.88px/1.5 "IBM Plex Sans Arabic",sans-serif !important;color:#4A1224 !important;background:rgba(255,255,255,.6) !important;border:1px solid rgba(200,161,90,.45) !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card .lph-tools button{padding:5px 10px !important;border-radius:999px !important;font:600 11.52px/1.5 "IBM Plex Sans Arabic",sans-serif !important;color:#6A2038 !important;background:rgba(255,255,255,.6) !important;border:1px solid rgba(200,161,90,.55) !important;box-shadow:none !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpd-chips .lpd-chip{padding:3px 9px !important;border-radius:999px !important;font:600 10.88px/1.5 "IBM Plex Sans Arabic",sans-serif !important;color:#4A1224 !important;background:rgba(255,255,255,.6) !important;border:1px solid rgba(200,161,90,.45) !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpd-acts button,html.lpr-on body #lifepath.lpx #lpresult .lpd-acts a{padding:5px 10px !important;border-radius:999px !important;font:600 11.52px/1.5 "IBM Plex Sans Arabic",sans-serif !important;color:#6A2038 !important;background:rgba(255,255,255,.6) !important;border:1px solid rgba(200,161,90,.55) !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpd-tabs{padding:6px !important;border-radius:16px !important;gap:8px !important;background:rgba(255,253,248,.8) !important;border:1px solid rgba(183,138,82,.32) !important;box-shadow:inset 0 1px 3px rgba(74,26,43,.12) !important;margin:16px 0 !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpd-tabs button{padding:9px 4px !important;border-radius:11px !important;font:700 13.44px/1.9 "IBM Plex Sans Arabic",sans-serif !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpd-tabs button[aria-selected="true"],html.lpr-on body #lifepath.lpx #lpresult .lpd-tabs button.is-on{background:linear-gradient(135deg,#8A3350,#6A2038 55%,#4A1224) !important;color:#FFF3D6 !important;border-color:transparent !important;box-shadow:0 3px 10px rgba(74,18,36,.25) !important}',
    '/* burgundy result card (same wine as the site report cards) */',
    'html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card,html.lpr-on body #lifepath.lpx #lpresult .lpj-top{background:linear-gradient(160deg,#6F3045 0%,#642B3C 55%,#4A1F2D 100%) !important;border:1px solid rgba(217,185,121,.45) !important;color:#FFF3D6 !important;box-shadow:0 10px 26px rgba(74,18,36,.22) !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card .lph-k,html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card .lph-cap,html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card .lph-cap *,html.lpr-on body #lifepath.lpx #lpresult .lpj-top .lpd-k,html.lpr-on body #lifepath.lpx #lpresult .lpj-top small{color:rgba(255,243,214,.78) !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card .lph-m>span,html.lpr-on body #lifepath.lpx #lpresult .lpj-top .lpd-chip{background:rgba(255,255,255,.14) !important;border-color:rgba(217,185,121,.5) !important;color:#FFF3D6 !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card .lph-tools button,html.lpr-on body #lifepath.lpx #lpresult .lpj-top .lpd-acts button,html.lpr-on body #lifepath.lpx #lpresult .lpj-top .lpd-acts a{background:rgba(255,255,255,.14) !important;border-color:rgba(217,185,121,.5) !important;color:#FFF3D6 !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .chart-summary-card .lph-n{color:#4A1224 !important;border-color:#F3DDA0 !important}',
    '@media(max-width:820px){#lpresult .lpt-card{padding:10px 6px 8px;border-radius:20px}#lpresult .lpt-p{width:44px;height:44px;font-size:17px}#lpresult .lpt-p .lpt-lb{font-size:8px}#lpresult .lpt-trunk{width:58px;height:58px;font-size:26px}#lpresult .lpt-c{width:24px;height:24px;font-size:12px}#lpresult .lpt-h{font-size:1.14rem}}'
  ].join('\n');

  function ensureStyle() {
    if (document.getElementById('lptree-css')) return;
    var s = document.createElement('style');
    s.id = 'lptree-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* the four-point sparkle is off-brand here: use a key glyph for "شفرة الروح والجوهر" */
  function swapIcon() {
    var ic = document.querySelector('#lpresult .lpg-row[data-lpg="d:0"] .lpg-ic svg');
    if (!ic || ic.getAttribute('data-lpt')) return;
    ic.setAttribute('data-lpt', '1');
    ic.innerHTML = '<circle cx="8.4" cy="8.4" r="3.6"></circle>' +
      '<path d="M11.1 11.1 18.6 18.6"></path>' +
      '<path d="M15.3 15.3l1.9 1.9"></path>' +
      '<path d="M17.6 12.8l-1.9 1.9"></path>';
  }

  /* the site's component styles sit in @layer with !important, which beats any
     stylesheet rule from here — so the burgundy result card is forced inline.
     Layout chosen by the user: compact card, number on the side, details in a
     column, chips row, three equal buttons. */
  function paintCards() {
    var BURG = 'linear-gradient(160deg,#6F3045 0%,#642B3C 55%,#4A1F2D 100%)';
    var GOLD = 'linear-gradient(160deg,#F6E7C1 0%,#E3C88D 45%,#C9A45F 100%)';
    var CREAM = '#FFF3D6';
    var MOB = window.innerWidth < 600;
    function P(el, props) {
      if (!el) return;
      for (var k in props) {
        if (Object.prototype.hasOwnProperty.call(props, k)) el.style.setProperty(k, props[k], 'important');
      }
    }
    function each(list, fn) { Array.prototype.forEach.call(list || [], fn); }
    var cards = document.querySelectorAll('#lpresult .chart-summary-card,#lpresult .lpj-top');
    Array.prototype.forEach.call(cards, function (c) {
      c.style.setProperty('background', BURG, 'important');
      c.style.setProperty('border', '1px solid rgba(217,185,121,.45)', 'important');
      c.style.setProperty('box-shadow', '0 10px 26px rgba(74,18,36,.22)', 'important');
      c.style.setProperty('color', '#FFF3D6', 'important');
      var soft = '.lph-k,.lph-cap,.lph-cap *,.lpd-k,small,.lph-lbl';
      each(c.querySelectorAll(soft), function (e) {
        e.style.setProperty('color', 'rgba(255,243,214,.8)', 'important');
      });
      var chips = '.lph-m>span,.lpd-chip';
      each(c.querySelectorAll(chips), function (e) {
        e.style.setProperty('background', 'rgba(255,255,255,.14)', 'important');
        e.style.setProperty('border', '1px solid rgba(217,185,121,.5)', 'important');
        e.style.setProperty('color', '#FFF3D6', 'important');
      });
      var acts = '.lph-tools button,.lph-tools a,.lpd-acts button,.lpd-acts a';
      each(c.querySelectorAll(acts), function (e) {
        e.style.setProperty('background', 'rgba(255,255,255,.14)', 'important');
        e.style.setProperty('border', '1px solid rgba(217,185,121,.5)', 'important');
        e.style.setProperty('color', '#FFF3D6', 'important');
      });
      each(c.querySelectorAll('.lph-n'), function (e) {
        e.style.setProperty('color', '#4A1224', 'important');
        e.style.setProperty('border-color', '#F3DDA0', 'important');
      });

      /* compact head only where the head block exists; every part is optional */
      var idRow = c.querySelector('.lph-id');
      if (!idRow) return;
      var k = c.querySelector('.lph-k');
      var about = c.querySelector('.lph-about');
      var num = c.querySelector('.lph-n');
      var cap = c.querySelector('.lph-cap');
      var small = cap ? cap.querySelector('small') : null;
      var nm = cap ? cap.querySelector('b') : null;
      var mRow = c.querySelector('.lph-m');
      var tools = c.querySelector('.lph-tools');

      P(c, {
        'display': 'grid',
        'grid-template-columns': '1fr auto',
        'grid-template-areas': '"k about" "id id" "m m" "tools tools"',
        'gap': MOB ? '6px 8px' : '7px 10px',
        'align-items': 'center',
        'padding': MOB ? '11px 13px' : '12px 14px',
        'border-radius': '16px',
        'width': MOB ? '100%' : 'min(340px,100%)',
        'max-width': MOB ? 'none' : '340px',
        'height': 'auto',
        'min-height': '0',
        'margin': '0 auto',
        'direction': 'rtl'
      });
      P(k, {
        'grid-area': 'k',
        'justify-self': 'start',
        'font-size': '9px',
        'letter-spacing': '.6px',
        'text-align': 'right',
        'line-height': '1',
        'margin': '0',
        'padding': '0',
        'color': 'rgba(255,243,214,.62)'
      });
      P(about, {
        'grid-area': 'about',
        'justify-self': 'end',
        'position': 'static',
        'width': 'auto',
        'height': 'auto',
        'padding': '2px 7px',
        'border-radius': '999px',
        'background': 'rgba(255,255,255,.10)',
        'border': '1px solid rgba(217,185,121,.38)',
        'display': 'inline-flex',
        'align-items': 'center',
        'gap': '4px',
        'font-size': '8.5px',
        'line-height': '1',
        'color': 'rgba(255,243,214,.92)',
        'white-space': 'nowrap',
        'box-shadow': 'none',
        'transform': 'none',
        'margin': '0'
      });
      P(about ? about.querySelector('svg') : null, { 'width': '11px', 'height': '11px' });
      P(idRow, {
        'grid-area': 'id',
        'display': 'flex',
        'align-items': 'center',
        'gap': '10px',
        'justify-content': 'flex-start',
        'margin': '0',
        'padding': '0'
      });
      P(num, {
        'width': '46px',
        'height': '46px',
        'min-width': '46px',
        'border-radius': '50%',
        'background': GOLD,
        'color': '#4A1224',
        'display': 'grid',
        'place-items': 'center',
        'font-size': '22px',
        'font-weight': '800',
        'border': '1px solid rgba(255,255,255,.40)',
        'line-height': '1',
        'margin': '0',
        'padding': '0'
      });
      P(cap, {
        'display': 'flex',
        'flex-direction': 'column',
        'align-items': 'flex-start',
        'gap': '3px',
        'text-align': 'right',
        'width': 'auto',
        'min-width': '0',
        'margin': '0',
        'padding': '0 0 0 10px',
        'border-right': '1px solid rgba(255,255,255,.13)',
        'padding-right': '10px'
      });
      P(small, {
        'font-size': '9px',
        'line-height': '1',
        'font-weight': '400',
        'color': 'rgba(255,243,214,.62)',
        'margin': '0',
        'padding': '0'
      });
      P(nm, {
        'font-size': '16px',
        'line-height': '1.1',
        'font-weight': '700',
        'color': CREAM,
        'white-space': 'nowrap',
        'margin': '0',
        'padding': '0'
      });
      P(mRow, {
        'grid-area': 'm',
        'display': 'flex',
        'flex-wrap': 'wrap',
        'gap': '6px',
        'align-items': 'center',
        'margin': '0',
        'padding': '0'
      });
      each(mRow ? mRow.children : [], function (e) {
        P(e, {
          'font-size': '9.5px',
          'padding': '2px 8px',
          'border-radius': '999px',
          'background': 'rgba(255,255,255,.12)',
          'border': '1px solid rgba(255,255,255,.16)',
          'color': CREAM,
          'line-height': '1.35',
          'white-space': 'nowrap',
          'margin': '0'
        });
      });
      P(tools, {
        'grid-area': 'tools',
        'display': 'flex',
        'gap': '6px',
        'width': '100%',
        'margin': '0',
        'padding': '0'
      });
      each(tools ? tools.querySelectorAll('button,a') : [], function (b) {
        P(b, {
          'flex': '1 1 0',
          'display': 'inline-flex',
          'align-items': 'center',
          'justify-content': 'center',
          'gap': '4px',
          'padding': '6px 8px',
          'border-radius': '9px',
          'background': 'rgba(255,255,255,.12)',
          'border': '1px solid rgba(255,255,255,.18)',
          'color': CREAM,
          'font-size': '10px',
          'line-height': '1',
          'white-space': 'nowrap',
          'min-width': '0',
          'margin': '0'
        });
        P(b.querySelector('svg'), { 'width': '11px', 'height': '11px' });
        P(b.querySelector('span'), { 'font-size': '10px', 'line-height': '1', 'white-space': 'nowrap', 'margin': '0' });
      });
    });
  }

  function render() {
    var host = document.getElementById('lpresult');
    if (!host || host.hasAttribute('hidden') || host.children.length < 3) return;
    var existing = host.querySelector('.' + ROOT_ID) || document.getElementById(ROOT_ID);
    /* the site's own !important rules win over stylesheet selectors, so force white inline */
    var sec = document.getElementById('lifepath');
    if (sec) { sec.style.setProperty('background', '#fff', 'important'); sec.style.setProperty('background-image', 'none', 'important'); }
    host.style.setProperty('background', '#fff', 'important');
    /* the site paints the page cream; when the life-path reading is up, the page goes white */
    [document.documentElement, document.body].forEach(function (el) {
      if (!el) return;
      el.style.setProperty('background', '#fff', 'important');
      el.style.setProperty('background-image', 'none', 'important');
    });
    swapIcon();
    paintCards();
    var d = readData();
    if (!d.lp) return;
    var sig = d.lp + '|' + d.peaks.map(function (p) { return p.v + p.age; }).join(',') + '|' +
      d.chal.map(function (c) { return c.v; }).join(',') + '|' + d.name.map(function (n) { return n.n; }).join(',');
    if (existing && existing.getAttribute('data-sig') === sig) return;
    var card = document.createElement('div');
    card.className = ROOT_ID;
    card.setAttribute('data-sig', sig);
    card.innerHTML = buildCard(d);
    if (existing && existing.parentNode) existing.parentNode.replaceChild(card, existing);
    else host.insertBefore(card, host.firstChild);
  }

  function boot() {
    ensureStyle();
    render();
    var host = document.getElementById('lpresult');
    if (host && window.MutationObserver) {
      var pending = false;
      new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; render(); }, 60);
      }).observe(host, { childList: true, subtree: true });
    }
    if (window.addEventListener) {
      var rt = 0;
      window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(paintCards, 150);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
