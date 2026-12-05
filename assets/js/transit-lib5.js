/* مكتبة مقالات العبورات (الجزء 5): الكسوف والخسوف، والكواكب البطيئة في الأبراج. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T || !T.PL) return;
  var SG = T.SIGNS, S = T.SUN, PL = T.PL;
  function node(ms) { var c = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5 / 36525; return (((125.04452 - 1934.136261 * c) % 360) + 360) % 360; }
  var EC = {};
  function peakNear(t, off) {
    var A = window.Astronomy; if (!A) return null;
    var k = off + ':' + Math.floor(t / (4 * 864e5));
    if (k in EC) return EC[k];
    var r = null;
    try {
      var e = off === 0 ? A.SearchGlobalSolarEclipse(new Date(t - 6 * 864e5)) : A.SearchLunarEclipse(new Date(t - 6 * 864e5));
      if (e && e.peak) r = e.peak.date.getTime();
    } catch (x) { }
    EC[k] = r; return r;
  }
  function ecl(t, off) {
    var b = T.bodies(t), el = T.fold((b.moon.lon - b.sun.lon + 360) % 360, off);
    if (el > 12) return false;
    var pk = peakNear(t, off);
    if (pk != null) return Math.abs(t - pk) <= 2 * 864e5;
    var n = node(t), d = T.fold(b.moon.lon, n); d = Math.min(d, 180 - d);
    return d <= 14;
  }
  T.eclAt = ecl;
  [['solar', 0, 'كسوف الشمس', 'كسوف الشمس يقع في القمر الجديد حين يمر القمر أمام الشمس. هو بداية قوية ومفاجئة، تفتح بابًا وتغلق آخر، ويمتد أثره نحو ستة أشهر.', 'ما يبدأ في الكسوف لا يمكن إيقافه بسهولة. قد تأتيك أخبار أو فرصة أو نهاية تعيد ترتيب أولوياتك. ويشعر الناس بأنهم يُدفعون إلى طريق لم يختاروه، ثم يفهمون لاحقًا لماذا.'],
   ['lunar', 180, 'خسوف القمر', 'خسوف القمر يقع في القمر المكتمل حين يمر ظل الأرض على القمر. هو ذروة عاطفية تنكشف فيها الحقائق وتغلق فصول.', 'ما يكتمل في الخسوف يُطوى. علاقة أو مرحلة أو عادة تصل إلى نهايتها، وتظهر المشاعر المكبوتة بقوة، فقد تبكي أو تغضب أو تشعر بارتياح مفاجئ.']].forEach(function (L) {
    for (var i = 0; i < 12; i++) (function (i) {
      var pr = function (t) { return ecl(t, L[1]) && Math.floor(T.bodies(t).moon.lon / 30) === i; };
      T.register({
        id: 'tr-ecl-' + L[0] + '-' + i, img: S[i].img, test: pr,
        win: function (now) { return T.windowOf(function (t) { return ecl(t, L[1]); }, now, 6 * 36e5, 20); },
        card: function (now, w) {
          return {
            tag: T.span(w) + ' · ' + L[2] + ' في ' + SG[i], title: L[2] + ' في برج ' + SG[i],
            lead: L[3],
            more: [
              L[3],
              '# ماذا يعني في هذا الوقت', L[4] + ' وبما أنه في برج ' + SG[i] + ' فالموضوع يدور حول ما يلي.',
              '# ما الذي يضيء', S[i].lit,
              '# الظل', S[i].sh,
              '# في العلاقات', S[i].rel,
              '# مواضيع حساسة', S[i].sens + ' والأسابيع حول الكسوف والخسوف أكثر وقتٍ تُتخذ فيه قرارات عاطفية متهورة، فأجّل أي قرار نهائي في الحب أو المال حتى يهدأ الضوء.',
              '# ما يُنصح به', 'لا تبدأ مشاريع كبيرة في يوم الحدث نفسه، ولاحظ ما ينتهي وما يبدأ. ' + S[i].adv
            ]
          };
        }
      });
    })(i);
  });
  /* الكواكب البطيئة في الأبراج */
  var yrs = { jupiter: '', saturn: '', uranus: '', neptune: '', pluto: '' };
  var maxd = { jupiter: 400, saturn: 1100, uranus: 2800, neptune: 5000, pluto: 8000 };
  var stepd = { jupiter: 864e5 * 10, saturn: 864e5 * 30, uranus: 864e5 * 90, neptune: 864e5 * 150, pluto: 864e5 * 200 };
  Object.keys(yrs).forEach(function (k) {
    for (var i = 0; i < 12; i++) (function (i) {
      var d = PL[k], pr = function (t) { return Math.floor(T.bodies(t)[k].lon / 30) === i; };
      T.register({
        id: 'tr-slow-' + k + '-' + i, img: S[i].img, test: pr,
        win: function (now) { return T.windowOf(pr, now, stepd[k], Math.ceil(maxd[k] * 864e5 / stepd[k])); },
        card: function (now, w) {
          var long = k === 'jupiter' ? 'نحو عام' : k === 'saturn' ? 'نحو عامين ونصف' : k === 'uranus' ? 'نحو سبع سنوات' : k === 'neptune' ? 'نحو أربع عشرة سنة' : 'من اثنتي عشرة إلى ثلاث وثلاثين سنة';
          return {
            tag: T.span(w) + ' · ' + d.n + ' في ' + SG[i], title: d.n + ' في برج ' + SG[i],
            lead: 'يقيم ' + d.n + ' في كل برج ' + long + '. هذه ليست أيامًا عابرة بل جوّ جيلٍ كامل يتغير.',
            more: [
              d.n + ' هو كوكب ' + d.w + '. وإقامته الطويلة في برج ' + SG[i] + ' تلوّن هذه الموضوعات بطبع هذا البرج، فتتغير القيم والخوف والمطالب الجماعية.',
              '# ما معنى ذلك على مستوى الحياة', 'تتجه ' + d.w + ' نحو موضوعات ' + SG[i] + '. ' + S[i].lit,
              '# الظل', S[i].sh + ' وهنا يظهر الفخ المعروف لهذا الكوكب: ' + d.trap + '.',
              '# في العلاقات', S[i].rel + ' وبما أن الكوكب بطيء، فالتغيير في العلاقات يحدث على مدى سنوات لا أسابيع.',
              '# مواضيع حساسة', S[i].sens,
              '# ما يُنصح به', S[i].adv + ' واصبر: ما يتغير بسرعة بطيئة يُبنى بسرعة بطيئة.'
            ]
          };
        }
      });
    })(i);
  });
})();
