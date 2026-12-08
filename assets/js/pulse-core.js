/* محرّك نبض اليوم وحده: أقسام الكارت الستة ونصها الكامل، ونفس حساب signLive.
   يستعمله bundle الصفحة الرئيسية عبر window.AqPulseCore، وتستعمله صفحة العنصر
   /signs/<sign>/today/?item=… بدل تحميل الـbundle كله.
   مقتطع من assets/js/inline/page-06.js كما هو. لا يُحرَّر يدويًا.
   source-sha256: 69f10aba8dee24600e46fa183e58815c5ec0462d9fa02f8d8dc238b38c3aecf5
   يُعاد توليده بـ node scripts/build-pulse-core.mjs */

(function () {
'use strict';

/* ---- AqIngLine ---- */
window.AqIngLine=function(k,ing,back,pn,sn,date){var t=window.AqIngress&&window.AqIngress[k]&&window.AqIngress[k][ing.sign];if(t){return t.replace("{d}",date).replace("برج "+sn,"برج <b>"+sn+"</b>");}return pn+" "+(back?"يعود إلى برج":"ينتقل إلى برج")+" <b>"+sn+"</b> تقريبًا يوم "+date+".";};

/* ---- elements ---- */
const ELEMENTS = [{ n: "نار", adj: "ناري" }, { n: "تراب", adj: "ترابي" }, { n: "هواء", adj: "هوائي" }, { n: "ماء", adj: "مائي" }];

/* ---- modalities ---- */
const MODALITIES = [{ n: "كاردينال" }, { n: "ثابت" }, { n: "متحول" }];

/* ---- signs ---- */
const SIGNS = [
  { n: "الحمل", g: "♈", el: 0, mod: 0, ruler: "mars", d: "٢١ مارس – ١٩ أبريل", way: "مباشر وسريع وحماسي", strength: "الشجاعة والمبادرة", shadow: "الاندفاع وقلة الصبر", growth: "تتعلم تبدأ من غير ما تستنى إذن حد، وتكمل الي بدأته" },
  { n: "الثور", g: "♉", el: 1, mod: 1, ruler: "venus", d: "٢٠ أبريل – ٢٠ مايو", way: "هادي وثابت وحسي", strength: "الصبر والثبات والذوق", shadow: "العند ومقاومة التغيير", growth: "تتعلم تسيب الراحة المضمونة وتجرب الجديد" },
  { n: "الجوزاء", g: "♊", el: 2, mod: 2, ruler: "mercury", d: "٢١ مايو – ٢٠ يونيو", way: "سريع ومتنقل وفضولي", strength: "الفضول وسرعة البديهة وخفة الدم", shadow: "التشتت وتغيير الرأي", growth: "تتعلم تركز في حاجة واحدة لحد ما تكتمل" },
  { n: "السرطان", g: "♋", el: 3, mod: 0, ruler: "moon", d: "٢١ يونيو – ٢٢ يوليو", way: "حساس وحنون وحمائي", strength: "الاحتواء والحدس والولاء", shadow: "التعلق والمزاج المتقلب", growth: "تتعلم تحمي نفسك زي ما بتحمي غيرك" },
  { n: "الأسد", g: "♌", el: 0, mod: 1, ruler: "sun", d: "٢٣ يوليو – ٢٢ أغسطس", way: "واثق ودافي وصاحب حضور", strength: "الكرم والثقة والقيادة", shadow: "الكبرياء والحاجة للتقدير", growth: "تتعلم تعطي من غير ما تستنى التصفيق" },
  { n: "العذراء", g: "♍", el: 1, mod: 2, ruler: "mercury", d: "٢٣ أغسطس – ٢٢ سبتمبر", way: "دقيق وعملي ومنظم", strength: "الدقة وحل المشاكل وخدمة الناس", shadow: "النقد الزايد وقلق التفاصيل", growth: "تتعلم تسامح نفسك وماتستناش الكمال" },
  { n: "الميزان", g: "♎", el: 2, mod: 0, ruler: "venus", d: "٢٣ سبتمبر – ٢٢ أكتوبر", way: "لطيف ومتوازن وبيدور على الانسجام", strength: "الذوق والعدل والدبلوماسية", shadow: "التردد وتجنب المواجهة", growth: "تتعلم تاخد قرارك وتقول رأيك حتى لو هتزعل حد" },
  { n: "العقرب", g: "♏", el: 3, mod: 1, ruler: "pluto", d: "٢٣ أكتوبر – ٢١ نوفمبر", way: "عميق وغامض وشديد", strength: "العمق والإصرار والحدس", shadow: "الشك والسيطرة والغيرة", growth: "تتعلم تثق وتسيب السيطرة" },
  { n: "القوس", g: "♐", el: 0, mod: 2, ruler: "jupiter", d: "٢٢ نوفمبر – ٢١ ديسمبر", way: "متفائل وحر وبيحب المغامرة", strength: "التفاؤل والصراحة وحب التعلم", shadow: "المبالغة والصراحة الجارحة", growth: "تتعلم تلتزم بالتفاصيل وماتبالغش في الوعود" },
  { n: "الجدي", g: "♑", el: 1, mod: 0, ruler: "saturn", d: "٢٢ ديسمبر – ١٩ يناير", way: "جاد ومنضبط وطموح", strength: "المسؤولية والصبر والطموح", shadow: "القسوة على النفس والتشاؤم", growth: "تتعلم تفرح في الطريق وماتستناش الوصول بس" },
  { n: "الدلو", g: "♒", el: 2, mod: 1, ruler: "uranus", d: "٢٠ يناير – ١٨ فبراير", way: "مستقل ومبتكر وغير تقليدي", strength: "الابتكار والاستقلال والنظرة الإنسانية", shadow: "البرود والعند في الرأي", growth: "تتعلم تقرب من مشاعرك ومن الي حواليك" },
  { n: "الحوت", g: "♓", el: 3, mod: 2, ruler: "neptune", d: "١٩ فبراير – ٢٠ مارس", way: "حالم وحساس وبيتأثر بالأجواء", strength: "الخيال والتعاطف والروحانية", shadow: "الهروب والتوهان وتحمل مسؤولية غيرك", growth: "تتعلم تحط حدود وتفرق بين الحلم والواقع" }
];

/* ---- planets ---- */
const PLANETS = {
  sun:     { n: "الشمس",   g: "☉", theme: "هويتك وثقتك",                    give: "حيوية وثقة وظهور",                     watch: "الغرور أو فرض الرأي",                  lens: "جوهرك وطريقة تعبيرك عن نفسك" },
  moon:    { n: "القمر",   g: "☽", theme: "مشاعرك واحتياجك للأمان",         give: "راحة وانتماء ودفا",                    watch: "التقلب والحساسية الزايدة",             lens: "طريقة إحساسك بالأمان" },
  mercury: { n: "عطارد",   g: "☿", theme: "تفكيرك وتواصلك",                 give: "وضوح في الأفكار وسهولة في التواصل",     watch: "الشرود وكتر الكلام",                    lens: "طريقة تفكيرك وكلامك" },
  venus:   { n: "الزهرة",  g: "♀", theme: "حبك وذوقك",                      give: "جاذبية ومتعة وانسجام",                 watch: "الدلع والمبالغة في إرضاء الناس",       lens: "طريقة حبك وإعجابك بالناس" },
  mars:    { n: "المريخ",  g: "♂", theme: "طاقتك ودافعك",                   give: "حماس وجرأة وسرعة في الإنجاز",          watch: "العصبية والاندفاع",                    lens: "طريقة تحركك ودفاعك عن نفسك" },
  jupiter: { n: "المشتري", g: "♃", theme: "حظك وتفاؤلك",                    give: "فرص وتوسع ونمو",                       watch: "المبالغة والوعود الكبيرة",             lens: "طريقة نموك وتفاؤلك" },
  saturn:  { n: "زحل",     g: "♄", theme: "مسؤولياتك وانضباطك",             give: "نتايج ثابتة بالصبر والتنظيم",          watch: "الضغط على نفسك والخوف من الفشل",       lens: "طريقة التزامك وضبط نفسك" },
  uranus:  { n: "أورانوس", g: "♅", theme: "رغبتك في التغيير والحرية",       give: "تجديد ومفاجآت وأفكار مختلفة",          watch: "التمرد والقرارات المفاجئة", lens: "طريقة كسرك للقيود وبحثك عن حريتك" },
  neptune: { n: "نبتون",   g: "♆", theme: "خيالك وحدسك",                    give: "إلهام وحس فني وروحاني",                watch: "التوهان والأوهام", lens: "طريقة حلمك وإحساسك بما وراء الظاهر" },
  pluto:   { n: "بلوتو",   g: "♇", theme: "قوتك الداخلية وقدرتك على التحول", give: "تجديد عميق وقوة",                      watch: "السيطرة والهوس", lens: "طريقة مواجهتك لما تخفيه وتحوّله إلى قوة" },
  node:    { n: "العقدة الشمالية (متوسطة)", g: "☊" },
  truenode:{ n: "العقدة الشمالية (حقيقية)", g: "☊" },
  fortune: { n: "سهم السعادة", g: "⊗" },
  lilith:  { n: "ليليث (تقريبي، غير محسوم)",   g: "⚸" },
  chiron:  { n: "كيرون",  g: "⚷" }
};

/* ---- planetkeys ---- */
const PLANET_KEYS = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];

/* ---- houses ---- */
const HOUSES = [
  { n: "الأول",          area: "شخصيتك وصورتك أمام الناس" },
  { n: "الثاني",         area: "المال وإحساسك بقيمتك" },
  { n: "الثالث",         area: "الكلام والتواصل والتنقلات القريبة" },
  { n: "الرابع",         area: "البيت والعائلة والجذور" },
  { n: "الخامس",         area: "الحب والمتعة والإبداع" },
  { n: "السادس",         area: "العمل اليومي والصحة والروتين" },
  { n: "السابع",         area: "العلاقات والشراكات" },
  { n: "الثامن",         area: "المشاعر العميقة والأسرار والمال المشترك" },
  { n: "التاسع",         area: "السفر والتعلم والمعتقدات" },
  { n: "العاشر",         area: "المهنة والمكانة والإنجاز" },
  { n: "الحادي عشر",     area: "الأصدقاء والأحلام والمجموعات" },
  { n: "الثاني عشر",     area: "الباطن والعزلة والراحة النفسية" }
];

/* ---- vs ---- */
  const VS = "\uFE0E";

/* ---- gl ---- */
  const gl = g => g + VS;

/* ---- ingress ---- */
  const signAt = (key, ms) => Math.floor(Astro.lonOf(key, Astro.jdFromMs(ms) + Astro.deltaT(Astro.yearOf(Astro.jdFromMs(ms))) / 86400) / 30);
  const HORIZON = { moon: 4, sun: 35, mercury: 130, venus: 150, mars: 330, jupiter: 480, saturn: 1100, uranus: 3000, neptune: 6000, pluto: 9500 };
  const _ingMemo = {};
  function nextIngress(key, ms) {
    const dk = key + ':' + Math.floor(ms / 864e5);
    if (dk in _ingMemo) return _ingMemo[dk];
    return (_ingMemo[dk] = _nextIngressRaw(key, ms));
  }
  function _nextIngressRaw(key, ms) {
    const step = key === "moon" ? 0.125 : 1, s0 = signAt(key, ms);
    let t = ms;
    for (let i = 0; i * step <= HORIZON[key]; i++) {
      const t2 = t + step * 864e5;
      if (signAt(key, t2) !== s0) {
        let a = t, b = t2;
        for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (signAt(key, m) === s0) a = m; else b = m; }
        return { ms: b, sign: signAt(key, b) };
      }
      t = t2;
    }
    return null;
  }
  const _prvMemo = {};
  function prevIngress(key, ms) {
    const dk = key + ":" + Math.floor(ms / 864e5);
    if (dk in _prvMemo) return _prvMemo[dk];
    const step = key === "moon" ? 0.125 : ({ uranus: 5, neptune: 5, pluto: 5, saturn: 2, jupiter: 2 }[key] || 1), s0 = signAt(key, ms);
    let t = ms, res = null;
    for (let i = 0; i * step <= HORIZON[key]; i++) {
      const t2 = t - step * 864e5;
      if (signAt(key, t2) !== s0) {
        let a = t2, b = t;
        for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (signAt(key, m) === s0) b = m; else a = m; }
        res = b; break;
      }
      t = t2;
    }
    return (_prvMemo[dk] = res);
  }

/* ---- hq ---- */
  const HQ = [
    ["هل أساء أحدهم فهمك مؤخرًا، فصرت تشرح نفسك أكثر مما ينبغي؟", "هل تشعر أن الصورة التي يراها الناس عنك ليست التي تعيشها؟"],
    ["هل تقيس قيمتك بما تنجزه أو تملكه، ثم تتعجب من شعورك بالفراغ؟", "هل أنفقت مؤخرًا لتُسكت شعورًا ما، لا لحاجتك إلى الشيء؟"],
    ["هل كتبت رسالة طويلة ثم حذفتها لأن الصمت بدا أسلم؟", "هل تدور في رأسك محادثة لم تحدث أبدًا، وتعدّل ردّك فيها كل ليلة؟"],
    ["هل تشتاق إلى مكان أو زمن بعينه، ولا تعرف هل تشتاق إليه أم إلى نفسك فيه؟", "هل تلاحظ أنك تتصرف في بيتك كما كنت تتصرف وأنت صغير؟"],
    ["هل تؤجل شيئًا تحبه لأنه «غير مفيد»، ثم تلاحظ أن حماسك خفت؟", "هل تقدّم الحب بطريقة تنتظر الاعتراف أكثر مما تنتظر العودة؟"],
    ["هل يرهقك جسدك الآن بما يتجاهله عقلك؟", "هل تنشغل بالمهام لأنها تمنحك عذرًا لتتجنب سؤالًا أكبر؟"],
    ["هل اشتقت إلى شخص ولا تعرف السبب؟", "هل عاد إلى حياتك في هذه الفترة أشخاص كنت قد أخرجتهم منها منذ زمن؟"],
    ["هل تشعر أن شيئًا ينتهي بداخلك دون أن يلاحظ أحد؟", "هل تحتفظ بسرٍّ ثقيل أو بشعور لم تقله لأحد؟"],
    ["هل تشعر أن حياتك الحالية ضيقة عليك، وأن هناك طريقًا آخر تؤجله؟", "هل تفقد إيمانك بفكرة تمسكت بها قبل سنوات؟"],
    ["هل تنجح في نظر الناس، وتشعر في الوقت نفسه أنك لست حيث تريد؟", "هل تحمل عبء أن تكون «القوي» في محيطك، ولا يسألك أحد كيف حالك؟"],
    ["هل ابتعد عنك صديق، وتظاهرت بأن الأمر لا يعنيك؟", "هل تشعر بالغربة بين أشخاص يعرفونك جيدًا؟"],
    ["هل تحتاج إلى عزلة لا تستطيع شرحها، وربما لُمت عليها؟", "هل تستيقظ بقلق لا سبب ظاهرًا له، وكأن شيئًا قديمًا يطرق الباب؟"]
  ];

/* ---- aic ---- */
  const AIC = {person:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.2 5.3L20 9l-4.3 3.8L17 18.5 12 15.6 7 18.5l1.3-5.7L4 9l5.8-.7z"/></svg>',child:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/></svg>',steps:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h4v-4h4v-4h4V7h4"/><path d="M4 19V5"/></svg>',wound:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7 2.8v5.4c0 4.2-2.8 7.2-7 8.8-4.2-1.6-7-4.6-7-8.8V6.3z"/><path d="M12 9v4M12 15.5v.1"/></svg>',pair:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/></svg>',heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.6 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',work:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0115 6v1.5M3.5 13h17"/></svg>',fear:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/></svg>',growth:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17l5-5 4 4 7-8"/><path d="M15 8h5v5"/></svg>',history:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 4 5 4 8.5s-4 4.5-4 8.5M16 3.5c0 4-4 5-4 8.5s4 4.5 4 8.5"/></svg>',spirit:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/></svg>',do:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',avoid:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M8.5 12h7"/></svg>',tip:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 18h5M10 21h4M12 3.5a6 6 0 00-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0012 3.5z"/></svg>',sun:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.8"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18"/></svg>',ask:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.3 9.2a2.8 2.8 0 115 1.7c-.8.9-2.3 1.4-2.3 3"/><path d="M12 17.6v.1"/></svg>',more:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5"/></svg>'};

/* ---- zi ---- */
  const ZI = {
    sparkorb: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.200"/><path d="M12 3v2.300M12 18.700V21M3 12h2.300M18.700 12H21M5.600 5.600l1.600 1.600M16.800 16.800l1.600 1.600M5.600 18.400l1.600-1.600M16.800 7.200l1.600-1.600"/></svg>',
    crescent: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 3.800a8 8 0 1 0 5.700 11.600A6.600 6.600 0 0 1 14.500 3.800z"/></svg>',
    gem: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 4h11L21 9l-9 11L3 9z"/><path d="M3 9h18M9.500 4L8 9l4 11 4-11-1.500-5"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.4 5.6 6 .6-4.5 4 1.4 5.9L12 16l-5.300 3.100 1.400-5.900-4.500-4 6-.6z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.500 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/></svg>',
    work: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="7.500" width="17" height="12" rx="2"/><path d="M9 7.500V5.500A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500v2M3.500 13h17"/></svg>',
    coin: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><path d="M14.800 9.200c-.5-.8-1.500-1.200-2.800-1.200-1.600 0-2.700.8-2.700 2 0 2.800 5.600 1.400 5.600 4.200 0 1.200-1.200 2-2.900 2-1.300 0-2.400-.5-3-1.400M12 6.500V8M12 16v1.500"/></svg>',
    tip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.200 1 2V16h5v-.1c0-.8.4-1.500 1-2A6 6 0 0 0 12 3z"/></svg>',
    orbit: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9.500" ry="4.200" transform="rotate(-25 12 12)"/></svg>',
    conj: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="5.500"/><circle cx="15" cy="12" r="5.500"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.500A1.500 1.500 0 0 1 5.500 4H11v15H5.500A1.500 1.500 0 0 0 4 20.500zM20 5.500A1.500 1.500 0 0 0 18.500 4H13v15h5.500a1.500 1.500 0 0 1 1.500 1.500z"/></svg>'
  };

/* ---- nAr ---- */
  const nAr = n => Number(n).toLocaleString("ar-EG");

/* ---- bdg ---- */
  const bdg = (g, cls) => `<span class="sg-bd${cls ? " " + cls : ""}" aria-hidden="true"><span class="sg">${gl(g)}</span></span>`;

/* ---- bdi ---- */
  const bdi = svg => `<span class="sg-bd" aria-hidden="true"><span class="sg sg-svg">${svg}</span></span>`;

/* ---- aspdef ---- */
  const ASP_DEF = [["conj", 0, "اقتران"], ["sext", 60, "تسديس"], ["square", 90, "تربيع"], ["trine", 120, "تثليث"], ["opp", 180, "مقابلة"]];

/* ---- aspmean ---- */
  const ASP_MEAN = {
    conj: "يلتقي المجالان في نقطة واحدة فيمتزجان، ويشتد أثرهما معًا.",
    sext: "فرصة هادئة للتعاون بين المجالين، وتحتاج مبادرة بسيطة منك لتستثمرها.",
    square: "شدّ بين مجالين يطلب منك قرارًا واعيًا بدل أن تتركه يتراكم.",
    trine: "انسجام طبيعي بين المجالين، فما تبدأه فيه يسير بسلاسة.",
    opp: "مجالان في مواجهة، والمطلوب أن توازن بينهما لا أن تنحاز لأحدهما."
  };

/* ---- rd ---- */
  function rd() { return window.AqReadings || null; }

/* ---- liveText+moonHint ---- */
  function liveText(k, h) {
    const R = rd();
    const t = R && ((R.TR && R.TR[k] && R.TR[k][h - 1]) || (R.PH && R.PH[k] && R.PH[k][h - 1]));
    return t || "";
  }
  function liveRetro(k, h) { const A = window.AqLive, R = rd(), x = A && A.RTH && A.RTH[k] && A.RTH[k][h - 1]; return x || (R && R.RT && R.RT[k]) || ""; }
  function moonHint(i, nowMoonSign) {
    try {
      const ms = Date.now(), jdUt = Astro.jdFromMs(ms), jde = jdUt + Astro.deltaT(Astro.yearOf(jdUt)) / 86400;
      const lon = Astro.norm(Astro.lonOf("moon", jde)), lon2 = Astro.norm(Astro.lonOf("moon", jde + 1));
      const sp = Math.max(8, ((lon2 - lon + 540) % 360) - 180), hrs = Math.max(1, Math.round(((30 - (lon % 30)) / sp) * 24));
      const nx = (Math.floor(lon / 30) + 1) % 12, nh = ((nx - i + 12) % 12) + 1;
      return `القمر سريع الحركة، وسينتقل إلى برج ${SIGNS[nx].n} بعد نحو ${nAr(hrs)} ساعة، فتتحول طاقة يومك إلى بيتك ${HOUSES[nh - 1].n}.`;
    } catch (e) { return ""; }
  }

/* ---- icons+questions ---- */
  const AICs = typeof AIC !== "undefined" ? AIC : {};
  const SG_CLOCK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const qPl = (k, h) => `كيف يظهر ${PLANETS[k].theme} في ${HOUSES[h - 1].area} عندك الآن، وما الخطوة الصغيرة التي تعبّر عنه بصدق؟`;
  const qAs = (a, b) => `أين تلتقي ${PLANETS[a].theme} مع ${PLANETS[b].theme} في يومك، وما القرار الهادئ الذي يوازن بينهما؟`;
  const aspKey = x => [x.A.key, x.B.key].sort((a, b) => PLANET_KEYS.indexOf(a) - PLANET_KEYS.indexOf(b)).join("|") + "|" + x.k;
  const aspLib = x => { const L = window.AqAspLib; return L && L.ready() ? L.get(aspKey(x)) : null; };
  const aspBody = x => { const e = aspLib(x); return e && e.t.length ? e.t.map(p => `<p>${p}</p>`).join("") : `<p>${ASP_MEAN[x.k]}</p>`; };
  const aspQ = x => { const e = aspLib(x); return e && e.q ? e.q : qAs(x.A.key, x.B.key); };

/* ---- signLive ---- */
  function signLive(i) {
    const ms = Date.now(), now = Astro.chart({ utcMs: ms, lat: 30, lon: 31, known: false });
    const nb = k => now.bodies.find(b => b.key === k), hOf = k => ((nb(k).sign - i + 12) % 12) + 1;
    const dfmt = t => new Date(t).toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    const dshort = (t, yr) => new Date(t).toLocaleDateString("ar-EG", yr ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "long" });
    const dmoon = t => new Date(t).toLocaleString("ar-EG", { weekday: "long", hour: "numeric", minute: "2-digit" });
    const spanOf = (k, b, h) => {
      let from = null, ing = null; try { from = prevIngress(k, ms); ing = nextIngress(k, ms); } catch (e) {}
      const long = k !== "moon" && k !== "sun", cy = new Date(ms).getFullYear(), yr = long && ((ing && new Date(ing.ms).getFullYear() !== cy) || (from && new Date(from).getFullYear() !== cy));
      const d = t => k === "moon" ? dmoon(t) : dshort(t, yr);
      const stay = from && ing ? `${PLANETS[k].n} في ${SIGNS[b.sign].n} من ${d(from)} إلى ${d(ing.ms)}.` : ing ? `${PLANETS[k].n} في ${SIGNS[b.sign].n} حتى ${d(ing.ms)}.` : "";
      const nh = ing ? ((ing.sign - i + 12) % 12) + 1 : 0;
      const nxt = ing ? `${ing.sign === (b.sign + 11) % 12 ? "يعود إلى" : "ينتقل إلى"} برج ${SIGNS[ing.sign].n}، فيتحول أثره إلى بيتك ${HOUSES[nh - 1].n}.` : "";
      const brief = ing ? `حتى ${d(ing.ms)} ثم ${SIGNS[ing.sign].n}` : "";
      return { stay, nxt, brief };
    };
    const item = k => {
      const b = nb(k), h = hOf(k), S = SIGNS[b.sign], T = spanOf(k, b, h);
      let body = sgParas(liveText(k, h)).map(x => `<p>${x}</p>`).join("");
      if (b.retro) body += `<p class="sg-rx">${liveRetro(k, h)}</p>`;
      if (k !== "moon" && k !== "sun") { let ing = null; try { ing = nextIngress(k, ms); } catch (e) {} if (ing) body += `<p class="sg-ing">${window.AqIngLine(k, ing, ing.sign === (b.sign + 11) % 12, PLANETS[k].n, SIGNS[ing.sign].n, dfmt(ing.ms))}</p>`; }
      return { k, g: PLANETS[k].g, t: `${PLANETS[k].n} في ${S.n}${b.retro ? " (راجع)" : ""}`, sub: `يؤثر على بيتك ${HOUSES[h - 1].n} · ${HOUSES[h - 1].area}`, when: T.brief, span: T.stay, nxt: T.nxt, rx: b.retro, html: body, q: qPl(k, h) };
    };
    const slow = ["jupiter", "saturn", "uranus", "neptune", "pluto"], mid = ["sun", "mercury", "venus", "mars"];
    const all8 = ["mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
    const order = all8.map((k, n) => ({ k, n })).sort((a, b) => (nb(b.k).retro ? 1 : 0) - (nb(a.k).retro ? 1 : 0) || a.n - b.n).map(x => x.k);
    const planets = order.map(item);
    const bodies = now.bodies.filter(x => PLANET_KEYS.includes(x.key)), ruler = SIGNS[i].ruler, found = [];
    for (let a = 0; a < bodies.length; a++) for (let c = a + 1; c < bodies.length; c++) {
      const A = bodies[a], B = bodies[c];
      if (!(A.sign === i || B.sign === i || A.key === ruler || B.key === ruler)) continue;
      const d = Math.abs(Astro.norm(A.lon - B.lon)), sep = d > 180 ? 360 - d : d, lim = (A.key === "sun" || A.key === "moon" || B.key === "sun" || B.key === "moon") ? 8 : 6;
      for (const [k, deg, name] of ASP_DEF) { const orb = Math.abs(sep - deg); if (orb <= lim) { found.push({ A, B, k, name, orb }); break; } }
    }
    found.sort((x, y) => x.orb - y.orb);
    const mk = x => {
      const hard = x.k === "square" || x.k === "opp", tone = x.k === "conj" ? "اندماج" : hard ? "متوتر" : "داعم", rx = [x.A, x.B].filter(z => z.retro).map(z => PLANETS[z.key].n);
      return { pair: true, A: x.A.key, B: x.B.key, g: PLANETS[x.A.key].g, tc: x.k === "conj" ? "n" : hard ? "h" : "s", t: `${PLANETS[x.A.key].n} ${x.name} ${PLANETS[x.B.key].n}`, sub: `${tone} · فارق ${nAr(x.orb.toFixed(1))}°`,
        html: `${aspBody(x)}${rx.length ? `<p class="sg-rx">ومع تراجع ${rx.join(" و")}، يتجه هذا الحوار إلى الداخل، فراجع قبل أن تقرر.</p>` : ""}`, q: aspQ(x) };
    };
    const asp = found.map(x => ({ x, it: mk(x) }));
    const bucketOf = x => (x.A.key === "moon" || x.B.key === "moon") ? "near" : ([x.A.key, x.B.key].some(k => mid.includes(k)) ? "mid" : "far");
    const aspects = asp.slice(0, 4).map(o => o.it);
    const pick = b => asp.filter(o => bucketOf(o.x) === b).slice(0, 3).map(o => o.it);
    const near = [item("moon")].concat(pick("near")), midL = mid.map(item).concat(pick("mid")), far = slow.map(item).concat(pick("far"));
    const sunH = hOf("sun"), moonH = hOf("moon"), rxN = order.filter(k => nb(k).retro).map(k => PLANETS[k].n);
    const lun = (() => {
      const AL = window.AqLive; if (!AL) return null;
      const el = Astro.norm(nb("moon").lon - nb("sun").lon), nd = Math.min(el, 360 - el), fd = Math.abs(el - 180);
      if (nd < 24 && AL.NM) return { t: "المحاق الآن", cap: "قمر جديد في بيتك " + HOUSES[sunH - 1].n, txt: AL.NM[sunH - 1] };
      if (fd < 24 && AL.FM) { const fh = ((sunH - 1 + 6) % 12) + 1; return { t: "البدر الآن", cap: "قمر مكتمل في بيتك " + HOUSES[fh - 1].n, txt: AL.FM[fh - 1] }; }
      return null;
    })();
    return { planets, aspects, near, mid: midL, far, sunH, moonH, rxN, lun, hint: moonHint(i) };
  }

/* ---- sgParas ---- */
  function sgParas(t, max) { const out = []; let c = ""; String(t || "").split(/(?<=[.؟!])\s+/).forEach(x => { if (c && (c + " " + x).length > (max || 100)) { out.push(c); c = x; } else c = c ? c + " " + x : x; }); if (c) out.push(c); return out; }

/* ---- guideList ---- */
  function guideList(s) {
    return [
      { svg: AICs.do, t: "الأفضل أن تفعله اليوم", sub: "خطوة واحدة تناسب طاقتك", html: `<ul><li>استخدم ${s.strength} في أول موقف يحتاجك اليوم.</li><li>اختر شيئًا واحدًا وأنهِه بهدوء.</li></ul>` },
      { svg: AICs.avoid, t: "الأفضل أن تتجنبه", sub: "الجانب الذي يحتاج انتباهك", html: `<ul><li>انتبه إلى ${s.shadow}، وخذ نفسًا قبل أن ترد.</li></ul>` },
      { svg: AICs.tip, t: "نصيحة اليوم", sub: "اتجاه نموك الآن", html: `<p>${s.growth}.</p>` },
      { svg: AICs.sun, t: "السماء الآن", sub: "المواقع والحركات الحالية", html: `<p>المواقع والحركات الفلكية الحالية تُعرض في <a href="#sky">قسم السماء الآن</a>. هذه القراءة عامة لبرج الشمس، وخريطتك الشخصية تضيف التفاصيل: <a href="#chart">خريطتك الفلكية</a> · <a href="#services">استكشف العلاقة بينكما</a>.</p>` }
    ];
  }

/* ---- qBox ---- */
  const qBox = q => `<div class="sg-q"><p>${q}</p></div>`;

/* ---- pulseSections ---- */
  function pulseSections(i, L) {
    const s = SIGNS[i], hq = HQ[(L.moonH || 0) - 1], q = (hq && hq[0]) || `ما الموقف الذي تستطيع أن تطبّق فيه اليوم: ${s.growth}؟`, G = guideList(s);
    const AL = window.AqLive, day = (AL && AL.DAY && AL.DAY[L.moonH - 1]) || "", head = (AL && AL.HEAD && AL.HEAD[L.moonH - 1]) || "";
    const guide = `استخدم ${s.strength} في أول موقف يحتاجك اليوم، واختر شيئًا واحدًا وأنهِه بهدوء. وانتبه إلى ${s.shadow}، وخذ نفسًا قبل أن ترد. ونصيحة يومك: ${s.growth}.`;
    const paras = t => sgParas(t, 100);
    const sub = (t, txt) => `<div class="sg-sub"><h6>${t}</h6>${paras(txt).map(x => `<p>${x}</p>`).join("")}</div>`;
    const sep = '<div class="sg-sep" aria-hidden="true"><i></i></div>';
    const mAsp = (L.near || []).slice(1).find(x => x.pair) || (L.aspects || [])[0], pRx = (L.planets || []).find(x => x.rx && ["mercury", "venus", "mars"].includes(x.k));
    const P = t => paras(t).map(x => `<p>${x}</p>`).join("");
    const secs = [];
    secs.push({ k: "moon", svg: ZI.crescent, t: "نبض القمر وحركته", span: (L.near[0] || {}).span, nxt: (L.near[0] || {}).nxt, sub: (L.near[0] || {}).sub, html: `<div class="sg-flow">${head ? `<p class="sg-lead">${head}</p>` : ""}${P(day)}</div>` });
    if (mAsp) secs.push({ k: "aspect", svg: ZI.conj, t: "أهم زاوية اليوم", sub: mAsp.t, html: `<div class="sg-flow">${mAsp.html}</div>` });
    secs.push({ k: "week", svg: AICs.sun, t: "خلفية أسبوعك", sub: `الشمس في بيتك ${HOUSES[L.sunH - 1].n}`, html: `<div class="sg-flow">${P(liveText("sun", L.sunH))}</div>` });
    if (pRx) secs.push({ k: "rx", svg: ZI.orbit, t: "حالة التراجع", sub: pRx.t, html: `<div class="sg-flow">${pRx.html}</div>` });
    if (L.lun && L.lun.txt) secs.push({ k: "lun", svg: ZI.star, t: L.lun.t, sub: L.lun.cap, html: `<div class="sg-flow">${P(L.lun.txt)}</div>` });
    const sd = (AL && AL.SIGNDAY && AL.SIGNDAY[i]) || "";
    secs.push({ k: "sign", svg: ZI.gem, t: `طاقة برجك ${s.n}`, sub: `${s.d}`, html: `<div class="sg-flow">${sd ? P(sd) : `<p>استخدم ${s.strength} في أول موقف يحتاجك اليوم، واختر شيئًا واحدًا وأنهِه بهدوء.</p><p>وانتبه إلى ${s.shadow}، وخذ نفسًا قبل أن ترد.</p><p>ونصيحة يومك: ${s.growth}.</p>`}</div>` });
    secs.push({ k: "ask", svg: ZI.sparkorb, t: "سؤال اليوم", sub: "للتأمل بهدوء", html: qBox(q) });
    return secs;
  }

window.AqPulseCore = {
  sections: pulseSections,
  signLive: signLive,
  /* عنصر واحد من كارت النبض، بنصه الكامل كما يظهر في شيت القراءة */
  item: function (i, key) {
    try {
      var secs = pulseSections(i, signLive(i));
      for (var n = 0; n < secs.length; n++) if (secs[n].k === key) return { k: key, t: secs[n].t, sub: secs[n].sub || '', html: secs[n].html };
    } catch (e) { return { error: String((e && e.message) || e) }; }
    return null;
  }
};

})();
