/* عقيق أسترو · واجهة زي وي دو شو (تعتمد على ziwei-engine.js) */
(function () {
  "use strict";
  var Z = window.AqZiwei; if (!Z) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var ANIMAL = ["الفأر", "الثور", "النمر", "الأرنب", "التنين", "الأفعى", "الحصان", "الماعز", "القرد", "الديك", "الكلب", "الخنزير"];
  var ELN = ["الخشب", "النار", "الأرض", "المعدن", "الماء"];
  var ST = {
    "紫微": ["زي وي", "الإمبراطور: قيادة ومسؤولية",
      "نجمة الإمبراطور. تحب الصدارة والترتيب وتحس بمسؤولية تجاه الناس اللي حواليك. كرامتك مهمة عندك، وغالبًا يراك الناس قائدًا حتى لو ما قلت.",
      "تشتغل أحسن لما يكون عندك قرار ومساحة، وتتعب من الأوامر بدون منطق.", "تحب شريكًا يحترمك ويقدّرك، وتعطي حماية وثقة.", "تتعامل مع المال كأمان ومكانة وتحب الحساب المنظم."],
    "天机": ["تيان جي", "الحكيم: تفكير وتخطيط",
      "نجمة العقل والتخطيط. تفكر كثيرًا وتلاحظ التفاصيل وتغيّر خطتك بسرعة لما ترى طريقًا أحسن. فضولك ما يقف.",
      "مناسب للتحليل والاستشارة والتعلم السريع، ويتعبك الروتين الجامد.", "تحب الحوار الذكي وتحس بالأمان مع من يفهم كلامك، وقلقك الزائد قد يتعب القريبين منك.", "تدبّر أمورك بخطط وبدائل وتحب تعرف التفاصيل قبل القرار."],
    "太阳": ["تاي يانغ", "الشمس: عطاء وحضور",
      "نجمة الشمس. كرم وحضور وطاقة تظهر للناس. تحب تعطي وتُرى، وتفرح لما تفيد غيرك.",
      "تلمع في الأدوار التي فيها ظهور وتأثير، وتتعب من جهد لا يراه أحد.", "عطاؤك كبير ويحتاج تقديرًا، ولو ما اتقدّر تنطفئ.", "قد تصرف بسخاء على من حولك، فتحتاج توازنًا بين العطاء ونفسك."],
    "武曲": ["وو تشيو", "الحاسم: انضباط وإنجاز",
      "نجمة الحسم والانضباط. صريح وعملي وتحب النتائج الواضحة. كلمتك ثابتة ولا تحب الدوران.",
      "قوي في الإدارة والتنفيذ والمالية والأعمال التي تحتاج التزامًا.", "تعبّر بالأفعال أكثر من الكلام، وأسلوبك قد يبدو جافًا وهو في الحقيقة اهتمام.", "علاقتك بالمال جدية: حساب ودقة وشطارة في الإنجاز."],
    "天同": ["تيان تونغ", "المسالم: راحة وطيبة",
      "نجمة الراحة والطيبة. مزاجك هادئ وتحب تعيش بسلام وتتجنب الصدام. فيك جانب طفولي يحب الاستمتاع.",
      "تنجح في بيئة ودودة، وتنفر من الضغط والمنافسة الحادة وقد تؤجل لما تتعب.", "لطيف ومتسامح، وتحب الراحة المشتركة.", "لا تحب المخاطرة وتفضل دخلًا مريحًا ومستقرًا."],
    "廉贞": ["ليان جين", "العاطفي: حدة وجاذبية",
      "نجمة العاطفة والجاذبية. فيك حدة ومبدأ وتأثر قوي، وتميل للشيء بكل قلبك أو ترفضه.",
      "قوي في الأعمال التي فيها حس وتأثير: القانون والفن والقيادة والتفاوض.", "عاطفتك عميقة وغيرتك واضحة، وتبحث عن علاقة صادقة وقوية.", "تحب المكسب الذي يأتي من جهد وتأثير شخصي."],
    "天府": ["تيان فو", "الخزنة: أمان واستقرار",
      "نجمة الخزنة والأمان. صبور ومنظم وتحب الاستقرار والحفظ. تشيل المسؤولية وتحمي ناسك.",
      "ممتاز في الإدارة والمحاسبة والإشراف وكل ما يتطلب استمرارًا.", "وفي وثابت، وتفضل علاقة آمنة ومستقرة.", "تميل للادخار والحفظ والتخطيط بعيد المدى."],
    "太阴": ["تاي ين", "القمر: حساسية وذوق",
      "نجمة القمر. حساسية وحدس وذوق راقٍ، وتحب الهدوء والتأمل. مشاعرك عميقة وتهتم بالتفاصيل.",
      "تفيد في الرعاية والفن والتصميم والكتابة والعمل الهادئ المنظم.", "رقة وحنان، وتحتاج أمانًا عاطفيًا.", "تدير أمورك بهدوء وتجمع الأشياء تدريجيًا."],
    "贪狼": ["تان لانغ", "الشغوف: طموح وجاذبية",
      "نجمة الرغبة والطموح والجاذبية. فضول وتجريب وشغف بالجديد، وتحب المتعة والعلاقات.",
      "تنجح في المجالات الاجتماعية والإبداع والتسويق والترفيه والبيع.", "جاذبية قوية وحماس، وتحتاج وضوحًا في رغبتك بالالتزام.", "تتحرك بنشاط وتفتح أكثر من باب، وتحتاج ضبطًا حتى لا تتشتت."],
    "巨门": ["جو من", "المحلل: كلام ونقد",
      "نجمة الكلام والتحليل. عقلك ناقد ودقيق وتسأل «ليه» كثيرًا. لسانك قوي، وكلامك قد يوضح وقد يجرح.",
      "مناسب للتعليم والقانون والإعلام والبحث وكل ما يحتاج كلامًا وتحليلًا.", "تحب الصراحة والنقاش، وسوء الفهم بالكلام هو أكبر تحدٍّ لك.", "يأتي دخلك غالبًا من لسانك وخبرتك."],
    "天相": ["تيان شيانغ", "الوزير: دعم وتوازن",
      "نجمة الوزير والمساعد. لطيف ومرتب وتحب المساعدة، وتعرف تساند غيرك وتوازن الأمور. تهتم بالعدل والمظهر.",
      "ممتاز في التنسيق والإدارة والمساندة والتوفيق بين الناس.", "تهتم بالقرب والمساعدة، وتحتاج شريكًا يقدّر اهتمامك.", "تحسن التنظيم والتوازن بين المصروف والمدخل."],
    "天梁": ["تيان ليانغ", "الحامي: حكمة ونصيحة",
      "نجمة الحماية والحكمة. تحب تنصح وتحمي وتشيل عن الناس، وفيك وقار يظهر مبكرًا. تفضل الصدق على المجاملة.",
      "مناسب للتعليم والاستشارة والقانون والرعاية وأدوار الإرشاد.", "حنون وحامٍ، وقد تتصرف كأخ أكبر أكثر من حبيب.", "ما تجري ورا المكسب السريع."],
    "七杀": ["تشي شا", "المقاتل: جرأة وحسم",
      "نجمة المقاتل. شجاعة وحسم وحب للتحدي. تكره التردد وتتحرك بسرعة، وحياتك فيها تغييرات كبيرة.",
      "تنجح في الأدوار الصعبة: قيادة الأزمات، العمل الميداني، المشاريع الجديدة.", "قوي ومستقل، ولا تحب الارتباط الخانق.", "تتحرك بسرعة لما ترى فرصة وتحسب خطواتك."],
    "破军": ["بو جون", "المجدد: تغيير وبداية",
      "نجمة التغيير والتجديد. تكسر القديم لتبني الجديد وتكره الجمود. حياتك فيها تحولات كبيرة وبدايات جديدة.",
      "مناسب للتغيير والتطوير والابتكار وبناء المشاريع من الصفر.", "علاقاتك قد تمر بتحولات، وتحتاج شريكًا يفهم حاجتك للتجديد.", "حركتك مع المال متغيرة، وتحتاج انضباطًا حتى لا يضيع ما بنيته."]
  };
  var MN = { "左辅": ["زوو فو", "مُعين يأتي من الأصدقاء والزملاء"], "右弼": ["يو بي", "مساعدة وتعاون من المحيطين"], "文昌": ["ون تشانغ", "ذكاء كتابي ودقة ودراسة"], "文曲": ["ون تشيو", "موهبة في الكلام والفن"],
    "天魁": ["تيان كوي", "كبير أو صاحب خبرة يفتح لك باب"], "天钺": ["تيان يوي", "دعم هادئ وفرصة تأتي بالعلاقات"], "禄存": ["لو تسون", "ثبات وحفظ لما تملكه"],
    "擎羊": ["تشينغ يانغ", "حدة وجرأة وصراحة قد تتحول لصدام"], "陀罗": ["توو لو", "إصرار وبطء وتمسك بالأمور"], "火星": ["هو شينغ", "انفعال سريع وحماس"], "铃星": ["لينغ شينغ", "غضب مكتوم وتركيز"],
    "地空": ["دي كونغ", "تفكير غير تقليدي وتخلٍّ"], "地劫": ["دي جيه", "يجعل الأشياء تُعاد وتُبنى من جديد"], "天马": ["تيان ما", "حركة وسفر وتنقل"] };
  var HELP = ["左辅", "右弼", "文昌", "文曲", "天魁", "天钺", "禄存", "天马"];
  var BRN = { M: "في أقوى حالاتها", W: "قوية", D: "جيدة", L: "مفيدة", P: "معتدلة", B: "ضعيفة نسبيًا", X: "خافتة وتحتاج جهدًا" };
  /* نصوص عميقة اختيارية: تُحمّل من zw-texts.js، وإن غابت يعود النص القديم كما هو */
  var W = window.AQ_ZW || {};
  function wx(d, k) { return (d && k != null && d[k]) || null; }
  var PAL = { "命宫": ["النفس", "ذاتك وشخصيتك وكيف تظهر للعالم"], "兄弟": ["الإخوة", "الإخوة والأقران والعلاقات المتكافئة"], "夫妻": ["الشريك", "الزواج والعلاقة الأقرب والشريك"],
    "子女": ["الأبناء", "الأبناء والإبداع وما تنتجه"], "财帛": ["المال", "طريقة كسبك وتعاملك مع المال"], "疾厄": ["الراحة الجسدية", "عاداتك مع التعب والضغط وكيف ترتاح"],
    "迁移": ["الخارج", "السفر والأماكن الجديدة وكيف يراك الناس خارج بيتك"], "仆役": ["الأصدقاء", "الأصدقاء وفريق العمل والمساندون"], "官禄": ["العمل", "العمل والمسار المهني والطموح"],
    "田宅": ["البيت", "البيت والملكية والأساس الذي تقف عليه"], "福德": ["الراحة الداخلية", "راحة بالك وهواياتك وكيف تستمتع"], "父母": ["الوالدان", "الوالدان والرؤساء والتوجيه الذي تتلقاه"] };
  var HUA_T = { "禄": ["الوفرة", "فرص وخير يتدفق هنا، ومكان تجد فيه سهولة"], "权": ["السلطة", "قوة وإصرار وسعي للتحكم هنا"], "科": ["الوضوح", "سمعة طيبة وفهم ودعم يأتي هنا"], "忌": ["التعلّق", "نقطة تعلق وقلق تحتاج انتباهًا، ومكان تتعلم فيه الكثير"] };
  var STEMN = "جاب أول بينغ جونغ مو غي غيونغ شين إيم غيه".split(" ");
  function sec(t, inner) { return '<section class="sj-sec"><h3 class="sj-sh"><span>' + t + '</span></h3>' + inner + '</section>'; }
  function p(t) { return '<p class="sj-p">' + t + '</p>'; }
  function sn(id) { return (ST[id] || MN[id] || [id])[0]; }
  function brOf(s) { return s.br ? " (" + BRN[s.br] + ")" : ""; }
  function palName(pl) { return PAL[pl.name][0]; }
  /* الخانات بترتيب الشبكة 4x4: صف1: 巳午未申 | صف2: 辰 . . 酉 | صف3: 卯 . . 戌 | صف4: 寅丑子亥 */
  var GRID = [[5, 6, 7, 8], [4, null, null, 9], [3, null, null, 10], [2, 1, 0, 11]];
  function board(c) {
    var cells = "";
    GRID.forEach(function (row, ri) { row.forEach(function (b, ci) {
      if (b == null) { if (ri === 1 && ci === 1) cells += '<div class="zw-mid"><b>' + esc(Z.STEMS.charAt(c.yearStem) + Z.BRANCHES.charAt(c.yearBranch)) + '</b><span>' + ELN[c.bureau.el] + " " + c.bureau.n + '</span><small>' + c.lunar.year + "/" + (c.lunar.leap ? "كبيس " : "") + c.lunar.month + "/" + c.lunar.day + '</small></div>'; return; }
      var pl = c.palaces[b], ms = pl.major.map(function (s) { return '<i class="zw-s">' + esc(s.id) + (s.hua ? '<sup class="zw-h zw-h' + Z.HUA_NAMES.indexOf(s.hua) + '">' + s.hua + '</sup>' : "") + '</i>'; }).join("");
      var mi = pl.minor.filter(function (s) { return s.hua || HELP.indexOf(s.id) < 0 && ["擎羊", "陀罗", "火星", "铃星", "地空", "地劫"].indexOf(s.id) >= 0 || HELP.indexOf(s.id) >= 0; }).map(function (s) { return '<u class="zw-m">' + esc(s.id) + (s.hua ? '<sup class="zw-h zw-h' + Z.HUA_NAMES.indexOf(s.hua) + '">' + s.hua + '</sup>' : "") + '</u>'; }).join("");
      cells += '<div class="zw-c' + (b === c.ming ? " is-ming" : "") + '"><span class="zw-n">' + palName(pl) + (pl.isBody ? " · الجسد" : "") + '</span><div class="zw-st">' + ms + '</div><div class="zw-mi">' + mi + '</div><span class="zw-b">' + esc(Z.STEMS.charAt(pl.stem) + Z.BRANCHES.charAt(b)) + '</span></div>';
    }); });
    return '<div class="sj-board zw-board"><div class="zw-grid" dir="ltr">' + cells + '</div><p class="sj-board-note">خريطتك بتقسيم زي وي دو شو التقليدي. الإطار الذهبي هو بيت النفس. الحروف الصغيرة بجانب النجمة هي التحولات الأربعة: 禄 وفرة، 权 سلطة، 科 وضوح، 忌 تعلّق.</p></div>';
  }
  function starsOf(pl) { return pl.major; }
  function palText(c, pl, key) {
    var pn = PAL[pl.name], src = pl, borrowed = false, segs = [];
    if (!pl.major.length) { src = c.palaces[(pl.branch + 6) % 12]; borrowed = true; }
    var idx = { "夫妻": 4, "官禄": 3, "财帛": 5 }[pl.name];
    function plain(h) { return String(h).replace(/<[^>]+>/g, " ").length; }
    function add(pri, html, must) { if (html) segs.push({ p: pri, h: html, m: !!must }); }
    add(1, p(wx(W.pal, pl.name) || pn[1] + "."), true);
    if (borrowed) {
      add(2, p(wx(W.empty, pl.name) || "البيت بلا نجمة رئيسية، فيُقرأ من البيت المقابل له."), true);
      add(2, p("ويُقرأ هنا من البيت المقابل: <b>" + palName(src) + "</b> — " + PAL[src.name][1] + "."));
    }
    src.major.forEach(function (s) {
      var d = ST[s.id], line = wx(W.star, s.id + "|" + pl.name);
      if (!line) { if (pl.name === "命宫") line = d[2]; else if (idx) line = d[idx]; else line = "هنا تظهر طاقة «" + d[0] + "» (" + d[1] + ")"; }
      var br = wx(W.br, s.br);
      add(1, '<p class="sj-p"><b>' + d[0] + " " + esc(s.id) + "</b>" + brOf(s) + (s.hua ? " · تحول " + HUA_T[s.hua][0] : "") + ": " + line + (br ? " " + br : "") + "</p>", true);
      if (s.hua) add(5, p("<b>تحول " + HUA_T[s.hua][0] + " في هذا البيت:</b> " + (wx(W.hua, s.hua) || "")));
    });
    if (src.major.length === 2) {
      var a = src.major[0].id, b2 = src.major[1].id;
      var pt = wx(W.pair, a + "+" + b2) || wx(W.pair, b2 + "+" + a);
      if (pt) add(3, p("<b>النجمتان معًا:</b> " + pt));
    }
    var mi = pl.minor.filter(function (s) { return MN[s.id]; });
    if (mi.length) {
      add(4, p("<b>نجوم مساعدة:</b> " + mi.map(function (s) { return MN[s.id][0] + " (" + MN[s.id][1] + ")" + (s.hua ? " · تحول " + HUA_T[s.hua][0] : "") }).join("، ") + "."));
      mi.forEach(function (s) { var mt = wx(W.minor, s.id); if (mt) add(7, p("<b>" + MN[s.id][0] + ":</b> " + mt)); });
    }
    var at = wx(W.act, pl.name);
    if (at) add(6, p(at));
    if (!segs.length) return "";
    var total = 0, out = "";
    segs.slice().sort(function (a, b) { return a.p - b.p; }).forEach(function (g) {
      var l = plain(g.h);
      if (g.m || total + l <= 1450) { out += g.h; total += l; }
    });
    return '<details class="zw-acc"' + (key ? " open" : "") + '><summary>' + (pl.name === "命宫" ? "بيت النفس" : "بيت " + pn[0]) + ' · ' + esc(Z.STEMS.charAt(pl.stem) + Z.BRANCHES.charAt(pl.branch)) + '</summary>' + out + '</details>';
  }
  function render(c, box, name, now) {
    W = window.AQ_ZW || W;
    var ming = c.palaces[c.ming], body = c.palaces[c.shen];
    var out = (name ? '<h3 class="sj-name">' + esc(name) + '</h3>' : "") + board(c);
    var L = c.lunar;
    out += '<div class="sj-plain">';
    out += sec("خريطتك بإيجاز", p("ميلادك بالتقويم القمري الصيني: يوم <b>" + L.day + "</b> من الشهر <b>" + (L.leap ? "الكبيس " : "") + L.month + "</b> سنة <b>" + L.year + "</b>، وهي سنة " + Z.STEMS.charAt(c.yearStem) + Z.BRANCHES.charAt(c.yearBranch) + " (" + ANIMAL[c.yearBranch] + ").") +
      p("بيت نفسك في فرع <b>" + Z.BRANCHES.charAt(c.ming) + "</b>، ودورة عنصرك <b>" + ELN[c.bureau.el] + " " + c.bureau.n + "</b>، ونجمة زي وي عندك في بيت «<b>" + palName(c.palaces[c.ziwei]) + "</b>». " + (c.hasTime ? "" : "لم تُدخل وقت الميلاد، فاعتُبر وقت الظهيرة والنتيجة تقريبية. أدخل الساعة الدقيقة لتكتمل الخريطة.")) +
      p("بيت الجسد (مكان ثقلك العملي في الحياة) في <b>" + palName(body) + "</b>.") +
      p("وإذا أردت جملة واحدة تلخص خريطتك: ما يواجه به الناس فيك هو " + (ming.major.length ? "طبع «" + ST[ming.major[0].id][0] + "»" : "طبع البيت المقابل لبيت نفسك") + "، وثقل عملك اليومي يقع في " + PAL[body.name][1] + ".") +
      (function () {
        var ji = c.hua.filter(function (h) { return h.type === "忌"; })[0] || {}, lu = c.hua.filter(function (h) { return h.type === "禄"; })[0] || {};
        var jp = ji.branch == null ? null : c.palaces[ji.branch], lp = lu.branch == null ? null : c.palaces[lu.branch];
        return p("نجمة زي وي نفسها تحل في بيت «" + palName(c.palaces[c.ziwei]) + "»، وهذا يفسر أين تريد أن تكون لك الكلمة الأولى: " + PAL[c.palaces[c.ziwei].name][1] + ". راقب هذا المجال، فهو المكان الذي تطلب فيه الاعتراف أكثر من غيره.") +
        p("أطول درس في خريطتك يقع في " + (jp ? "بيت «" + palName(jp) + "»" : "أحد بيوتك") + "، لأن تحول التعلق يحل فيه: ما تتعلق به هناك يأخذ منك وقتًا أكثر من أي شيء آخر. وأسهل باب يُفتح لك هو " + (lp ? "بيت «" + palName(lp) + "»" : "حيث تحل الوفرة") + ". اعرف الاثنين، فهما يشرحان كثيرًا من إيقاع حياتك.");
      })() + (c.late ? p("وُلدت بعد الساعة 23:00، وهي ساعة «زي» التي يحسب لها اليوم التالي في هذه الطريقة.") : ""));
    out += sec("بيت نفسك", palText(c, ming, true));
    out += sec("البيوت الاثنا عشر", c.palaces.slice().sort(function (a, b) { return Z.PALACES.indexOf(a.name) - Z.PALACES.indexOf(b.name); }).filter(function (x) { return x.name !== "命宫"; }).map(function (x) { return palText(c, x, false); }).join(""));
    out += sec("التحولات الأربعة", p("تتحدد من جذع سنة ميلادك، وتبين أين تسهل أمورك وأين تحتاج تعلمًا:") + c.hua.map(function (h) {
      var pl = h.branch == null ? null : c.palaces[h.branch];
      return p("<b>" + HUA_T[h.type][0] + " (" + h.type + ")</b>: " + (MN[h.star] ? MN[h.star][0] : ST[h.star][0]) + (pl ? " في بيت " + palName(pl) : "") + ". " + HUA_T[h.type][1] + ".") + (wx(W.huaUse, h.type) ? p(wx(W.huaUse, h.type)) : "");
    }).join(""));
    var by = c.lunar.year, cur = Z.toLunar(now.getFullYear(), now.getMonth() + 1, now.getDate()), age = cur ? cur.year - by + 1 : null;
    out += sec("دورات عمرك", p("كل دورة عشر سنوات وتنتقل بين بيوتك" + (age ? ". عمرك الآن بالحساب الصيني <b>" + age + "</b>." : ".")) +
      c.palaces.filter(function (x) { return x.decade; }).sort(function (a, b) { return a.decade[0] - b.decade[0]; }).slice(0, 10).map(function (x) {
        var isNow = age && age >= x.decade[0] && age <= x.decade[1];
        var dec = isNow ? wx(W.dec, x.name) : null;
        return p((isNow ? "<b>◄ الآن: " : "<b>") + "من " + x.decade[0] + " إلى " + x.decade[1] + "</b>: بيت " + palName(x) + " (" + PAL[x.name][1] + ")" + (x.major.length ? " بنجوم " + x.major.map(function (s) { return ST[s.id][0]; }).join(" و") : "") + ".") + (dec ? p("<b>دورتك الحالية:</b> " + dec) : "");
      }).join(""));
    var fy = Z.flowYear(c, now.getFullYear(), now.getMonth() + 1, now.getDate());
    if (fy) {
      var fp = c.palaces[fy.branch];
      out += sec("سنتك الحالية", p("السنة القمرية الجارية <b>" + fy.lunarYear + "</b> (" + Z.STEMS.charAt(fy.stem) + Z.BRANCHES.charAt(fy.branch) + "، " + ANIMAL[fy.branch] + "). تتجه الأنظار فيها إلى بيت <b>" + palName(fp) + "</b> (" + PAL[fp.name][1] + ").") +
        fy.hua.map(function (h) { var pl = h.branch == null ? null : c.palaces[h.branch]; return p("<b>" + HUA_T[h.type][0] + "</b> هذه السنة: " + (MN[h.star] ? MN[h.star][0] : ST[h.star][0]) + (pl ? " عندك في بيت " + palName(pl) : "") + "."); }).join("") +
        (wx(W.year, fp.name) ? p("<b>طابع السنة:</b> " + wx(W.year, fp.name)) : "") +
        p("اقرأ هذه السنة كتغيير في التركيز لا كحكم على النتيجة. البيت الذي تتجه إليه الأنظار هو ما ستحتاج أن تعطيه وقتًا وانتباهًا، وما تعطيه سيعطيك. وما تتجاهله هذا العام لا يختفي، ينتظر دورة أخرى.") +
        p("عمليًا: ضع هذه السنة هدفًا واحدًا يخص بيت «" + palName(fp) + "»، وهدفًا آخر لا علاقة له به، حتى لا تصير حياتك كلها في مكان واحد. وراجع بعد ستة أشهر: ما الذي تغير فعلًا؟ الجواب يقول لك هل تحركت مع السنة أم انتظرتها."));
    }
    out += sec("كيف حُسبت؟", p("الحساب فعلي من تقويم صيني قمري كامل لسنوات 1900 إلى 2100، فتاريخ ميلادك يتحول إلى يوم وشهر وسنة قمرية، وساعة ميلادك إلى واحد من اثني عشر فرعًا. من الشهر والساعة يتحدد بيت النفس، ومن جذع السنة وبيت النفس تتحدد دورة العنصر، ومنها موضع نجمة زي وي، وبقية النجوم تُوزّع حولها."));
    out += '</div>'; box.innerHTML = out;
  }
  function init() {
    if (!window.AQ_ZW && document.createElement) { try { var zs = document.createElement("script"); zs.src = "assets/js/zw-texts.js"; zs.defer = true; document.head.appendChild(zs); } catch (e) { } }
    var f = $("#zw-form"); if (!f) return;
    var out = $("#zw-result"), err = $("#zw-err"), nt = $("#zw-notime"), tm = $("#zw-time");
    if (nt && tm) nt.addEventListener("change", function () { tm.disabled = nt.checked; });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); err.hidden = true;
      try {
        var d = ($("#zw-date").value || "").split("-").map(Number);
        if (d.length !== 3 || !d[0]) throw new Error("اكتب تاريخ الميلاد.");
        if (d[0] < 1901 || d[0] > 2099) throw new Error("التاريخ المتاح من 1901 إلى 2099.");
        var g = $("#zw-gender").value; if (!g) throw new Error("اختر الجنس، فاتجاه دورات العمر يتبعه.");
        var h = null; if (!(nt && nt.checked) && tm.value) h = Number(tm.value.split(":")[0]);
        var c = Z.compute({ year: d[0], month: d[1], day: d[2], hour: h == null ? 12 : h, female: g === "female" });
        if (!c) throw new Error("تعذر تحويل التاريخ.");
        c.hasTime = h != null;
        render(c, out, ($("#zw-name").value || "").trim(), new Date()); out.hidden = false; out.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (x) { err.textContent = x.message || "تعذر الحساب."; err.hidden = false; }
    });
  }
  if (typeof window !== "undefined") window.AqZiweiUI = { render: render, palText: palText };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
