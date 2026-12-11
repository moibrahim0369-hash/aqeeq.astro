/* تقرير المهنة — يبني التقرير من الخريطة الفيدية (لاهيري) وبيوت بالبرج الكامل، ثم يختار النصوص من CAREER_BANK.
   لا يحسب شيئًا جديدًا غير ما يحسبه محرك الموقع: المواضع، الطالع، والداشا. */
(function (root) {
  'use strict';
  var SIGN = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  var SIGN_KEY = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  var LORD = ['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
  var LORD_NAME = { sun:'الشمس', moon:'القمر', mercury:'عطارد', venus:'الزهرة', mars:'المريخ', jupiter:'المشتري', saturn:'زحل', rahu:'راهو', ketu:'كيتو' };
  var ORD = ['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر'];
  var ELEM = ['fire','earth','air','water'];
  function elem(sign) { return ELEM[sign % 4]; }
  var RISING_STYLE = { aries:'بالسرعة والاندفاع', taurus:'بالصبر والثبات', gemini:'بالكلام والحركة', cancer:'بالاهتمام والذاكرة', leo:'بالحضور', virgo:'بالتفصيل والدقة', libra:'بالعلاقة والتوازن', scorpio:'بالعمق والهدوء', sagittarius:'بالمعنى والحماس', capricorn:'بالجدية والبناء', aquarius:'بالنظام والرؤية', pisces:'بالإحساس والذوق' };
  var H10_SHORT = { aries:'عمل يبدأ ويحتاج سرعة', taurus:'عمل يُبنى ويحتاج صبرًا', gemini:'عمل يمر من الكلمة', cancer:'عمل فيه رعاية ومكان', leo:'عمل فيه واجهة واسم', virgo:'عمل فيه معيار وجودة', libra:'عمل فيه اتفاق وشكل', scorpio:'عمل فيه عمق وسر', sagittarius:'عمل فيه معنى واتساع', capricorn:'عمل يُبنى على سنوات', aquarius:'عمل فيه نظام وأفكار', pisces:'عمل فيه خيال وخدمة' };
  var LORD_SHORT = { 1:'يبدأ منك أنت', 2:'يمر من المال والكلام', 3:'يمر من الكلام والحركة', 4:'مرتبط بالمكان والأصل', 5:'يُولد من شيء تصنعه', 6:'يُبنى بالخدمة اليومية', 7:'يصل من الناس والشراكات', 8:'مرتبط بالمال العميق والأزمات', 9:'يعبر الحدود', 10:'في يدك أنت', 11:'يصل من الجماعة', 12:'ينمو بعيدًا عن الأنظار' };
  var SAT_SHORT = { 1:'الصبر الذي تحمله في نفسك', 2:'حذر مع المال', 3:'حذر في الكلام', 4:'مسؤولية تجاه الأصل', 5:'موهبة تحتاج انضباطًا', 6:'عمل يستهلكك', 7:'دروس في الشراكة', 8:'تحولات كبيرة', 9:'معنى قبل راتب', 10:'صعود بطيء لا يُهدم', 11:'شبكة صغيرة عميقة', 12:'سنوات تجهيز' };
  var PLANET_CH = { sun:'الظهور والمسؤولية', moon:'الجمهور والحاجة', mercury:'الكلام والكتابة', venus:'الذوق والعلاقات', mars:'التنفيذ والمنافسة', jupiter:'التعليم والتوسع', saturn:'البناء الطويل والصبر', rahu:'الطموح والجرأة', ketu:'العمق والتخصص' };
  var TAG = { fire:'عملك يبدأ حيث يتوقف الآخرون', earth:'ما تبنيه ببطء لا ينهار', air:'عملك يصل بكلمة تُقال في وقتها', water:'عملك يمر من الناس، لا من الأوراق' };

  var AVOID = {
    fire: "أكبر خطر عندك ليس قلة الطموح، بل أن تبدأ أكثر مما تُكمل. عندك من الطاقة ما يكفي لخمسة مشاريع، وقليل من الصبر لما بعد الحماس: الصيانة، والمتابعة، والتفاصيل التي لا يراها أحد. ثم يأتي يوم تكتشف أن كل ما بدأته نصف طريق، وأن من كان أقل منك موهبة وصل لأنه أغلق ما بدأه. الخطر الثاني: أن تُقرأ خصمًا. سرعتك وقرارك السريع يجعلان من حولك يشعرون أنهم في مسابقة، فينسحبون بهدوء، وتجد نفسك وحدك في مشروع كان يحتاج أيدي كثيرة.",
    earth: "أكبر خطر عندك أن تبقى في مكان لا يناسبك لأنك لا تحب أن تتحرك. أنت تصبر أكثر من أي أحد، وهذه قوة، لكنها تصبح سجنًا حين تصبر على الشيء الخطأ سنوات. الخطر الثاني: أن تعمل أكثر بدل أن تُطالب. تعتقد أن الجهد سيُرى وحده، وأن السعر سيرتفع وحده، وأن من يعمل جيدًا لا يحتاج أن يتكلم. السوق لا يقرأ النيات، يقرأ ما يُعرض عليه. والخطر الثالث: أن تُقارن نفسك بمن هو أسرع منك، فتظن أن بطأك فشل، فتترك الطريق الذي كنت تبني فيه شيئًا حقيقيًا.",
    air: "أكبر خطر عندك أن تتحرك في كل اتجاه ولا تصل. عقلك يرى الاحتمالات كلها، فيبدأ فيها كلها، ثم يتركها حين تصبح مملة. الفكرة التي لا تُغلق لا تصبح شيئًا، ولو كانت أذكى فكرة في الغرفة. الخطر الثاني: أن تكتفي بالكلام. الشرح والإقناع والتحليل تصبح بديلًا عن التنفيذ، ثم تُصدق نفسك أنك أنجزت. والخطر الثالث: أن تتنازل عن موقفك لتحافظ على الجو العام، فتُقرأ كشخص بلا رأي، ثم لا يُستشار في القرارات التي تهم.",
    water: "أكبر خطر عندك أن تحمل ما ليس لك. تأخذ مسؤولية أعمال غيرك، وتصلح ما لم تخطئ فيه، ثم تشعر أنك تعمل دائمًا ولا تتقدم أبدًا. الخطر الثاني: أن تُؤجل المطالبة بحقك حتى يصبح طلبها ثقيلًا، ثم تنفجر في وقت يخسّرك. والخطر الثالث: أن تدع مشاعر يوم واحد تُقرر مسار سنة: تستقيل في يوم سيئ، وتقبل عرضًا لأن أحدًا مدحك، وتترك مشروعًا لأن أحدهم لم يقدّرك. القرارات التي تُتخذ في موجة شعور تُدفع مرتين: مرة في اللحظة، ومرة بعد سنة."
  };
  var STEP = {
    fire: "خطوتك العملية في الشهر القادم: اختر شيئًا واحدًا بدأته ولم تُغلقه، وامنع نفسك من أي بداية جديدة حتى ينتهي. اكتب اسمه في ورقة وعلّقها في مكان تراه. لن تشعر بمتعة في الأسبوع الأول، وهذا طبيعي: طاقتك تُحب البدايات، والنتيجة تُبنى في الأيام التي لا تُشبه الحماس.",
    earth: "خطوتك العملية في الشهر القادم: اكتب ما تقدمه في سطر، وضع أمامه سعرًا أعلى من سعرك الحالي، واعرضه على ثلاثة عملاء جدد بلا اعتذار ولا شرح زائد. سترفض مرة أو مرتين، وهذا جزء من التمرين. من يعرف ثمنه لا يخسره، ومن لا يعرفه يخسره كل شهر قليلًا وهو لا يدري.",
    air: "خطوتك العملية في الشهر القادم: اختر قناتين فقط من كل ما تفعله، واكتب ما تنوي إغلاقه هذا الشهر. ثم حدد موعدًا أسبوعيًا ثابتًا للتنفيذ، لا للتفكير. الأفكار الكثيرة لا تُقاس بعددها بل بواحدة منها وصلت إلى الناس. ابدأ بالأقرب إلى المال، لا بالأجمل.",
    water: "خطوتك العملية في الشهر القادم: اكتب ما تقدمه، وثمنه، وموعده، في رسالة واحدة تُرسلها لكل عميل جديد قبل أن تبدأ. ثم اختر مسؤولية واحدة أخذتها وليست لك، وأعدها إلى صاحبها بجملة هادئة. الحدود لا تُبعد الناس عنك، الحدود هي ما يجعل بقاءهم ممكنًا."
  };

  function norm(x) { return ((x % 360) + 360) % 360; }
  function ayanamsa(jde) { var T = (jde - 2415020) / 36525; return (22 * 3600 + 27 * 60 + 37.65 + 5025.75 * T + 1.11 * T * T) / 3600; }

  var DASHA = [['ketu',7],['venus',20],['sun',6],['moon',10],['mars',7],['rahu',18],['jupiter',16],['saturn',19],['mercury',17]];
  var NAK_LORD = ['ketu','venus','sun','moon','mars','rahu','jupiter','saturn','mercury'];
  var YEAR = 365.2425 * 86400000;

  function vimshottari(moonLon, birthMs, nowMs) {
    var nak = Math.floor(norm(moonLon) / (360 / 27));
    var frac = (norm(moonLon) - nak * (360 / 27)) / (360 / 27);
    var startIdx = nak % 9;
    var start = birthMs - frac * DASHA[startIdx][1] * YEAR;
    var i = startIdx, guard = 0;
    while (guard++ < 20) {
      var len = DASHA[i][1] * YEAR;
      if (nowMs < start + len) return { lord: DASHA[i][0], start: start, end: start + len };
      start += len; i = (i + 1) % 9;
    }
    return { lord: 'saturn', start: start, end: start + YEAR };
  }

  function compute(input) {
    var A = root.Astro;
    if (!A) throw new Error('محرك الحساب غير محمّل.');
    var utcMs = A.localToUtcMs(input.y, input.m, input.d, input.hh, input.mm, input.tz);
    var ch = A.chart({ utcMs: utcMs, lat: input.lat, lon: input.lon, hs: 'whole', known: true });
    var ay = ayanamsa(ch.jde);
    var sid = function (l) { return norm(l - ay); };
    var lagna = Math.floor(sid(ch.asc) / 30);
    var houseOf = function (lon) { return ((Math.floor(sid(lon) / 30) - lagna + 12) % 12) + 1; };
    var body = function (k) { return (ch.bodies || []).filter(function (b) { return b.key === k; })[0]; };
    var inHouse = [];
    ['sun','moon','mercury','venus','mars','jupiter','saturn','node','ketu'].forEach(function (k) {
      var b = k === 'ketu' ? null : body(k);
      var lon = k === 'ketu' ? (body('node') ? norm(body('node').lon + 180) : null) : (b ? b.lon : null);
      if (lon == null) return;
      if (houseOf(lon) === 10) inHouse.push(k === 'node' ? 'rahu' : k);
    });
    var satB = body('saturn');
    var moonB = body('moon');
    var facts = {
      utcMs: utcMs, lagna: lagna, lagnaSign: SIGN[lagna],
      h10: (lagna + 9) % 12, lord: LORD[(lagna + 9) % 12],
      planets10: inHouse,
      saturnHouse: satB ? houseOf(satB.lon) : null,
      moneySign: (lagna + 1) % 12,
      moonLon: moonB ? sid(moonB.lon) : null
    };
    facts.h10Sign = SIGN[facts.h10];
    facts.lordHouse = body(facts.lord) ? houseOf(body(facts.lord).lon) : null;
    var d = moonB ? vimshottari(facts.moonLon, utcMs, Date.now()) : null;
    facts.dasha = d;
    return facts;
  }

  function ordinalList(names) {
    if (names.length === 1) return names[0];
    return names.slice(0, -1).join('، ') + ' و' + names[names.length - 1];
  }

  function build(facts) {
    var B = root.CAREER_BANK;
    var lk = SIGN_KEY[facts.lagna], hk = SIGN_KEY[facts.h10], mk = SIGN_KEY[facts.moneySign];
    var el = elem(facts.h10);
    var rows = [];
    var pNames = facts.planets10.map(function (k) { return LORD_NAME[k]; });
    var pSentence = pNames.length
      ? 'ويقف في بيت عملك ' + ordinalList(pNames) + '، أي أن عملك يمر من ' + ordinalList(facts.planets10.map(function (k) { return PLANET_CH[k]; })) + '.'
      : 'وبيت عملك فارغ من الكواكب، فقوته كلها في سيده: من أين يأتي الشغل وكيف يصل.';
    var sSentence = facts.saturnHouse
      ? 'وزحل عندك في البيت ' + ORD[facts.saturnHouse] + ': ' + SAT_SHORT[facts.saturnHouse] + '.'
      : '';
    var opening = 'طالعك ' + facts.lagnaSign + '، فأنت تدخل العمل ' + RISING_STYLE[lk] + '. وبيت عملك في برج ' + facts.h10Sign + ': ' + H10_SHORT[hk] + '. ويحكمه ' + LORD_NAME[facts.lord] + (facts.lordHouse ? '، وهو واقف في بيتك ' + ORD[facts.lordHouse] + ': أي أن شغلك ' + LORD_SHORT[facts.lordHouse] : '') + '. ' + pSentence + ' ' + sSentence + '\n\nمن هذه النقاط تُقرأ مهنتك: لا من وظيفة واحدة، ولا من موهبة معلّقة في الهواء، بل من تقاطع ما تجيده مع ما يحتاجه الناس، مع الوقت الذي أنت فيه الآن. هذا التقرير يقرأ التسعة: كيف تدخل إلى العمل، ونوع العمل الذي يحتمل طبيعتك، ومن أين يأتي الشغل، وما يراه السوق فيك، والحد الذي يبنيك، وكيف يصل المال، والفترة التي أنت فيها، وما تتجنبه، وخطوتك العملية.';

    rows.push({ id: 'opening', title: 'افتتاحية تقريرك', chip: 'الطالع ' + facts.lagnaSign + ' · بيت العاشر ' + facts.h10Sign, free: true, tone: 'n', icon: 'moon', text: opening });
    rows.push({ id: 'rising', title: B.rising[lk].title, chip: 'الطالع: ' + facts.lagnaSign, tone: 'n', icon: 'body', text: B.rising[lk].text });
    rows.push({ id: 'h10', title: B.house10[hk].title, chip: 'بيت العاشر: ' + facts.h10Sign, tone: 'g', icon: 'tower', text: B.house10[hk].text });
    if (facts.lordHouse) rows.push({ id: 'lord', title: B.lord[String(facts.lordHouse)].title, chip: 'سيد العاشر ' + LORD_NAME[facts.lord] + ' في البيت ' + ORD[facts.lordHouse], tone: 'n', icon: 'path', text: B.lord[String(facts.lordHouse)].text });
    var pKey = facts.planets10.length ? facts.planets10[0] : 'none';
    rows.push({ id: 'planets10', title: B.planets10[pKey].title, chip: facts.planets10.length ? 'الكواكب في العاشر: ' + pNames.join('، ') : 'بيت العاشر بلا كواكب', tone: 's', icon: 'eye', text: B.planets10[pKey].text });
    if (facts.saturnHouse) rows.push({ id: 'saturn', title: B.saturn[String(facts.saturnHouse)].title, chip: 'زحل في البيت ' + ORD[facts.saturnHouse], tone: 's', icon: 'ring', text: B.saturn[String(facts.saturnHouse)].text });
    rows.push({ id: 'money', title: B.money2[mk].title, chip: 'بيت المال: ' + SIGN[facts.moneySign], tone: 'g', icon: 'coin', text: B.money2[mk].text });
    if (facts.dasha) rows.push({ id: 'dasha', title: B.dasha[facts.dasha.lord].title, chip: 'الفترة الحالية: ' + LORD_NAME[facts.dasha.lord], tone: 'n', icon: 'clock', text: B.dasha[facts.dasha.lord].text });
    rows.push({ id: 'avoid', title: 'ما تتجنبه', chip: 'من عنصر بيت عملك', tone: 's', icon: 'warn', text: AVOID[el] });
    rows.push({ id: 'step', title: 'خطوتك العملية في الشهر القادم', chip: 'خطوة واحدة', tone: 'g', icon: 'check', text: STEP[el] });
    return { tagline: TAG[el], rows: rows };
  }

  root.AqCareerReport = { compute: compute, build: build, SIGN: SIGN, ORD: ORD };
})(typeof window !== 'undefined' ? window : globalThis);
