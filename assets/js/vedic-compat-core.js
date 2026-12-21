/* توافق فيدي: أشتاكوتا (٨ كوتات) + داشاكوتا (١٠ بوروثام) + مانجليك للطرفين.
   حساب فقط. المدخلات: خريطة نجمية لكل طرف (لاهيري). لا نصوص ولا DOM. */
(function (root) {
  'use strict';
  var SG = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  var NK = ['أشويني','بهراني','كريتيكا','روهيني','ميريغاشيرا','أردرا','بونارفاسو','بوشيا','أشليشا','مَغا','بورفا فالغوني','أوتارا فالغوني','هاستا','تشيترا','سواتي','فيشاكا','أنورادا','جيشتا','مولا','بورفا أشاضا','أوتارا أشاضا','شرافانا','دهانيشتا','شاتابيشا','بورفا بهادرابادا','أوتارا بهادرابادا','ريفاتي'];
  var VRANK = [3,2,1,4,3,2,1,4,3,2,1,4];
  // Five-group Vashya, symmetric table (Ritvi published scoring; half-sign boundary).
  var VSIGN = [0,0,1,2,3,1,1,4,1,0,1,2];
  var VMAT = [[2,1,1,0,1],[1,2,1,0.5,1],[1,1,2,1,0.5],[0,0.5,1,2,1],[1,1,0.5,1,2]];
  function vashyaOf(l){var s=sgn(l),d=norm(l)%30;return s===8?(d<15?1:0):s===9?(d<15?0:2):VSIGN[s];}
  var YONI_OF = [0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
  var YONI = ['الحصان','الفيل','الخروف','الأفعى','الكلب','القطة','الجرذ','البقرة','الجاموس','النمر','الغزال','القرد','النمس','الأسد'];
  // Symmetric, explicitly published Yoni scoring table.
  var YMAT = [
    [4,2,2,3,2,2,2,1,0,1,1,3,1,1],[2,4,3,3,2,2,2,2,3,1,2,3,2,0],
    [2,3,4,2,1,2,1,3,3,1,2,0,3,1],[3,3,2,4,2,1,1,1,1,2,2,2,0,2],
    [2,2,1,2,4,2,1,2,2,1,0,2,1,1],[2,2,2,1,2,4,0,2,2,1,3,3,2,1],
    [2,2,1,1,1,0,4,2,2,2,2,2,1,2],[1,2,3,1,2,2,2,4,3,0,3,2,2,1],
    [0,3,3,1,2,2,2,3,4,1,2,2,2,1],[1,1,1,2,1,1,2,0,1,4,1,1,2,1],
    [1,2,2,2,0,3,2,3,2,1,4,2,2,1],[3,3,0,2,2,3,2,2,2,1,2,4,3,1],
    [1,2,3,0,1,2,1,2,2,2,2,3,4,2],[1,0,1,2,1,1,2,1,1,1,1,1,2,4]
  ];
  var GANA_OF = [0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0];
  var GANA = ['ديفا','مانوشيا','راكشاسا'];
  var GMAT = [[6,5,1],[6,6,0],[0,0,6]];
  var NADI_OF = [0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2,2,1,0,0,1,2];
  var NADI = ['أدي','ماديا','أنتيا'];
  var TARA = ['جنما','سامبات','فيبات','كشيما','براتياك','سادانا','نايدانا','ميترا','باراما ميترا'];
  var LORD = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
  var LIDX = { sun:0, moon:1, mars:2, mercury:3, jupiter:4, venus:5, saturn:6 };
  var LNAME = { sun:'الشمس', moon:'القمر', mars:'المريخ', mercury:'عطارد', jupiter:'المشتري', venus:'الزهرة', saturn:'زحل' };
  var GMATRI = [[5,5,5,4,5,0,0],[5,5,4,0.5,4,1,1],[5,4,5,1,5,3,1],[4,0.5,1,5,1,5,4],[5,4,5,1,5,1,3],[0,1,3,5,1,5,5],[0,1,1,4,3,5,5]];
  var VASYA = { 0:[4,7],1:[3,6],2:[5],3:[7,8],4:[6],5:[2,11],6:[5,9],7:[3],8:[11],9:[0,10],10:[0],11:[9] };
  var RAJJU = ['الرأس','الرقبة','البطن','الوسط','القدم'];
  var RAJJU_OF = [4,3,2,1,0,1,2,3,4,4,3,2,1,0,1,2,3,4,4,3,2,1,0,1,2,3,4];
  var VEDHA = [[0,17],[1,15],[2,14],[3,13],[4,12],[4,21],[12,21],[5,20],[6,19],[7,18],[8,17],[9,25],[10,24],[11,23],[13,22]];
  var MANGLIK_H = [1,2,4,7,8,12];
  var MARS_OWN = [0,7];
  function norm(x){ return ((x % 360) + 360) % 360; }
  function sgn(l){ return Math.floor(norm(l)/30); }
  function nak(l){ return Math.floor(norm(l)/(360/27)); }
  function pada(l){ return Math.floor((norm(l)%(360/27))/(360/108)) + 1; }
  function h(x){ return Math.round(x*2)/2; }
  function has(a,v){ return a.indexOf(v) >= 0; }
  function dist(a,b){ return ((b-a)%12+12)%12 + 1; }
  function count(from,to){ return ((to-from)%27+27)%27 + 1; }

  function person(o) {
    var p = { name: o.name || '', gender: o.gender || '', known: !!o.known };
    if (!Number.isFinite(o.moon)) throw new Error("موضع القمر غير متاح.");
    p.moon = norm(o.moon); p.sign = sgn(p.moon); p.nak = nak(p.moon); p.pada = pada(p.moon);
    p.lord = LORD[p.sign]; p.varna = VRANK[p.sign]; p.vashya = vashyaOf(p.moon);
    p.yoni = YONI_OF[p.nak]; p.gana = GANA_OF[p.nak]; p.nadi = NADI_OF[p.nak]; p.rajju = RAJJU_OF[p.nak];
    p.ascSign = (!p.known || !Number.isFinite(o.asc) ? null : sgn(o.asc));
    p.marsSign = (o.mars == null ? null : sgn(o.mars));
    p.marsHouse = (p.ascSign == null || p.marsSign == null) ? null : ((p.marsSign - p.ascSign + 12) % 12 + 1);
    p.marsFromMoon = (p.marsSign == null ? null : ((p.marsSign - p.sign + 12) % 12 + 1));
    p.jupiterSign = (o.jupiter == null ? null : sgn(o.jupiter));
    p.manglik = manglik(p);
    return p;
  }
  function manglik(p) {
    var out = { present: false, level: 'none', from: [], cancel: [], house: p.marsHouse, fromMoon: p.marsFromMoon, signName: (p.marsSign == null ? null : SG[p.marsSign]) };
    out.complete = p.marsHouse != null && p.marsFromMoon != null;
    var a = has(MANGLIK_H, p.marsHouse), b = p.marsFromMoon != null && has(MANGLIK_H, p.marsFromMoon);
    if (!a && !b) return out;
    out.present = true;
    if (a) out.from.push('المريخ في البيت ' + p.marsHouse + ' من الطالع');
    if (b) out.from.push('المريخ في البيت ' + p.marsFromMoon + ' من القمر');
    if (has(MARS_OWN, p.marsSign)) out.cancel.push('المريخ في برج حكمه (' + SG[p.marsSign] + ')');
    if (p.marsSign === 9) out.cancel.push('المريخ في برج شرفه (الجدي)');
    if (p.jupiterSign != null) {
      var d = ((p.marsSign - p.jupiterSign + 12) % 12) + 1;
      if (d === 1 || d === 5 || d === 7 || d === 9) out.cancel.push('المشتري ينظر إلى المريخ من ' + SG[p.jupiterSign]);
    }
    out.level = out.cancel.length ? 'soft' : (a && b ? 'full' : 'partial');
    return out;
  }
  function tara(a, b) {
    var c1 = count(a.nak, b.nak), c2 = count(b.nak, a.nak);
    var t1 = ((c1 - 1) % 9) + 1, t2 = ((c2 - 1) % 9) + 1;
    var bad = function (t) { return t === 3 || t === 5 || t === 7; };
    return { pts: h((bad(t1) ? 0 : 1.5) + (bad(t2) ? 0 : 1.5)), t1: t1, t2: t2, bad: bad(t1) || bad(t2) };
  }
  function ashtakoot(A, B, groomIsA) {
    var g = groomIsA ? A : B, br = groomIsA ? B : A, rows = [];
    rows.push({ id:'varna', max:1, pts: (VRANK[g.sign] >= VRANK[br.sign] ? 1 : 0), a: SG[g.sign], b: SG[br.sign] });
    rows.push({ id:'vashya', max:2, pts: h(VMAT[g.vashya][br.vashya]), a: A.vashya, b: B.vashya });
    var t = tara(A, B);
    rows.push({ id:'tara', max:3, pts: t.pts, a: TARA[t.t1-1], b: TARA[t.t2-1], detail: t });
    rows.push({ id:'yoni', max:4, pts: YMAT[A.yoni][B.yoni], a: YONI[A.yoni], b: YONI[B.yoni] });
    rows.push({ id:'maitri', max:5, pts: h(GMATRI[LIDX[A.lord]][LIDX[B.lord]]), a: LNAME[A.lord], b: LNAME[B.lord] });
    rows.push({ id:'gana', max:6, pts: GMAT[g.gana][br.gana], a: GANA[A.gana], b: GANA[B.gana] });
    var d = dist(A.sign, B.sign), bd = has([2,12,5,9,6,8], d);
    rows.push({ id:'bhakoot', max:7, pts: (bd ? 0 : 7), a: SG[A.sign], b: SG[B.sign], detail: { d: d } });
    var nd = A.nadi === B.nadi;
    rows.push({ id:'nadi', max:8, pts: (nd ? 0 : 8), a: NADI[A.nadi], b: NADI[B.nadi] });
    var total = rows.reduce(function (s, r) { return s + r.pts; }, 0);
    return { rows: rows, total: h(total), band: band(total), groom: groomIsA ? 'a' : 'b' };
  }
  function band(t) {
    if (t >= 33) return { key:'excellent', label:'توافق عالي جدًا' };
    if (t >= 25) return { key:'good', label:'توافق جيد' };
    if (t >= 18) return { key:'ok', label:'توافق مقبول' };
    return { key:'low', label:'توافق ضعيف' };
  }
  function dashakoot(A, B) {
    var g = B, br = A, rows = []; /* الطرف الأول عروس والثاني عريس، كالعرف الجنوبي */
    var c = count(br.nak, g.nak), rem = c % 9;
    rows.push({ id:'dina', ok: has([2,4,6,8,0], rem) ? 'yes' : 'no', c: c, rem: rem });
    rows.push({ id:'gana', ok: (A.gana === B.gana ? 'yes' : ((A.gana === 0 && B.gana === 1) || (A.gana === 1 && B.gana === 0) ? 'mid' : 'no')) });
    rows.push({ id:'mahendra', ok: has([4,7,10,13,16,19,22,25], c), c: c });
    rows.push({ id:'deergha', ok: (c > 13 ? 'yes' : (c > 9 ? 'mid' : 'no')), c: c });
    var great = false;
    rows.forEach(function(){});
    var yi = A.yoni, yj = B.yoni;
    rows.push({ id:'yoni', ok: (YMAT[yi][yj] === 0 ? 'no' : 'yes') });
    var d = dist(A.sign, B.sign);
    rows.push({ id:'rasi', ok: (has([1,7,9,10,11], d) ? 'yes' : (d === 12 ? 'mid' : 'no')), d: d });
    var gm = GMATRI[LIDX[A.lord]][LIDX[B.lord]];
    rows.push({ id:'adhipati', ok: (A.lord === B.lord || gm >= 4 ? 'yes' : (gm === 0 ? 'no' : 'mid')) });
    rows.push({ id:'vasya', ok: (A.vashya === B.vashya || has(VASYA[A.sign], B.sign) ? 'yes' : 'no') });
    rows.push({ id:'rajju', ok: (A.rajju === B.rajju ? 'no' : 'yes'), r: RAJJU[A.rajju] });
    var vp = VEDHA.some(function (p) { return (p[0] === A.nak && p[1] === B.nak) || (p[1] === A.nak && p[0] === B.nak); });
    rows.push({ id:'vedha', ok: (vp ? 'no' : 'yes') });
    var yes = rows.filter(function (r) { return r.ok === 'yes'; }).length;
    return { rows: rows, yes: yes, grade: (yes >= 8 ? 'قوي' : (yes >= 6 ? 'متوسط' : 'ضعيف')) };
  }
  function compute(a, b, opt) {
    opt = opt || {};
    var A = person(a), B = person(b);
    var ash = ashtakoot(A, B, opt.groomIsA !== false);
    var dash = opt.groomIsA === false ? dashakoot(A,B) : dashakoot(B,A);
    var pair;
    if (!A.manglik.present && !B.manglik.present) pair = 'none';
    else if (A.manglik.present && B.manglik.present) pair = 'both';
    else pair = 'one';
    return { a: A, b: B, ashtakoot: ash, dashakoot: dash, manglik: { a: A.manglik, b: B.manglik, pair: pair } };
  }
  root.AqVedicCompat = { compute: compute, person: person, SG: SG, NK: NK, GANA: GANA, NADI: NADI, YONI: YONI, RAJJU: RAJJU, band: band };
})(typeof window !== 'undefined' ? window : globalThis);
