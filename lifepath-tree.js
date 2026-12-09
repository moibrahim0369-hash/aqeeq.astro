/* عقيق أسترو — شجرة مسار الحياة
   Adds a gold tree above the life-path result accordions. Numbers are read from
   the rendered result itself; nothing is recalculated or invented here. */
(function () {
  'use strict';
  var ROOT_ID = 'lptree-root';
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

  /* ---------- tree card: banner + zoom + details ---------- */
  var ZOOM = 1, ZMIN = 1, ZMAX = 2.6;
  var ICON = {
    trunk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V4"/><path d="M12 9l4-3M12 13l-4-3M12 17l4-3"/><path d="M8 21h8"/></svg>',
    branch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c5-1 5-7 9-7s4-6 7-8"/><circle cx="4" cy="20" r="1.4"/><circle cx="20" cy="5" r="1.4"/><circle cx="13" cy="13" r="1.4"/></svg>',
    root: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v9"/><path d="M12 13c-3 0-5 2-5 5M12 13c3 0 5 2 5 5M12 11c-2-1-3-3-3-5M12 11c2-1 3-3 3-5"/><path d="M4 20h16"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4C10 4 4 9 4 16c0 2 1 4 1 4s6-1 10-5 5-11 5-11z"/><path d="M6 19C9 14 13 11 17 9"/></svg>',
    ground: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h18"/><path d="M6 19h12"/><path d="M7 11h10"/><path d="M12 4v6"/></svg>',
    summit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19l6-9 4 6 3-4 5 7z"/><circle cx="17" cy="6" r="2"/></svg>'
  };

  function chipRow(list) {
    var out = '', i;
    for (i = 0; i < list.length; i++) {
      out += '<span class="lpt-dchip"><b>' + list[i].v + '</b>' +
        (list[i].age ? '<small dir="ltr">' + list[i].age + '</small>' : '') + '</span>';
    }
    return out;
  }

  function detailBlock(o) {
    return '<article class="lpt-db">' +
      '<header class="lpt-dbh"><span class="lpt-dbi" aria-hidden="true">' + o.ic + '</span>' +
      '<span class="lpt-dbk">' + o.k + '</span><span class="lpt-dbt">' + o.t + '</span></header>' +
      (o.num ? '<span class="lpt-dbn">' + o.num + '</span>' : '') +
      (o.chips ? '<div class="lpt-dchips">' + o.chips + '</div>' : '') +
      '<p class="lpt-dbp">' + o.body + '</p></article>';
  }

  function detailsHtml(d) {
    var peaks = d.peaks.slice(0, 4), chal = d.chal.slice(0, 4);
    var out = '<section class="lpt-details" aria-label="تفاصيل الشجرة">';
    out += '<h4 class="lpt-dh">تفاصيل الشجرة</h4>';
    out += '<div class="lpt-dgrid">';
    out += detailBlock({
      ic: ICON.trunk, k: 'الجذع', t: 'رقم مسار الحياة', num: d.lp,
      body: 'الجذع هو الرقم الذي قامت عليه الشجرة كلها: <b>' + d.lp + '</b>. منه يصعد الماء إلى كل فرع، ولهذا رسمته في المنتصف بين الجذور والأوراق.'
    });
    out += detailBlock({
      ic: ICON.branch, k: 'الفروع', t: 'القمم الأربع',
      chips: peaks.length ? chipRow(peaks) : '',
      body: 'كل فرع قمة: أعلى طاقة تعمل فيها في مرحلة من عمرك. القمم أربع، ولكل واحدة عمر تبدأ فيه، والعمر مكتوب تحت رقمها على الفرع.'
    });
    out += detailBlock({
      ic: ICON.root, k: 'الجذور', t: 'التحديات الأربع',
      chips: chal.length ? chipRow(chal) : '',
      body: 'الجذور هي التحديات: الدروس التي تُختبر فيها. هي تحت الأرض لأن عملها من الداخل، وكل جذر يخص مرحلة من عمرك.'
    });
    out += detailBlock({
      ic: ICON.leaf, k: 'الأوراق', t: 'ما يظهر من العمل',
      body: 'الأوراق هي النتيجة الظاهرة: ما يراه الناس من جهدك بعد أن يمر الماء من الجذور إلى الجذع ثم الفروع. كثافتها في الرسم تدل على اتساع ما تُخرجه من عملك.'
    });
    out += detailBlock({
      ic: ICON.ground, k: 'الأرض', t: 'السياق والبدايات',
      body: 'الأرض هي ما نشأت فيه: البيت والبيئة والبداية التي منها انطلقت الشجرة. الخط المتقطّع تحتها هو حدّ الأرض: ما ورثته يقف عنده، وما بعده تبنيه أنت.'
    });
    out += detailBlock({
      ic: ICON.summit, k: 'القمم والتحديات', t: 'كيف تُقرأ معًا',
      body: 'القمة تفتح الباب والتحدي يحدد الدرس. حين يقعان في الفترة نفسها تكون المرحلة أقوى ما يكون: طاقة عالية مع درس واضح. اقرأ كل قمة مع التحدي المقابل لها في العمر.'
    });
    out += '</div></section>';
    return out;
  }

  function applyZoom(root) {
    if (!root) return;
    var tree = root.querySelector('.lpt-tree');
    if (tree) tree.style.setProperty('--lpt-z', String(ZOOM), 'important');
    var ins = root.querySelector('[data-lpt-zoom="in"]'), out = root.querySelector('[data-lpt-zoom="out"]');
    if (ins) ins.disabled = ZOOM >= ZMAX - 0.001;
    if (out) out.disabled = ZOOM <= ZMIN + 0.001;
    var bn = root.querySelector('.lpt-banner');
    if (bn) bn.setAttribute('data-zoom', ZOOM > 1.001 ? 'on' : 'off');
  }

  function bindZoom(root) {
    if (!root || root.getAttribute('data-lpt-zb') === '1') return;
    root.setAttribute('data-lpt-zb', '1');
    Array.prototype.forEach.call(root.querySelectorAll('[data-lpt-zoom]'), function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        var a = b.getAttribute('data-lpt-zoom');
        if (a === 'in') ZOOM = Math.min(ZMAX, Math.round((ZOOM + 0.2) * 100) / 100);
        else if (a === 'out') ZOOM = Math.max(ZMIN, Math.round((ZOOM - 0.2) * 100) / 100);
        else ZOOM = 1;
        applyZoom(root);
      });
    });
    var dl = root.querySelector('.lpt-dl');
    if (dl && dl.getAttribute('data-lpt-dl') !== '1') {
      dl.setAttribute('data-lpt-dl', '1');
      dl.addEventListener('click', function (e) { e.preventDefault(); downloadTreeCard(); });
    }
    applyZoom(root);
  }

  function buildCard(d) {
    var html = '<div class="lpt-card">';
    html += '<div class="lpt-head"><span class="lpt-k">خريطة مسارك</span><h3 class="lpt-h">شجرة مسار الحياة</h3></div>';
    html += '<div class="lpt-banner"><button type="button" class="lpt-dl" aria-label="استخراج بطاقة الشجرة">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 18h14"/></svg>' +
      '<span>استخراج بطاقة الشجرة</span></button>' +
      '<div class="lpt-zoom" role="group" aria-label="التحكم في العرض">' +
      '<button type="button" class="lpt-zbtn" data-lpt-zoom="in" aria-label="تكبير">+</button>' +
      '<button type="button" class="lpt-zbtn" data-lpt-zoom="out" aria-label="تصغير">−</button>' +
      '<button type="button" class="lpt-zbtn" data-lpt-zoom="reset" aria-label="إعادة الضبط">⟲</button>' +
      '</div><div class="lpt-scroll"><div class="lpt-tree">' + buildTree();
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
    html += '</div></div></div>';

    html += '<div class="lpt-foot">';
    html += '<p class="lpt-key"><span class="lpt-dot d1"></span>الجذع: رقم مسار الحياة<span class="lpt-dot d2"></span>الأفرع: القمم الأربع وأعمارها<span class="lpt-dot d3"></span>الجذور: التحديات الأربع</p>';
    if (d.name.length) {
      html += '<div class="lpt-fp"><span class="lpt-fpk">بصمة الاسم</span>';
      for (i = 0; i < d.name.length; i++) {
        html += '<span class="lpt-fpi"><b>' + d.name[i].n + '</b><small>' + d.name[i].t + '</small></span>';
      }
      html += '</div>';
    }
    html += '</div>';
    html += detailsHtml(d);
    html += '</div>';
    return html;
  }
  var CSS = [
    'html.lpr-on,html.lpr-on body{background:#fff !important;background-image:none !important}',
    'html.lpr-on body section#lifepath.lpx{background:#fff !important;background-image:none !important}',
    /* the reading card is gone: the tree is the first thing in the result */
    '#lpresult .lptree-root{order:1 !important}',
    '#lpresult .chart-summary-card{display:none !important}',
    '#lpresult .lpt-dl{position:absolute;top:10px;inset-inline-end:10px;z-index:5;display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:999px;background:rgba(255,255,255,.95);border:1px solid rgba(197,164,109,.55);color:#6A4A22;font:600 11.5px/1.3 "IBM Plex Sans Arabic",Cairo,sans-serif;cursor:pointer;box-shadow:0 6px 16px -12px rgba(53,27,40,.5);white-space:nowrap}',
    '#lpresult .lpt-dl svg{width:13px;height:13px;flex:0 0 auto}',
    '#lpresult .lpt-dl:hover{background:#FBF4E4}',
    '@media(max-width:820px){#lpresult .lpt-dl{padding:6px 9px;font-size:10.5px}}',
    'html.lpr-on body section#lifepath.lpx .wrap,html.lpr-on body section#lifepath.lpx .lpx-bottom{background:transparent !important}',
    'html.lpr-on body section#lifepath.lpx:has(#lpresult:not([hidden])){background:#fff !important;background-image:none !important}',

    /* ---- the reading card: light, gold hairline, chips, matrix buttons ---- */
    '#lpresult .chart-summary-card{font-family:"IBM Plex Sans Arabic",Cairo,system-ui,sans-serif}',
    '#lpresult .chart-summary-card::after,#lpresult .chart-summary-card::before{display:none !important;content:none !important;border:0 !important;background:none !important}',
    '#lpresult .lph-k{display:block;font:700 11px/1.5 Cairo,sans-serif;letter-spacing:.1em;color:#9A7435}',
    '#lpresult .lph-about{border:1px solid rgba(197,164,109,.5) !important;background:#FBF4E4 !important;color:#6A4A22 !important;border-radius:999px !important;cursor:pointer}',
    '#lpresult .lph-nm{margin:0;font:700 1.25rem/1.4 Amiri,Georgia,serif;color:#2D2522}',
    '#lpresult .lph-nm b{font:inherit;color:inherit}',
    '#lpresult .lph-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;background:#FAF6EE;border:1px solid rgba(197,164,109,.42);color:#2D2522;font:600 .84rem/1.6 "IBM Plex Sans Arabic",Cairo,sans-serif;white-space:nowrap}',
    '#lpresult .lph-pill .lph-pl{font:500 .78rem/1.6 Cairo,sans-serif;color:#8A7A6A;font-style:normal}',
    '#lpresult .lph-pill .lph-n{font:800 .95rem/1.4 Cairo,sans-serif;color:#6A4A22}',
    '#lpresult .lph-tools{display:flex;flex-wrap:wrap;gap:8px;width:100%}',
    '#lpresult .lph-tools>button{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 14px;border-radius:12px;background:#fff;border:1px solid rgba(197,164,109,.55);color:#2D2522;font:600 13px/1.5 "IBM Plex Sans Arabic",Cairo,sans-serif;cursor:pointer;min-width:0;white-space:nowrap}',
    '#lpresult .lph-tools>button:hover{background:#FBF4E4}',
    '#lpresult .lph-tools>button>svg{display:none}',
    '#lpresult .lph-tools>button.lph-primary{flex:1 1 100%;order:9;padding:12px 16px;border-radius:14px;border-color:transparent;background:linear-gradient(135deg,#8A3350,#6A2038 55%,#4A1224);color:#FFF3D6;font:700 14px/1.5 "IBM Plex Sans Arabic",Cairo,sans-serif;box-shadow:0 8px 20px -12px rgba(74,18,36,.55)}',
    '#lpresult .lph-tools>button.lph-primary:hover{background:linear-gradient(135deg,#94405C,#72243E 55%,#521528)}',
    '#lpresult .lph-tools>button.lph-primary>svg{display:inline-block;width:16px;height:16px}',

    /* ---- tree card shell ---- */
    '#lpresult .lpt-card{order:1;position:relative;margin:0 auto 16px;padding:16px 14px 14px;border-radius:24px;border:1px solid #E7E6DE;background:rgba(255,255,255,.86);box-shadow:0 8px 30px rgba(37,43,53,.063),0 1px 0 #fff inset}',
    '#lpresult .lpt-head{text-align:center;margin:0 0 8px}',
    '#lpresult .lpt-k{display:block;font:700 11px/1.6 Cairo,sans-serif;letter-spacing:.14em;color:#9a7435}',
    '#lpresult .lpt-h{margin:2px 0 0;font:700 1.28rem/1.5 Amiri,serif;color:#4A1224}',
    '#lpresult .lpt-banner{position:relative;margin:0 0 10px;padding:46px 12px 12px;border-radius:20px;border:1px solid rgba(197,164,109,.4);background:linear-gradient(180deg,#FFFEFB 0%,#FBF6EC 100%);overflow-x:auto;overflow-y:hidden}',
    '#lpresult .lpt-zoom{position:absolute;top:10px;inset-inline-start:10px;z-index:4;display:flex;gap:6px;padding:5px;border-radius:999px;background:rgba(255,255,255,.94);border:1px solid rgba(197,164,109,.5);box-shadow:0 6px 16px -10px rgba(53,27,40,.4)}',
    '#lpresult .lpt-zbtn{width:30px;height:30px;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(197,164,109,.45);background:#fff;color:#6A4A22;font:700 15px/1 Cairo,sans-serif;cursor:pointer}',
    '#lpresult .lpt-zbtn:hover{background:#FBF4E4}',
    '#lpresult .lpt-zbtn:disabled{opacity:.35;cursor:default}',
    '#lpresult .lpt-tree{position:relative;width:calc(100% * var(--lpt-z,1));max-width:calc(560px * var(--lpt-z,1));margin:0 auto;padding:6px 0;border-radius:18px;background:radial-gradient(120% 82% at 50% 14%,#FFFFFF 0%,#FBFBF9 62%,#F6F6F3 100%)}',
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
    '#lpresult .lpt-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 18px;margin-top:4px}',
    '#lpresult .lpt-key{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;margin:0;font:500 11.5px/1.7 Cairo,sans-serif;color:#7a5f50}',
    '#lpresult .lpt-dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-inline-end:6px}',
    '#lpresult .lpt-dot.d1{background:#8A6435}#lpresult .lpt-dot.d2{background:#D9B979}#lpresult .lpt-dot.d3{background:#642B3C}',
    '#lpresult .lpt-fp{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;padding:6px 12px;border-radius:16px;background:linear-gradient(160deg,#FFFDF8,#FBF4E4);border:1px solid rgba(210,174,108,.45)}',
    '#lpresult .lpt-fpk{font:700 11px/1.6 Cairo,sans-serif;color:#9a7435;letter-spacing:.04em}',
    '#lpresult .lpt-fpi{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:#fff;border:1px solid rgba(210,174,108,.7)}',
    '#lpresult .lpt-fpi b{font:700 15px/1 Amiri,serif;color:#642B3C}',
    '#lpresult .lpt-fpi small{font:500 10.5px/1.3 Cairo,sans-serif;color:#8d7a6a}',

    /* ---- tree details ---- */
    '#lpresult .lpt-details{margin:16px 0 0;padding-top:14px;border-top:1px solid rgba(197,164,109,.3)}',
    '#lpresult .lpt-dh{margin:0 0 12px;font:700 1.1rem/1.5 Amiri,serif;color:#4A1224;text-align:center}',
    '#lpresult .lpt-dgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}',
    '#lpresult .lpt-db{position:relative;padding:14px 14px 12px;border-radius:18px;border:1px solid rgba(197,164,109,.34);background:linear-gradient(180deg,#FFFEFB,#FBF7EF)}',
    '#lpresult .lpt-dbh{display:flex;align-items:center;gap:8px;margin:0 0 6px;flex-wrap:wrap}',
    '#lpresult .lpt-dbi{display:grid;place-items:center;width:32px;height:32px;border-radius:11px;border:1px solid rgba(197,160,89,.6);background:linear-gradient(145deg,#FFFFFF,rgba(232,207,152,.32));color:#8A6A1E;flex:0 0 auto}',
    '#lpresult .lpt-dbi svg{width:17px;height:17px}',
    '#lpresult .lpt-dbk{font:700 15px/1.4 Amiri,serif;color:#4A1521}',
    '#lpresult .lpt-dbt{font:500 11.5px/1.4 Cairo,sans-serif;color:#9A7435;letter-spacing:.02em}',
    '#lpresult .lpt-dbn{display:inline-grid;place-items:center;min-width:44px;height:44px;margin:2px 0 8px;padding:0 10px;border-radius:999px;border:1px solid rgba(183,138,82,.7);background:linear-gradient(160deg,#FFFDF8,#FBF3E4);color:#642B3C;font:800 22px/1 Amiri,serif}',
    '#lpresult .lpt-dchips{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 8px}',
    '#lpresult .lpt-dchip{display:inline-flex;align-items:baseline;gap:5px;padding:3px 10px;border-radius:999px;background:#fff;border:1px solid rgba(210,174,108,.6)}',
    '#lpresult .lpt-dchip b{font:700 15px/1 Amiri,serif;color:#642B3C}',
    '#lpresult .lpt-dchip small{font:500 10px/1 Cairo,sans-serif;color:#8d7a6a}',
    '#lpresult .lpt-dbp{margin:0;font:500 13px/1.9 "IBM Plex Sans Arabic",Cairo,sans-serif;color:#4A4038}',

    /* matrix parity: same metrics as the destiny-matrix page */
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row{padding:20px 18px !important;margin:0 0 12px !important;gap:14px !important;background:linear-gradient(#FFFEFA,#F8F2E6) !important;border:1px solid rgba(198,168,124,.22) !important;border-radius:20px !important;box-shadow:0 6px 20px rgba(90,24,42,.06),0 1px 3px rgba(90,24,42,.04) !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-ic{width:44px !important;height:44px !important;border-radius:15px !important;border:1px solid rgba(197,160,89,.7) !important;background:linear-gradient(145deg,rgba(255,255,255,.85),rgba(232,207,152,.35)) !important;color:#8A6A1E !important;font-size:19.2px !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-tx{gap:3px !important;font-family:Amiri,Georgia,serif !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-tx b{font:700 18.4px/1.5 Amiri,Georgia,serif !important;color:#4A1521 !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-tx small{font:500 15px/1.85 Amiri,Georgia,serif !important;color:#2D2D2D !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row .lpg-go{font-size:26px !important;color:#C5A059 !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpg-row[aria-expanded="true"]+.lpm-panel{padding:20px 16px 24px !important;background:#FFFEFA !important;border:1px solid rgba(198,168,124,.22) !important;border-top:0 !important;border-radius:0 0 20px 20px !important;margin:-12px 0 12px !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpd-tabs{padding:6px !important;border-radius:16px !important;gap:8px !important;background:rgba(255,253,248,.8) !important;border:1px solid rgba(183,138,82,.32) !important;box-shadow:inset 0 1px 3px rgba(74,26,43,.12) !important;margin:16px 0 !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpd-tabs button{padding:9px 4px !important;border-radius:11px !important;font:700 13.44px/1.9 "IBM Plex Sans Arabic",sans-serif !important}',
    'html.lpr-on body #lifepath.lpx #lpresult .lpd-tabs button[aria-selected="true"],html.lpr-on body #lifepath.lpx #lpresult .lpd-tabs button.is-on{background:linear-gradient(135deg,#8A3350,#6A2038 55%,#4A1224) !important;color:#FFF3D6 !important;border-color:transparent !important;box-shadow:0 3px 10px rgba(74,18,36,.25) !important}',

    '@media(max-width:820px){#lpresult .lpt-card{padding:12px 8px 10px;border-radius:20px}#lpresult .lpt-p{width:44px;height:44px;font-size:17px}#lpresult .lpt-p .lpt-lb{font-size:8px}#lpresult .lpt-trunk{width:58px;height:58px;font-size:26px}#lpresult .lpt-c{width:24px;height:24px;font-size:12px}#lpresult .lpt-h{font-size:1.14rem}#lpresult .lpt-dgrid{grid-template-columns:1fr}#lpresult .lpt-banner{padding:44px 8px 10px}}'
  ].join('\n');
  function ensureStyle() {
    var s = document.getElementById('lptree-css');
    if (!s) {
      s = document.createElement('style');
      s.id = 'lptree-css';
      document.head.appendChild(s);
    }
    /* always re-apply: a stale copy of this file may have shipped its own rules */
    if (s.textContent !== CSS) s.textContent = CSS;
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
     stylesheet rule from here, so the reading card is rearranged once and then
     forced inline. Layout follows the destiny-matrix header: name, chips, two
     small buttons, one wide primary button. Burgundy only on the primary. */
  var GOLD_L = 'rgba(197,164,109,.45)';
  var GOLD_B = 'rgba(197,164,109,.55)';
  var INK = '#2D2522';
  var MUTED = '#8A7A6A';
  var CREAM_P = '#FAF6EE';
  var WINE = 'linear-gradient(135deg,#8A3350,#6A2038 55%,#4A1224)';
  var FONT_C = '"IBM Plex Sans Arabic",Cairo,system-ui,sans-serif';

  function P(el, props) {
    if (!el) return;
    for (var k in props) {
      if (Object.prototype.hasOwnProperty.call(props, k)) el.style.setProperty(k, props[k], 'important');
    }
  }

  function labelIn(el, t) {
    if (!el || el.querySelector('.lph-pl')) return;
    var i = document.createElement('i');
    i.className = 'lph-pl';
    i.textContent = t;
    el.insertBefore(i, el.firstChild);
  }

  function relabel(btn, t) {
    if (!btn) return;
    var s = btn.querySelector('span');
    if (s) s.textContent = t; else btn.textContent = t;
    btn.setAttribute('aria-label', t);
  }

  function decorateCard(card) {
    /* re-decorate whenever the site redraws the card's contents */
    if (!card || card.querySelector('.lph-nm')) return;
    var cap = card.querySelector('.lph-cap');
    var idRow = card.querySelector('.lph-id');
    var num = card.querySelector('.lph-n');
    var capSmall = cap ? cap.querySelector('small') : null;
    var nm = cap ? cap.querySelector('b') : null;
    var mRow = card.querySelector('.lph-m');
    var tools = card.querySelector('.lph-tools');

    var nameWrap = document.createElement('div');
    nameWrap.className = 'lph-nm';
    if (nm) nameWrap.appendChild(nm);
    else nameWrap.textContent = 'مستخدم عقيق أسترو';

    if (mRow) {
      var kids = [].slice.call(mRow.children);
      var datePill = kids[0], traitPill = kids[1];
      if (datePill) { datePill.classList.add('lph-pill'); labelIn(datePill, 'الميلاد:'); }
      if (traitPill) { traitPill.classList.add('lph-pill'); labelIn(traitPill, 'الصفة:'); }
      if (num) {
        var pill = document.createElement('span');
        pill.className = 'lph-pill lph-pill-n';
        var lab = document.createElement('i');
        lab.className = 'lph-pl';
        lab.textContent = (capSmall ? txt(capSmall) : 'رقم مسار حياتك') + ':';
        pill.appendChild(lab);
        pill.appendChild(num);
        mRow.insertBefore(pill, traitPill || null);
      }
      card.insertBefore(nameWrap, mRow);
    } else {
      card.insertBefore(nameWrap, card.firstChild);
    }
    if (idRow && idRow.parentNode) idRow.parentNode.removeChild(idRow);

    if (tools) {
      relabel(tools.querySelector('[data-lph="edit"]'), 'تعديل البيانات');
      relabel(tools.querySelector('[data-lph="save"]'), 'حفظ PDF / طباعة');
      if (!tools.querySelector('.lph-primary')) {
        var prim = document.createElement('button');
        prim.type = 'button';
        prim.className = 'lph-primary';
        prim.id = 'lph-card-dl';
        prim.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 18h14"/></svg><span>استخراج بطاقة الشجرة</span>';
        prim.addEventListener('click', function () { downloadTreeCard(); });
        tools.appendChild(prim);
      }
    }
  }

  function paintCard(card) {
    if (!card) return;
    var MOB = window.innerWidth < 600;
    P(card, {
      'display': 'grid',
      'grid-template-columns': '1fr auto',
      'grid-template-areas': MOB ? '"k about" "nm nm" "m m" "tools tools"' : '"k about" "nm nm" "m m" "tools tools"',
      'gap': MOB ? '9px 8px' : '10px 10px',
      'align-items': 'center',
      'justify-items': 'stretch',
      'background': '#FFFFFF',
      'background-image': 'none',
      'border': '1px solid ' + GOLD_L,
      'border-radius': '20px',
      'box-shadow': 'none',
      'color': INK,
      'padding': MOB ? '14px 15px 15px' : '18px 22px 20px',
      'width': '100%',
      'max-width': 'none',
      'min-height': '0',
      'height': 'auto',
      'margin': '0 0 16px',
      'direction': 'rtl',
      'text-align': 'right',
      'position': 'relative'
    });
    P(card.querySelector('.lph-k'), {
      'grid-area': 'k', 'justify-self': 'start', 'align-self': 'center',
      'font': '700 11px/1.6 Cairo,sans-serif', 'letter-spacing': '.1em',
      'color': '#9A7435', 'margin': '0', 'padding': '0', 'text-align': 'right'
    });
    var about = card.querySelector('.lph-about');
    P(about, {
      'grid-area': 'about', 'justify-self': 'end', 'align-self': 'center',
      'display': 'inline-flex', 'align-items': 'center', 'gap': '6px',
      'padding': '5px 12px', 'border-radius': '999px',
      'background': '#FBF4E4', 'border': '1px solid ' + GOLD_B, 'color': '#6A4A22',
      'font': '600 11.5px/1.4 Cairo,sans-serif', 'cursor': 'pointer',
      'width': 'auto', 'height': 'auto', 'margin': '0', 'box-shadow': 'none',
      'position': 'static', 'transform': 'none'
    });
    P(about ? about.querySelector('svg') : null, { 'width': '14px', 'height': '14px' });
    P(about ? about.querySelector('span') : null, { 'font': '600 11.5px/1.4 Cairo,sans-serif', 'color': '#6A4A22' });

    P(card.querySelector('.lph-nm'), {
      'grid-area': 'nm', 'margin': '0', 'padding': '0',
      'font': (MOB ? '700 1.12rem' : '700 1.25rem') + '/1.3 Amiri,Georgia,serif',
      'color': INK, 'text-align': 'right', 'white-space': 'nowrap',
      'overflow': 'hidden', 'text-overflow': 'ellipsis'
    });
    P(card.querySelector('.lph-nm b'), { 'font': 'inherit', 'color': INK });

    var mRow = card.querySelector('.lph-m');
    P(mRow, {
      'grid-area': 'm', 'display': 'flex', 'flex-wrap': 'wrap',
      'gap': '8px', 'align-items': 'center', 'justify-content': 'flex-start',
      'margin': '0', 'padding': '0'
    });
    Array.prototype.forEach.call(mRow ? mRow.children : [], function (el) {
      P(el, {
        'display': 'inline-flex', 'align-items': 'center', 'gap': '6px',
        'padding': '4px 12px', 'border-radius': '999px',
        'background': CREAM_P, 'border': '1px solid ' + GOLD_L,
        'color': INK, 'font': '600 12px/1.7 ' + FONT_C,
        'white-space': 'nowrap', 'margin': '0', 'width': 'auto', 'height': 'auto',
        'box-shadow': 'none'
      });
      var lab = el.querySelector('.lph-pl');
      P(lab, { 'font': '500 11px/1.7 Cairo,sans-serif', 'color': MUTED, 'font-style': 'normal' });
    });
    P(mRow ? mRow.querySelector('.lph-n') : null, {
      'display': 'inline', 'width': 'auto', 'height': 'auto', 'min-width': '0',
      'padding': '0', 'margin': '0', 'border': '0', 'border-radius': '0',
      'background': 'none', 'box-shadow': 'none',
      'font': '800 14px/1.4 Cairo,sans-serif', 'color': '#6A4A22'
    });

    var tools = card.querySelector('.lph-tools');
    P(tools, {
      'grid-area': 'tools', 'display': 'flex', 'flex-wrap': 'wrap',
      'gap': '8px', 'width': '100%', 'margin': '2px 0 0', 'padding': '0',
      'justify-content': 'stretch'
    });
    Array.prototype.forEach.call(tools ? tools.children : [], function (b) {
      if (b.classList.contains('lph-primary')) {
        P(b, {
          'flex': '1 1 100%', 'order': '9', 'display': 'inline-flex',
          'align-items': 'center', 'justify-content': 'center', 'gap': '8px',
          'padding': '12px 16px', 'border-radius': '14px', 'border': '1px solid transparent',
          'background': WINE, 'background-image': WINE, 'color': '#FFF3D6',
          'font': '700 14px/1.5 ' + FONT_C, 'cursor': 'pointer',
          'box-shadow': '0 8px 20px -12px rgba(74,18,36,.55)', 'margin': '0',
          'min-width': '0', 'width': 'auto'
        });
        P(b.querySelector('span'), { 'font': '700 14px/1.5 ' + FONT_C, 'color': '#FFF3D6', 'white-space': 'nowrap' });
        P(b.querySelector('svg'), { 'display': 'inline-block', 'width': '16px', 'height': '16px', 'flex': '0 0 auto' });
        return;
      }
      P(b, {
        'flex': MOB ? '1 1 calc(50% - 4px)' : '1 1 auto',
        'display': 'inline-flex', 'align-items': 'center', 'justify-content': 'center',
        'gap': '6px', 'padding': MOB ? '10px 10px' : '9px 16px',
        'border-radius': '12px', 'background': '#FFFFFF',
        'border': '1px solid ' + GOLD_B, 'color': INK,
        'font': '600 13px/1.5 ' + FONT_C, 'cursor': 'pointer',
        'box-shadow': 'none', 'margin': '0', 'min-width': '0', 'width': 'auto',
        'white-space': 'nowrap'
      });
      P(b.querySelector('svg'), { 'display': 'none' });
      P(b.querySelector('span'), { 'font': '600 13px/1.5 ' + FONT_C, 'color': INK, 'white-space': 'nowrap' });
    });
  }
  /* ---------- "استخراج بطاقة الشجرة": a real PNG that contains the tree ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function exportTreeSvg(d) {
    var out = '';
    var HALO = ' paint-order="stroke" stroke="#FFFDF8" stroke-width="5" stroke-linejoin="round"';
    function node(x, y, r, num, label, sub) {
      out += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FFFFFF" stroke="#B78A52" stroke-width="1.8"/>';
      out += '<text x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central" font-family="Amiri,Georgia,serif" font-weight="700" font-size="' + Math.round(r * 0.95) + '" fill="#642B3C">' + esc(num) + '</text>';
      if (label) out += '<text x="' + x + '" y="' + (y - r - 10) + '" text-anchor="middle" font-family="Cairo,system-ui,sans-serif" font-weight="700" font-size="15" fill="#6B4A1E"' + HALO + '>' + esc(label) + '</text>';
      if (sub) out += '<text x="' + x + '" y="' + (y + r + 22) + '" text-anchor="middle" font-family="Cairo,system-ui,sans-serif" font-weight="700" font-size="14" fill="#8D7A6A"' + HALO + '>' + esc(sub) + '</text>';
    }
    if (d.lp) node(450, 430, 34, d.lp, 'مسار الحياة', '');
    var i;
    for (i = 0; i < d.peaks.length && i < 4; i++) node(PEAK_POS[i][0], PEAK_POS[i][1], 26, d.peaks[i].v, 'قمة ' + (i + 1), d.peaks[i].age || '');
    for (i = 0; i < d.chal.length && i < 4; i++) node(CHAL_POS[i][0], CHAL_POS[i][1], 17, d.chal[i].v, 'تحدي ' + (i + 1), '');
    return buildTree().replace('</svg>', out + '</svg>');
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxW) {
    var words = String(text).split(' '), lines = [], line = '', i, t;
    for (i = 0; i < words.length; i++) {
      t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawCard(img, d) {
    var W = 1080, H = 1560;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFFDF8'); g.addColorStop(1, '#F5EEDF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(197,164,109,.6)'; ctx.lineWidth = 3;
    rrect(ctx, 30, 30, W - 60, H - 60, 34); ctx.stroke();

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#9A7435';
    ctx.font = '700 24px Cairo, system-ui, sans-serif';
    ctx.fillText('عقيق أسترو · مسار الحياة', W / 2, 118);

    ctx.fillStyle = '#2D2522';
    ctx.font = '700 54px Amiri, Georgia, serif';
    ctx.fillText('شجرة مسار الحياة', W / 2, 198);

    ctx.fillStyle = '#4A1521';
    ctx.font = '700 38px Amiri, Georgia, serif';
    ctx.fillText(d.nameText || 'مستخدم عقيق أسترو', W / 2, 258);

    var pills = [];
    if (d.dateText) pills.push('الميلاد: ' + d.dateText);
    if (d.lp) pills.push('رقم مسار الحياة: ' + d.lp);
    if (d.traitText) pills.push(d.traitText);
    ctx.font = '600 24px Cairo, system-ui, sans-serif';
    var padX = 26, gapP = 16, hPill = 54, yPill = 292;
    var widths = pills.map(function (t) { return ctx.measureText(t).width + padX * 2; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + gapP * Math.max(0, pills.length - 1);
    var x = (W - total) / 2, i;
    for (i = 0; i < pills.length; i++) {
      ctx.fillStyle = '#FAF6EE';
      rrect(ctx, x, yPill, widths[i], hPill, 27); ctx.fill();
      ctx.strokeStyle = 'rgba(197,164,109,.55)'; ctx.lineWidth = 2;
      rrect(ctx, x, yPill, widths[i], hPill, 27); ctx.stroke();
      ctx.fillStyle = '#2D2522';
      ctx.fillText(pills[i], x + widths[i] / 2, yPill + 36);
      x += widths[i] + gapP;
    }

    var tw = 900, th = Math.round(tw * VB.h / VB.w);
    ctx.drawImage(img, (W - tw) / 2, 372, tw, th);

    var yTop = 372 + th + 30;
    ctx.strokeStyle = 'rgba(197,164,109,.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(120, yTop); ctx.lineTo(W - 120, yTop); ctx.stroke();

    var rows = [];
    if (d.lp) rows.push('الجذع: رقم مسار الحياة ' + d.lp);
    if (d.peaks.length) {
      rows.push('الفروع: القمم الأربع ' + d.peaks.map(function (p) {
        return p.v + (p.age ? ' (' + p.age + ')' : '');
      }).join(' · '));
    }
    if (d.chal.length) rows.push('الجذور: التحديات الأربع ' + d.chal.map(function (c) { return c.v; }).join(' · '));
    if (d.name.length) rows.push('بصمة الاسم: ' + d.name.map(function (n) { return n.n; }).join(' · '));

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    var y = yTop + 52;
    for (i = 0; i < rows.length; i++) {
      ctx.fillStyle = '#4A1521';
      ctx.font = '700 26px Cairo, system-ui, sans-serif';
      var ls = wrapText(ctx, rows[i], W - 220);
      for (var j = 0; j < ls.length; j++) {
        ctx.fillText(ls[j], W - 110, y);
        y += 38;
      }
      y += 12;
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9A7435';
    ctx.font = '600 22px Cairo, system-ui, sans-serif';
    ctx.fillText('aqeeqastro.com', W / 2, H - 52);
    return cv;
  }

  function buildExportCanvas(d) {
    return new Promise(function (resolve, reject) {
      var svgStr = exportTreeSvg(d);
      var url = URL.createObjectURL(new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' }));
      var img = new Image();
      var ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
      img.onload = function () {
        try { resolve(drawCard(img, d)); } catch (e) { reject(e); }
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      };
      img.onerror = function () { reject(new Error('svg render failed')); };
      ready.then(function () { img.src = url; }, function () { img.src = url; });
    });
  }

  function cardData() {
    var d = readData();
    d.nameText = META.name;
    d.dateText = META.date;
    d.traitText = META.trait;
    return d;
  }

  function downloadTreeCard() {
    var host = document.getElementById('lpresult');
    if (!host || !host.querySelector('.lpt-svg')) return;
    buildExportCanvas(cardData()).then(function (cv) {
      cv.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'aqeeq-lifepath-tree.png';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
      }, 'image/png');
    }).catch(function (err) { if (window.console) console.error(err); });
  }

  /* public hook: builds the same canvas the button downloads */
  window.AqeeqLifePathCard = {
    build: function () { return buildExportCanvas(cardData()); }
  };
  var META = { name: '', date: '', trait: '' };

  function stripLabel(el) {
    var t = txt(el);
    var lab = el.querySelector ? el.querySelector('.lph-pl') : null;
    if (lab) {
      var l = txt(lab);
      if (l && t.indexOf(l) === 0) t = t.slice(l.length).trim();
    }
    return t;
  }

  function readMeta() {
    var card = document.querySelector('#lpresult .chart-summary-card');
    if (!card) return;
    var b = card.querySelector('.lph-nm b') || card.querySelector('.lph-cap b');
    META.name = txt(b);
    var m = card.querySelector('.lph-m');
    var dateEl = null, traitEl = null;
    Array.prototype.forEach.call(m ? m.children : [], function (el) {
      if (el.className && String(el.className).indexOf('lph-pill-n') > -1) return;
      if (!dateEl) dateEl = el;
      else if (!traitEl) traitEl = el;
    });
    META.date = dateEl ? stripLabel(dateEl) : '';
    META.trait = traitEl ? stripLabel(traitEl) : '';
  }

  function render() {
    var host = document.getElementById('lpresult');
    if (!host || host.hasAttribute('hidden') || host.children.length < 3) return;
    var sec = document.getElementById('lifepath');
    if (sec) { sec.style.setProperty('background', '#fff', 'important'); sec.style.setProperty('background-image', 'none', 'important'); }
    host.style.setProperty('background', '#fff', 'important');
    [document.documentElement, document.body].forEach(function (el) {
      if (!el) return;
      el.style.setProperty('background', '#fff', 'important');
      el.style.setProperty('background-image', 'none', 'important');
    });
    swapIcon();
    var card = host.querySelector('.chart-summary-card');
    decorateCard(card);
    readMeta();
    if (card) card.style.setProperty('display', 'none', 'important');
    var d = readData();
    if (!d.lp) return;
    var sig = d.lp + '|' + d.peaks.map(function (p) { return p.v + p.age; }).join(',') + '|' +
      d.chal.map(function (c) { return c.v; }).join(',') + '|' + d.name.map(function (n) { return n.n; }).join(',');
    var existing = host.querySelector('.' + ROOT_ID);
    if (existing && existing.getAttribute('data-sig') === sig) { bindZoom(existing); return; }
    var node = document.createElement('div');
    node.className = ROOT_ID;
    node.setAttribute('data-sig', sig);
    node.innerHTML = buildCard(d);
    if (existing && existing.parentNode) existing.parentNode.replaceChild(node, existing);
    else if (card && card.parentNode) card.parentNode.insertBefore(node, card.nextSibling);
    else host.insertBefore(node, host.firstChild);
    bindZoom(node);
  }

  var observed = null, mo = null, pending = false;

  /* the site can replace #lpresult when a new reading is drawn, so the observer
     is re-attached whenever the host element changes */
  function attach() {
    var host = document.getElementById('lpresult');
    if (!host || host === observed) return;
    if (mo) mo.disconnect();
    observed = host;
    if (host && window.MutationObserver) {
      mo = new MutationObserver(function () {
        if (pending) return;
        pending = true;
        setTimeout(function () { pending = false; render(); }, 60);
      });
      mo.observe(host, { childList: true, subtree: true });
    }
  }

  function refreshSoon(ms) {
    setTimeout(function () { attach(); render(); }, ms);
  }

  function boot() {
    ensureStyle();
    attach();
    render();
    if (document.addEventListener) {
      document.addEventListener('submit', function () { refreshSoon(900); refreshSoon(2400); }, true);
      document.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#lpform button, #lpform [type=submit], [data-lph]')) refreshSoon(500);
      }, true);
      window.addEventListener('hashchange', function () { refreshSoon(220); });
    }
    if (window.addEventListener) {
      var rt = 0;
      window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(function () {
          var c = document.querySelector('#lpresult .chart-summary-card');
          if (c) c.style.setProperty('display', 'none', 'important');
          applyZoom(document.querySelector('.' + ROOT_ID));
        }, 150);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
