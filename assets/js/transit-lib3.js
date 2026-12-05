/* مكتبة مقالات العبورات (الجزء 3): عطارد والزهرة والمريخ في الأبراج، والقمر الجديد والمكتمل في كل برج. للمعاينة فقط. */
(function () {
  'use strict';
  var T = window.AqTransit; if (!T || !T.SUN) return;
  var SG = T.SIGNS, S = T.SUN;
  var P = {
    mercury: { n: 'عطارد', img: 'bubblefigures', max: 40,
      intro: 'عطارد هو العقل والكلام وطريقة الفهم. يتنقل بين الأبراج في أسابيع، ويغيّر لغة التواصل بيننا.',
      f: function (i) { return { a: 'تتشكل الأفكار والكلام بطبع ' + SG[i] + '.', b: S[i].lit, c: S[i].sh, d: S[i].rel, e: S[i].sens, g: 'اختر كلماتك بعناية، فهي في هذه الأسابيع تحمل وزنًا أكبر مما تظن.' }; } },
    venus: { n: 'الزهرة', img: 'couplepink', max: 45,
      intro: 'الزهرة هي الحب والرغبة والقيمة والمال. وفي كل برج تغيّر ما نجده جميلًا وما نقبل به.',
      f: function (i) { return { a: 'يتلون الحب والذوق بطبع ' + SG[i] + '.', b: S[i].lit, c: S[i].sh, d: S[i].rel, e: S[i].sens, g: 'اسأل نفسك ما الذي تعتبره حبًا، وما الذي تعتبره عادة.' }; } },
    mars: { n: 'المريخ', img: 'pinkflame', max: 80,
      intro: 'المريخ هو الفعل والرغبة والغضب والإرادة. ويقيم في كل برج نحو شهرين تقريبًا، فيغيّر طريقتنا في الدفاع والمطاردة.',
      f: function (i) { return { a: 'تتحرك الإرادة والرغبة بطبع ' + SG[i] + '.', b: S[i].lit, c: S[i].sh, d: S[i].rel, e: S[i].sens, g: 'وجّه طاقتك إلى هدف واضح، لا إلى من حولك.' }; } }
  };
  Object.keys(P).forEach(function (k) {
    for (var i = 0; i < 12; i++) (function (i) {
      var d = P[k], f = d.f(i);
      T.register({
        id: 'tr-' + k + '-in-' + i, img: S[i].img,
        test: function (now) { return Math.floor(T.bodies(now)[k].lon / 30) === i; },
        win: function (now) { return T.windowOf(function (t) { return Math.floor(T.bodies(t)[k].lon / 30) === i; }, now, 864e5, d.max * 4); },
        card: function (now, w) {
          return {
            tag: T.span(w) + ' · ' + d.n + ' في ' + SG[i],
            title: d.n + ' في برج ' + SG[i],
            lead: d.intro,
            more: [
              d.intro + ' ' + f.a,
              '# ماذا يعني هذا الآن', f.b,
              '# الجانب الذي يحتاج إلى انتباه', f.c,
              '# في العلاقات', f.d,
              '# مواضيع حساسة', f.e,
              '# ما يُنصح به', f.g
            ]
          };
        }
      });
    })(i);
  });
  /* القمر الجديد والمكتمل لكل برج */
  function lun(now, off) { var b = T.bodies(now); return T.fold((b.moon.lon - b.sun.lon + 360) % 360, off) <= 15; }
  [['new', 0, 'القمر الجديد', 'بداية دورة جديدة. الظلمة التي تسبق الضوء، حين تسأل ما الذي أريد أن أزرعه.', 'يصلح لوضع نية واضحة لا لوعود كبيرة. ما تبدأه الآن يتشكل خلال الأسابيع الثلاثة التالية. وهذا ليس وقت الحماس السريع بل وقت الاختيار.', 'clock'],
   ['full', 180, 'القمر المكتمل', 'ذروة الدورة. ينكشف ما كان خفيًا، وتظهر المشاعر المكبوتة بوضوح.', 'يكشف القمر المكتمل ما وصل إلى نهايته: علاقة أو فكرة أو عادة. وأحيانًا يأتي بمشاعر عالية ودموع أو غضب. لا تقرر قراراتك الكبرى تحت ضوئه، بل لاحظ ما ظهر.', 'moonlight']].forEach(function (L) {
    for (var i = 0; i < 12; i++) (function (i) {
      T.register({
        id: 'tr-' + L[0] + 'moon-' + i, img: S[i].img,
        test: function (now) { return lun(now, L[1]) && Math.floor(T.bodies(now).moon.lon / 30) === i; },
        win: function (now) { return T.windowOf(function (t) { return lun(t, L[1]); }, now, 6 * 36e5, 14); },
        card: function (now, w) {
          return {
            tag: T.span(w) + ' · ' + L[2] + ' في ' + SG[i],
            title: L[2] + ' في برج ' + SG[i],
            lead: L[3],
            more: [
              L[3] + ' وحين يقع في برج ' + SG[i] + ' يأخذ نغمة هذا البرج.',
              '# ما معنى هذا الوقت', L[4],
              '# ما الذي يضيء', S[i].lit,
              '# الظل', S[i].sh,
              '# في العلاقات', S[i].rel,
              '# مواضيع حساسة', S[i].sens,
              '# ما يُنصح به', S[i].adv
            ]
          };
        }
      });
    })(i);
  });
})();
