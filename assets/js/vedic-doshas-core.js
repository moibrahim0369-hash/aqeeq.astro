/* حساب الدوشا واليوغا والموكشا من الخريطة الفيدية (لاهيري، بيوت البرج الكامل). لا يلمس أي نص آخر. */
(function (root) {
  'use strict';
  var SG = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  var NM = { sun:'الشمس', moon:'القمر', mars:'المريخ', mercury:'عطارد', jupiter:'المشتري', venus:'الزهرة', saturn:'زحل', rahu:'راهو', ketu:'كيتو' };
  var LORD = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
  var EXALT = { sun:0, moon:1, mars:9, mercury:5, jupiter:3, venus:11, saturn:6 };
  var DEBIL = { sun:6, moon:7, mars:3, mercury:11, jupiter:9, venus:5, saturn:0 };
  var OWN = { sun:[4], moon:[3], mars:[0,7], mercury:[2,5], jupiter:[8,11], venus:[1,6], saturn:[9,10] };
  var ASP = { mars:[4,7,8], jupiter:[5,7,9], saturn:[3,7,10] };
  var KS_TYPES = ['أنانت','كوليك','فاسوكي','شانخبال','بادما','مها بادما','تاكشاك','كاركوتاك','شانخاتشود','غاتاك','فيشدهر','شيشناغ'];
  function norm(x) { return ((x % 360) + 360) % 360; }
  function sgn(l) { return Math.floor(norm(l) / 30); }
  function bodyLon(ch, key) {
    var list = (ch && ch.bodies) || [], i, k;
    if (key === 'rahu') key = 'node';
    if (key === 'ketu') { var n = bodyLon(ch, 'node'); return n == null ? null : norm(n + 180); }
    for (i = 0; i < list.length; i++) { k = String(list[i].key).toLowerCase(); if (k === key) return list[i].lon; }
    if (key === 'node') for (i = 0; i < list.length; i++) if (String(list[i].key).toLowerCase() === 'truenode') return list[i].lon;
    return null;
  }
  function setup(ch) {
    var P = {}, keys = ['sun','moon','mars','mercury','jupiter','venus','saturn','rahu','ketu'], i;
    for (i = 0; i < keys.length; i++) { var l = bodyLon(ch, keys[i]); if (Number.isFinite(l)) P[keys[i]] = { key: keys[i], lon: norm(l), sign: sgn(l), deg: norm(l) % 30 }; }
    if (!P.moon) return {P:P,known:false,lag:null};
    var known = !!ch.known && Number.isFinite(ch.asc), lag = known ? sgn(ch.asc) : null;
    keys.forEach(function (k) { if (P[k]) { P[k].house = known ? (P[k].sign - lag + 12) % 12 + 1 : null; P[k].fromMoon = (P[k].sign - P.moon.sign + 12) % 12 + 1; } });
    return { P: P, known: known, lag: lag };
  }
  function lordOfHouse(S, h) { return S.known ? LORD[(S.lag + h - 1) % 12] : null; }
  function aspects(S, a, b) { /* هل a ينظر إلى برج b بالنظرات الكاملة */
    var d = (S.P[b].sign - S.P[a].sign + 12) % 12 + 1; return (ASP[a] || [7]).indexOf(d) >= 0;
  }
  function conj(S, a, b) { return S.P[a] && S.P[b] && S.P[a].sign === S.P[b].sign; }
  function gap(S, a, b) { var d = Math.abs(S.P[a].lon - S.P[b].lon); return d > 180 ? 360 - d : d; }
  function nm(k) { return NM[k]; }
  function hn(h) { return 'البيت ' + h; }
  function inSigns(k, arr, S) { return arr.indexOf(S.P[k].sign) >= 0; }
  function res(present, lines, cancel, extra) { var o = { present: present, lines: lines || [], cancel: cancel || [] }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }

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
  function manglik(S) {
    var mars=S.P.mars, r=marsRule(mars.sign,mars.house,mars.fromMoon,S.P.jupiter.sign);
    r.from=r.refs;
    r.strength=r.level==='soft'?'مخففة':r.level==='full'?'من مرجعين':r.present?'من مرجع واحد':'';
    if(r.level==='soft') r.present='partial';
    return r;
  }
  function kaalsarp(S) {
    var R = S.P.rahu.lon, ks = ['sun','moon','mars','mercury','jupiter','venus','saturn'], inside = 0, out = [];
    ks.forEach(function (k) { var d = norm(S.P[k].lon - R); if (d < 180) inside++; else out.push(k); });
    var full = inside === 7 || inside === 0;
    var typ = S.known ? KS_TYPES[S.P.rahu.house - 1] : null;
    if (full) {
      var dir = inside === 7 ? 'من راهو إلى كيتو' : 'من كيتو إلى راهو';
      return res(true, ['الكواكب السبعة كلها (الشمس إلى زحل) على جانب واحد من محور راهو وكيتو، في القوس الممتد ' + dir + '.', S.known ? 'راهو في البيت ' + S.P.rahu.house + '، فنوعها «' + typ + '».' : 'وقت الميلاد غير معروف فلا يتحدد نوعها.'], [], { type: typ });
    }
    if (out.length === 1 || inside === 1) {
      var o = inside === 1 ? ks.filter(function (k) { return norm(S.P[k].lon - R) < 180; })[0] : out[0];
      return res('partial', ['ستة كواكب على جانب واحد من المحور، والسابع (' + nm(o) + ') خارجه. تسميها الكتب كال سارب جزئية.'], ['خروج كوكب واحد يخفف الصورة الكاملة عند أغلب المدارس.'], { type: typ });
    }
    return res(false, ['الكواكب موزعة على جانبي محور راهو وكيتو (' + inside + ' من السبعة في جهة و' + (7 - inside) + ' في الأخرى).']);
  }
  function pitru(S) {
    var L = [], hasNine = S.known, strong = 0;
    if (conj(S, 'sun', 'rahu')) { L.push('الشمس مع راهو في برج ' + SG[S.P.sun.sign] + '.'); strong++; }
    if (conj(S, 'sun', 'ketu')) { L.push('الشمس مع كيتو في برج ' + SG[S.P.sun.sign] + '.'); }
    if (conj(S, 'sun', 'saturn')) { L.push('الشمس مع زحل في برج ' + SG[S.P.sun.sign] + '.'); }
    if (hasNine) {
      ['rahu','ketu','saturn'].forEach(function (k) { if (S.P[k].house === 9) { L.push(nm(k) + ' في البيت التاسع (بيت الأب والأجداد).'); strong++; } });
      var l9 = lordOfHouse(S, 9), p9 = S.P[l9];
      if (p9 && l9 !== 'rahu') {
        if (conj(S, l9, 'rahu') || conj(S, l9, 'ketu')) { L.push('حاكم البيت التاسع (' + nm(l9) + ') مع ' + (conj(S, l9, 'rahu') ? 'راهو' : 'كيتو') + '.'); strong++; }
        if (inSigns(l9, [DEBIL[l9]], S) && DEBIL[l9] != null) L.push('حاكم البيت التاسع (' + nm(l9) + ') في برج ضعفه.');
        if ([6,8,12].indexOf(p9.house) >= 0) L.push('حاكم البيت التاسع (' + nm(l9) + ') في البيت ' + p9.house + ' من البيوت الصعبة.');
      }
    }
    if (!L.length) return res(false, [hasNine ? 'لا شمس مقترنة براهو أو كيتو أو زحل، ولا كوكب مؤذٍ في البيت التاسع، وحاكمه سليم الموضع.' : 'لا شمس مقترنة براهو أو كيتو أو زحل. (وقت الميلاد غير معروف فلم يفحص البيت التاسع.)']);
    /* بيتري ليست نتيجة ثنائية من علامة واحدة. هذه الشاشة تفحص D1 فقط؛
       الحكم التقليدي الأشد يحتاج مراجعة الشمس وD12 والنظرات والتخفيفات. */
    return res('partial', L, ['هذه علامة أولية في D1 وليست إثباتًا لبيتري دوشا كاملة. يُراجع الحكم مع الشمس وD12 والنظرات والتخفيفات.']);
  }
  function guruchandal(S) {
    if (!conj(S, 'jupiter', 'rahu')) return res(false, ['المشتري في ' + SG[S.P.jupiter.sign] + ' وراهو في ' + SG[S.P.rahu.sign] + '، لا اقتران بينهما.']);
    var g = gap(S, 'jupiter', 'rahu');
    return res(true, ['المشتري مع راهو في برج ' + SG[S.P.jupiter.sign] + (S.known ? '، في البيت ' + S.P.jupiter.house : '') + '، والفاصل بينهما ' + g.toFixed(1) + ' درجة.'], g > 12 ? ['الفاصل واسع (فوق ١٢ درجة)، فيخف الاقتران عند كثير من القراء.'] : []);
  }
  function grahan(S) {
    var L = [], c = [];
    [['sun','rahu'],['sun','ketu'],['moon','rahu'],['moon','ketu']].forEach(function (p) {
      if (conj(S, p[0], p[1])) { var g = gap(S, p[0], p[1]); L.push(nm(p[0]) + ' مع ' + nm(p[1]) + ' في ' + SG[S.P[p[0]].sign] + '، والفاصل ' + g.toFixed(1) + ' درجة.'); if (g > 12) c.push('فاصل ' + nm(p[0]) + ' و' + nm(p[1]) + ' فوق ١٢ درجة، فاقتران ضعيف.'); }
    });
    if (!L.length) return res(false, ['لا الشمس ولا القمر يقترنان براهو أو كيتو.']);
    return res(c.length === L.length ? 'partial' : true, L, c);
  }
  function shrapit(S) {
    if (!conj(S, 'saturn', 'rahu')) return res(false, ['زحل في ' + SG[S.P.saturn.sign] + ' وراهو في ' + SG[S.P.rahu.sign] + '، لا اقتران بينهما.']);
    var g = gap(S, 'saturn', 'rahu');
    return res(g > 12 ? 'partial' : true, ['زحل مع راهو في برج ' + SG[S.P.saturn.sign] + (S.known ? '، في البيت ' + S.P.saturn.house : '') + '، والفاصل ' + g.toFixed(1) + ' درجة.'], g > 12 ? ['الفاصل فوق ١٢ درجة، فاقتران واسع.'] : []);
  }
  function kemadruma(S) {
    var mo = S.P.moon.sign, cand = ['mars','mercury','jupiter','venus','saturn'], near = [];
    cand.forEach(function (k) { var d = (S.P[k].sign - mo + 12) % 12; if (d === 0 || d === 1 || d === 11) near.push(k); });
    if (near.length) return res(false, ['حول القمر كوكب أو أكثر (' + near.map(nm).join('، ') + ') في برجه أو في البرج الذي قبله أو بعده، فلا تتشكل.']);
    var c = [];
    var kM = cand.concat(['sun']).filter(function (k) { return [1,4,7,10].indexOf(S.P[k].fromMoon) >= 0; });
    if (kM.length) c.push('كوكب (' + kM.map(nm).join('، ') + ') في ركن من القمر، وهذا من أسباب الإلغاء.');
    if (S.known && [1,4,7,10].indexOf(S.P.moon.house) >= 0) c.push('القمر نفسه في ركن من الطالع (البيت ' + S.P.moon.house + ').');
    if (conj(S, 'moon', 'jupiter') || aspects(S, 'jupiter', 'moon') || conj(S, 'moon', 'venus')) c.push('القمر مقترن بالمشتري أو الزهرة أو ينظر إليه المشتري.');
    return res(c.length ? 'partial' : true, ['لا كوكب (غير الشمس وراهو وكيتو) في برج القمر ولا في البرج الذي قبله أو بعده.'], c);
  }
  function moksha(S) {
    var L = [], pts = 0;
    if (S.known) {
      [4,8,12].forEach(function (h) {
        var occ = Object.keys(S.P).filter(function (k) { return S.P[k].house === h; });
        if (occ.length) { L.push('في البيت ' + h + ' (من بيوت الموكشا): ' + occ.map(nm).join('، ') + '.'); pts += occ.length; }
      });
      var l12 = lordOfHouse(S, 12), p12 = S.P[l12];
      L.push('حاكم البيت الثاني عشر هو ' + nm(l12) + ' في البيت ' + p12.house + ' (برج ' + SG[p12.sign] + ').');
      if ([4,8,12].indexOf(p12.house) >= 0) pts++;
      L.push('كيتو، كوكب التحرر، في البيت ' + S.P.ketu.house + ' (برج ' + SG[S.P.ketu.sign] + ').');
      if ([4,8,12].indexOf(S.P.ketu.house) >= 0) pts += 2;
      if (S.P.jupiter.house === 12) { L.push('المشتري في البيت الثاني عشر.'); pts++; }
    } else {
      L.push('كيتو، كوكب التحرر، في برج ' + SG[S.P.ketu.sign] + ' (البيت يحتاج وقت ميلاد).');
    }
    if (conj(S, 'ketu', 'jupiter')) { L.push('كيتو مع المشتري في برج ' + SG[S.P.ketu.sign] + '.'); pts += 2; }
    if (conj(S, 'ketu', 'moon')) { L.push('كيتو مع القمر.'); }
    var ranks = ['sun','moon','mars','mercury','jupiter','venus','saturn'].sort(function (a, b) { return (S.P[b].deg) - (S.P[a].deg); });
    var ak=ranks[0];
    if(Math.abs(S.P[ak].deg-S.P[ranks[1]].deg)<1e-10){ak=null;L.push('تساوت أعلى درجتين، لذلك لم نرجّح أتماكاراكا.');}
    else L.push('كوكب الروح (أتماكاراكا) هو ' + nm(ak) + ' بأعلى درجة داخل برجه (' + (Math.floor(S.P[ak].deg*100)/100).toFixed(2) + '°)، في برج ' + SG[S.P[ak].sign] + '.');
    return res(true, L, [], { score: pts, ak: ak });
  }
  /* اليوغا */
  function yogas(S) {
    var out = [], P = S.P, known = S.known;
    function add(id, line) { out.push({ id: id, line: line }); }
    if ([1,4,7,10].indexOf((P.jupiter.sign - P.moon.sign + 12) % 12 + 1) >= 0) add('gajakesari', 'المشتري في برج ' + SG[P.jupiter.sign] + '، وهو في ركن من قمرك في ' + SG[P.moon.sign] + '.');
    if (conj(S, 'sun', 'mercury')) { var g = gap(S, 'sun', 'mercury'); add('budhaaditya', 'الشمس وعطارد معًا في ' + SG[P.sun.sign] + (g < 14 ? '، لكن عطارد قريب جدًا من الشمس (' + g.toFixed(1) + '°) فيضعف أثره عند بعض المدارس.' : '، وبينهما ' + g.toFixed(1) + ' درجة.')); }
    if (conj(S, 'moon', 'mars')) add('chandramangal', 'القمر والمريخ معًا في برج ' + SG[P.moon.sign] + '.');
    if (known) {
      var kend = [1,4,7,10], m5 = [
        ['mars', [0,7,9], 'ruchaka'], ['mercury', [2,5], 'bhadra'], ['jupiter', [3,8,11], 'hamsa'], ['venus', [1,6,11], 'malavya'], ['saturn', [6,9,10], 'shasha']
      ];
      m5.forEach(function (m) { if (m[1].indexOf(P[m[0]].sign) >= 0 && kend.indexOf(P[m[0]].house) >= 0) add(m[2], nm(m[0]) + ' في برج ' + SG[P[m[0]].sign] + ' (حكمه أو شرفه) وفي البيت ' + P[m[0]].house + ' وهو ركن من الطالع.'); });
      var vr = [];
      [6,8,12].forEach(function (h) { var l = lordOfHouse(S, h), ph = P[l].house; if ([6,8,12].indexOf(ph) >= 0 && ph !== h) vr.push('حاكم البيت ' + h + ' (' + nm(l) + ') في البيت ' + ph); });
      if (vr.length) add('viparita', vr.join('، ') + '.');
      var kl = [4,7,10].map(function (h) { return [h, lordOfHouse(S, h)]; }), tl = [5,9].map(function (h) { return [h, lordOfHouse(S, h)]; }), rj = [];
      kl.forEach(function (a) { tl.forEach(function (b) { if (a[1] !== b[1] && conj(S, a[1], b[1])) rj.push('حاكم البيت ' + a[0] + ' (' + nm(a[1]) + ') مع حاكم البيت ' + b[0] + ' (' + nm(b[1]) + ') في ' + SG[P[a[1]].sign]); }); });
      var l9 = lordOfHouse(S, 9), l10 = lordOfHouse(S, 10);
      if (l9 !== l10 && conj(S, l9, l10) && !rj.some(function (x) { return x.indexOf('حاكم البيت 10') >= 0 && x.indexOf('حاكم البيت 9') >= 0; })) rj.push('حاكم البيت 9 (' + nm(l9) + ') مع حاكم البيت 10 (' + nm(l10) + ') في ' + SG[P[l9].sign]);
      if (rj.length) add('raja', rj.slice(0, 3).join('، ') + '.');
      var dk = [2,5,9,11].map(function (h) { return [h, lordOfHouse(S, h)]; }), dh = [];
      for (var i = 0; i < dk.length; i++) for (var j = i + 1; j < dk.length; j++) if (dk[i][1] !== dk[j][1] && conj(S, dk[i][1], dk[j][1])) dh.push('حاكم البيت ' + dk[i][0] + ' (' + nm(dk[i][1]) + ') مع حاكم البيت ' + dk[j][0] + ' (' + nm(dk[j][1]) + ')');
      if (dh.length) add('dhana', dh.slice(0, 3).join('، ') + '.');
      var good = [1,2,4,5,7,9,10];
      if (['jupiter','venus','mercury'].every(function (k) { return good.indexOf(P[k].house) >= 0; }) && [0,3,4,7,8,11].indexOf(P.jupiter.sign) >= 0) add('saraswati', 'المشتري والزهرة وعطارد كلها في بيوت قوية (' + P.jupiter.house + '، ' + P.venus.house + '، ' + P.mercury.house + ') والمشتري في برج ' + SG[P.jupiter.sign] + '.');
    }
    var nb = [];
    ['sun','moon','mars','mercury','jupiter','venus','saturn'].forEach(function (k) {
      if (P[k].sign !== DEBIL[k]) return;
      var dl = LORD[DEBIL[k]], ex = null; Object.keys(EXALT).forEach(function (q) { if (EXALT[q] === DEBIL[k]) ex = q; });
      var okk = [dl, ex].filter(function (z) { return z && P[z] && ([1,4,7,10].indexOf(P[z].fromMoon) >= 0 || (known && [1,4,7,10].indexOf(P[z].house) >= 0)); });
      if (okk.length) nb.push(nm(k) + ' في برج ضعفه (' + SG[P[k].sign] + ') وإلغاء الضعف قائم لأن ' + nm(okk[0]) + ' في ركن من الطالع أو من القمر');
    });
    if (nb.length) add('neecha', nb.join('، ') + '.');
    return out;
  }
  function compute(ch) {
    var S = setup(ch); if (Object.keys(S.P).length !== 9) return null;
    return { known: S.known, doshas: { manglik: manglik(S), kaalsarp: kaalsarp(S), pitru: pitru(S), guruchandal: guruchandal(S), grahan: grahan(S), shrapit: shrapit(S), kemadruma: kemadruma(S) }, moksha: moksha(S), yogas: yogas(S) };
  }
  var API = { compute: compute, setup: setup, SG: SG, NM: NM };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.AqDoshaCore = API;
})(typeof window !== 'undefined' ? window : this);
