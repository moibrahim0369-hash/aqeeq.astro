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
  var VASYA = { 0:[4,7],1:[3,6],2:[5],3:[7,8],4:[6],5:[1,11],6:[5,9],7:[3],8:[11],9:[0,10],10:[0],11:[9] };
  var RAJJU = ['الرأس','الرقبة','البطن','الوسط','القدم'];
  // Strict Tamil sign/star method: no automatic regional exceptions.
  var RAJJU_OF = [4,3,2,1,0,1,2,3,4,4,3,2,1,0,1,2,3,4,4,3,2,1,0,1,2,3,4];
  var VEDHA = [[0,17],[1,16],[2,15],[3,14],[5,21],[6,20],[7,19],[8,18],[9,26],[10,25],[11,24],[12,23],[4,13],[4,22],[13,22]];
  var YONI_ENEMIES = [[0,8],[1,13],[2,11],[3,12],[4,10],[5,6],[7,9]];
  var LORD_ENEMIES = [['sun','venus'],['sun','saturn'],['moon','mercury'],['moon','venus'],['moon','saturn'],['mars','mercury'],['mars','saturn'],['jupiter','mercury'],['jupiter','venus']];
  function unorderedPair(pairs,a,b){return pairs.some(function(p){return (p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a);});}
  function norm(x){ return ((x % 360) + 360) % 360; }
  function sgn(l){ return Math.floor(norm(l)/30); }
  function quarter(l){return Math.min(107,Math.floor(norm(l)*3/10+1e-12));}
  function nak(l){return Math.floor(quarter(l)/4);}
  function pada(l){return quarter(l)%4+1;}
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
    p.marsSign = (Number.isFinite(o.mars) ? sgn(o.mars) : null);
    p.marsHouse = (p.ascSign == null || p.marsSign == null) ? null : ((p.marsSign - p.ascSign + 12) % 12 + 1);
    p.marsFromMoon = (p.marsSign == null ? null : ((p.marsSign - p.sign + 12) % 12 + 1));
    p.jupiterSign = (Number.isFinite(o.jupiter) ? sgn(o.jupiter) : null);
    p.manglik = manglik(p);
    return p;
  }
  // Shared Lahiri whole-sign rule. Mirrored in both standalone builds and checked for parity.
  function marsRule(sign, house, moonHouse, jupiter) {
    var houses = [1,2,4,7,8,12], special = {1:[0],2:[2,5],4:[0,7],7:[3,9],8:[8,11],12:[1,6]};
    var from = [], lines = [], cancel = [], refs = [];
    var valid = Number.isInteger(sign) && sign >= 0 && sign < 12;
    var complete = valid && house != null && moonHouse != null;
    if (valid) {
      lines.push('المريخ في ' + SG[sign] + '.');
      [[house,'الطالع'],[moonHouse,'القمر']].forEach(function(pair){
        var h=pair[0], ref=pair[1];
        if (h == null) { lines.push('تعذّر العدّ من ' + ref + (ref==='الطالع' ? ' لغياب وقت ميلاد دقيق.' : '.')); return; }
        var hit = houses.indexOf(h)!==-1;
        lines.push('من ' + ref + ' · البيت ' + h + (hit ? ' ضمن بيوت الفحص.' : ' خارج بيوت الفحص.'));
        if(hit){refs.push(ref);from.push('المريخ في البيت '+h+' من '+ref);}
      });
    } else lines.push('موضع المريخ غير متاح لهذا الحساب.');
    if (refs.length) {
      if (sign===0 || sign===7) cancel.push('المريخ في برج حكمه، '+SG[sign]+'.');
      if (sign===9) cancel.push('المريخ في الجدي، برج شرفه.');
      if ((special[house]||[]).indexOf(sign)!==-1) cancel.push('تأخذ هذه القراءة باستثناء المريخ في '+SG[sign]+' في البيت '+house+' من الطالع. يختلف هذا الاستثناء بين المدارس.');
      if(jupiter!=null){
        var d = (sign-jupiter+12)%12+1;
        if(d===1) cancel.push('المشتري والمريخ في البرج نفسه، '+SG[sign]+'.');
        if([5,7,9].indexOf(d)!==-1) cancel.push('ينظر المشتري من '+SG[jupiter]+' إلى المريخ بالنظرة '+({5:'الخامسة',7:'السابعة',9:'التاسعة'})[d]+'.');
      }
    }
    var level = !refs.length ? 'none' : cancel.length ? 'soft' : refs.length===2 ? 'full' : 'partial';
    var label = !complete ? (refs.length ? 'مؤشر أولي من القمر' : 'الفحص غير مكتمل') :
      ({none:'لم يظهر المؤشر',soft:'ظهر مع عامل تخفيف',full:'ظهر من الطالع والقمر',partial:'ظهر من '+refs[0]+' فقط'})[level];
    return {present:refs.length>0,level:level,from:from,refs:refs,lines:lines,cancel:cancel,house:house,fromMoon:moonHouse,
      signName:valid?SG[sign]:null,complete:complete,label:label};
  }
  function manglik(p) { return marsRule(p.marsSign,p.marsHouse,p.marsFromMoon,p.jupiterSign); }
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
  // A = bride, B = groom; this is the documented strict Tamil variant.
  // Do not reuse the North Indian weighted matrices for these ten checks.
  function dashakoot(A, B) {
    var rows = [], c = count(A.nak, B.nak), rem = c % 9, d = dist(A.sign, B.sign);
    function add(id,pass,details){ rows.push(Object.assign({id:id,ok:pass?'yes':'no'},details||{})); }
    add('dina',has([2,4,6,8,0],rem),{c:c,rem:rem});
    add('gana',A.gana===B.gana || (A.gana<2 && B.gana<2));
    add('mahendra',has([4,7,10,13,16,19,22,25],c),{c:c});
    add('deergha',c>13,{c:c});
    add('yoni',!unorderedPair(YONI_ENEMIES,A.yoni,B.yoni));
    add('rasi',!has([2,6,8,12],d) && !(A.sign===B.sign&&A.nak===B.nak),{d:d});
    add('adhipati',!unorderedPair(LORD_ENEMIES,A.lord,B.lord));
    add('vasya',has(VASYA[A.sign],B.sign)||has(VASYA[B.sign],A.sign));
    add('rajju',A.rajju!==B.rajju,{r:RAJJU[A.rajju],bride:RAJJU[A.rajju],groom:RAJJU[B.rajju]});
    add('vedha',!unorderedPair(VEDHA,A.nak,B.nak));
    var yes=rows.filter(function(r){return r.ok==='yes';}).length;
    var gates=rows.filter(function(r){return (r.id==='rajju'||r.id==='vedha')&&r.ok!=='yes';}).map(function(r){return r.id;});
    return {rows:rows,yes:yes,method:'tamil-strict-v1',gates:gates,grade:gates.length?'مراجعة راجو أو فيدها':(yes>=7?'قوي':(yes>=5?'متوسط':'ضعيف'))};
  }
  function resolveGroomIsA(a,b){
    if(a.gender==='male'&&b.gender!=='male'||b.gender==='female'&&a.gender!=='female')return true;
    if(a.gender==='female'&&b.gender!=='female'||b.gender==='male'&&a.gender!=='male')return false;
    return true; // explicitly shown as reference order in UI
  }
  function compute(a, b, opt) {
    opt = opt || {};
    var A = person(a), B = person(b);
    var groomIsA=typeof opt.groomIsA==='boolean'?opt.groomIsA:resolveGroomIsA(A,B);
    var ash = ashtakoot(A, B, groomIsA);
    var dash = groomIsA ? dashakoot(B,A) : dashakoot(A,B);
    var pair;
    if (!A.manglik.present && !B.manglik.present) pair = 'none';
    else if (A.manglik.present && B.manglik.present) pair = 'both';
    else pair = 'one';
    return { a: A, b: B, ashtakoot: ash, dashakoot: dash, manglik: { a: A.manglik, b: B.manglik, pair: pair } };
  }
  root.AqVedicCompat = { compute: compute, person: person, SG: SG, NK: NK, GANA: GANA, NADI: NADI, YONI: YONI, RAJJU: RAJJU, band: band };
})(typeof window !== 'undefined' ? window : globalThis);
