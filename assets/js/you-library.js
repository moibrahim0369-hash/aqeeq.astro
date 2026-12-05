/* «أنت» · توصيل مكتبة العبورات (assets/data/transits) ومكتبة الأنماط (assets/data/patterns) بالخريطة الحقيقية.
   لا نصوص جديدة هنا: كل بطاقة تفتح نصها الكامل من ملفاته. الفهرسان يُقرآن وقت التشغيل، فأي نص يُضاف لاحقًا يظهر بلا تعديل كود. */
(function () {
  'use strict';
  if (window.AqYouLib) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var DAY = 864e5;
  var norm = function (x) { return ((x % 360) + 360) % 360; };
  var delta = function (a, b) { return ((a - b + 540) % 360) - 180; };
  var SGEN = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  var SGAR = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var HN = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
  var PN = { sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو', chiron: 'كيرون', lilith: 'ليليث', northnode: 'العقدة الشمالية', southnode: 'العقدة الجنوبية', ascendant: 'الطالع', midheaven: 'وسط السماء', asc: 'الطالع', mc: 'وسط السماء', desc: 'الهابط', ic: 'قاع السماء', truenode: 'العقدة الشمالية', node: 'العقدة الشمالية' };
  var ASPN = { conj: 'اقتران', opp: 'مقابلة', sq: 'تربيع', tri: 'تثليث', sext: 'سداسي', semi: 'نصف تربيع', quin: 'خماسي' };
  /* أركان البيوت: الحاكم الحديث (بلوتو للعقرب، أورانوس للدلو، نبتون للحوت) — وهو ما تستخدمه نصوص المكتبة */
  var RULER = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'pluto', 'jupiter', 'saturn', 'uranus', 'neptune'];
  var ST = { tr: null, pt: null, trP: null, ptP: null, byId: null, cycles: null, cycKey: null };
  /* سطر الوضع فوق العنوان: يُبنى من معرّف النص نفسه (نفس صيغ المكتبة) */
  var GLY = { sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇', chiron: '⚷', lilith: '⚸', northnode: '☊', southnode: '☋', ascendant: 'AC', asc: 'AC', midheaven: 'MC', mc: 'MC', truenode: '☊', node: '☊' };
  function labelOf(it) {
    var id = String(it.id || ''), m;
    if ((m = /^bold-ast-house-([a-z]+)-(\d+)$/.exec(id))) return { g: GLY[m[1]] || '✦', t: (PN[m[1]] || m[1]) + ' في البيت ' + HN[+m[2] - 1] };
    if ((m = /^bold-ast-sign-([a-z]+)-([a-z]+)$/.exec(id))) return { g: GLY[m[1]] || '✦', t: (PN[m[1]] || m[1]) + ' في برج ' + (SGAR[SGEN.indexOf(m[2])] || m[2]) };
    if ((m = /^bold-ast-asp-([a-z]+)-([a-z]+)-([a-z]+)$/.exec(id))) return { g: GLY[m[1]] || '✦', t: (ASPN[m[3]] || m[3]) + ' ' + (PN[m[1]] || m[1]) + ' و' + (PN[m[2]] || m[2]) };
    if ((m = /^bold-ast-pair-(house|sign)-([a-z]+)-([a-z]+)-(.+)$/.exec(id))) return { g: GLY[m[2]] || '✦', t: (PN[m[2]] || m[2]) + ' و' + (PN[m[3]] || m[3]) };
    if ((m = /^bold-ast-triple-sign-([a-z]+)-([a-z]+)-([a-z]+)-([a-z]+)$/.exec(id))) return { g: '✦', t: (PN[m[1]] || m[1]) + ' و' + (PN[m[2]] || m[2]) + ' و' + (PN[m[3]] || m[3]) };
    if ((m = /^bold-ast-triple-house-([a-z]+)-([a-z]+)-([a-z]+)-(\d+)$/.exec(id))) return { g: '✦', t: (PN[m[1]] || m[1]) + ' و' + (PN[m[2]] || m[2]) + ' و' + (PN[m[3]] || m[3]) + ' في البيت ' + HN[+m[4] - 1] };
    if ((m = /^bold-ast-ruler-(\d+)-in-(\d+)$/.exec(id))) return { g: '⌂', t: 'حاكم البيت ' + HN[+m[1] - 1] + ' في البيت ' + HN[+m[2] - 1] };
    if ((m = /^bold-ast-retro-([a-z]+)$/.exec(id))) return { g: '℞', t: (PN[m[1]] || m[1]) + ' الراجع في ميلادك' };
    if (/^bold-ast-pat-/.test(id)) return { g: '✧', t: it.tag || '' };
    var c = catalogOf(it);
    if (c) {
      var q = c.split('|');
      if (q[1] === 'in') return { g: GLY[q[0]] || '✦', t: (PN[q[0]] || q[0]) + ' ' + (/^h\d+$/.test(q[2]) ? 'في البيت ' + HN[+q[2].slice(1) - 1] : 'في ' + (SGAR[SGEN.indexOf(q[2])] || q[2])) };
      return { g: GLY[q[0]] || '✦', t: (ASPN[q[1]] || q[1]) + ' ' + (PN[q[0]] || q[0]) + ' ب' + (PN[q[2]] || q[2]) };
    }
    return { g: '✦', t: it.tag || '' };
  }

  /* ---------- قراءة الفهرسين وقت التشغيل ---------- */
  function fetchJson(u) { return fetch(u, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); }
  function loadTransits() {
    if (ST.trP) return ST.trP;
    ST.trP = fetchJson('assets/data/transits/index.json').then(function (j) {
      var items = (j && j.items) || [], byCatalog = {}, byId = {};
      items.forEach(function (it) {
        byId[it.id] = it;
        var c = catalogOf(it);
        if (c) byCatalog[c] = it;
      });
      ST.tr = { items: items, byCatalog: byCatalog, byId: byId };
      if (ST.byId) { for (var k in byId) ST.byId[k] = byId[k]; } else ST.byId = byId;
      return ST.tr;
    }).catch(function () { ST.trP = null; return null; });
    return ST.trP;
  }
  function loadPatterns() {
    if (ST.ptP) return ST.ptP;
    ST.ptP = fetchJson('assets/data/patterns/index.json').then(function (j) {
      var items = (j && j.items) || [], byId = {};
      items.forEach(function (it) { byId[it.id] = it; });
      ST.pt = { items: items, byId: byId };
      if (ST.byId) { for (var k in byId) ST.byId[k] = byId[k]; } else ST.byId = byId;
      return ST.pt;
    }).catch(function () { ST.ptP = null; return null; });
    return ST.ptP;
  }
  /* مفتاح العبور: من catalog إن وُجد، وإلا من المعرّف نفسه (كل الصيغ: tr-cyc-…, tr-{planet}-in-h{n}, tr-{planet}-in-{sign}) */
  function catalogOf(it) {
    if (it.catalog) return it.catalog;
    var id = String(it.id || ''), m;
    if ((m = /^tr-cyc-([a-z]+)-(conj|opp|sq|tri|sext)-([a-z]+)$/.exec(id))) return m[1] + '|' + m[2] + '|' + m[3];
    if ((m = /^tr-([a-z]+)-in-h(\d+)$/.exec(id))) return m[1] + '|in|h' + m[2];
    if ((m = /^tr-([a-z]+)-in-([a-z]+)$/.exec(id))) return m[1] + '|in|' + m[2];
    return null;
  }
  function item(id) { return (ST.byId && ST.byId[id]) || null; }

  /* ---------- الخريطة ---------- */
  function houseOf(ch, lon) {
    try { if (window.AqeeqLive && window.AqeeqLive.houseOf) return window.AqeeqLive.houseOf(ch, lon); } catch (e) {}
    return Math.floor(norm(lon - (ch.asc || 0)) / 30) + 1;
  }
  function bodies(ch) {
    var out = {}, map = {};
    (ch.bodies || []).forEach(function (b) { var k = String(b.key || '').toLowerCase(); map[k] = b; });
    var add = function (key, lon, retro, house) {
      var l = norm(lon);
      out[key] = { key: key, lon: l, si: Math.floor(l / 30), house: house || houseOf(ch, l), retro: !!retro };
    };
    ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'chiron', 'lilith'].forEach(function (k) {
      var b = map[k]; if (b && Number.isFinite(b.lon)) add(k, b.lon, b.retro, b.house);
    });
    var nd = map.northnode || map.truenode || map.node;
    if (nd && Number.isFinite(nd.lon)) { add('northnode', nd.lon, nd.retro, nd.house); add('southnode', nd.lon + 180, nd.retro, null); }
    if (ch.known && Number.isFinite(ch.asc)) { out.ascendant = { key: 'ascendant', lon: norm(ch.asc), si: Math.floor(norm(ch.asc) / 30), house: 1, retro: false }; }
    if (ch.known && Number.isFinite(ch.mc)) { out.midheaven = { key: 'midheaven', lon: norm(ch.mc), si: Math.floor(norm(ch.mc) / 30), house: 10, retro: false }; }
    return out;
  }
  var PLORDER = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'chiron', 'lilith', 'northnode', 'southnode', 'ascendant', 'midheaven'];

  /* ---------- الأنماط: مطابقة مواضع صاحب الخريطة وحده ---------- */
  var ORB = { conj: 8, opp: 8, sq: 7, tri: 7, sext: 5, semi: 2, quin: 2 };
  function orbOf(a, b, asp) {
    var o = ORB[asp] || 5;
    if (a === 'sun' || a === 'moon' || b === 'sun' || b === 'moon') o += 1;
    if ((a === 'pluto' || b === 'pluto') && asp !== 'conj') o -= 1;
    return o;
  }
  function matchedAspect(bp, a, b) {
    var d = Math.abs(delta(bp[a].lon, bp[b].lon)), best = null;
    ['conj', 'opp', 'sq', 'tri', 'sext', 'semi', 'quin'].forEach(function (k) {
      var angle = { conj: 0, opp: 180, sq: 90, tri: 120, sext: 60, semi: 45, quin: 150 }[k];
      var off = Math.abs(d - angle);
      if (off <= orbOf(a, b, k) && (!best || off < best.off)) best = { k: k, off: off };
    });
    return best;
  }
  function pick(ids) { for (var i = 0; i < ids.length; i++) { var it = item(ids[i]); if (it) return it; } return null; }
  function matchPatterns(ch) {
    var bp = bodies(ch), G = [], seen = {}, add = function (g, it, note) {
      if (!it || seen[it.id]) return; seen[it.id] = 1; G.push({ g: g, it: it, note: note || '' });
    };
    var planets = PLORDER.filter(function (k) { return bp[k] && k !== 'ascendant' && k !== 'midheaven'; });

    /* كواكب في البيوت */
    planets.forEach(function (k) {
      if (k === 'southnode') return;
      add('house', item('bold-ast-house-' + k + '-' + bp[k].house), 'البيت ' + HN[bp[k].house - 1] + ' · ' + SGAR[bp[k].si]);
    });
    /* كواكب في الأبراج */
    PLORDER.forEach(function (k) {
      if (!bp[k]) return;
      var key = k === 'ascendant' ? 'ascendant' : k === 'midheaven' ? 'midheaven' : k;
      add('sign', item('bold-ast-sign-' + key + '-' + SGEN[bp[k].si]), SGAR[bp[k].si]);
    });
    /* الزوايا بين نقاط الخريطة */
    var pts = PLORDER.filter(function (k) { return bp[k]; });
    for (var i = 0; i < pts.length; i++) {
      for (var j = i + 1; j < pts.length; j++) {
        var a = pts[i], b = pts[j], m = matchedAspect(bp, a, b);
        if (!m) continue;
        var it = pick(['bold-ast-asp-' + a + '-' + b + '-' + m.k, 'bold-ast-asp-' + b + '-' + a + '-' + m.k]);
        add('asp', it, ASPN[m.k] + ' بفارق ' + m.off.toFixed(1) + '°');
      }
    }
    /* كواكب في بيت واحد / برج واحد */
    for (var x = 0; x < planets.length; x++) {
      for (var y = x + 1; y < planets.length; y++) {
        var p1 = planets[x], p2 = planets[y];
        if (bp[p1].house === bp[p2].house) {
          add('pair', pick(['bold-ast-pair-house-' + p1 + '-' + p2 + '-' + bp[p1].house, 'bold-ast-pair-house-' + p2 + '-' + p1 + '-' + bp[p1].house]), 'البيت ' + HN[bp[p1].house - 1]);
        }
        if (bp[p1].si === bp[p2].si) {
          add('pair', pick(['bold-ast-pair-sign-' + p1 + '-' + p2 + '-' + SGEN[bp[p1].si], 'bold-ast-pair-sign-' + p2 + '-' + p1 + '-' + SGEN[bp[p1].si]]), SGAR[bp[p1].si]);
        }
      }
    }
    /* ثلاثية في برج واحد */
    var bySign = {};
    planets.forEach(function (k) { if (k === 'southnode') return; (bySign[bp[k].si] = bySign[bp[k].si] || []).push(k); });
    Object.keys(bySign).forEach(function (si) {
      var arr = bySign[si]; if (arr.length < 3) return;
      for (var a1 = 0; a1 < arr.length; a1++) for (var b1 = a1 + 1; b1 < arr.length; b1++) for (var c1 = b1 + 1; c1 < arr.length; c1++) {
        var trio = [arr[a1], arr[b1], arr[c1]], perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], ids = [];
        perms.forEach(function (pm) { ids.push('bold-ast-triple-sign-' + trio[pm[0]] + '-' + trio[pm[1]] + '-' + trio[pm[2]] + '-' + SGEN[si]); });
        add('triple', pick(ids), SGAR[si]);
      }
    });
    /* ثلاثية في بيت واحد */
    var byHouse = {};
    planets.forEach(function (k) { if (k === 'southnode') return; (byHouse[bp[k].house] = byHouse[bp[k].house] || []).push(k); });
    Object.keys(byHouse).forEach(function (hs) {
      var arr = byHouse[hs]; if (arr.length < 3) return;
      for (var a2 = 0; a2 < arr.length; a2++) for (var b2 = a2 + 1; b2 < arr.length; b2++) for (var c2 = b2 + 1; c2 < arr.length; c2++) {
        add('trih', item('bold-ast-triple-house-' + arr[a2] + '-' + arr[b2] + '-' + arr[c2] + '-' + hs), 'البيت ' + HN[+hs - 1]);
      }
    });
    /* حكام البيوت */
    if (ch.known) {
      for (var h = 1; h <= 12; h++) {
        var cusp = cuspLon(ch, h); if (cusp == null) continue;
        var ruler = RULER[Math.floor(norm(cusp) / 30)], rb = bp[ruler];
        if (!rb) continue;
        add('ruler', item('bold-ast-ruler-' + h + '-in-' + rb.house), 'حاكم ' + HN[h - 1] + ' في ' + HN[rb.house - 1]);
      }
    }
    /* أنماط الخريطة */
    var houseCount = {}, signCount = {}, elCount = { fire: 0, earth: 0, air: 0, water: 0 }, mdCount = { cardinal: 0, fixed: 0, mutable: 0 }, hemi = { north: 0, south: 0, east: 0, west: 0 };
    planets.forEach(function (k) {
      if (k === 'southnode') return;
      houseCount[bp[k].house] = (houseCount[bp[k].house] || 0) + 1;
      signCount[bp[k].si] = (signCount[bp[k].si] || 0) + 1;
      elCount[['fire', 'earth', 'air', 'water'][bp[k].si % 4]]++;
      mdCount[['cardinal', 'fixed', 'mutable'][bp[k].si % 3]]++;
      var hs = bp[k].house;
      if (hs <= 6) hemi.north++; else hemi.south++;
      if (hs >= 10 || hs <= 3) hemi.east++; else hemi.west++;
    });
    var topH = topKey(houseCount), topS = topKey(signCount);
    if (topH) add('pat', item('bold-ast-pat-dominance-house-' + topH), 'البيت ' + HN[topH - 1]);
    if (topS != null) add('pat', item('bold-ast-pat-dominance-sign-' + SGEN[topS]), SGAR[topS]);
    add('pat', item('bold-ast-pat-element-' + topKey(elCount)));
    add('pat', item('bold-ast-pat-modality-' + topKey(mdCount)));
    add('pat', item('bold-ast-pat-hemisphere-' + topKey(hemi)));
    /* الأشكال: ستيليوم، مثلث كبير، مربع تائي، صليب كبير */
    if (topS != null && signCount[topS] >= 3) add('pat', item('bold-ast-pat-figure-stellium'));
    add('pat', figureOf(bp, 'grandtrine') ? item('bold-ast-pat-figure-grandtrine') : null);
    add('pat', figureOf(bp, 'tsquare') ? item('bold-ast-pat-figure-tsquare') : null);
    add('pat', figureOf(bp, 'grandcross') ? item('bold-ast-pat-figure-grandcross') : null);
    /* كواكب راجعة في الميلاد */
    planets.forEach(function (k) { if (bp[k].retro && k !== 'southnode' && k !== 'northnode') add('retro', item('bold-ast-retro-' + k)); });
    return G;
  }
  function topKey(o) { var best = null, n = -1; Object.keys(o).forEach(function (k) { if (o[k] > n) { n = o[k]; best = k; } }); return best; }
  function cuspLon(ch, h) {
    var c = ch.cusps || []; if (!c.length) { return ch.known ? norm((ch.asc || 0) + (h - 1) * 30) : null; }
    var off = c.length >= 13 ? 1 : 0, v = c[h - 1 + off];
    return Number.isFinite(v) ? norm(v) : null;
  }
  function figureOf(bp, kind) {
    var keys = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    var near = function (a, b, ang) { return Math.abs(Math.abs(delta(bp[a].lon, bp[b].lon)) - ang) <= 6; };
    for (var i = 0; i < keys.length; i++) for (var j = i + 1; j < keys.length; j++) {
      if (!bp[keys[i]] || !bp[keys[j]]) continue;
      if (kind === 'grandtrine' && near(keys[i], keys[j], 120)) {
        for (var k = j + 1; k < keys.length; k++) if (bp[keys[k]] && near(keys[i], keys[k], 120) && near(keys[j], keys[k], 120)) return true;
      }
      if (kind === 'tsquare' && near(keys[i], keys[j], 180)) {
        for (var k2 = 0; k2 < keys.length; k2++) if (bp[keys[k2]] && k2 !== i && k2 !== j && near(keys[i], keys[k2], 90) && near(keys[j], keys[k2], 90)) return true;
      }
      if (kind === 'grandcross' && near(keys[i], keys[j], 180)) {
        for (var m = j + 1; m < keys.length; m++) for (var n = m + 1; n < keys.length; n++) {
          if (!bp[keys[m]] || !bp[keys[n]]) continue;
          if (near(keys[m], keys[n], 180) && near(keys[i], keys[m], 90) && near(keys[j], keys[n], 90)) return true;
        }
      }
    }
    return false;
  }

  /* ---------- العبورات: مواعيد حقيقية من محرك الموقع ---------- */
  var PSTEP = { sun: 2, moon: 0.5, mercury: 2, venus: 2, mars: 3, jupiter: 10, saturn: 14, uranus: 20, neptune: 25, pluto: 30, chiron: 15, northnode: 15 };
  var POSC = {};
  function posAt(ms) {
    var k = Math.round(ms / DAY), c = POSC[k]; if (c) return c;
    var ch = window.Astro.chart({ utcMs: k * DAY, lat: 30, lon: 31, known: false }), o = {};
    (ch.bodies || []).forEach(function (b) { o[String(b.key).toLowerCase()] = norm(b.lon); });
    if (Object.keys(POSC).length > 4000) POSC = {};
    return (POSC[k] = o);
  }
  function lonOf(k, ms) { var p = posAt(ms), v = p[k === 'northnode' ? 'node' : k]; if (v == null) v = p[k]; return Number.isFinite(v) ? v : null; }
  function valOf(ch, k, ms, kind) {
    var l = lonOf(k, ms); if (l == null) return null;
    return kind === 'sign' ? Math.floor(l / 30) : houseOf(ch, l);
  }
  /* فترة وجود الكوكب في نفس البرج/البيت الآن: بداية ونهاية حقيقيتان */
  function period(ch, k, kind, now) {
    var v = valOf(ch, k, now, kind); if (v == null) return null;
    var step = (PSTEP[k] || 10) * DAY, limit = 5 * 365 * DAY, t, last, i;
    var lo = now;
    for (i = 1, t = now - step; i < 900; i++, t = now - i * step) {
      if (now - t > limit) break;
      if (valOf(ch, k, t, kind) === v) lo = t; else break;
    }
    var hi = now;
    for (i = 1, t = now + step; i < 900; i++, t = now + i * step) {
      if (t - now > limit) break;
      if (valOf(ch, k, t, kind) === v) hi = t; else break;
    }
    if (lo === now && hi === now) return null;
    var start = refine(ch, k, kind, v, lo - step, lo), end = refine(ch, k, kind, v, hi, hi + step);
    return { start: start, end: end };
  }
  function refine(ch, k, kind, v, outside, inside) {
    var lo = outside, hi = inside; /* lo خارج الفترة، hi داخلها */
    for (var i = 0; i < 40 && hi - lo > 3600e3; i++) {
      var mid = Math.round((lo + hi) / 2);
      if (valOf(ch, k, mid, kind) === v) hi = mid; else lo = mid;
    }
    return hi;
  }
  /* عبورات الكواكب السريعة (شمس/عطارد/زهرة/مريخ) على نقاط خريطتك: لحظات الزاوية الدقيقة */
  var FAST = ['sun', 'mercury', 'venus', 'mars'], FASTASP = [['conj', 0], ['sext', 60], ['sq', 90], ['tri', 120], ['opp', 180]];
  function fastHits(ch) {
    var bp = bodies(ch), now = Date.now(), from = Math.floor((now - 10 * DAY) / DAY) * DAY, to = from + 105 * DAY, out = [], prev = {};
    var pts = [['sun', 'sun'], ['moon', 'moon'], ['mercury', 'mercury'], ['venus', 'venus'], ['mars', 'mars'], ['saturn', 'saturn'], ['jupiter', 'jupiter'], ['asc', 'ascendant'], ['mc', 'midheaven']];
    for (var t = from; t <= to; t += DAY) {
      var p = posAt(t);
      for (var i = 0; i < FAST.length; i++) {
        var k = FAST[i], lon = p[k]; if (lon == null) continue;
        for (var j = 0; j < pts.length; j++) {
          var nb = bp[pts[j][1]]; if (!nb) continue;
          for (var a = 0; a < FASTASP.length; a++) {
            var f = delta(lon, nb.lon) - FASTASP[a][1], key = k + '|' + FASTASP[a][0] + '|' + pts[j][0], pv = prev[key];
            if (pv !== undefined && Math.abs(f - pv) < 20 && ((pv < 0 && f >= 0) || (pv > 0 && f <= 0))) {
              var frac = Math.abs(pv) / (Math.abs(pv) + Math.abs(f) || 1);
              out.push({ id: 'tr-cyc-' + k + '-' + FASTASP[a][0] + '-' + pts[j][0], t: t - DAY + frac * DAY });
            }
            prev[key] = f;
          }
        }
      }
    }
    return out.sort(function (x, y) { return x.t - y.t; });
  }
  function fmtD(ms) { return new Date(ms).toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function fmtM(ms) { return new Date(ms).toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric' }); }
  function durAr(ms) {
    var d = Math.max(1, Math.round(ms / DAY));
    if (d < 45) return d === 1 ? 'يوم' : d === 2 ? 'يومان' : d + ' يوم';
    var m = Math.round(d / 30.44);
    if (m < 24) return m === 1 ? 'شهر' : m === 2 ? 'شهران' : m + ' شهر';
    var y = Math.round(d / 365.25 * 10) / 10;
    return (y % 1 ? String(y) : String(Math.round(y))) + ' سنة';
  }
  /* كل عبورات النقاط: من محرك الدورات نفسه (AqeeqYou.cycles) — مواعيد محسوبة، لا تجريبية */
  function cycles(ch) {
    var key = Math.floor(Date.now() / DAY) + '|' + (ch.bodies && ch.bodies[0] ? ch.bodies[0].lon.toFixed(4) : '');
    if (ST.cycles && ST.cycKey === key) return ST.cycles;
    var list = [];
    try { list = (window.AqeeqYou && window.AqeeqYou.cycles(ch, Math.floor(Date.now() / DAY) * DAY)) || []; } catch (e) { list = []; }
    ST.cycKey = key; ST.cycles = list; return list;
  }

  /* ---------- بناء الصفحات ---------- */
  function emptyNote(t) { return '<div class="yt-empty"><p>' + esc(t) + '</p></div>'; }
  function libCard(it, meta) {
    var L = labelOf(it);
    return '<article class="yt-c yt-libc"><span class="yt-k">' + esc(L.t || it.tag || '') + '</span><h3>' + esc(it.title || '') + '</h3>' +
      (it.hook ? '<p>' + esc(it.hook) + '</p>' : '') + (meta ? '<span class="yt-x">' + esc(meta) + '</span>' : '') +
      '<button type="button" class="yt-more" data-lib="' + esc(it.id) + '"><span>اقرأ النص كاملًا</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></article>';
  }
  function transitsHtml(ch) {
    var now = Date.now();
    if (!ST.tr) { loadTransits().then(function (ok) { if (ok && window.__aqYouLibPaint) window.__aqYouLibPaint(); }); return '<p class="yt-lab">عبوراتك من المكتبة</p>' + emptyNote('نجهّز عبوراتك…'); }
    var list = cycles(ch), cur = [], up = [], seen = {}, out = '';
    list.forEach(function (c) {
      var it = ST.tr.byCatalog[c.t + '|' + c.asp + '|' + c.n];
      if (!it || seen[it.id]) return;
      if (c.start <= now && c.end >= now) { seen[it.id] = 1; cur.push({ it: it, c: c }); }
      else if (c.start > now && c.start <= now + 400 * DAY) { seen[it.id] = 1; up.push({ it: it, c: c }); }
    });
    cur.sort(function (a, b) { return a.c.end - b.c.end; });
    up.sort(function (a, b) { return a.c.start - b.c.start; });
    if (cur.length) {
      out += '<p class="yt-lab">تعمل عليك الآن</p><div class="yt-stack">' + cur.map(function (o) {
        return libCard(o.it, o.c.tn + ' ' + o.c.an + ' ' + o.c.nn + ' · ' + fmtM(o.c.start) + ' ← ' + fmtM(o.c.end) + ' · باقي ' + durAr(o.c.end - now));
      }).join('') + '</div>';
    }
    if (up.length) {
      out += '<p class="yt-lab">تقترب منك</p><div class="yt-rows">' + up.map(function (o) {
        var L = labelOf(o.it);
        return '<button type="button" class="yt-row yt-lib" data-lib="' + esc(o.it.id) + '"><span class="yt-bd"><i aria-hidden="true">' + esc(L.g) + '</i></span><span class="yt-row-t"><b>' + esc(o.it.title || '') + '</b><small>' + esc(L.t + ' · تبدأ ' + fmtD(o.c.start) + ' ← ' + fmtD(o.c.end)) + '</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>';
      }).join('') + '</div>';
    }
    /* عبورات الكواكب على بيوتك وأبراجك الآن، بمواعيد دخول وخروج حقيقية */
    var bp = bodies(ch), rows = [];
    Object.keys(PSTEP).forEach(function (k) {
      if (k === 'moon') return;
      var per = period(ch, k, 'house', now); if (!per) return;
      var h = valOf(ch, k, now, 'house'), it = ST.tr.byCatalog[k + '|in|h' + h];
      if (it) rows.push({ it: it, per: per, meta: PN[k] + ' في بيتك ' + HN[h - 1] + ' · ' + fmtD(per.start) + ' ← ' + fmtD(per.end) + ' · ' + durAr(per.end - per.start) });
    });
    if (rows.length) out += '<p class="yt-lab">تعبر بيوتك الآن</p><div class="yt-stack">' + rows.map(function (r) { return libCard(r.it, r.meta); }).join('') + '</div>';
    var srows = [];
    Object.keys(PSTEP).forEach(function (k) {
      if (k === 'moon') return;
      var l = lonOf(k, now); if (l == null) return;
      var si = Math.floor(l / 30), it = ST.tr.byCatalog[k + '|in|' + SGEN[si]];
      if (!it) return;
      var per = period(ch, k, 'sign', now);
      srows.push({ it: it, meta: PN[k] + ' في ' + SGAR[si] + (per ? ' · ' + fmtD(per.start) + ' ← ' + fmtD(per.end) : '') });
    });
    if (srows.length) out += '<p class="yt-lab">الآن في أبراج السماء</p><div class="yt-stack">' + srows.map(function (r) { return libCard(r.it, r.meta); }).join('') + '</div>';
    var ml = lonOf('moon', now), mit = ml == null ? null : ST.tr.byCatalog['moon|in|' + SGEN[Math.floor(ml / 30)]];
    if (mit) { var mp = period(ch, 'moon', 'sign', now); out += '<p class="yt-lab">قمر اليوم</p><div class="yt-stack">' + libCard(mit, SGAR[Math.floor(ml / 30)] + (mp ? ' · حتى ' + fmtD(mp.end) : '')) + '</div>'; }
    /* عبورات الكواكب السريعة على نقاط خريطتك: نافذة ثلاثة أشهر قادمة، بمواعيد دقيقة */
    var fh = fastHits(ch).filter(function (x) { return x.t >= now - 3 * DAY && x.t <= now + 92 * DAY; }), frows = [], fseen = {};
    fh.forEach(function (x) {
      var it = item(x.id); if (!it || fseen[x.id]) return; fseen[x.id] = 1;
      var L = labelOf(it);
      frows.push('<button type="button" class="yt-row yt-lib" data-lib="' + esc(it.id) + '"><span class="yt-bd"><i aria-hidden="true">' + esc(L.g) + '</i></span><span class="yt-row-t"><b>' + esc(it.title || '') + '</b><small>' + esc(L.t + ' · ' + fmtD(x.t)) + '</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>');
    });
    if (frows.length) out += '<p class="yt-lab">تمر بك خلال ثلاثة أشهر · ' + frows.length + '</p><div class="yt-rows">' + frows.join('') + '</div>';
    if (!out) out = emptyNote('لا توجد عبورات مطابقة الآن. جرّب وقت ميلاد أدق.');
    return out;
  }
  var GROUPS = [
    ['house', 'كواكبك في البيوت'],
    ['sign', 'كواكبك في الأبراج'],
    ['asp', 'الزوايا بين نقاط خريطتك'],
    ['pair', 'كواكب تشترك في بيت أو برج'],
    ['triple', 'ثلاثية في برج واحد'],
    ['trih', 'ثلاثة كواكب في بيت واحد'],
    ['ruler', 'حكام بيوتك'],
    ['pat', 'أنماط خريطتك'],
    ['retro', 'كواكب راجعة في ميلادك']
  ];
  function patternsHtml(ch) {
    if (!ST.pt) { loadPatterns().then(function (ok) { if (ok && window.__aqYouLibPaint) window.__aqYouLibPaint(); }); return '<p class="yt-lab">نمطك من المكتبة</p>' + emptyNote('نجهّز صفات خريطتك…'); }
    var m = matchPatterns(ch), out = '', total = 0;
    GROUPS.forEach(function (g) {
      var rows = m.filter(function (x) { return x.g === g[0]; });
      if (!rows.length) return;
      total += rows.length;
      out += '<p class="yt-lab">' + esc(g[1]) + ' · ' + rows.length + '</p><div class="yt-rows">' + rows.map(function (x) {
        var L = labelOf(x.it);
        return '<button type="button" class="yt-row yt-lib" data-lib="' + esc(x.it.id) + '"><span class="yt-bd"><i aria-hidden="true">' + esc(L.g) + '</i></span><span class="yt-row-t"><b>' + esc(x.it.title || '') + '</b><small>' + esc(x.note || x.it.hook || '') + '</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button>';
      }).join('') + '</div>';
    });
    if (!total) return emptyNote('لا توجد صفات مطابقة في المكتبة لهذه الخريطة.');
    return out;
  }

  /* ---------- ورقة النص الكامل ---------- */
  function openLib(id) {
    var it = item(id); if (!it) return;
    var old = document.getElementById('yt-lib-sheet'); if (old) old.remove();
    var el = document.createElement('div'); el.id = 'yt-lib-sheet'; el.className = 'yt-sheet';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    var lbl = labelOf(it).t || it.tag || '';
    el.innerHTML = '<div class="yt-sh-top"><button type="button" class="yt-sh-x" data-lib-close aria-label="إغلاق"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div><small>' + esc(lbl || it.tag || '') + '</small><h3>' + esc(it.title || '') + '</h3></div></div>' +
      '<div class="yt-sh-s"><div class="yt-sh-c"><p class="yt-lead">' + esc(it.hook || '') + '</p><div id="yt-lib-body"><p class="yt-quiet">نجهّز النص…</p></div><button type="button" class="yt-sh-end" data-lib-close>إغلاق</button></div></div>';
    document.body.appendChild(el); document.documentElement.classList.add('yt-open');
    requestAnimationFrame(function () { el.classList.add('on'); });
    if (window.AqAudioBar) window.AqAudioBar.attach(it.id, el.querySelector('.yt-lead'), function () { return el.isConnected; });
    fetch(it.bodyUrl).then(function (r) { return r.json(); }).then(function (j) {
      var blocks = (j && j.body) || [], html = '', firstP = true;
      blocks.forEach(function (b, bi) {
        var t = String(b.x == null ? '' : b.x);
        if (!t) return;
        if (bi === 0 && /\w\|\w/.test(t)) return; /* سطر تقني (مفتاح) لا يُعرض */
        if (b.t === 'h2' || b.t === 'h3') { html += '<h4>' + esc(t) + '</h4>'; firstP = true; }
        else if (b.t === 'li') html += '<p>· ' + esc(t) + '</p>';
        else { html += '<p' + (firstP && /^الملخص/.test(t) ? ' class="yt-quiet"' : '') + '>' + esc(t) + '</p>'; firstP = false; }
      });
      var box = document.getElementById('yt-lib-body');
      if (box) box.innerHTML = html || '<p class="yt-quiet">لا يوجد نص محفوظ لهذا العنصر بعد.</p>';
    }).catch(function () { var box = document.getElementById('yt-lib-body'); if (box) box.innerHTML = '<p class="yt-quiet">تعذّر تحميل النص. تحقق من الاتصال وأعد المحاولة.</p>'; });
  }
  function closeLib() { var el = document.getElementById('yt-lib-sheet'); if (el) el.remove(); document.documentElement.classList.remove('yt-open'); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-lib],[data-lib-close]') : null; if (!t) return;
    if (t.hasAttribute('data-lib-close')) { closeLib(); return; }
    e.preventDefault(); openLib(t.getAttribute('data-lib'));
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLib(); });
  window.addEventListener('hashchange', closeLib);

  window.AqYouLib = { loadTransits: loadTransits, loadPatterns: loadPatterns, transitsHtml: transitsHtml, patternsHtml: patternsHtml, open: openLib, matchPatterns: matchPatterns, bodies: bodies, loaded: function () { return { transits: !!ST.tr, patterns: !!ST.pt }; } };
})();
