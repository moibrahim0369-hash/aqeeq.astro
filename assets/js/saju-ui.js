/* عقيق أسترو · واجهة قراءة الساجو (تعتمد على saju-engine.js ومكتبة astronomy.min.js) */
(function () {
  "use strict";
  var S = window.AqSaju;
  if (!S) return;
  var T = window.AQ_SJ || {};
  function tx(a, i, fb) { return (a && a[i] != null && a[i] !== "") ? a[i] : fb; }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  var DM = [
    { n: "الشجرة الكبيرة", t: "خشب يانغ. تميل إلى الاستقامة والنمو الثابت، وتكره أن تُلوى أو تُقصّ. غالبًا ترى نفسك صاحب اتجاه، وتحمل غيرك دون أن تذكر ذلك. الاختبار عندك هو المرونة: الشجرة التي لا تنحني قد تنكسر، فاسأل نفسك أين يكفي أن تميل قليلًا دون أن تفقد جذرك.", q: "هل أتمسك بهذا الموقف لأنه صواب، أم لأنني تعبت من التراجع؟" },
    { n: "العشب والزهرة المتسلقة", t: "خشب يين. مرونة ولطف وقدرة على الالتفاف حول العقبات بدل مواجهتها. غالبًا تقرأ المكان قبل أن تتكلم، وتجد طريقك بين الناس بسهولة. الاختبار عندك هو الاتكاء: قد تتعلق بمن يحملك وتنسى أن لك جذرًا، فاسأل نفسك ما الذي تقدر أن تقف عليه وحدك.", q: "ما الذي أفعله لأنه يريح الآخرين فقط؟" },
    { n: "الشمس", t: "نار يانغ. دفء وحضور وكرم يظهر في المكان قبل أن تقول شيئًا. غالبًا تعطي بسخاء ولا تحب الخفاء. الاختبار عندك هو الإنهاك: الشمس تضيء الجميع ثم تغيب، فتعلّم أن تستريح دون أن تعتذر، وأن تنتبه لمن يأخذ ضوءك ولا يعطي.", q: "من أضيء له وهو لا يراني؟" },
    { n: "الشعلة والشمعة", t: "نار يين. ضوء هادئ مركز يضيء ما حوله من قرب، ويحتاج حماية من الريح. غالبًا ترى التفاصيل وتحس بالناس بعمق، وتميل إلى علاقات قليلة قوية. الاختبار عندك هو الاحتراق الصامت: تحمل أكثر مما يظهر، فاحتفظ بمساحة تشتعل فيها لنفسك.", q: "ما الذي أحمله ولم أقله لأحد؟" },
    { n: "الجبل", t: "أرض يانغ. ثبات وثقل وقدرة على أن يتكئ الناس عليك. غالبًا لا تتعجل، وتفضل أن ترى الأمور تنضج. الاختبار عندك هو الجمود: الجبل لا يتحرك ولو كان المكان خطأ، فاسأل نفسك هل ثباتك حكمة أم خوف من الحركة.", q: "أين يكلفني البقاء أكثر مما يعطيني؟" },
    { n: "الأرض الخصبة والبستان", t: "أرض يين. رعاية وتحمّل واحتضان لما يُزرع فيها. غالبًا تهتم بالتفاصيل وتحسن إنماء ما يُعهد إليك. الاختبار عندك هو أن تُستنزف: الأرض التي تعطي دائمًا ولا تُسقى تجف، فتعلّم أن تطلب وأن تقول لا دون شرح طويل.", q: "ما الذي زرعته في غير أرضه؟" },
    { n: "السيف والحديد الخام", t: "معدن يانغ. حسم ووضوح وصراحة، ورغبة في إنهاء ما يتعطل. غالبًا تكره المماطلة وتحترم من يقول ما يقصد. الاختبار عندك هو القسوة غير المقصودة: الحد القاطع يجرح من يلمسه، فاسأل نفسك هل تحتاج إلى الحسم أم إلى الاستماع في هذا الموقف.", q: "هل قطعت لأنني متأكد، أم لأنني تعبت من الانتظار؟" },
    { n: "الجوهرة", t: "معدن يين. دقة وذوق وحساسية للجمال والتفاصيل، مع رغبة في أن يُرى معدنك على حقيقته. غالبًا تحب الإتقان وتتألم من الإهمال. الاختبار عندك هو الحساسية للنقد: الجوهرة تُصقل بالاحتكاك، فميّز بين نقد يصقلك ونقد يريد فقط أن يخدشك.", q: "ما الذي أؤجله حتى يكتمل وقد يكفي أن أبدأ به؟" },
    { n: "المحيط", t: "ماء يانغ. اتساع وحركة وفضول وقدرة على عبور الحدود والأفكار. غالبًا تحب الاستكشاف وتتأقلم مع الجديد. الاختبار عندك هو التشتت: البحر بلا ضفاف يضيع، فاحتفظ بضفتين تحدان مجراك، مثل التزام واحد وهدف واحد.", q: "أي اتجاه أتخلى عنه لأمضي في اتجاه أعمق؟" },
    { n: "المطر والندى", t: "ماء يين. حدس ورقة وقدرة على التسلل إلى ما لا يدخله غيرك. غالبًا تلتقط الجو قبل أن يُقال، وتتأثر بما حولك. الاختبار عندك هو امتصاص مشاعر غيرك: فتعلّم أن تميز بين ما هو لك وما هو لسواك.", q: "هل هذا الشعور مني أنا أم التقطته من حولي؟" }
  ];
  var EL_STRONG = [
    "الخشب الكثير يعني دفعًا إلى النمو والتوسع وكثرة المشاريع. قد تحتاج إلى حد وإلى حصاد، فالنمو بلا قطف يتحول إلى تشتت.",
    "النار الكثيرة تعني حماسة وظهورًا وسرعة. قد تحتاج إلى ماء من الراحة والصمت كي لا تحرق الطاقة قبل الوصول.",
    "الأرض الكثيرة تعني ثباتًا وتحفظًا وميلًا إلى الاستقرار. قد تحتاج إلى تجديد وحركة كي لا يتحول الثبات إلى جمود.",
    "المعدن الكثير يعني انضباطًا ودقة ومعايير عالية. قد تحتاج إلى ليونة مع نفسك ومع الآخرين كي لا تتحول الجودة إلى قسوة.",
    "الماء الكثير يعني عمقًا وحدسًا وتفكيرًا متواصلًا. قد تحتاج إلى مجرى وخطوات عملية كي لا يغرقك التفكير."
  ];
  var EL_WEAK = [
    "الخشب غائب أو قليل. جرّب ما يغذيه: التعلم، والمشي في أماكن خضراء، وبدء شيء صغير جديد دون ضغط.",
    "النار غائبة أو قليلة. جرّب ما يغذيها: الحماس المشترك، والظهور أمام الناس بدرجة تناسبك، والأنشطة التي تُدخل الدفء إلى يومك.",
    "الأرض غائبة أو قليلة. جرّب ما يغذيها: روتين ثابت، ووجبات في وقتها، وأماكن تشعر فيها أنك على أرض صلبة.",
    "المعدن غائب أو قليل. جرّب ما يغذيه: الترتيب، ووضع حدود واضحة، وإنهاء ما يتراكم دون حسم.",
    "الماء غائب أو قليل. جرّب ما يغذيه: وقت للتأمل والهدوء، والقراءة، وشرب الماء في يوم مزدحم، ومساحة تسمع فيها نفسك."
  ];
  var ELCLS = ["wood", "fire", "earth", "metal", "water"];
  var ELHEX = ["#2f7d4f", "#b5443e", "#c9a55c", "#8d939c", "#2563a8"];
  var TONE = [2, 1, 0, 0, 2];
  var PIL = [["year", "السنة", "الجذور والبيئة الأولى"], ["month", "الشهر", "العمل والبيت الذي تنشأ فيه"], ["day", "اليوم", "ذاتك وعلاقتك القريبة"], ["hour", "الساعة", "ثمارك ومرحلة متأخرة"]];
  function what(t) { return '<div class="sj-what"><strong>ما معنى هذا؟</strong> ' + t + '</div>'; }
  var PLAIN = { year: "عمود السنة بيحكي عن بيئتك الأولى وعيلتك وجذورك: إزاي بدأت.", month: "عمود الشهر بيحكي عن البيت اللي نشأت فيه وعن شغلك ومسارك العملي.", day: "عمود اليوم بيحكي عنك أنت: طبعك الحقيقي وعلاقتك القريبة، وشريك الحياة.", hour: "عمود الساعة بيحكي عن ثمارك: أولادك وأعمالك والمرحلة المتأخرة من العمر." };
  function item(title, inner) {
    return '<details class="sj-acc"><summary><span class="sj-acc-t">' + title + '</span><span class="sj-acc-ch" aria-hidden="true"></span></summary><div class="sj-acc-body">' + inner + '</div></details>';
  }


  /* ===== برجك الصيني وتفاصيل الخريطة (من الأعمدة المحسوبة + الجداول التقليدية) ===== */
  var ANI = [
    "ذكاء وسرعة بديهة وقدرة على التأقلم.",
    "صبر وثبات وميل إلى البناء البطيء.",
    "جرأة وحماسة وميل إلى القيادة.",
    "لطف وذوق وميل إلى تهدئة الأجواء.",
    "حضور قوي وطموح وخيال واسع.",
    "تأمل وعمق وحدس، وتفكير طويل قبل الكلام.",
    "طاقة وحب للحركة والناس، وضيق من الروتين الطويل.",
    "رقة وخيال وحس فني.",
    "ذكاء وخفة ظل وحب للتجربة.",
    "دقة واهتمام بالتفاصيل ووضوح في الرأي.",
    "وفاء وصدق وحس بالعدل.",
    "كرم وطيبة وحب للراحة."
  ];
  var YEL = [
    "ميلًا إلى النمو والتعلم.",
    "دفئًا وحماسة.",
    "ثباتًا واهتمامًا بمن حولك.",
    "حزمًا ووضوحًا.",
    "مرونة وعمقًا."
  ];
  var HID = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 4, 6], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];
  var TRI = [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]];
  var SIX = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  var PEACH = { 0: 9, 1: 0, 2: 3, 3: 6 };
  var TRAVEL = { 0: 2, 1: 5, 2: 8, 3: 11 };
  function triOf(b) { for (var i = 0; i < 4; i++) if (TRI[i].indexOf(b) > -1) return i; return 0; }
  var NOBLE = { 0: [1, 7], 4: [1, 7], 6: [1, 7], 1: [0, 8], 5: [0, 8], 2: [11, 9], 3: [11, 9], 8: [5, 3], 9: [5, 3], 7: [2, 6] };
  var COLORS = ["الأخضر والفيروزي", "الأحمر والبرتقالي والبنفسجي", "الأصفر والبيج والبني", "الأبيض والفضي والذهبي والرمادي", "الأزرق الداكن والأسود"];
  var WALLET = ["أخضر داكن", "أحمر داكن", "بني جملي", "أبيض أو فضي", "أزرق داكن"];
  var DIRS = ["الشرق", "الجنوب", "المركز", "الغرب", "الشمال"];
  var NUMS = ["3 و8", "2 و7", "5 و10", "4 و9", "1 و6"];
  /* الآلهة العشرة: [العائلة، الاسم، الصيني، المعنى] حسب العلاقة العنصرية (0..4) والقطبية (0 نفس القطبية، 1 مختلفة) */
  /* خط CJK مصغّر: 10 حروف الهانزي بس (subset) عشان متطلعش مربعات فاضية على الأجهزة اللي مفيهاش خط صيني.
     بيتحمّل على صفحة ساجو بس، أول ما قسم ساجو يرسم. */
  var CJK_TEXT = '比肩劫財食神傷官偏財正財七殺偏印正印';
  function cjkFont() {
    if (document.getElementById('sj-cjk-font')) return;
    var l = document.createElement('link');
    l.id = 'sj-cjk-font'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@500&display=swap&text=' + encodeURIComponent(CJK_TEXT);
    document.head.appendChild(l);
    var st = document.createElement('style'); st.id = 'sj-cjk-css';
    st.textContent = '.sj-hz{font-family:"Noto Sans SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif;font-weight:500;letter-spacing:.02em}';
    document.head.appendChild(st);
  }
  var FAM = ["الأنداد", "التعبير", "الثروة", "السلطة", "المعرفة"];
  var TG = [
    [["النِّد", "比肩", "نظير لك في الطبع، ويعبّر عن استقلالك وعلاقتك بأقرانك."], ["الشريك المنافس", "劫財", "مشاركة الموارد والمنافسة مع الأقران."]],
    [["التعبير الهادئ", "食神", "الموهبة والتذوق والعطاء دون استعجال."], ["التعبير الحاد", "傷官", "الإبداع والجرأة في الكلام والنقد."]],
    [["الثروة المتحركة", "偏財", "التعامل مع الفرص والمال المتغير والعلاقات الواسعة."], ["الثروة الثابتة", "正財", "الدخل المنتظم والمسؤولية العملية."]],
    [["الضغط والتحدي", "七殺", "المواجهة واختبار القدرة تحت الضغط."], ["النظام والمسؤولية", "正官", "القواعد والمكانة والالتزام."]],
    [["المعرفة غير التقليدية", "偏印", "الفضول والاهتمام بما هو خارج المألوف."], ["المعرفة الراعية", "正印", "التعلم والحماية ومن يرعاك."]]
  ];
  function god(dm, st) { var rel = (st.el - dm.el + 5) % 5, pol = st.yang === dm.yang ? 0 : 1; return { fam: rel, g: TG[rel][pol], i: rel * 2 + pol }; }
  function yearsOf(b) { var o = []; for (var y = 1972; y <= 2031; y++) if (((y - 4) % 12 + 12) % 12 === b) o.push(y); return o.join("، "); }
  var POSN = { year: "السنة", month: "الشهر", day: "اليوم", hour: "الساعة" };

  function compat(Y) {
    var tri = TRI[triOf(Y)].filter(function (b) { return b !== Y; });
    var six = 0; SIX.forEach(function (p2) { if (p2[0] === Y) six = p2[1]; else if (p2[1] === Y) six = p2[0]; });
    function line(b) { return "<strong>" + S.BRANCHES[b].animal + "</strong> (" + yearsOf(b) + ")"; }
    return '<p class="sj-p"><strong>التحالف الثلاثي:</strong> ' + tri.map(line).join(" و") + '.</p>' +
      '<p class="sj-p"><strong>الاقتران السداسي:</strong> ' + line(six) + '.</p>' +
      '<p class="sj-p"><strong>المقابل (التصادم):</strong> ' + line((Y + 6) % 12) + '.</p>';
  }

  function signSections(r, dm, dmx) {
    var P = r.pillars, yp = P.year, ks = ["year", "month", "day", "hour"], amb = r.amb || {};
    var out = "";
    /* 1) البرج */
    if (amb.year) {
      var a0 = r.ambYear[0], a1 = r.ambYear[1];
      out += item("برجك الصيني",
        '<p class="sj-p">يوم ميلادك هو يوم بداية السنة الساجوية (ليتشون)، ووقت الميلاد غير مُدخل، فلا يمكن الجزم بحيوانك. هناك احتمالان: قبل اللحظة <strong>' + a0.stemInfo.han + a0.branchInfo.han + ' (' + a0.branchInfo.animal + ')</strong>، وبعدها <strong>' + a1.stemInfo.han + a1.branchInfo.han + ' (' + a1.branchInfo.animal + ')</strong>. أضف وقت ميلادك ليتحدد.</p>');
      out += item("الحيوانات المتوافقة معك", '<p class="sj-p">تظهر بعد تحديد حيوانك. أضف وقت الميلاد.</p>');
    } else {
      var Y = yp.branch, aniName = yp.branchInfo.animal, polar = yp.stemInfo.yang ? "يانغ" : "يين";
      var early = r.gy && r.gy !== r.sajuYear ? '<p class="sj-p">وُلدت قبل بداية السنة الساجوية (ليتشون، حوالي 4 فبراير)، فبرجك هو حيوان سنة ' + r.sajuYear + ' وليس سنة ' + r.gy + '.</p>' : "";
      out += item("برجك الصيني",
        '<p class="sj-p">عمود سنتك ' + yp.stemInfo.ar + ' ' + yp.branchInfo.animal + '، وحيوانك هو <strong>' + aniName + '</strong>، وعنصر سنتك <strong>' + S.ELEMENTS[yp.stemInfo.el] + ' ' + polar + '</strong>.</p>' + early +
        '<p class="sj-p">يرتبط ' + aniName + ' بـ' + tx(T.animal, Y, ANI[Y]) + ' ويضيف عنصر ' + S.ELEMENTS[yp.stemInfo.el] + ' ' + YEL[yp.stemInfo.el] + '</p>' +
        (T.yearEl && T.yearEl[yp.stemInfo.el] ? '<p class="sj-p">' + T.yearEl[yp.stemInfo.el] + '</p>' : ''));
      out += item("الحيوانات المتوافقة معك", what("التحالف الثلاثي: ثلاثة حيوانات بينها انسجام في الدائرة الصينية. الاقتران السداسي: حيوان واحد بيتجمع معاك في زوج. المقابل: الحيوان اللي على الجهة المعاكسة في الدائرة، يعني على بُعد ستة حيوانات منك.") + compat(Y) +
        '<p class="sj-p">هذه علاقات بين فروع السنوات في الجداول التقليدية. السنوات المذكورة سنوات ساجوية من 1972 إلى 2031، وكل واحدة تبدأ عند ليتشون (حوالي 4 فبراير) وتنتهي عند ليتشون التالي.</p>' +
        '<p class="sj-p">لو بتحاول تفهم علاقتك بشخص معيّن، ابدأ من اتفاقاتكم وطريقة اختلافكم، مش من سنة ميلاده وحدها.</p>');
    }
    if (amb.year || amb.month) {
      out += item("أبواب شخصيتك (الآلهة العشرة)", '<p class="sj-p">يوم ميلادك هو يوم انتقال بين فترتين شمسيتين، ووقت الميلاد غير مُدخل، فيتغير عمود ' + (amb.year ? "السنة والشهر" : "الشهر") + ' بحسب الساعة. أضف وقت ميلادك لحساب الآلهة العشرة والنجوم.</p>');
    } else {
      /* 3) الآلهة العشرة: كل جذع ظاهر وكل جذع مخفي بدوره وموقعه */
      var cnt = [0, 0, 0, 0, 0], seen = {}, body = "";
      ks.forEach(function (k) {
        var p = P[k]; if (!p) return;
        var parts = [];
        if (k === "day") parts.push("الجذع الظاهر " + p.stemInfo.ar + ": سيد يومك (مرجع القياس)");
        if (k !== "day") { var g0 = god(dm, p.stemInfo); cnt[g0.fam]++; seen[g0.g[1]] = g0; parts.push("الجذع الظاهر " + p.stemInfo.ar + ": " + g0.g[0]); }
        var hs = HID[p.branch].map(function (si, j) { var st = S.STEMS[si], g1 = god(dm, st); cnt[g1.fam]++; seen[g1.g[1]] = g1; return st.ar + " = " + g1.g[0] + (j === 0 ? " [رئيسي]" : ""); });
        parts.push("المخفي في " + p.branchInfo.animal + ": " + hs.join("، "));
        body += '<h4 class="sj-h4">عمود ' + POSN[k] + ': ' + p.stemInfo.ar + ' ' + p.branchInfo.animal + '</h4><p class="sj-p">' + parts.join(". ") + '.</p>';
      });
      var mx = Math.max.apply(null, cnt), gh = '<div class="sj-bars">' + cnt.map(function (c, i) {
        return '<div class="sj-bar"><span>' + FAM[i] + '</span><i><u style="width:' + Math.round(c / (mx || 1) * 100) + '%;background:#c9a55c"></u></i><b>' + c + '</b></div>';
      }).join("") + '</div>';
      var mean = "";
      Object.keys(seen).forEach(function (k) { mean += '<p class="sj-p"><strong>' + seen[k].g[0] + ' (<span class="sj-hz">' + k + '</span>):</strong> ' + tx(T.god, seen[k].i, seen[k].g[2]) + '</p>'; });
      out += item("أبواب شخصيتك (الآلهة العشرة)",
        what("كل حرف في خريطتك له علاقة بسيد يومك: هل هو شبهك، أو ناتج منك، أو يتحكم فيك، أو يغذيك. الأسماء (النِّد، التعبير، الثروة، السلطة، المعرفة) هي أسماء هذه العلاقات وليست أحكامًا عليك. والحروف المخفية هي حروف صغيرة مستترة داخل كل فرع أرضي.") + '<p class="sj-p">في الساجو يُقرأ كل جذع بعلاقته بسيد يومك (' + dm.han + ') من حيث العنصر والقطبية. هذه الأدوار في خريطتك:</p>' + body +
        '<p class="sj-p">عدّ الأدوار مجمّعة في خمس عائلات (عدّ للحروف وليس قياسًا للقوة، فالقوة تعتمد على الفصل والجذور):</p>' + gh + mean +
        '<p class="sj-p">سؤال تأخذه معك: لما يبقى قدامك رأيان، بتتمسك بقرارك ولا بتغيره عشان تحافظ على القرب؟ احكِ موقفًا حصل، بدل ما تختار الصفة اللي تعجبك.</p>');
    }
    /* 4) جدول العناصر */
    var d = dm.el, ye = yp.stemInfo.el;
    var rows = "";
    [d].concat(ye !== d && !amb.year ? [ye] : []).forEach(function (e) {
      rows += '<h4 class="sj-h4">' + S.ELEMENTS[e] + (e === d ? " (عنصر سيد يومك)" : " (عنصر سنتك)") + '</h4><p class="sj-p"><strong>الألوان:</strong> ' + COLORS[e] + '. <strong>الاتجاه:</strong> ' + DIRS[e] + '. <strong>الأرقام (جدول هو تو):</strong> ' + NUMS[e] + '.</p>' + (T.color && T.color[e] ? '<p class="sj-p">' + T.color[e] + '</p>' : '');
    });
    out += item("ألوان عنصر ميلادك واتجاهه وأرقامه",
      what("كل عنصر في التقليد الصيني له ألوان واتجاه وأرقام مرتبطة به. هنا بنعرض اللي يخص عنصر سيد يومك وعنصر سنتك.") + '<p class="sj-p">هذه مراسلات العناصر في الجداول التقليدية، مأخوذة من عنصر سيد يومك وعنصر سنتك.</p>' + rows +
      '<p class="sj-p">لم نحدد لك عنصرًا نافعًا واحدًا، لأن ذلك يحتاج قراءة فصل الميلاد وقوة سيد اليوم، وهذه النسخة لا تحسبهما.</p>' +
      '<p class="sj-p">استعمل الألوان والاتجاهات كتفاصيل صغيرة في يومك لا كقواعد: ثوب، أو مكتب، أو مكان تجلس فيه. من يجعلها قواعد صارمة يتعب من مراقبة نفسه، ومن يجعلها إشارات خفيفة يجدها تفيده بلا أن تشغله.</p>');
    out += item("لون محفظتك",
      what("لون المحفظة المقترح مرتبط بعنصر يوم ميلادك الثابت، وليس بتاريخ اليوم. يمكنك اختياره إن ناسب ذوقك.") + '<p class="sj-p"><strong>لون المحفظة المقترح بحسب عنصر ميلادك (' + S.ELEMENTS[d] + '):</strong> ' + WALLET[d] + '.</p>' +
      '<p class="sj-p">هذا أول لون في جدول عنصر سيد يومك: ' + COLORS[d] + '.</p>' + (T.wallet && T.wallet[d] ? '<p class="sj-p">' + T.wallet[d] + '</p>' : '') + (T.walletFix ? '<p class="sj-p">' + T.walletFix + '</p>' : ''));
    /* 5) النجوم */
    if (!(amb.year || amb.month)) {
      var found = function (br) { var f = []; ks.forEach(function (k) { if (P[k] && P[k].branch === br) f.push(k); }); return f; };
      var nm = function (f) { return f.map(function (k) { return "عمود " + POSN[k]; }).join(" و"); };
      var missNote = r.hasTime ? "" : "؛ عمود الساعة غير محسوب";
      var peach = [], trav = [];
      [["year", yp.branch], ["day", P.day.branch]].forEach(function (b) {
        var g = triOf(b[1]);
        var f1 = found(PEACH[g]); if (f1.length) peach.push("بحسب فرع " + POSN[b[0]] + " في " + nm(f1));
        var f2 = found(TRAVEL[g]); if (f2.length) trav.push("بحسب فرع " + POSN[b[0]] + " في " + nm(f2));
      });
      var nob = [];
      [["day", P.day.stem], ["year", yp.stem]].forEach(function (b) {
        var f = []; NOBLE[b[1]].forEach(function (br) { found(br).forEach(function (k) { if (f.indexOf(k) < 0) f.push(k); }); });
        if (f.length) nob.push("بحسب جذع " + POSN[b[0]] + " في " + nm(f));
      });
      var st = function (title, arr, desc, absent) {
        return '<p class="sj-p"><strong>' + title + ':</strong> ' + (arr.length ? "موجودة، " + arr.join("، ") + ". " + desc : "لم نجدها في الأعمدة المتاحة" + missNote + ". " + (absent || "")) + '</p>';
      };
      out += item("نجومك في الخريطة", what("النجوم في الساجو علامات بتظهر لما يوجد حيوان معين في أعمدتك. كل نجمة بتتكلم عن جانب: الجاذبية، أو الحركة والسفر، أو من يدعمك. وجودها أو غيابها وصف لما في الأعمدة بحسب الجدول.") +
        st("نجمة الجاذبية (تاو هوا)", peach, tx(T.star, 0, "ترتبط بالحضور والذوق وجاذبية الشخص."), tx(T.starNone, 0, "")) +
        st("نجمة الحركة والسفر (يي ما)", trav, tx(T.star, 1, "ترتبط بالتنقل وتغيير المكان أو العمل."), tx(T.starNone, 1, "")) +
        st("نجمة النبيل (تيان يي)", nob, tx(T.star, 2, "ترتبط بمن يدعم ويرشد."), tx(T.starNone, 2, "")) +
        '<p class="sj-p">سؤال تأخذه معك: مين الشخص اللي تقدر تسأله عن خطوة مش واضحة؟ حضّر له سؤالًا محددًا بدل ما تنتظر إنه يعرف احتياجك وحده.</p>' +
        '<p class="sj-p">المطابقة هنا بحسب جدول واحد معتمد، وتختلف بعض المدارس في نجمة النبيل.</p>');
    }
    /* 6) الخلاصة */
    if (!amb.year) {
      var sum = '<p class="sj-p">حيوانك ' + yp.branchInfo.animal + '، وعنصر سنتك ' + S.ELEMENTS[yp.stemInfo.el] + ' ' + (yp.stemInfo.yang ? "يانغ" : "يين") + '، وسيد يومك ' + dmx.n + ' (' + dm.ar + ').</p>';
      var dom = 0;
      r.elements.forEach(function (c, i) { if (c > r.elements[dom]) dom = i; });
      if (T.sumDm) sum += '<p class="sj-p">' + tx(T.sumDm, S.STEMS.indexOf(dm), "") + '</p>';
      if (T.sumEl) sum += '<p class="sj-p">' + tx(T.sumEl, dom, "") + '</p>';
      if (T.sumAni) sum += '<p class="sj-p">' + tx(T.sumAni, yp.branch, "") + '</p>';
      if (T.sumClose) sum += '<p class="sj-p">' + T.sumClose + '</p>';
      out += item("الخلاصة", sum);
    }
    return out.replace(/[\u4e00-\u9fff]+/g, "<bdi>$&</bdi>");
  }


  /* A static vector layout, but every number, stem, branch, hidden stem and
   * corresponding color is taken directly from the existing Saju engine/table.
   * CJK outlines use Noto Sans CJK Regular (SIL OFL) to remain sharp in PNG exports. */
  var SJ_GLYPHS={"甲":["M462 705V539H203V705ZM541 705H797V539H541ZM462 468V305H203V468ZM541 468H797V305H541ZM126 777V178H203V233H462V-80H541V233H797V181H877V777Z",[126,-80,877,777]],"乙":["M95 758V681H633C116 251 90 176 90 101C90 13 160 -40 307 -40H758C884 -40 925 8 938 217C916 222 883 233 862 244C855 73 836 37 764 37H298C221 37 171 58 171 107C171 160 205 233 795 713C802 717 807 721 811 725L758 762L740 758Z",[90,-40,938,762]],"丙":["M105 549V-79H180V478H452C441 370 394 243 200 150C219 136 244 109 256 92C386 160 456 244 494 328C584 259 683 170 734 111L787 168C729 232 613 327 518 397C525 425 530 452 533 478H822V20C822 4 817 -1 798 -1C779 -2 711 -3 642 0C652 -22 664 -54 667 -76C756 -76 816 -75 851 -63C887 -51 897 -27 897 20V549H536V552V699H932V773H68V699H455V552V549Z",[68,-79,932,773]],"丁":["M60 748V671H487V43C487 21 478 14 453 13C426 12 336 12 242 15C257 -9 273 -46 279 -71C395 -71 469 -70 513 -56C556 -43 573 -18 573 43V671H939V748Z",[60,-71,939,748]],"戊":["M668 788C730 754 805 703 843 667L890 716C851 752 775 801 713 832ZM503 836C506 769 511 704 516 642H140V398C140 267 129 92 31 -33C47 -42 78 -68 90 -82C197 52 214 254 214 398V570H522C538 418 561 284 597 177C511 95 408 29 292 -19C308 -33 336 -63 347 -78C450 -30 543 31 625 106C674 2 741 -65 834 -78C913 -97 952 -33 968 128C949 137 922 153 907 167C896 55 881 -9 852 -6C778 3 723 64 682 161C765 248 834 351 886 471L814 494C774 397 720 312 655 237C627 330 608 444 595 570H940V642H589C584 705 580 769 578 836Z",[31,-82,968,836]],"己":["M153 454V81C153 -32 205 -58 366 -58C402 -58 706 -58 745 -58C907 -58 939 -11 957 169C934 173 901 186 881 199C869 46 853 16 746 16C678 16 415 16 363 16C252 16 230 28 230 81V381H751V318H830V781H140V705H751V454Z",[140,-58,957,781]],"庚":["M803 364V264H591C593 287 594 311 594 334V364ZM521 650V581H270V520H521V429H227V364H521V334C521 311 520 287 517 264H261V202H504C474 112 396 29 197 -21C213 -37 232 -65 241 -80C438 -26 527 59 565 155C629 27 739 -49 909 -82C919 -62 939 -33 955 -17C782 9 671 80 616 202H876V364H958V429H876V581H594V650ZM803 429H594V520H803ZM467 824C481 799 496 769 508 741H126V467C126 316 119 102 35 -51C54 -57 88 -73 102 -85C188 74 201 307 201 467V672H948V741H597C583 773 562 814 544 845Z",[35,-85,958,845]],"辛":["M424 823C443 790 462 748 477 712H125V643H883V712H560C544 752 518 805 494 846ZM684 640C668 585 638 508 612 455H334L387 473C376 516 346 585 317 637L248 615C275 565 301 498 312 455H55V385H459V228H103V157H459V-80H536V157H904V228H536V385H946V455H687C712 504 740 566 762 620Z",[55,-80,946,846]],"壬":["M797 827C639 770 349 727 99 702C107 685 118 654 121 634C230 644 346 657 458 674V421H50V348H458V27H119V-46H892V27H537V348H951V421H537V687C658 708 771 733 861 763Z",[50,-46,951,827]],"癸":["M890 700C853 663 793 615 743 579C716 605 692 634 669 664C718 698 775 743 820 786L760 829C729 794 680 749 635 714C610 754 588 797 570 842L504 821C555 694 630 582 724 495H289C365 568 428 662 464 773L417 794L404 790H119V726H370C346 675 315 628 278 586C242 618 182 658 133 685L87 642C136 612 195 570 230 537C169 480 100 436 30 409C45 396 65 369 74 351C135 378 195 414 250 460V424H461V324L459 288H109V217H443C409 133 315 46 62 -21C79 -36 101 -65 110 -82C338 -18 447 65 498 151C637 80 809 -18 896 -80L939 -12C845 51 664 147 526 214L527 217H894V288H539L540 323V424H749V473C800 429 857 393 917 365C929 384 951 413 969 428C903 454 842 492 787 538C840 572 900 617 948 659Z",[30,-82,969,842]],"子":["M465 540V395H51V320H465V20C465 2 458 -3 438 -4C416 -5 342 -6 261 -2C273 -24 287 -58 293 -80C389 -80 454 -78 491 -66C530 -54 543 -31 543 19V320H953V395H543V501C657 560 786 650 873 734L816 777L799 772H151V698H716C645 640 548 579 465 540Z",[51,-80,953,777]],"丑":["M134 419V344H328C317 226 305 112 292 23H46V-50H956V23H774C791 221 807 538 815 776H112V701H356C351 615 344 517 335 419ZM433 701H734C732 612 728 515 723 419H411C419 516 427 614 433 701ZM371 23C382 111 393 225 404 344H718C711 226 703 113 695 23Z",[46,-50,956,776]],"寅":["M591 46C705 3 822 -47 892 -82L950 -29C873 6 751 54 636 96ZM346 95C285 50 152 1 45 -24C59 -40 79 -66 89 -81C201 -54 333 -4 413 51ZM178 458V99H827V458H535V542H780V605H216V542H461V458ZM251 251H461V159H251ZM535 251H752V159H535ZM251 397H461V308H251ZM535 397H752V308H535ZM437 832C447 809 460 780 469 755H79V568H153V686H845V568H922V755H554C544 783 528 818 514 845Z",[45,-82,950,845]],"卯":["M564 743V-79H637V673H838V192C838 178 834 173 820 173C804 172 756 172 702 174C713 152 725 119 729 98C797 98 844 99 874 112C903 125 911 149 911 191V743ZM117 131C134 146 165 158 360 222C329 128 257 42 95 -23C111 -37 133 -64 142 -81C419 33 453 212 453 392V650H382V392C382 359 381 327 376 295L194 240V673C284 699 394 737 478 777L413 827C339 787 212 737 119 711V261C119 220 100 201 84 193C95 178 111 149 117 132Z",[84,-81,911,827]],"辰":["M291 610V540H862V610ZM319 -79C339 -64 373 -52 607 23C605 39 603 70 605 92L394 30V358H513C582 150 711 5 915 -61C926 -40 948 -11 964 4C865 31 783 79 718 143C782 184 856 239 915 291L849 333C806 289 737 232 677 189C638 238 607 295 584 358H948V428H216L217 493V715H923V789H140V493C140 333 131 111 34 -46C54 -54 88 -73 103 -86C179 39 205 209 213 358H318V60C318 16 296 -7 279 -18C292 -32 312 -62 319 -79Z",[34,-86,964,789]],"巳":["M132 781V115C132 -22 182 -55 346 -55C384 -55 694 -55 736 -55C893 -55 926 -1 944 161C922 166 889 179 869 192C854 52 838 19 734 19C669 19 394 19 340 19C229 19 209 37 209 114V380H760V319H837V781ZM760 454H209V707H760Z",[132,-55,944,781]],"午":["M54 381V305H462V-81H539V305H947V381H539V632H871V706H288C304 744 319 784 332 824L254 843C213 706 142 573 56 489C75 479 109 456 124 443C170 494 214 559 252 632H462V381Z",[54,-81,947,843]],"未":["M459 839V676H133V602H459V429H62V355H416C326 226 174 101 34 39C51 24 76 -5 89 -24C221 44 362 163 459 296V-80H538V300C636 166 778 42 911 -25C924 -5 949 25 966 40C826 101 673 226 581 355H942V429H538V602H874V676H538V839Z",[34,-80,966,839]],"申":["M186 420H458V267H186ZM186 490V636H458V490ZM816 420V267H536V420ZM816 490H536V636H816ZM458 840V708H112V138H186V195H458V-79H536V195H816V143H893V708H536V840Z",[112,-79,893,840]],"酉":["M60 773V700H355V576H116V-77H186V-26H814V-77H887V576H642V700H942V773ZM186 42V141H814V42ZM186 205V287C200 273 213 256 220 243C395 300 426 387 427 507H567V372C567 297 590 279 669 279C686 279 786 279 803 279H814V205ZM186 303V507H355C354 420 330 349 186 303ZM427 576V700H567V576ZM642 507H814V346L796 344C776 344 693 344 679 344C646 344 642 349 642 373Z",[60,-77,942,773]],"戌":["M680 788C742 756 816 707 852 672L899 722C862 757 787 803 726 832ZM545 839C548 778 551 719 555 662H139V399C139 268 129 92 39 -34C55 -43 87 -69 100 -83C176 20 203 166 212 293H512V365H215V399V590H560C573 430 594 288 627 176C552 94 463 27 361 -23C377 -38 404 -68 414 -84C504 -35 584 26 655 98C697 1 754 -62 833 -75C909 -96 949 -34 965 131C946 139 918 156 903 170C894 60 879 -5 853 -1C791 7 745 66 710 160C788 254 852 365 900 493L827 513C791 413 743 324 684 245C660 341 644 459 634 590H946V662H629C625 719 623 779 621 839Z",[39,-84,965,839]],"亥":["M797 430C653 211 384 65 58 -8C76 -28 94 -58 103 -79C282 -35 443 30 579 117C681 56 798 -22 859 -75L927 -22C862 31 745 106 645 162C733 228 808 304 867 391ZM183 369C207 378 245 383 506 401C390 313 243 246 87 204C105 185 124 156 133 136C385 210 607 346 737 532L667 567C645 534 619 503 590 474L316 460C366 512 427 580 475 637H946V710H559L574 715C559 750 527 806 500 846L424 823C446 789 470 745 485 710H58V637H378C328 579 255 500 229 478C207 460 180 452 162 448C168 431 179 389 183 369Z",[58,-79,946,846]],"木":["M460 839V594H67V519H425C335 345 182 174 28 90C46 75 71 46 84 27C226 113 364 267 460 438V-80H539V439C637 273 775 116 913 29C926 50 952 79 970 94C819 178 663 349 572 519H935V594H539V839Z",[28,-80,970,839]],"火":["M211 638C189 542 146 428 83 357L155 321C218 394 259 516 284 616ZM833 638C802 550 744 428 698 353L761 324C809 397 869 512 913 607ZM523 451 520 450C539 571 540 700 541 829H459C456 476 468 132 51 -20C70 -35 93 -62 102 -81C331 6 440 150 492 321C567 120 697 -14 912 -74C923 -54 945 -22 962 -6C717 52 583 213 523 451Z",[51,-81,962,829]],"土":["M458 837V518H116V445H458V38H52V-35H949V38H538V445H885V518H538V837Z",[52,-35,949,837]],"金":["M198 218C236 161 275 82 291 34L356 62C340 111 299 187 260 242ZM733 243C708 187 663 107 628 57L685 33C721 79 767 152 804 215ZM499 849C404 700 219 583 30 522C50 504 70 475 82 453C136 473 190 497 241 526V470H458V334H113V265H458V18H68V-51H934V18H537V265H888V334H537V470H758V533C812 502 867 476 919 457C931 477 954 506 972 522C820 570 642 674 544 782L569 818ZM746 540H266C354 592 435 656 501 729C568 660 655 593 746 540Z",[30,-51,972,849]],"水":["M71 584V508H317C269 310 166 159 39 76C57 65 87 36 100 18C241 118 358 306 407 568L358 587L344 584ZM817 652C768 584 689 495 623 433C592 485 564 540 542 596V838H462V22C462 5 456 1 440 0C424 -1 372 -1 314 1C326 -22 339 -59 343 -81C420 -81 469 -79 500 -65C530 -52 542 -28 542 23V445C633 264 763 106 919 24C932 46 957 77 975 93C854 149 745 253 660 377C730 436 819 527 885 604Z",[39,-81,975,838]]};
  var SJ_C=['#53775c','#a64b50','#b9945b','#7f8490','#547e90'],SJ_P=['#e8efe2','#f5e4e4','#f6ead4','#e9e9ed','#e3edf2'];
  var SJ_SWATCH=[['#417455','#589b91'],['#982f44','#e2914d','#8c659c'],['#d6b24b','#e3d4bd','#9c7651'],['#fafafa','#c6c8cc','#c6a565','#92969b'],['#294763','#39383c']];
  var SJ_NAMES=['الخشب','النار','الأرض','المعدن','الماء'],SJ_HAN=['木','火','土','金','水'];
  function sjText(x,y,v,fs,fw,c,align){
    return '<text x="'+x+'" y="'+y+'" text-anchor="'+(align||'middle')+'" direction="rtl" font-size="'+fs+'" font-weight="'+fw+'" fill="'+c+'">'+esc(v)+'</text>';
  }
  function sjGlyph(x,y,c,size,color){
    var z=SJ_GLYPHS[c];if(!z)return '';
    var b=z[1],scale=size/Math.max(b[2]-b[0],b[3]-b[1]),tx=x-(b[2]+b[0])*scale/2,ty=y+(b[1]+b[3])*scale/2;
    return '<g aria-label="'+esc(c)+'" data-sj-han="'+esc(c)+'" transform="translate('+tx.toFixed(3)+' '+ty.toFixed(3)+') scale('+scale.toFixed(5)+' '+(-scale).toFixed(5)+')"><path d="'+z[0]+'" fill="'+color+'"/></g>';
  }
  function sjRect(x,y,w,h,rx,fill,stroke,sw){
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+(sw||1)+'"/>';
  }
  function sjAction(key,label,inner,extra){
    return '<g data-sj-target="'+key+'" '+(extra||'')+' role="button" tabindex="0" aria-label="'+esc(label)+'">'+inner+'</g>';
  }
  function sjProfile(r){
    var T=sjText,C=SJ_C,B=SJ_P,N=SJ_NAMES,dm=r.dayMaster,d=dm.el;
    var h='<svg class="aq-saju-profile" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="خريطة أعمدة الساجو الأربعة" viewBox="0 0 720 1138" width="720" height="1138" font-family="Cairo,Noto Sans Arabic,sans-serif" data-sj-day-master="'+esc(dm.ar)+'" data-sj-element="'+esc(S.ELEMENTS[d])+'" data-sj-wallet="'+esc(WALLET[d])+'" data-sj-total="'+r.total+'"><defs><pattern id="sj-gold-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" stroke="#c6a56f" stroke-width=".45" opacity=".18" fill="none"/></pattern><linearGradient id="sj-shine" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity=".03"/></linearGradient></defs>';
    h+=sjRect(4,4,712,1130,25,'#fff','#cdb481',1.2)+sjRect(14,14,692,1110,18,'url(#sj-gold-grid)','#e5d8bd');
    h+=T(360,58,'خريطة أعمدتك الأربعة',31,750,'#63253b')+'<text x="360" y="85" direction="ltr" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="#8a7556" letter-spacing="2">SAJU · FOUR PILLARS</text>'+T(360,112,'السنة الساجوية: '+r.sajuYear,14,500,'#76685a');
    ['hour','day','month','year'].forEach(function(k,i){
      var p=r.pillars[k],x=27+i*167,w=164,c=x+w/2,day=k==='day',lab={hour:'الساعة',day:'اليوم',month:'الشهر',year:'السنة'}[k];
      var amb=!!(r.amb&&r.amb[k]),start=sjRect(x,140,w,448,16,'#fffefd',day?'#9c743d':'#e0d2b6',day?2:1);
      if(day)start+=sjRect(x+7,147,w-14,44,10,'#efe0b8','none');
      start+=T(c,176,lab,22,700,'#63253b')+T(c,201,day?'سيد يوم الميلاد':amb?'عمود تقديري':'عمود الميلاد',12,500,'#81705e');
      if(!p){start+=sjRect(x+12,215,w-24,279,13,'#f8f8f7','#ddd7ca')+T(c,337,'—',38,500,'#8e8577')+T(c,367,'وقت الميلاد غير معروف',13,500,'#8e8577')+T(c,514,'الجذوع المخفية',13,650,'#695e54')+T(c,551,'—',23,500,'#8e8577');h+=sjAction('pillars',lab,start,'data-sj-pillar="'+k+'" data-sj-missing="1"');return;}
      [p.stemInfo,p.branchInfo].forEach(function(v,j){
        var top=215+j*146;start+=sjRect(x+12,top,w-24,133,13,B[v.el],C[v.el],1.1)+sjRect(x+14,top+2,w-28,129,11,'url(#sj-shine)','none')+
         T(c,top+20,j?'الفرع الأرضي':'الجذع السماوي',12,500,C[v.el])+sjGlyph(c,top+53,v.han,42,C[v.el])+T(c,top+94,j?v.animal:v.ar,19,650,'#382d2a')+T(c,top+117,j?N[v.el]:N[v.el]+' · '+(v.yang?'يانغ':'يين'),14,500,'#554b43');
      });
      start+=T(c,514,'الجذوع المخفية',13,650,'#695e54');
      var hs=HID[p.branch];hs.forEach(function(v,j){var st=S.STEMS[v],xx=c+(j-(hs.length-1)/2)*38;start+=sjRect(xx-16,525,32,35,8,B[st.el],C[st.el],.85)+sjGlyph(xx,542,st.han,21,C[st.el]);});
      h+=sjAction('pillars',lab,start,'data-sj-pillar="'+k+'" data-sj-stem="'+esc(p.stemInfo.han)+'" data-sj-branch="'+esc(p.branchInfo.han)+'" data-sj-hidden="'+hs.map(function(j){return S.STEMS[j].han;}).join(',')+'"');
    });
    h+=sjAction('master','سيد يوم ميلادك',sjRect(28,616,664,103,16,'#fffdf8','#d1b780')+'<circle cx="628" cy="667" r="35" fill="'+B[d]+'" stroke="'+C[d]+'" stroke-width="1.2"/>'+sjGlyph(628,667,dm.han,40,C[d])+T(575,647,'سيد يوم ميلادك',17,700,'#63253b','start')+T(575,678,dm.ar+' · '+N[d]+' '+(dm.yang?'يانغ':'يين'),25,700,'#392c2a','start')+T(575,701,'الجذع السماوي لعمود اليوم',14,500,'#786b5f','start'));
    h+=T(360,764,'توزيع العناصر الخمسة',24,700,'#33493a')+T(360,787,'عدد الحروف الظاهرة · '+r.total+' حروف',15,500,'#786b5f');
    r.elements.forEach(function(n,i){var x=30+i*133,c=x+64;h+=sjAction('elements',N[i],sjRect(x,806,128,126,14,B[i],C[i])+sjGlyph(c,827,SJ_HAN[i],20,C[i])+T(c,881,n,38,500,C[i])+T(c,912,N[i],18,650,'#3c3430'),'data-sj-count="'+n+'" data-sj-element-index="'+i+'"');});
    h+=T(360,955,'العدّ الظاهر لا يحدد قوة العناصر أو العنصر النافع',14,500,'#786b5f');
    var wallet=sjRect(28,971,664,125,16,'#fff','#d4bf97')+T(665,999,'ألوان عنصر ميلادك',18,700,'#63253b','start')+T(665,1028,'لون المحفظة المقترح: '+WALLET[d],16,600,'#473c36','start')+T(665,1055,'اتجاه العنصر: '+DIRS[d]+' · أرقامه: '+NUMS[d],14,500,'#76695d','start')+T(665,1076,'اختيار ثابت وفق عنصر الميلاد، وليس لونًا يوميًا.',12,500,'#786b5f','start');
    SJ_SWATCH[d].forEach(function(color,i){wallet+=sjRect(61+i*33,1021,27,31,6,color,'#b9a98c',.8);});
    h+=sjAction('wallet','ألوان عنصر ميلادك ولون المحفظة',wallet);
    return h+'<text x="360" y="1122" text-anchor="middle" font-size="12" letter-spacing="2" fill="#997b4b">AQEEQ ASTRO</text></svg>';
  }
  function wireSajuProfile(box){
    if(!document.getElementById('aq-saju-premium-style')){var style=document.createElement('style');style.id='aq-saju-premium-style';style.textContent="html body #saju#saju #sj-result .aq-saju-profile-wrap{background:white!important;border:0!important;margin:0 0 20px!important;padding:0!important;box-shadow:none!important}\nhtml body #saju#saju #sj-result svg.aq-saju-profile{display:block!important;width:100%!important;height:auto!important;max-width:720px!important;margin:0 auto!important}\nhtml body #saju#saju #sj-result svg.aq-saju-profile [data-sj-target]{cursor:pointer;outline:none;touch-action:manipulation}\nhtml body #saju#saju #sj-result svg.aq-saju-profile [data-sj-target]:is(:focus-visible,[data-sj-selected])>rect:first-of-type{stroke:#772a44;stroke-width:2.5}\nhtml body #saju#saju #sj-result .sj-profile-caption{color:#695e53;text-align:center;font:600 clamp(.85rem,3.3vw,1rem)/1.7 Cairo,sans-serif;margin:8px 5px}\nhtml body #saju#saju #sj-result .sj-accs{display:grid!important;gap:12px!important;background:transparent!important}\nhtml body #saju#saju#saju #sj-result .sj-accs .sj-acc{border:1px solid #cdb17f!important;border-radius:15px!important;overflow:hidden!important;background:#fff!important;box-shadow:0 2px 8px #4430210a!important;margin:0!important;padding:0!important}\nhtml body #saju#saju#saju #sj-result .sj-accs .sj-acc>summary{display:flex!important;gap:10px!important;align-items:center!important;justify-content:space-between!important;padding:15px 12px!important;background:#fff!important;border:0!important;box-shadow:none!important;min-height:62px!important;list-style:none!important;cursor:pointer;scroll-margin-top:145px!important}\nhtml body #saju#saju #sj-result .sj-acc>summary::-webkit-details-marker{display:none}\nhtml body #saju#saju #sj-result .sj-acc-t{color:#66243b!important;font:750 clamp(.97rem,4.1vw,1.2rem)/1.5 Cairo,sans-serif!important;white-space:normal!important;min-width:0}\nhtml body #saju#saju #sj-result .sj-acc .sj-acc-ch{display:none!important}\nhtml body #saju#saju #sj-result .sj-detail-cue{display:flex;align-items:center;gap:5px;white-space:nowrap;font:700 clamp(.67rem,2.8vw,.88rem)/1.4 Cairo,sans-serif;color:#68263c;background:#fcf9f2;border:1px solid #d7be90;border-radius:10px;padding:8px 7px}\nhtml body #saju#saju #sj-result .sj-detail-cue i{width:7px;height:7px;border:solid currentColor;border-width:0 1.7px 1.7px 0;transform:rotate(45deg)}\nhtml body #saju#saju #sj-result .sj-acc[open] .sj-detail-cue i{transform:rotate(225deg)}\nhtml body #saju#saju #sj-result .sj-acc .sj-detail-cue .sj-collapse,html body #saju#saju #sj-result .sj-acc[open] .sj-detail-cue .sj-expand{display:none}\nhtml body #saju#saju #sj-result .sj-acc[open] .sj-detail-cue .sj-collapse{display:inline}\nhtml body #saju#saju#saju #sj-result .sj-accs .sj-acc[open]>.sj-acc-body{background:#fff!important;border-top:1px solid #e5d9c6!important;padding:15px 12px!important;overflow:visible!important;max-height:none!important;height:auto!important;animation:none!important}\nhtml body #saju#saju #sj-result .sj-close-detail{display:block!important;margin:14px auto 0!important;padding:9px 14px!important;border:1px solid #d0b580!important;border-radius:10px!important;font:700 .9rem/1.5 Cairo,sans-serif!important;background:#fcf9f2!important;color:#68263c!important;cursor:pointer}\nhtml body #saju#saju #sj-result .sj-h4[data-sj-pillar-reading]{scroll-margin-top:150px!important}\n";document.head.appendChild(style);}
    var titles={'أعمدتك الأربعة':'pillars','سيد اليوم':'master','توازن العناصر':'elements','لون محفظتك':'wallet','ألوان عنصر ميلادك واتجاهه وأرقامه':'colors'};
    var map={};
    box.querySelectorAll('.sj-acc').forEach(function(a){
      var title=a.querySelector('.sj-acc-t'),head=a.querySelector('summary'),body=a.querySelector('.sj-acc-body');
      if(!title||!head||!body)return;var key=titles[title.textContent.trim()];if(key){map[key]=a;a.dataset.sjReading=key;}
      var cue=document.createElement('span');cue.className='sj-detail-cue';cue.setAttribute('aria-hidden','true');cue.innerHTML='<span class="sj-expand">عرض التفاصيل</span><span class="sj-collapse">إغلاق التفاصيل</span><i></i>';head.appendChild(cue);
      var close=document.createElement('button');close.type='button';close.className='sj-close-detail';close.textContent='إغلاق التفاصيل';body.appendChild(close);
      close.addEventListener('click',function(){a.open=false;head.focus({preventScroll:true});head.scrollIntoView({block:'center',behavior:'smooth'});});
    });
    var chart=box.querySelector('.aq-saju-profile');if(!chart)return;
    function select(target){
      var node=target.closest('[data-sj-target]');if(!node||!chart.contains(node))return;var a=map[node.dataset.sjTarget];if(!a)return;
      chart.querySelectorAll('[data-sj-selected]').forEach(function(n){n.removeAttribute('data-sj-selected');});node.setAttribute('data-sj-selected','1');
      a.open=true;var target=node.dataset.sjPillar&&a.querySelector('[data-sj-pillar-reading="'+node.dataset.sjPillar+'"]'),head=a.querySelector('summary');head.focus({preventScroll:true});(target||head).scrollIntoView({block:'start',behavior:'smooth'});
    }
    chart.addEventListener('click',function(e){select(e.target);});
    chart.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.closest('[data-sj-target]')){e.preventDefault();select(e.target);}});
  }
  function render(r, box, name, meta) {
    cjkFont();
    T = window.AQ_SJ || T;   /* النص المقفول ممكن يوصل بعد تحميل الملف */
    var P = r.pillars, dm = r.dayMaster, dmx = DM[S.STEMS.indexOf(dm)];
    var diagram='<p class="sj-board-note">تقرأ الأعمدة من اليمين إلى اليسار: السنة ثم الشهر ثم اليوم ثم الساعة. في كل عمود جذع سماوي فوق وفرع أرضي تحته. السنة الساجوية عندك: '+r.sajuYear+'، وهي تبدأ عند ليتشون (حوالي 4 فبراير) وليس عند 1 يناير.</p>';
    var timeNote = r.hasTime ? "" : '<p class="sj-p">لم تُدخل وقت الميلاد، فظهر ثلاثة أعمدة وستة حروف. أضف الساعة لتكتمل الأعمدة الأربعة.</p>';
    var ambn = (r.amb && (r.amb.year || r.amb.month)) ? '<p class="sj-p">يوم ميلادك هو يوم انتقال بين فترتين شمسيتين، والأعمدة المعروضة محسوبة على ظهر اليوم. أضف وقت الميلاد لتحديد عمود ' + (r.amb.year ? 'السنة والشهر' : 'الشهر') + '.</p>' : "";
    var late = r.lateZi ? '<p class="sj-p">وُلدت بعد الساعة 23:00، وفي هذه الطريقة يبدأ اليوم الجديد عند 23:00، فحُسب عمود يومك على اليوم التالي. بعض المدارس تغيّر اليوم عند منتصف الليل، فقد يختلف عمود يومك عندها.</p>' : "";
    /* أعمدة */
    var pin = "";
    PIL.forEach(function (x) {
      var p = P[x[0]]; if (!p) return;
      pin += '<h4 class="sj-h4" data-sj-pillar-reading="' + x[0] + '">عمود ' + x[1] + ': ' + p.stemInfo.ar + ' ' + p.branchInfo.animal + '</h4><p class="sj-p">' +
        S.ELEMENTS[p.stemInfo.el] + (p.stemInfo.yang ? " يانغ" : " يين") + ' فوق ' + S.ELEMENTS[p.branchInfo.el] + ' (' + p.branchInfo.animal + '). ' + x[2] + '.</p>' + '<p class="sj-p">' + PLAIN[x[0]] + '</p>';
    });
    /* سيد اليوم */
    var dmIn = '<h4 class="sj-h4">' + dmx.n + '</h4><p class="sj-p">' + S.ELEMENTS[dm.el] + (dm.yang ? " يانغ" : " يين") + ' (' + dm.ko + '). جذع اليوم هو مركز قراءتك في الساجو، ويرمز إلى ذاتك. عندك: ' + S.ELEMENTS[dm.el] + (dm.yang ? " يانغ" : " يين") + '.</p><p class="sj-p">' + tx(T.dm, S.STEMS.indexOf(dm), dmx.t) + '</p><blockquote class="sj-q"><p>سؤال تأخذه معك: ' + dmx.q + '</p></blockquote>';
    /* عناصر */
    var max = Math.max.apply(null, r.elements) || 1;
    var bars = r.elements.map(function (c, i) {
      return '<div class="sj-bar"><span>' + S.ELEMENTS[i] + '</span><i><u style="width:' + Math.round(c / max * 100) + '%;background:' + ELHEX[i] + '"></u></i><b>' + c + '</b></div>';
    }).join("");
    var notes = "";
    r.elements.forEach(function (c, i) {
      if (c >= 3) notes += '<p class="sj-p"><strong>' + S.ELEMENTS[i] + ' بارز.</strong> ' + tx(T.elStrong, i, EL_STRONG[i]) + '</p>';
      else if (c === 0) notes += '<p class="sj-p"><strong>' + S.ELEMENTS[i] + ' لا يظهر في حروفك.</strong> ' + tx(T.elWeak, i, EL_WEAK[i]) + '</p>';
      else if (T.elMid && T.elMid[i]) notes += '<p class="sj-p"><strong>' + S.ELEMENTS[i] + ' موجود باعتدال.</strong> ' + T.elMid[i] + '</p>';
    });
    if (!notes) notes = '<p class="sj-p">لا يوجد عنصر طاغٍ ولا عنصر غائب في حروفك الظاهرة. هذا يوصف عادة بتوزيع متوازن نسبيًا، لكن التوازن في الساجو يُقرأ مع قوة كل عمود وليس بالعدد وحده.</p>';
    var how = '<p class="sj-p">الحساب فعلي بموضع الشمس: عمود السنة يتبدل عند ليتشون، وعمود الشهر بالمصطلحات الشمسية الاثني عشر، وعمود اليوم من دورة الستين يومًا، وعمود الساعة كل ساعتين.</p>' +
      '<p class="sj-p">كل ما في هذه الصفحة محسوب من أعمدتك الأربعة ومن الجداول التقليدية للساجو. هو قراءة لطبعك وميولك، وليس وعدًا بنتيجة ولا رأيًا طبيًا أو ماليًا. الحساب يشمل الأعمدة الأربعة والعناصر وسيد اليوم والبرج والآلهة العشرة والنجوم الثلاث. لا يشمل قوة سيد اليوم ولا العنصر النافع ولا فترات العمر، فهذه تحتاج قراءة الفصل. يبدأ اليوم الجديد عند الساعة 23:00. الحساب بتوقيت الميلاد المحلي الذي أدخلته مع فرق التوقيت، ولا يتضمن تصحيح الوقت الشمسي الحقيقي للمدينة.</p>' +
      '<p class="sj-p"><a href="#featured-content/saju-how-pillars-calculated">اقرأ: كيف تُحسب أعمدتك الأربعة؟</a></p>';
    meta = meta || {};
    var chip = function (l, v) { return '<div class="sj-chip"><small>' + l + '</small><b>' + esc(v) + '</b></div>'; };
    var card = '<div class="sj-rcard"><div class="sj-rtop"><h3>' + (name ? "ساجو " + esc(name) : "قراءة الساجو") + '</h3><p>أعمدتك الأربعة وتفاصيلها</p></div>' +
      '<div class="sj-chips">' + chip("تاريخ الميلاد", meta.date || "") + chip("وقت الميلاد", meta.time || "") + chip("فرق التوقيت", meta.tz || "") + '</div>' +
      '<div class="sj-tools"><button type="button" class="sj-tool" data-sj-edit>تعديل البيانات</button><button type="button" class="sj-tool" data-sj-save>حفظ</button></div></div>';
    box.innerHTML = card + '<div class="aq-saju-profile-wrap">' + sjProfile(r) + '<p class="sj-profile-caption">اضغط على الأعمدة أو سيد يوم الميلاد أو العناصر والألوان لعرض تفسيرها.</p></div><div class="sj-accs">' +
      item("أعمدتك الأربعة", diagram + what("كل عمود فيه حرفان. الحرف اللي فوق هو الجذع السماوي، والحرف اللي تحته هو الفرع الأرضي، وهو الحيوان. ولكل حرف عنصر (خشب، نار، أرض، معدن، ماء) وطاقة: يانغ يعني طاقة ظاهرة ونشطة، ويين يعني طاقة هادئة وداخلية. فلما تقرأ «أرض يين فوق خشب (الأرنب)» معناها: الجذع من الأرض بطاقة يين، وتحته الأرنب وعنصره خشب. الأعمدة الأربعة هي السنة والشهر واليوم والساعة، وكل واحد بيتكلم عن جانب من حياتك.") + timeNote + ambn + late + pin) +
      item("سيد اليوم", dmIn) +
      item("توازن العناصر", '<div class="sj-bars">' + bars + '</div><p class="sj-p">العدد من ' + r.total + ' حروف ظاهرة. عنصر ذاتك (' + S.ELEMENTS[dm.el] + ') يظهر ' + r.elements[dm.el] + (r.elements[dm.el] === 1 ? " مرة" : " مرات") + '.</p>' + notes) +
      signSections(r, dm, dmx) +
      item("كيف حُسبت؟", how) + '</div>';
    wireSajuProfile(box);
    var ttl = (name ? "ساجو " + name : "قراءة الساجو");
    box.querySelector("[data-sj-save]").addEventListener("click", function () {
      var txt = ttl + "\n" + (meta.date || "") + " | " + (meta.time || "") + " | " + (meta.tz || "") + "\n";
      box.querySelectorAll(".sj-acc").forEach(function (a) {
        txt += "\n== " + a.querySelector(".sj-acc-t").textContent + " ==\n" + a.querySelector(".sj-acc-body").innerText.replace(/\n{3,}/g, "\n\n") + "\n";
      });
      txt += "\nعقيق أسترو";
      try {
        var bl = new Blob(["\ufeff" + txt], { type: "text/plain;charset=utf-8" }), u = URL.createObjectURL(bl), el = document.createElement("a");
        el.href = u; el.download = "saju-reading.txt"; document.body.appendChild(el); el.click(); el.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      } catch (e) { }
    });
    box.querySelector("[data-sj-edit]").addEventListener("click", function () {
      var sec = document.getElementById("saju");
      box.hidden = true; box.innerHTML = ""; if (sec) { sec.classList.remove("sj-view-result"); try { sec.scrollTo({ top: 0 }); } catch (e) { sec.scrollTop = 0; } }
    });
  }

  function init() {
    var f = $("#sj-form"); if (!f) return;
    var out = $("#sj-result"), err = $("#sj-err");
    var tz = $("#sj-tz");
    if (tz && !tz.options.length) {
      var opts = [[2, "القاهرة (+2)"], [3, "الرياض / بغداد / الكويت / القاهرة صيفًا (+3)"], [4, "الإمارات / مسقط (+4)"], [1, "تونس / الجزائر (+1)"], [0, "المغرب / لندن (0)"], [9, "كوريا / اليابان (+9)"], [8, "الصين / سنغافورة (+8)"], [-5, "نيويورك (-5)"], [-8, "لوس أنجلوس (-8)"]];
      tz.innerHTML = opts.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join("");
    }
    var noTime = $("#sj-notime"), time = $("#sj-time");
    if (noTime && time) noTime.addEventListener("change", function () { time.disabled = noTime.checked; });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      err.hidden = true;
      try {
        if (!window.Astronomy) throw new Error("مكتبة الحساب لم تُحمّل بعد. أعد المحاولة بعد لحظات.");
        var d = ($("#sj-date").value || "").split("-").map(Number);
        if (d.length !== 3 || !d[0]) throw new Error("اكتب تاريخ الميلاد.");
        if (d[0] < 1900 || d[0] > 2100) throw new Error("التاريخ المتاح من 1900 إلى 2100.");
        var h = null, mi = 0;
        if (!(noTime && noTime.checked) && time.value) { var t = time.value.split(":").map(Number); h = t[0]; mi = t[1] || 0; }
        var r = S.compute(window.Astronomy, { year: d[0], month: d[1], day: d[2], hour: h, minute: mi, utcOffset: Number(tz.value) });
        r.gy = d[0];
        if (h === null) {
          var q0 = S.compute(window.Astronomy, { year: d[0], month: d[1], day: d[2], hour: 0, minute: 0, utcOffset: Number(tz.value) }).pillars, q1 = S.compute(window.Astronomy, { year: d[0], month: d[1], day: d[2], hour: 22, minute: 59, utcOffset: Number(tz.value) }).pillars;
          var ay = q0.year.stem !== q1.year.stem || q0.year.branch !== q1.year.branch, am = q0.month.stem !== q1.month.stem || q0.month.branch !== q1.month.branch;
          if (ay || am) { r.amb = { year: ay, month: am }; r.ambYear = [q0.year, q1.year]; }
        }
        var tzo = tz.options[tz.selectedIndex];
        render(r, out, (($("#sj-name") || {}).value || "").trim(), { date: d[0] + "/" + (d[1] < 10 ? "0" : "") + d[1] + "/" + (d[2] < 10 ? "0" : "") + d[2], time: h === null ? "غير معروف" : (h < 10 ? "0" : "") + h + ":" + (mi < 10 ? "0" : "") + mi, tz: tzo ? tzo.textContent : "" });
        out.hidden = false;
        var secEl = document.getElementById("saju"); if (secEl) { secEl.classList.add("sj-view-result"); try { secEl.scrollTo({ top: 0 }); } catch (e2) { secEl.scrollTop = 0; } }
      } catch (x) { err.textContent = x.message || "تعذر الحساب."; err.hidden = false; }
    });
  }
  window.AqSajuUI = { render: render };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
