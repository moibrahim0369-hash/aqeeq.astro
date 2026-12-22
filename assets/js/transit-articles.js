/* مقالات العبورات: تظهر تلقائيًا في وقت العبور. تُحسب من محرك الموقع (window.Astro).
   كل مقال له قاعدة "متى يكون فعّالًا" ونافذة بداية ونهاية تُعرض في وسم البطاقة.
   للمعاينة فقط: أضف ?dfxdate=YYYY-MM-DD إلى الرابط لتجربة تاريخ آخر. */
(function () {
  'use strict';
  var SIGNS = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var MOODS = ['المبادرة والصراحة', 'الحسّ والاستقرار', 'الكلام والفضول', 'الحنين والاحتواء', 'الظهور والكرم', 'التفاصيل والإصلاح', 'العلاقة والميزان', 'العمق والصدق', 'الأفق والحقيقة', 'الجدّ والمسؤولية', 'الاستقلال والفكرة', 'الحدس والرحمة'];
  function dayStart(ms) { return Math.floor(ms / 864e5) * 864e5; }
  (function () {
    if (window.AqDay) return;
    var subs = [], cur = null, qm = (location.search || '').match(/[?&]dfxdate=(\d{4})-(\d{2})-(\d{2})/); if (qm) cur = Date.UTC(+qm[1], +qm[2] - 1, +qm[3], 9);
    window.AqDay = { get: function () { return cur == null ? Date.now() : cur; }, isSet: function () { return cur != null; },
      set: function (ms) { cur = ms; subs.forEach(function (f) { try { f(); } catch (e) { } }); }, on: function (f) { subs.push(f); } };
  })();
  function simNow() {
    if (window.AqDay && window.AqDay.isSet()) return window.AqDay.get();
    var m = (location.search || '').match(/[?&]dfxdate=(\d{4})-(\d{2})-(\d{2})/);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], 9) : Date.now();
  }
  var BC = {};
  function bodies(ms) {
    if (BC[ms]) return BC[ms];
    var r = bodies0(ms); BC[ms] = r; return r;
  }
  function bodies0(ms) {
    var ch = window.Astro.chart({ utcMs: ms, lat: 30, lon: 31, known: false }), o = {};
    (ch.bodies || []).forEach(function (b) { o[b.key] = { lon: ((b.lon % 360) + 360) % 360, retro: !!b.retro }; });
    return o;
  }
  function fold(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }
  /* يوسّع النافذة حول اللحظة الحالية: يرجع [بداية, نهاية] بالميلي ثانية */
  function windowOf(pred, now, step, max) {
    var s = now, e = now, i;
    for (i = 0; i < max && pred(s - step); i++) s -= step;
    for (i = 0; i < max && pred(e + step); i++) e += step;
    return [s, e];
  }
  function fmt(ms) { return new Date(ms).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); }
  function span(w) { return fmt(w[0]) + ' – ' + fmt(w[1]); }

  var ARTICLES = [
    {
      id: 'tr-mercury-retro', img: 'clock',
      test: function (now) { return bodies(now).mercury.retro; },
      win: function (now) { return windowOf(function (t) { return bodies(t).mercury.retro; }, now, 864e5, 40); },
      step: 864e5,
      card: function (now, w) {
        var sg = SIGNS[Math.floor(bodies(now).mercury.lon / 30)];
        return {
          tag: span(w) + ' · عطارد متراجع', title: 'عطارد يتراجع في برج ' + sg,
          lead: 'ثلاثة أسابيع يلتفت فيها الفكر إلى الوراء. ليست فترةً للخوف من الأعطال، بل لإعادة قراءة ما مرّ بسرعة.',
          more: [
            'حين يبدو عطارد وكأنه يمشي إلى الخلف، ينبغي أن نفهم أن هذه صورةٌ من الأرض لا حركةٌ حقيقية في السماء. غير أن أثرها في الناس مألوف: يتباطأ الكلام، ويعود الماضي من الباب الخلفي، وتُعاد أشياء ظننتها انتهت.',
            '# ما الذي يعود إليك',
            'رسالةٌ من شخصٍ قديم، أو فكرةٌ أجّلتها، أو حوارٌ لم يكتمل. لا تفسّر عودته كعلامة، بل كفرصةٍ لتقول ما لم تقله، أو لتغلقه بهدوء.',
            '# أين ينبغي أن تبطئ',
            'التوقيع على الأوراق، وإرسال الرسائل في لحظة الغضب، وفهم الناس بسرعة. الخطأ في هذه الأسابيع غالبًا خطأ تسرّع لا خطأ نية، فاقرأ مرتين قبل أن ترد.',
            '# ما الذي تفعله جيدًا',
            'راجع، ورتّب، وأعد النظر في خطةٍ كتبتها على عجل. هذه الفترة كريمة مع من يحسّن ما عنده أكثر مما هي كريمة مع من يبدأ شيئًا جديدًا.',
            'وإذا ظهر أمامك سوء فهمٍ مع أحدهم فلا تتعجل الحكم. اسأله ما الذي قصده، ثم اسمع الجواب كاملًا قبل أن تحضّر ردك.'
          ]
        };
      },
      q: 'ما الحوار القديم الذي ما زال يتردد في رأسك، وماذا كنت تريد أن تقول فيه؟'
    },
    {
      id: 'tr-venus-retro', img: 'mirrorfaces',
      test: function (now) { return bodies(now).venus.retro; },
      win: function (now) { return windowOf(function (t) { return bodies(t).venus.retro; }, now, 864e5, 60); },
      step: 864e5,
      card: function (now, w) {
        var sg = SIGNS[Math.floor(bodies(now).venus.lon / 30)];
        return {
          tag: span(w) + ' · الزهرة متراجعة', title: 'الزهرة تتراجع في برج ' + sg,
          lead: 'تراجع الزهرة يعيد فتح أسئلة الحب والقيمة: ماذا أستحق؟ ومن يستحقني؟ ولماذا قبلت بما قبلت به؟',
          more: [
            'الزهرة هي ما نحبّه وما نقدّره في أنفسنا وفي الآخرين. وحين تتراجع، يتحول الانتباه من الخارج إلى الداخل: ما الذي أريده فعلًا، وهل ما أملكه هو ما أريده؟',
            '# علاقاتك',
            'قد يظهر شخصٌ من الماضي، أو يعود شعورٌ ظننته انتهى. هذه ليست دعوةً للرجوع، بل فرصةٌ لترى بوضوح لماذا افترقتما، وماذا كان ينقصك أو ينقصه.',
            'وإن كنت في علاقة قائمة فهذه فترة تظهر فيها الأمور المسكوت عنها: اختلاف الاحتياج، أو قلة التقدير، أو الشكوى التي تأجلت. تحدّث بهدوء، فالوقت يسمح بمصارحة أعمق.',
            '# مالك وذوقك',
            'ما تشتريه الآن قد لا يرضيك بعد أسابيع. أجّل القرارات الكبيرة المتعلقة بالمظهر والممتلكات، وراجع ما يستنزف مالك دون أن يعطيك قيمةً حقيقية.',
            '# سؤال هذه الفترة',
            'هل تحبّ لأنك تريد، أم لأنك تخشى الوحدة؟ الجواب الصادق يغيّر طريقة اختيارك لمن حولك.'
          ]
        };
      },
      q: ''
    },
    {
      id: 'tr-mars-retro', img: 'bonfire',
      test: function (now) { return bodies(now).mars.retro; },
      win: function (now) { return windowOf(function (t) { return bodies(t).mars.retro; }, now, 864e5, 120); },
      step: 864e5,
      card: function (now, w) {
        var sg = SIGNS[Math.floor(bodies(now).mars.lon / 30)];
        return {
          tag: span(w) + ' · المريخ متراجع', title: 'المريخ يتراجع في برج ' + sg,
          lead: 'تبدو الطاقة وكأنها تتعثر. ما تدفعه بالقوة يبطئ، وما تنساه من غضبٍ قديم يطلب أن يُفهم.',
          more: [
            'المريخ هو الدافع والغضب والرغبة في الفعل. وحين يتراجع، قد تشعر أن الحماسة لا تنهض كما تعوّدت، وأن الأبواب التي كانت تُفتح بدفعةٍ واحدة صارت تحتاج صبرًا.',
            '# الغضب الذي لا تعبّر عنه',
            'ما كتمته من غضب يجد طريقه إلى الخارج في هذه الفترة، بصورة انفعالٍ مفاجئ على أمرٍ صغير. إذا انفجرت في موقفٍ بسيط، فاسأل نفسك: ما الغضب القديم الذي وجد الآن فرصته؟',
            '# طريقة التعامل مع الطاقة',
            'لا تبدأ مشروعًا يحتاج اندفاعًا طويلًا. أكمل ما بدأته، وأصلح ما تعطّل. والجسد يحتاج حركةً منتظمة تفرّغ التوتر بدل أن يتحوّل إلى جدال.',
            '# في العلاقات',
            'الخلافات في هذه الفترة تدور كثيرًا حول من يقرّر ومن يتنازل. ابتعد عن معارك الإثبات، واختر ما يستحق أن تدافع عنه فعلًا.'
          ]
        };
      },
      q: ''
    },
    {
      id: 'tr-full-moon', img: 'fullmoon',
      test: function (now) { var b = bodies(now); return fold((b.moon.lon - b.sun.lon + 360) % 360, 180) <= 15; },
      win: function (now) { return windowOf(function (t) { var b = bodies(t); return fold((b.moon.lon - b.sun.lon + 360) % 360, 180) <= 15; }, now, 6 * 36e5, 20); },
      step: 6 * 36e5,
      card: function (now, w) {
        var m = bodies(now).moon, i = Math.floor(m.lon / 30), sg = SIGNS[i];
        return {
          tag: span(w) + ' · البدر', title: 'اكتمال القمر في برج ' + sg,
          lead: 'ما كان ينمو في الظل يظهر الآن. القمر في ' + sg + ' يضيء جانب ' + MOODS[i] + '.',
          more: [
            'يكتمل القمر حين يقابل الشمس، فتجتمع في السماء قوتان متقابلتان: ما نعرفه عن أنفسنا، وما نشعر به دون أن نقول. ولهذا يكون الشعور في ليالي البدر أوضح وأحدّ.',
            '# ما الذي يظهر',
            'قد تنتبه إلى فكرةٍ كنت تدفعها بعيدًا، أو تنفجر عاطفةٌ كانت مكتومة. لا يعني هذا أنك أصبحت أكثر هشاشة، بل أن ما كان غير مرئي صار مرئيًا.',
            '# في برج ' + sg,
            'يتجه هذا البدر إلى موضوع ' + MOODS[i] + '. اسأل نفسك أين تجد هذا المعنى في حياتك الآن، وأين تفتقده.',
            '# كيف تقضي هذه الليلة',
            'خفّف الضوء والشاشات، واكتب ثلاثة أشياء أنهيتها خلال الأسابيع الماضية، وثلاثةً تريد أن تتركها. وتجنب القرارات الحاسمة في ذروة الانفعال، فالصباح يعطيك وضوحًا أهدأ.'
          ]
        };
      },
      q: ''
    },
    {
      id: 'tr-new-moon', img: 'candlestar',
      test: function (now) { var b = bodies(now); return fold((b.moon.lon - b.sun.lon + 360) % 360, 0) <= 15; },
      win: function (now) { return windowOf(function (t) { var b = bodies(t); return fold((b.moon.lon - b.sun.lon + 360) % 360, 0) <= 15; }, now, 6 * 36e5, 20); },
      step: 6 * 36e5,
      card: function (now, w) {
        var m = bodies(now).moon, i = Math.floor(m.lon / 30), sg = SIGNS[i];
        return {
          tag: span(w) + ' · المحاق', title: 'قمر جديد في برج ' + sg,
          lead: 'ليلةٌ بلا قمر، وبداية هادئة. القمر الجديد في ' + sg + ' يفتح بابًا صغيرًا نحو ' + MOODS[i] + '.',
          more: [
            'في المحاق يختفي القمر لأنه يقف بين الأرض والشمس. وكأن السماء تترك لنا صفحةً بيضاء لنكتب فيها شيئًا بصدق.',
            '# ما معنى البداية',
            'ليست كل البدايات احتفالًا. أحيانًا هي قرارٌ صغير: أن تتصل بمن اشتقت إليه، أو تتوقف عن عادةٍ تستنزفك، أو تسمح لنفسك أن تريد شيئًا بوضوح.',
            '# في برج ' + sg,
            'يرتبط هذا القمر بـ' + MOODS[i] + '. فكّر في المجال الذي تشعر أنه ينتظر بداية جديدة، ولا تطلب منه كثيرًا في اليوم الأول.',
            '# طريقة بسيطة',
            'اكتب ما تريد في جملة واحدة، لا في قائمة. الجملة الواحدة أصدق، لأنها تُجبرك على الاختيار.',
            'ثم دعها أسبوعين قبل أن تحكم على جديتها. ما يبقى حيًّا بعد هذه المدة يستحق أن تعطيه وقتك.'
          ]
        };
      },
      q: ''
    },
    {
      id: 'tr-sun-saturn', img: 'walker',
      test: function (now) { var b = bodies(now), d = fold(b.sun.lon, b.saturn.lon); return d <= 3 || Math.abs(d - 90) <= 3 || Math.abs(d - 180) <= 3; },
      win: function (now) { return windowOf(function (t) { var b = bodies(t), d = fold(b.sun.lon, b.saturn.lon); return d <= 3 || Math.abs(d - 90) <= 3 || Math.abs(d - 180) <= 3; }, now, 864e5, 12); },
      step: 864e5,
      card: function (now, w) {
        var b = bodies(now), d = fold(b.sun.lon, b.saturn.lon), kind = d <= 3 ? 'يلتقي' : Math.abs(d - 90) <= 3 ? 'يضغط على' : 'يقابل';
        return {
          tag: span(w) + ' · الشمس وزحل', title: 'الشمس ' + kind + ' زحل',
          lead: 'أيامٌ تطلب الجدّ. الطاقة أقل، والمسؤولية أوضح، وما أجّلته يطلب جوابًا.',
          more: [
            'الشمس هي ما نريد أن نكونه، وزحل هو ما يجب أن نتحمّله لنصل. وحين يلتقيان، تقف الرغبة في الظهور أمام الحدود الواقعية.',
            '# ما قد تشعر به',
            'ثقلٌ في الصدر، وشعورٌ بأن الجهد لا يظهر، وميلٌ إلى النقد القاسي لنفسك. هذا الثقل ليس عقابًا، بل سؤالٌ عن الأساس: هل ما تبنيه يحتمل الوزن؟',
            '# أين يحتاج الأمر منك',
            'التزامٌ أجّلته، أو حدٌّ لم تضعه، أو تعبٌ ظننت أنه يمكنك تجاهله. أعطِ ما هو ضروري منها اهتمامك، ولا تحاول إصلاح كل شيء في هذه الأيام.',
            '# عن القسوة الداخلية',
            'إذا ارتفع صوت اللوم داخلك فتذكّر أن الانضباط لا يحتاج إلى قسوة. يمكنك أن تكون صارمًا مع العمل ولطيفًا مع نفسك.',
            'وأعطِ جسدك راحةً كافية، فالإرهاق في هذه الأيام يتحول بسرعة إلى يأس غير مبرر.'
          ]
        };
      },
      q: ''
    }
  ];

  var EXTRA = [];
  var T0 = window.AqTransit = {
    now: simNow, bodies: bodies, fold: fold, windowOf: windowOf, span: span, SIGNS: SIGNS,
    register: function (d) { EXTRA.push(d); },
    active: function (at, filter) {
      if (!window.Astro || typeof window.Astro.chart !== 'function') return [];
      var now = Number.isFinite(at) ? at : simNow(), out = [];
      ARTICLES.filter(function (a) { return !/retro$|^tr-(full|new)moon/.test(a.id) && a.id.indexOf('moon') < 0 && a.id !== 'tr-sun-saturn'; }).concat(EXTRA).forEach(function (a) {
        try {
          if (filter && !filter(a.id)) return;
          if (!a.test(now)) return;
          var w = a.win(now), c = a.card(now, w);
          var DN = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
          function full(ms) { var d = new Date(ms); return 'يوم ' + DN[d.getDay()] + ' ' + d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }); }
          var days = Math.max(1, Math.round((w[1] - w[0]) / 864e5) + 1), mid = (w[0] + w[1]) / 2, left = Math.max(0, Math.round((w[1] - now) / 864e5));
          var t1 = 'يدخل هذا العبور ' + full(w[0]) + '، وينتهي ' + full(w[1]) + '. أي أن مدته نحو ' + (days > 59 ? Math.round(days / 30) + ' أشهر' : days + ' يومًا') + '، وتقدير ذروته حول ' + full(mid) + '.' + (left > 0 ? ' وفي التاريخ الذي تنظر إليه الآن يتبقى منه نحو ' + (left > 59 ? Math.round(left / 30) + ' أشهر' : left + ' يومًا') + '.' : '');
          var t2 = 'في البداية يكون الأثر خفيفًا ومتقطعًا، وتشعر به كتغيّر في المزاج أو في ما يشغل بالك. ثم يشتد حتى يبلغ ذروته في المنتصف، وهناك تتضح الأمور وتُطلب القرارات. وفي الأيام الأخيرة ينحسر تدريجيًا، ويبقى أثره في ما اخترته أثناء الذروة. لذلك لا تحكم على العبور من أول يوم فيه ولا من آخر يوم.';
          c.more = c.more.slice(0, 1).concat(['# متى يبدأ ومتى ينتهي', t1, t2], c.more.slice(1), T0.longExtra ? T0.longExtra(a.id, c, now, w) : []);
          out.push({ id: a.id, tag: c.tag, title: c.title, lead: c.lead, more: c.more, cover: 'assets/images/daily/' + a.img + '.jpg', locked: true, pre: c.pre });
        } catch (e) { }
      });
      function pri(id) { return /ecl-/.test(id) ? 1 : /moon-/.test(id) ? 2 : /-rx$/.test(id) ? 3 : /asp-sun/.test(id) ? 4 : /asp-/.test(id) ? 5 : /slow-/.test(id) ? 7 : /-in-/.test(id) ? 6 : 8; }
      out.sort(function (a, b) { return pri(a.id) - pri(b.id); });
      return out;
    }
  };
})();
