/* العبورات الآن: صف عريض في الرئيسية + صفحة كاملة (غربي وفيدي، بطيئة، زوايا، تراجعات، أطوار القمر).
   البيانات حيّة من محرك الموقع (window.AqTransit / window.Astro). تاريخ العبورات مستقل عن تاريخ توقعات البرج.
   نصوص هذا القسم كُتبت له، ونصوص السماء الموجودة تُستعمل كما هي ولا تُعدَّل. */
(function () {
  'use strict';
  var IMG = '/assets/images/transits/';
  var SG = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var PN = { moon: 'القمر', sun: 'الشمس', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ', jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو' };
  var ORDER = ['moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  var SLOW = { jupiter: 1, saturn: 1, uranus: 1, neptune: 1, pluto: 1 };
  var THEME = { sun: 'الحضور والهوية', moon: 'المزاج والحاجة', mercury: 'الكلام والتفكير', venus: 'الحب والقيمة', mars: 'الدافع والحدّة', jupiter: 'الاتساع والمعنى', saturn: 'الحدود والالتزام', uranus: 'التغيير والتحرر', neptune: 'الحلم والضباب', pluto: 'العمق والتحول' };
  var BG = { moon: 'tr-moon', sun: 'tr-sun', mercury: 'tr-mercury', venus: 'tr-venus', mars: 'tr-mars', jupiter: 'tr-jupiter', saturn: 'tr-saturn', uranus: 'tr-uranus', neptune: 'tr-neptune', pluto: 'tr-pluto', eclipse: 'tr-eclipse' };
  var VBG = { sun: '886a3e59', moon: 'b19262b8', mercury: '4ac61e28', venus: '75274914', mars: '84abb96c', jupiter: '611dcdeb', saturn: '10f33eed' };
  var ABG = { conj: '4e6a780b', sextile: 'c4de20dc', square: 'c938f5a1', trine: 'e81004e0', opp: 'b1b1db23' };
  var PBG = { cur: '5a2acc04', nnew: '783e98c1', nfull: '6c4895bf' };
  var INTRO = {
    moon: 'ما لا يُقال في النهار يخرج في المساء، والقمر هو الذي يفتح الباب. في هذه الساعات تلاحظ أن مزاجك ومزاج من حولك يميلان إلى لون برج {s}. القمر يمر الآن في هذا البرج، وهو أسرع الأجرام تبدلًا: لا يبقى في برج أكثر من يومين ونصف تقريبًا، ولهذا يتغير المزاج العام من يوم إلى يوم. راقب ما تشعر به أول مرة؛ فهو أصدق مما تقوله بعده بساعة.',
    sun: 'الشمس لا تشرح نفسها، هي فقط تظهر، وكل ما حولها يستعير منها الضوء. تعبر الآن برج {s}، وهي مركز الحضور والوعي: حين تدخل برجًا يتجه الانتباه العام إلى موضوعه نحو شهر كامل. قد تلاحظ أن ما يشغل الناس يميل إلى لون هذا البرج دون أن يتفق عليه أحد. وانظر إلى ظلك هذه الأيام: هو الذي يقول لك أين تقف.',
    mercury: 'الكلمة التي تكتبها الليلة وتقرأها صباحًا ستبدو لك من شخص آخر، وعطارد هو سبب ذلك. هو في برج {s} الآن، وهو كوكب الكلام والرسائل والتفكير اليومي، فيتأثر به طريقة سماعك وطريقة قولك أكثر من مشاعرك. قد تجد أن المحادثات تأخذ نبرة البرج، وأن بعض الأفكار تلحّ عليك لتُكتب أو تُقال. اكتب فكرة اليوم في سطر واحد قبل أن تشرحها؛ الشرح يقتلها غالبًا.',
    venus: 'ما تحبّه يقول عنك أكثر مما تقوله عن نفسك. الزهرة تمر الآن في برج {s}، وهي ميزان ما نحب وما نقدّره، وتحدد شكل اللطف والرغبة في القرب. قد تلاحظ أن ذوقك وطريقتك في الاهتمام بمن حولك تميل إلى هذا البرج في هذه الأسابيع. وانظر في هاتفك: آخر ثلاث صور أرسلتها تقول لك ما تتوق إليه فعلًا.',
    mars: 'الغضب ماء ثقيل يبحث عن باب، والمريخ هو الذي يحدد أي باب. هو في برج {s} الآن، وهو كوكب الدافع والحدّة والفعل، وفي كل برج يغيّر الطريقة التي نبدأ بها وننفعل. قد تلاحظ أن طاقتك تتجه إلى أمر بعينه، وأن صبرك يقصر أو يطول بحسب البرج. اسأل نفسك مرة واحدة اليوم: ما الذي أفعله بسرعة لأنني أهرب من شيء أبطأ؟',
    jupiter: 'السؤال الكبير يأتي مرة في العمر لمن لا يطرحه، ويأتي كل عام لمن يعرف كيف ينتظر. المشتري يعبر برج {s} منذ فترة، ويقيم في كل برج نحو عام. هو كوكب الاتساع والمعنى والثقة، وأثره يُرى في أفق الحياة العامة أكثر من يومك الصغير. قد تلاحظ أن أسئلة وفرصًا كبيرة تدور حول موضوع هذا البرج. اكتب في ورقة السؤال الذي تخاف أن تجيب عنه، ثم اتركه أسبوعًا.',
    saturn: 'الوقت لا يمرّ عليك، بل يبني فيك شيئًا لا تراه إلا بعد سنوات. زحل في برج {s}، ويقيم في البرج الواحد نحو سنتين ونصف. هو كوكب الحدود والالتزام والوقت، وأثره بطيء وعميق لا يُقاس بيوم. قد تلاحظ أن أمورًا تُطلب منك بجدية في مجال هذا البرج، وأن ما بُني على عجل يظهر تعبه. اختر التزامًا واحدًا صغيرًا وأتمّه ثلاثين يومًا؛ سيقول لك زحل ما لا تقوله لك النوايا.',
    uranus: 'ما كان ثابتًا أمس صار اليوم قابلًا للسؤال، وأورانوس هو الذي يفتح الباب قبل أن يقرعه أحد. هو في برج {s} منذ سنوات، ويقيم في البرج نحو سبع سنوات. هو كوكب التغيير المفاجئ والتحرر من القوالب، وأثره جيلي أكثر منه شخصي. قد تلاحظ أن الناس تعيد التفكير فيما كان يبدو ثابتًا ضمن موضوع هذا البرج. اسأل نفسك: أي عادة أحملها لأنني اخترتها، وأيها أحملها لأن أحدًا لم يسألني عنها؟',
    neptune: 'الضباب لا يخفي الحقيقة، بل يعلّمك أن تراها بحدسك لا بعينك. نبتون في برج {s}، ويقيم في البرج نحو أربعة عشر عامًا. هو كوكب الحلم والضباب والتعاطف، وأثره في الجو العام: قد تلاحظ ميلًا جماعيًا إلى المثال والخيال، وصعوبة في رؤية الحدود بوضوح ضمن موضوع هذا البرج. اكتب حلمًا واحدًا رأيته ولا تبحث عن تفسيره؛ اتركه يشتغل يومًا كاملًا.',
    pluto: 'ما يُدفن في الأرض لا يموت، بل يعود بشيء لم يكن فيه قبل الدفن. بلوتو في برج {s}، ويقيم في البرج بين اثني عشر واثنين وثلاثين عامًا. هو كوكب العمق والتحول البطيء وما يُدفن ثم يخرج، وأثره فيما يتغير ببطء داخل المجتمع وداخلك. قد تلاحظ أن موضوعات هذا البرج تُفتح بجدية أكبر من المعتاد. سمِّ شيئًا واحدًا أنهيته في حياتك ولا تعود إليه، واشكر نفسك عليه مرة واحدة بصوت مسموع.',
  };
  var RETRO = {
    mercury: 'وعطارد الآن متراجع ظاهريًا. حين يبدو عطارد وكأنه يمشي إلى الخلف، ينبغي أن نفهم أن هذه صورةٌ من الأرض لا حركةٌ حقيقية في السماء. غير أن أثره في الناس مألوف: يتباطأ الكلام، وتعود أشياء ظننتها انتهت.',
    venus: 'والزهرة الآن متراجعة ظاهريًا. تعود فيها أسئلة قديمة عن الحب والقيمة وعن من يستحق مكانه في حياتك، وهي فترة لإعادة النظر أكثر منها لبدايات جديدة.',
    mars: 'والمريخ الآن متراجع ظاهريًا. يتباطأ الدافع وتعود أمور تأجلت، وقد تشعر أن طاقتك تدور في المكان نفسه، فاجعل هذا الوقت لإعادة ترتيب الخطة لا لمعركة جديدة.',
    jupiter: 'والمشتري الآن متراجع ظاهريًا. يتجه اتساعه إلى الداخل: ما الذي أؤمن به حقًا؟ وما الذي كبر أكثر من اللازم؟ هي فترة لمراجعة المعنى قبل الاتساع من جديد.',
    saturn: 'وزحل الآن متراجع ظاهريًا. تعود المسؤوليات القديمة لتُراجع: ما الذي بنيته على أساس سليم وما الذي يحتاج إعادة بناء؟ الأثر هادئ لكنه صادق.',
    uranus: 'وأورانوس الآن متراجع ظاهريًا. يتجه التغيير إلى الداخل، وقد تلاحظ رغبة في التحرر من قالب قديم دون أن تعرف بعد كيف.',
    neptune: 'ونبتون الآن متراجع ظاهريًا. يخف الضباب قليلًا فتظهر الصور على حقيقتها، وقد تراجع أحلامًا ووعودًا كنت ترى فيها أكثر مما فيها.',
    pluto: 'وبلوتو الآن متراجع ظاهريًا. يعمل التحول في العمق بصمت، وقد تعود موضوعات قديمة لتُفهم بدل أن تُدفن من جديد.'
  };
  var CLOSE = ['هذا وصف للجو العام وليس حكمًا على يومك. خذ منه ما يشبهك واترك الباقي.', 'لا شيء هنا يحدد ما سيحدث لك. هو إشارة إلى مناخ قد تشعر به، وأنت من يقرر ماذا تفعل به.', 'اقرأ هذا كما تقرأ حال الطقس: يفيدك في اختيار ملابسك، ولا يقرر وجهتك.'];
  var ASPN = { conj: 'اقتران', sextile: 'تسديس', square: 'تربيع', trine: 'تثليث', opp: 'مقابلة' };
  var ASPA = { conj: 0, sextile: 60, square: 90, trine: 120, opp: 180 };
  var ASPT = {
    conj: 'في الاقتران يلتقي الكوكبان في النقطة نفسها فتمتزج طبيعتاهما ويصعب الفصل بينهما. هو أقوى أنواع الزوايا حضورًا، ويشبه بداية فصل جديد في الموضوع الذي يجمعهما.',
    sextile: 'التسديس زاوية فرصة هادئة: الكوكبان يتعاونان بلا ضغط، وما يظهر منه يحتاج منك خطوة صغيرة كي يتحول إلى شيء ملموس.',
    square: 'التربيع زاوية احتكاك: الكوكبان يسحبان في اتجاهين مختلفين فيظهر توتر يدفعك إلى الحركة. هو مزعج أحيانًا لكنه من أكثر الزوايا إنتاجًا للتغيير.',
    trine: 'التثليث زاوية انسياب: الكوكبان من عنصر واحد فيتفاهمان بسهولة. قد تشعر أن الأمور تمشي بلا جهد، والخطر الوحيد أن تمر الفرصة لأنها لا تُلحّ عليك.',
    opp: 'في المقابلة يقف الكوكبان على طرفي السماء، كل منهما يرى ما لا يراه الآخر. هي زاوية وعي وتوازن: ما كان ينقصك يظهر في مرآة الطرف المقابل، وتُطلب منك مصالحة بينهما.'
  };
  var CNT = 0;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T() { return window.AqTransit; }
  // A date chosen for general transits never changes the sign forecast cursor.
  var pickedTransitMs = null, transitDateListeners = [];
  function nowMs() { return pickedTransitMs == null ? Date.now() : pickedTransitMs; }
  var transitDay = window.AqTransitDay = {
    get: nowMs,
    set: function (ms) {
      var selected = new Date(ms), today = new Date();
      if (!Number.isFinite(+selected)) return;
      pickedTransitMs = selected.toDateString() === today.toDateString() ? null : +selected;
      transitDateListeners.forEach(function (fn) { fn(); });
    },
    on: function (fn) { transitDateListeners.push(fn); }
  };
  function fdate(ms) { return new Date(ms).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); }
  function ayan(ms) { return 23.853 + (ms - Date.UTC(2000, 0, 1)) / (365.25 * 864e5) * 0.013969; }
  function wrap(x) { return ((x % 360) + 360) % 360; }
  function sgn(lon) { return Math.floor(wrap(lon) / 30); }
  function phaseName(e) { return e < 10 || e > 350 ? 'قمر جديد' : e < 80 ? 'هلال متزايد' : e < 100 ? 'تربيع أول' : e < 170 ? 'أحدب متزايد' : e < 190 ? 'بدر' : e < 260 ? 'أحدب متناقص' : e < 280 ? 'تربيع أخير' : 'هلال متناقص'; }

  /* الكرة: رسم SVG لكل كوكب. القمر يظهر بطوره الحقيقي */
  var ORB = {
    sun: ['#fff6c8', '#ffc247', '#ff8a1f'], mercury: ['#efece6', '#a3acb6', '#5d6670'], venus: ['#fff1d6', '#f2c98a', '#d99a62'],
    mars: ['#ffb48a', '#d9582f', '#8e2a1a'], jupiter: ['#f6e3be', '#d9a76a', '#9c6a3c'], saturn: ['#f6e6b6', '#d2b072', '#8d7240'],
    uranus: ['#e0fcff', '#86d9e2', '#4aa7b8'], neptune: ['#b4d0ff', '#4f7ee6', '#233f9e'], pluto: ['#eddccf', '#a98e82', '#5f4a44']
  };
  function orb(p, size, e) {
    var id = 'o' + (++CNT), s = size || 100, g = ORB[p] || ORB.sun, x = '';
    x += '<svg class="nt-orb" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true"><defs>';
    if (p === 'moon') {
      x += '<radialGradient id="' + id + 'm" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fffdf2"/><stop offset=".6" stop-color="#f1e6c8"/><stop offset="1" stop-color="#cdbf98"/></radialGradient>';
    } else {
      x += '<radialGradient id="' + id + 'g" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="' + g[0] + '"/><stop offset=".55" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></radialGradient>';
    }
    x += '<radialGradient id="' + id + 's" cx="35%" cy="30%" r="80%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>';
    x += '<filter id="' + id + 'b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>';
    x += '<clipPath id="' + id + 'c"><circle cx="60" cy="60" r="38"/></clipPath></defs>';
    if (p === 'moon') {
      var ee = e == null ? 90 : e, w = ee > 180, k = w ? 360 - ee : ee, c = Math.cos(k * Math.PI / 180), rx = Math.abs(c) * 38;
      var lit = 'M60 22 A38 38 0 0 1 60 98 A' + rx.toFixed(2) + ' 38 0 0 ' + (c > 0 ? 0 : 1) + ' 60 22 Z';
      x += '<circle cx="60" cy="60" r="46" fill="#fff3d0" opacity=".22" filter="url(#' + id + 'b)"/>';
      x += '<circle cx="60" cy="60" r="38" fill="#3a3354"/><circle cx="60" cy="60" r="38" fill="#fff" opacity=".05"/>';
      x += '<g' + (w ? ' transform="translate(120 0) scale(-1 1)"' : '') + '><path d="' + lit + '" fill="url(#' + id + 'm)"/></g>';
      x += '<g clip-path="url(#' + id + 'c)" opacity=".28"><circle cx="48" cy="48" r="5" fill="#a89c78"/><circle cx="72" cy="66" r="7" fill="#a89c78"/><circle cx="56" cy="76" r="3.5" fill="#a89c78"/><circle cx="76" cy="44" r="3" fill="#a89c78"/></g>';
    } else {
      x += '<circle cx="60" cy="60" r="' + (p === 'sun' ? 52 : 46) + '" fill="' + g[1] + '" opacity="' + (p === 'sun' ? '.5' : '.3') + '" filter="url(#' + id + 'b)"/>';
      if (p === 'saturn') x += '<ellipse cx="60" cy="60" rx="56" ry="15" fill="none" stroke="#c9a96a" stroke-width="7" opacity=".55" transform="rotate(-18 60 60)"/>';
      x += '<circle cx="60" cy="60" r="38" fill="url(#' + id + 'g)"/>';
      if (p === 'jupiter') x += '<g clip-path="url(#' + id + 'c)"><rect x="20" y="40" width="80" height="7" fill="#b9753f" opacity=".5"/><rect x="20" y="56" width="80" height="9" fill="#e9c79b" opacity=".6"/><rect x="20" y="72" width="80" height="6" fill="#a8683a" opacity=".5"/><ellipse cx="74" cy="68" rx="7" ry="4" fill="#c4553a" opacity=".7"/></g>';
      if (p === 'mars') x += '<g clip-path="url(#' + id + 'c)" opacity=".4"><ellipse cx="52" cy="58" rx="12" ry="7" fill="#6e2012"/><circle cx="78" cy="48" r="5" fill="#6e2012"/></g>';
      if (p === 'mercury' || p === 'pluto') x += '<g clip-path="url(#' + id + 'c)" opacity=".3"><circle cx="48" cy="52" r="5" fill="#4a4f57"/><circle cx="72" cy="68" r="6" fill="#4a4f57"/><circle cx="64" cy="42" r="3" fill="#4a4f57"/></g>';
      if (p === 'venus') x += '<g clip-path="url(#' + id + 'c)" opacity=".5"><path d="M24 52 Q60 40 96 54" stroke="#fff" stroke-width="5" fill="none" opacity=".5"/><path d="M24 70 Q60 82 96 68" stroke="#c9824e" stroke-width="5" fill="none" opacity=".5"/></g>';
      if (p === 'neptune') x += '<g clip-path="url(#' + id + 'c)"><path d="M30 56 Q60 48 92 60" stroke="#fff" stroke-width="4" fill="none" opacity=".45"/></g>';
      if (p === 'uranus') x += '<ellipse cx="60" cy="60" rx="9" ry="52" fill="none" stroke="#bff3f6" stroke-width="3" opacity=".6" transform="rotate(20 60 60)"/>';
      if (p === 'saturn') x += '<path d="M6 66 Q60 84 114 54" stroke="#e7c887" stroke-width="7" fill="none" opacity=".75" clip-path="inset(50% 0 0 0)" transform="rotate(-18 60 60)"/>';
      x += '<circle cx="60" cy="60" r="38" fill="url(#' + id + 's)"/>';
    }
    return x + '</svg>';
  }
  function orbEcl(size) {
    var id = 'o' + (++CNT), s = size || 100;
    return '<svg class="nt-orb" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true"><defs><radialGradient id="' + id + '"><stop offset=".62" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".75" stop-color="#ffb347" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a1f" stop-opacity="0"/></radialGradient></defs><circle cx="60" cy="60" r="56" fill="url(#' + id + ')"/><circle cx="60" cy="60" r="31" fill="#120b14"/><circle cx="60" cy="60" r="33" fill="none" stroke="#fff3c4" stroke-width="2" opacity=".8"/></svg>';
  }
  function orbAsp(a, b, kind) {
    return '<span class="nt-pair">' + orb(a, 62) + '<i class="nt-asp">' + ({ conj: '☌', sextile: '⚹', square: '□', trine: '△', opp: '☍' }[kind]) + '</i>' + orb(b, 62) + '</span>';
  }

  /* ---- المحرك ---- */
  function bodies(ms) { return T().bodies(ms); }
  // The native Sky reader uses the very same ephemeris and precision, without
  // calculating eleven unrelated bodies and their speeds for each search step.
  function nativeSkySearch() { return document.body.classList.contains('aq-live-sky-tabs'); }
  var skyWorker, skyWorkerId=0, skyWorkerJobs=new Map(), skyWorkerUnavailable=false;
  function skyJob(type,stamp,item){
    if(skyWorkerUnavailable||!nativeSkySearch()||!window.Worker)return Promise.reject(Error('worker unavailable'));
    return new Promise(function(resolve,reject){
      function reset(error){skyWorkerUnavailable=true;if(skyWorker)skyWorker.terminate();skyWorker=null;skyWorkerJobs.forEach(function(j){clearTimeout(j.timer);j.reject(error);});skyWorkerJobs.clear();}
      if(!skyWorker){
        try{
          skyWorker=new Worker('/assets/js/live-sky-compute-worker.js?v=20261222-sky-responsive');
          skyWorker.onmessage=function(ev){var job=skyWorkerJobs.get(ev.data.id);if(!job)return;skyWorkerJobs.delete(ev.data.id);clearTimeout(job.timer);if(ev.data.error)job.reject(Error(ev.data.error));else job.resolve(ev.data.result);};
          skyWorker.onerror=function(){reset(Error('sky worker failed'));};
        }catch(e){skyWorkerUnavailable=true;reject(e);return;}
      }
      var id=++skyWorkerId,timer=setTimeout(function(){reset(Error('sky worker timeout'));},25000);
      skyWorkerJobs.set(id,{resolve:resolve,reject:reject,timer:timer});
      skyWorker.postMessage({id:id,type:type,stamp:stamp,item:item});
    });
  }

  function lonAt(p, ms) {
    var a=window.Astro;
    if(!nativeSkySearch()||!a?.lonOf||!a?.jdFromMs||!a?.deltaT||!a?.yearOf) return bodies(ms)[p].lon;
    var jd=a.jdFromMs(ms);
    return wrap(a.lonOf(p,jd+a.deltaT(a.yearOf(jd))/86400));
  }
  function retroAt(p, ms) {
    var a=window.Astro;
    if(!nativeSkySearch()||!a?.lonOf||!a?.jdFromMs||!a?.deltaT||!a?.yearOf) return bodies(ms)[p].retro;
    if(['mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'].indexOf(p)<0)return false;
    var jd=a.jdFromMs(ms),jde=jd+a.deltaT(a.yearOf(jd))/86400;
    return wrap(a.lonOf(p,jde+.5)-a.lonOf(p,jde-.5)+180)-180<0;
  }
  function durOf(p, ms, key) {
    var st = { moon: 3, sun: 12, mercury: 12, venus: 24, mars: 24, jupiter: 72, saturn: 168 }[p], mx = { moon: 40, sun: 70, mercury: 80, venus: 70, mars: 80, jupiter: 150, saturn: 160 }[p];
    if (!st) return null;
    var cur = sgn(lonAt(p,ms) + (key || 0));
    var w = T().windowOf(function (t) { return sgn(lonAt(p,t) + (key || 0)) === cur; }, ms, st * 36e5, mx);
    return w;
  }
  function elong(ms) { return wrap(lonAt("moon",ms) - lonAt("sun",ms)); }
  function nextPhase(ms, target) {
    var t = ms, e0 = wrap(elong(ms) - target), i;
    for (i = 1; i < 130; i++) { var tt = ms + i * 6 * 36e5, e1 = wrap(elong(tt) - target); if (e1 < e0 && e0 - e1 > 100 || (e0 > 300 && e1 < 60)) return tt; e0 = e1; }
    return null;
  }
  function build(at) {
    var ms = Number.isFinite(at) ? at : nowMs(), b = bodies(ms), items = [], e = elong(ms), i;
    ORDER.forEach(function (p) {
      var o = b[p]; if (!o) return; var s = sgn(o.lon), deg = Math.floor(wrap(o.lon) % 30), w = null;
      try { w = durOf(p, ms); } catch (x) { }
      var sub = p === 'moon' ? phaseName(e) : ('عند ' + deg + '° من البرج');
      var line = w ? ('يغادر البرج تقريبًا ' + fdate(w[1] + 36e5)) : (SLOW[p] && !w ? 'عبور بطيء يمتد سنوات' : '');
      if (p === 'moon' && w) line = 'يغادر البرج ' + fdate(w[1] + 36e5);
      items.push({ id: 'w-' + p, kind: SLOW[p] ? 'slow' : 'now', school: 'غربي', p: p, s: s, retro: !!o.retro, e: p === 'moon' ? e : null, title: PN[p] + ' في ' + SG[s], sub: sub, line: o.retro ? ('متراجع ℞ · ' + line) : line, bg: IMG + BG[p] + '.jpg', win: w });
    });
    try {
      T().active(ms, nativeSkySearch() ? function(id){return /^tr-ecl-/.test(id);} : undefined).filter(function (a) { return /^tr-ecl-/.test(a.id); }).forEach(function (a) {
        var em = /-(\d+)$/.exec(a.id);
        items.push({ id: 'ecl-' + a.id, kind: 'now', school: 'غربي', p: 'eclipse', s: em ? +em[1] : sgn(b.sun.lon), title: a.title, sub: 'حدث فلكي', line: a.tag, bg: IMG + BG.eclipse + '.jpg', ecl: a });
      });
    } catch (x) { }
    var ay = ayan(ms);
    ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'].forEach(function (p) {
      var o = b[p]; if (!o) return; var s = sgn(o.lon - ay), w = null;
      try { w = durOf(p, ms, -ay); } catch (x) { }
      items.push({ id: 'v-' + p, kind: 'vedic', school: 'فيدي', p: p, s: s, retro: !!o.retro, e: p === 'moon' ? e : null, title: PN[p] + ' في ' + SG[s], sub: 'الحساب النجمي · غربيًا في ' + SG[sgn(o.lon)], line: w ? ('يغادر البرج النجمي تقريبًا ' + fdate(w[1] + 36e5)) : '', bg: IMG + 'tr-spare-' + VBG[p] + '.jpg', vedic: true, ay: ay });
    });
    ORDER.slice(1).forEach(function (p) { if (b[p] && b[p].retro && p !== 'sun') items.push({ id: 'r-' + p, kind: 'retro', school: 'غربي', p: p, s: sgn(b[p].lon), retro: true, title: PN[p] + ' متراجع', sub: 'في ' + SG[sgn(b[p].lon)], line: 'تراجع ظاهري', bg: IMG + BG[p] + '.jpg' }); });
    var ps = ORDER.slice(1), before = bodies(ms - 300000), after = bodies(ms + 300000);
    function distance(snapshot,p,q) {
      var delta = wrap(snapshot[p].lon - snapshot[q].lon);
      return Math.min(delta,360-delta);
    }
    for (i = 0; i < ps.length; i++) for (var j = i + 1; j < ps.length; j++) {
      var A = b[ps[i]], B = b[ps[j]]; if (!A || !B) continue;
      var d = Math.abs(wrap(A.lon - B.lon)); if (d > 180) d = 360 - d;
      for (var k in ASPA) {
        var orbv = Math.abs(d - ASPA[k]);
        if (orbv <= 5) {
          // Read the direction around the selected moment, not the remaining orb tomorrow.
          var startOrb = Math.abs(distance(before,ps[i],ps[j]) - ASPA[k]);
          var endOrb = Math.abs(distance(after,ps[i],ps[j]) - ASPA[k]);
          var app = endOrb < startOrb;
          items.push({ id: 'a-' + ps[i] + '-' + ps[j] + '-' + k, kind: 'aspect', school: 'غربي', p: ps[i], q: ps[j], sA: sgn(A.lon), sB: sgn(B.lon), asp: k, orb: orbv, app: app, title: PN[ps[i]] + ' ' + ASPN[k] + ' ' + PN[ps[j]], sub: orbv.toFixed(1) + ' درجة عن الدقة، ' + (app ? 'يقترب منها' : 'يبتعد عنها'), line: 'زاوية ' + ASPN[k], bg: IMG + 'tr-spare-' + ABG[k] + '.jpg' });
        }
      }
    }
    items.sort(function (x, y) { return (x.kind === 'aspect' && y.kind === 'aspect') ? x.orb - y.orb : 0; });
    var nn = nextPhase(ms, 0), nf = nextPhase(ms, 180);
    items.push({ id: 'ph-cur', kind: 'phase', school: 'غربي', p: 'moon', s: sgn(b.moon.lon), e: e, title: 'القمر الآن: ' + phaseName(e), sub: 'طور القمر', line: 'يضيء ' + Math.round((1 - Math.cos(e * Math.PI / 180)) / 2 * 100) + '٪', bg: IMG + 'tr-spare-' + PBG.cur + '.jpg', ph: 'cur' });
    if (nn) items.push({ id: 'ph-nn', kind: 'phase', school: 'غربي', p: 'sun', s: sgn(bodies(nn).sun.lon), e: 0, title: 'القمر الجديد القادم', sub: 'تقريبًا ' + fdate(nn), line: 'بداية دورة', bg: IMG + 'tr-spare-' + PBG.nnew + '.jpg', ph: 'nnew', at: nn });
    if (nf) items.push({ id: 'ph-nf', kind: 'phase', school: 'غربي', p: 'moon', s: sgn(bodies(nf).moon.lon), e: 180, title: 'البدر القادم', sub: 'تقريبًا ' + fdate(nf), line: 'ذروة الدورة', bg: IMG + 'tr-spare-' + PBG.nfull + '.jpg', ph: 'nfull', at: nf });
    return items;
  }

  /* ---- النصوص ---- */
  function ensure() {
    var jobs = [];
    function inj(src) { return new Promise(function (res) { var s = document.createElement('script'); s.src = src; s.onload = function () { res(); }; s.onerror = function () { res(); }; document.head.appendChild(s); }); }
    if (!window.AqSignReads) { var m = document.querySelector('meta[name="aq-lazy"][content*="sky-sign-reads"]'); jobs.push(inj(m ? m.getAttribute('content') : 'assets/js/sky-sign-reads.js')); }
    if (!window.AqMoonSigns) jobs.push(inj('assets/js/sky-moon-signs.js'));
    if (!window.AqIngress) jobs.push(inj('assets/js/sky-ingress.js'));
    return Promise.all(jobs);
  }
  function signRead(p, s) {
    if (p === 'moon' && window.AqMoonSigns && window.AqMoonSigns[s]) return window.AqMoonSigns[s].t;
    return window.AqSignReads && window.AqSignReads[p] && window.AqSignReads[p][s] || '';
  }
  function closing(p) { return CLOSE[Math.max(0, ORDER.indexOf(p)) % 3]; }
  function text(it, extended, at) {
    var m = [], ms = Number.isFinite(at) ? at : nowMs();
    if (it.ecl) return [it.ecl.lead].concat(it.ecl.more || []);
    if (it.kind === 'aspect') {
      m.push('يلتقي ' + PN[it.p] + ' (' + THEME[it.p] + ') مع ' + PN[it.q] + ' (' + THEME[it.q] + ') بزاوية ' + ASPN[it.asp] + ' الآن، والفرق عن الدقة نحو ' + it.orb.toFixed(1) + ' درجة، وهو ' + (it.app ? 'يقترب منها' : 'يبتعد عنها') + '.');
      m.push('# ما نوع هذه الزاوية'); m.push(ASPT[it.asp]);
      m.push('# ما قد تلاحظه'); m.push('الموضوعان اللذان يجمعهما هذا العبور هما ' + THEME[it.p] + ' من جهة، و' + THEME[it.q] + ' من جهة أخرى. قد تلاحظ أن أمرًا من الأول يلتقي بأمر من الثاني في حياتك اليومية، وأن الطريقة التي يتعاونان بها أو يتجاذبان هي ما تحمله ' + ASPN[it.asp] + '.');
      if (extended && !it.vedic && window.AqAspLib) {
        var order = ['sun', 'moon'].concat(ORDER.slice(2));
        var pair = [it.p, it.q].sort(function (a,b) { return order.indexOf(a) - order.indexOf(b); }).join('|') + '|' + (it.asp === 'sextile' ? 'sext' : it.asp);
        var original = window.AqAspLib.get(pair);
        if (original) {
          (Array.isArray(original.t) ? original.t : []).forEach(function (p) { if (typeof p === 'string' && p.trim()) m.push(p); });
          if (typeof original.q === 'string' && original.q.trim()) m.push(original.q);
        }
      }
      m.push(closing(it.p)); return m;
    }
    if (it.kind === 'phase') {
      var e = it.e;
      if (it.ph === 'cur') { m.push('القمر الآن في طور ' + phaseName(e) + '، ويضيء نحو ' + Math.round((1 - Math.cos(e * Math.PI / 180)) / 2 * 100) + '٪ من قرصه المرئي.'); m.push('# ماذا يعني هذا الطور'); m.push(e < 90 || e > 270 ? 'حين يكون القمر في نصفه المظلم تميل الطاقة إلى الداخل: بدايات صغيرة وبذور وأفكار لم تُقل بعد. قد تلاحظ أنك أكثر ميلًا إلى الهدوء منك إلى الظهور.' : 'حين يكون القمر في نصفه المضيء تميل الطاقة إلى الخارج: يظهر ما بُذر ويطلب أن يُرى ويُحسم. قد تلاحظ أن المشاعر أوضح، وأن الناس أقرب إلى المواجهة منهم إلى الصمت.'); }
      else if (it.ph === 'nnew') { m.push('القمر الجديد القادم تقريبًا يوم ' + fdate(it.at) + '. هو لحظة تلتقي فيها الشمس والقمر في نقطة واحدة، فيبدأ فصل جديد صغير.'); m.push('# ما قد تلاحظه'); m.push('قبل القمر الجديد بيومين يميل الناس إلى الانطفاء والهدوء، وبعده بقليل تعود الرغبة في أن يبدأوا شيئًا. هذا وقت يناسب أن تسأل ماذا أريد أن أزرع، دون أن تلزم نفسك بجواب كبير.'); }
      else { m.push('البدر القادم تقريبًا يوم ' + fdate(it.at) + '. هو لحظة تقف فيها الشمس والقمر على طرفي السماء، فيظهر ما كان مختبئًا.'); m.push('# ما قد تلاحظه'); m.push('حول البدر تشتد المشاعر وتصير الأمور أوضح وأعلى صوتًا، وقد ينام الناس أقل ويتأثر مزاجهم. من الحكمة ألا تتخذ قرارًا نهائيًا في ذروة الانفعال، بل أن تلاحظ ما يظهر وتتركه يهدأ.'); }
      m.push(closing('moon')); return m;
    }
    var p = it.p, s = it.s;
    if (it.kind === 'retro') {
      m.push(PN[p] + ' في برج ' + SG[s] + ' يبدو الآن كأنه يعود إلى الخلف في السماء.');
      m.push('# ما هو التراجع الظاهري'); m.push('التراجع ليس توقفًا حقيقيًا للكوكب، بل تأثير بصري يحدث لأن الأرض تتجاوزه في مدارها. في الرمز الفلكي يُقرأ كوقت للمراجعة والعودة بدل البدء.');
      m.push('# ما قد تلاحظه'); m.push(RETRO[p].replace(/^و/, ''));
      m.push('# ' + 'الموضوع الذي يمسه'); m.push(PN[p] + ' يتعلق بـ' + THEME[p] + '، فهو الموضوع الذي قد تعود إليه في هذه الفترة.');
      if (extended) {
        var position = signRead(p, s);
        if (position) { m.push('# ما قد تلاحظه في برج ' + SG[s]); m.push(position); }
        var originalRetro = window.AqReadings && window.AqReadings.RT && window.AqReadings.RT[p];
        if (typeof originalRetro === 'string' && originalRetro.trim() && !m.includes(originalRetro)) m.push(originalRetro);
      }
      m.push(closing(p)); return m;
    }
    var sr = signRead(p, s), nm = it.vedic ? 'الحساب الفيدي (النجمي) يقيس الأبراج على النجوم الثابتة، فيتأخر الموضع نحو ' + Math.round(it.ay) + ' درجة عن الحساب الغربي. لذلك ' + PN[p] + ' الآن في برج ' + SG[s] + ' في الحساب الفيدي، بينما هو في برج ' + SG[sgn(bodies(ms)[p].lon)] + ' في الحساب الغربي. القراءتان لا تتعارضان، فكل مدرسة تنظر من زاوية.' : null;
    if (nm) m.push(nm);
    m.push(INTRO[p].replace('{s}', SG[s]));
    if (sr) { m.push('# ما قد تلاحظه'); m.push(sr); }
    var o = bodies(ms)[p];
    m.push('# أين ' + PN[p] + ' الآن؟'); m.push('يقع ' + PN[p] + ' عند ' + Math.floor(wrap(o.lon - (it.vedic ? it.ay : 0)) % 30) + ' درجة من برج ' + SG[s] + (it.win ? '، ويغادره تقريبًا ' + fdate(it.win[1] + 36e5) + '.' : '.'));
    if (o.retro && RETRO[p]) { m.push('# تراجع ظاهري'); m.push(RETRO[p]); }
    if (!it.vedic && !o.retro && window.AqIngress && window.AqIngress[p] && it.win) {
      var ni = (s + 1) % 12, tx = window.AqIngress[p][ni]; if (tx) { m.push('# بعد ذلك'); m.push(tx.replace('{d}', fdate(it.win[1] + 36e5))); }
    }
    m.push(closing(p)); return m;
  }

  /* ---- الواجهة ---- */
  var ITEMS = [], HOME = null, PAGE = null, SHEET = null, pushed = 0, ign = 0;
  function cons(sg, pl) {
    if (!window.AqConsFig || !window.AqConstData || sg == null || sg < 0) return '<span class="nt-nocons"></span>';
    return window.AqConsFig(sg, pl || null, '');
  }
  function visual(it, size) {
    var h = '';
    if (it.kind === 'aspect') h = cons(it.sA, it.p) + '<i class="nt-asp">' + ({ conj: '☌', sextile: '⚹', square: '□', trine: '△', opp: '☍' }[it.asp]) + '</i>' + cons(it.sB, it.q);
    else h = cons(it.s, it.p === 'eclipse' ? null : it.p);
    return '<span class="nt-cons' + (it.kind === 'aspect' ? ' nt-two' : '') + '">' + h + '</span>';
  }
  function skyURL(q) {
    q.set('view','transits');
    return '/live-sky/transits/?' + q.toString() + '#sky';
  }
  function pageURL(id, school, at) {
    var q=new URLSearchParams({at:String(Math.round(Number.isFinite(at) ? at : nowMs()))});
    if(id) q.set('t',id);
    if(school) q.set('school',school);
    return skyURL(q);
  }
  var orbitNumber = new Intl.NumberFormat('ar-EG',{maximumFractionDigits:2,minimumFractionDigits:0});
  function compactTransitPreview(value, limit) {
    var clean=String(value||'').trim().replace(/\s+/g,' ');
    var first=clean.match(/^.*?[.!؟](?=\s|$)/u);
    if(first&&first[0].length<=limit)return first[0];
    if(clean.length<=limit)return clean;
    return clean.slice(0,limit+1).replace(/\s+\S*$/u,'').replace(/[،؛:]+$/u,'')+'…';
  }
  function homeCard(it, school, at) {
    var skyLink=typeof school==='string', href=pageURL(it.id,skyLink?school:undefined,at), isAspect=it.kind==='aspect', isRetro=it.kind==='retro', isPhase=it.kind==='phase';
    var isSkyRetro=skyLink && !Number.isFinite(at) && it.retro && !isAspect && !isPhase && !isRetro;
    var degree=isAspect?ASPA[it.asp]:null;
    var status=isAspect?ASPN[it.asp]:isRetro?'تراجع جارٍ':isSkyRetro?'متراجع ℞':isPhase?'طور القمر':it.p==='moon'?'عبور القمر':it.ecl?'حدث فلكي':it.vedic?'عبور نجمي':'عبور حالي';
    var mode=isAspect?(['square','opp'].includes(it.asp)?'ruby':it.asp==='conj'?'gold':'jade'):
      isRetro||isSkyRetro?'ruby':it.vedic?'plum':it.p==='moon'?'lunar':'gold';
    var facts=isAspect ? [orbitNumber.format(degree)+'°', (it.orb<.01?'أقل من ٠٫٠١°':orbitNumber.format(it.orb)+'°')+' عن الدقة · '+(it.app?'تقترب':'تبتعد')] : [it.sub,it.line];
    var preview=isPhase?'':it.ecl?it.ecl.lead:isAspect?ASPT[it.asp]:isRetro?('في برج '+SG[it.s]+'. '+(RETRO[it.p]||'').replace(/^و/,'')):
      (signRead(it.p,it.s)||(INTRO[it.p]||'').replace('{s}',SG[it.s]));
    var points=isAspect?[[it.sA,it.p],[it.sB,it.q]]:[[it.s,it.p]];
    var art=typeof window.AqHomeTransitArt==='function' && window.AqHomeTransitArt(points,degree,it.p==='moon'&&it.e!=null?phaseName(it.e):'');
    var compact=skyLink&&Number.isFinite(at);
    if(compact)preview=compactTransitPreview(isRetro&&RETRO[it.p]?RETRO[it.p].replace(/^و/,''):preview,116);
    var cta=compact?'تعمّق في القراءة':isAspect?'تعمّق في الزاوية':isRetro?'تعمّق في التراجع':(it.ecl||isPhase)?'تعمّق في القراءة':'تعمّق في العبور';
    var arrow=skyLink && !Number.isFinite(at) ?
      '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M15.5 10h-11m4.5-4.5L4.5 10 9 14.5"/></svg>' : '←';
    var factsMarkup='<span class="nt-ed-facts'+(compact?' nt-ed-brief-facts':'')+'">'+facts.filter(Boolean).map(function(f){return '<span>'+esc(f)+'</span>';}).join('')+'</span>';
    return '<a class="nt-card nt-editorial nt-ed-'+mode+'" href="'+esc(href)+'"'+(skyLink?' aria-haspopup="dialog"':'')+' data-id="'+esc(it.id)+'" data-kind="'+esc(it.kind)+'">'+
      '<span class="nt-ed-heading"><strong>'+esc(it.title)+'</strong><span class="nt-ed-tags"><b>'+esc(status)+'</b><i>'+esc(it.school)+'</i></span></span>'+
      (compact?factsMarkup:'')+'<span class="nt-ed-copy">'+(compact?'':factsMarkup)+
      (preview?'<span class="nt-ed-preview">'+esc(preview)+'</span>':'')+'</span>'+
      '<span class="nt-vis nt-ed-art" aria-hidden="true">'+(art||visual(it))+'</span>'+
      '<span class="nt-ed-cta">'+cta+' <i aria-hidden="true">'+arrow+'</i></span></a>';
  }
  function card(it) {
    var open = '<a class="nt-card" href="' + esc(pageURL(it.id)) + '" data-id="' + esc(it.id) + '" data-kind="' + esc(it.kind) + '"';
    var status = it.kind === 'aspect' ? ASPN[it.asp] : it.kind === 'phase' ? 'طور القمر' : it.kind === 'retro' ? 'تراجع جارٍ' : 'الآن';
    var sub = it.kind !== 'aspect' ? it.sub : (it.orb < .01 ? 'أقل من ٠٫٠١°' : orbitNumber.format(it.orb) + '°') + ' عن الدقة · ' + (it.app ? 'تقترب' : 'تبتعد');
    var line = it.kind === 'aspect' ? 'الزاوية الدقيقة: ' + orbitNumber.format(ASPA[it.asp]) + '°' : it.kind === 'retro' ? 'الحركة الظاهرية إلى الخلف' : it.line;
    var shut = '</a>';
    return open + ' style="--bg:url(' + esc(it.bg) + ')"><span class="nt-sh"></span>' +
      '<span class="nt-tx"><span class="nt-tags"><b>' + esc(status) + '</b><i class="' + (it.school === 'فيدي' ? 'nt-v' : 'nt-w') + '">' + it.school + '</i></span>' +
      '<strong>' + esc(it.title) + '</strong><em>' + esc(sub) + '</em>' + (line ? '<small>' + esc(line) + '</small>' : '') + '<span class="nt-more">عرض المزيد<i>←</i></span></span>' +
      '<span class="nt-vis">' + visual(it) + '</span>' + shut;
  }
  var HOME_SCHOOLS = {
    western:'العبورات والزوايا الفلكية العامة الغربية',
    vedic:'العبورات والزوايا الفلكية العامة الفيدية'
  };
  function homeSchoolItems(items, school) {
    if(school==='vedic')return items.filter(function(it){return it.kind==='vedic';});
    var groups = [['w-moon'],['aspect'],['retro'],['now','slow']];
    return groups.flatMap(function (group,i) {
      return items.filter(function (it) {
        return it.school==='غربي' && (i===0 ? group.includes(it.id) : it.id!=='w-moon' && group.includes(it.kind));
      });
    });
  }
  function generalBoard(items, at, selected) {
    return Object.keys(HOME_SCHOOLS).filter(function(school){return !selected||school===selected;}).map(function(school){
      var group=homeSchoolItems(items,school);
      if(!group.length)return '';
      var headingId='aq-general-school-'+school;
      return '<section class="nt-home-school" data-nt-home-school="'+school+'" aria-labelledby="'+headingId+'">'+
        '<header class="aq-general-school-head"><h2 id="'+headingId+'">'+HOME_SCHOOLS[school]+'</h2>'+
        '<a class="aq-general-school-all" href="'+esc(selected !== undefined && parsedDate(new URLSearchParams(location.search))!=null ? pageURL(null,school,at) : skyURL(new URLSearchParams({school:school})))+'" aria-label="عرض كل '+HOME_SCHOOLS[school]+' في صفحة السماء">عرض الكل</a></header>'+
        '<div class="nt-track" tabindex="0" role="group" aria-label="بطاقات العبورات">'+
        group.map(function(it){return homeCard(it,school,at);}).join('')+'</div></section>';
    }).join('');
  }
  function renderHome(items, at) { HOME.innerHTML=generalBoard(items,at); }
  function pushH() { try { history.pushState({ nt: 1 }, ''); pushed++; } catch (e) { } }
  function closeTop() {
    if (SHEET) { var s = SHEET; SHEET = null; s.classList.add('nt-out'); setTimeout(function () { s.remove(); }, 220); }
    else if (PAGE) { var p = PAGE; PAGE = null; p.classList.add('nt-out'); setTimeout(function () { p.remove(); document.documentElement.classList.remove('nt-lock'); }, 220); }
  }
  function closeBtn() { if (pushed > 0) { ign++; pushed--; try { history.back(); } catch (e) { ign--; } } closeTop(); }
  window.addEventListener('popstate', function () { if (ign > 0) { ign--; return; } if (SHEET || PAGE) { pushed = Math.max(0, pushed - 1); closeTop(); } });
  var SEC = [['now', 'العبورات التي تحدث الآن'], ['slow', 'العبورات البطيئة'], ['vedic', 'العبورات الفيدية (النجمية)'], ['retro', 'التراجعات'], ['aspect', 'الزوايا بين الكواكب'], ['phase', 'أطوار القمر']];
  var FIL = 'all';
  function pageBody() {
    var h = '';
    SEC.forEach(function (sc) {
      var l = ITEMS.filter(function (i) { return i.kind === sc[0] && (FIL === 'all' || i.school === FIL); });
      if (!l.length) return;
      if (sc[0] === 'aspect') {
        var T2 = { conj: 'الاقترانات', trine: 'التثليثات', sextile: 'التسديسات', square: 'التربيعات', opp: 'المقابلات' };
        h += '<h3 class="nt-sec">' + sc[1] + '</h3>';
        ['conj', 'trine', 'sextile', 'square', 'opp'].forEach(function (k) { var ll = l.filter(function (i) { return i.asp === k; }); if (ll.length) h += '<h4 class="nt-sub">' + T2[k] + '</h4><div class="nt-list">' + ll.map(card).join('') + '</div>'; });
      } else h += '<h3 class="nt-sec">' + sc[1] + '</h3><div class="nt-list">' + l.map(card).join('') + '</div>';
    });
    if (!h) h = '<p class="nt-empty">لا شيء في هذا القسم الآن.</p>';
    return h;
  }
  function openPage() {
    if (PAGE) return; var el = document.createElement('div'); el.id = 'nowtr-page'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="nt-pg"><div class="nt-bar"><button type="button" class="nt-x" data-close aria-label="رجوع"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><h2>العبورات الآن</h2></div><div class="nt-chips"><button type="button" data-f="all" class="on">الكل</button><button type="button" data-f="غربي">غربي</button><button type="button" data-f="فيدي">فيدي</button></div><div class="nt-body"></div></div>';
    document.body.appendChild(el); PAGE = el; document.documentElement.classList.add('nt-lock'); pushH();
    var body = el.querySelector('.nt-body'); FIL = 'all'; body.innerHTML = pageBody();
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) return closeBtn();
      var f = e.target.closest('[data-f]'); if (f) { FIL = f.dataset.f; [].forEach.call(el.querySelectorAll('[data-f]'), function (b) { b.classList.toggle('on', b === f); }); body.innerHTML = pageBody(); return; }
      var c = e.target.closest('.nt-card'); if (c) { cardTap(e, c); return; }
    });
  }
  /* عداد المدة: بداية ونهاية ومتبقٍ، محسوب من المحرك */
  var STEP = { moon: [36e5, 100], sun: [432e5, 100], mercury: [432e5, 200], venus: [864e5, 300], mars: [864e5, 300], jupiter: [1728e5, 400], saturn: [2592e5, 500], uranus: [432e6, 800], neptune: [864e6, 800], pluto: [1296e6, 800] };
  var RSTEP = { mercury: [432e5, 120], venus: [864e5, 80], mars: [1728e5, 80], jupiter: [2592e5, 80], saturn: [2592e5, 80], uranus: [432e6, 80], neptune: [432e6, 80], pluto: [432e6, 80] };
  function edge(pred, ms, dir, step, max) {
    var t = ms, i = 0;
    while (i < max && pred(t + dir * step)) { t += dir * step; i++; }
    if (i >= max) return { t: t, open: true };
    var lo = t, hi = t + dir * step;
    while (Math.abs(hi - lo) > 30000) { var mid = (lo + hi) / 2; if (pred(mid)) lo = mid; else hi = mid; }
    return { t: Math.round((lo + hi) / 2), open: false };
  }
  function win(pred, ms, st, mx) { var a = edge(pred, ms, -1, st, mx), b = edge(pred, ms, 1, st, mx); return { s: a.t, e: b.t, so: a.open, eo: b.open }; }
  function sd(x) { x = wrap(x + 180) - 180; return x; }
  function aspDiff(t, a, b, k) { return sd(lonAt(a,t) - lonAt(b,t) - k); }
  function exacts(a, b, ang, s, e, st) {
    var out = [], tgt = ang === 0 || ang === 180 ? [ang] : [ang, -ang], n = Math.min(4000, Math.ceil((e - s) / st));
    tgt.forEach(function (k) {
      var pt = s, pv = aspDiff(pt, a, b, k);
      for (var i = 1; i <= n + 1; i++) {
        var tt = Math.min(e, s + i * st), v = aspDiff(tt, a, b, k);
        if (Math.abs(pv) < 90 && Math.abs(v) < 90 && ((pv <= 0 && v > 0) || (pv >= 0 && v < 0))) {
          var lo = pt, hi = tt, fl = aspDiff(lo, a, b, k);
          while (hi - lo > 30000) { var m = (lo + hi) / 2, fm = aspDiff(m, a, b, k); if ((fl <= 0) === (fm <= 0)) { lo = m; fl = fm; } else hi = m; }
          out.push(Math.round((lo + hi) / 2));
        }
        pt = tt; pv = v; if (tt >= e) break;
      }
    });
    return out.sort(function (x, y) { return x - y; });
  }
  function cg(target, t) { return sd(elong(t) - target); }
  function cross(target, ms, dir) {
    var st = 6 * 36e5, a = ms, ga = cg(target, a), i, b, gb;
    for (i = 0; i < 140; i++) {
      b = a + dir * st; gb = cg(target, b);
      var lo = dir > 0 ? a : b, hi = dir > 0 ? b : a, glo = dir > 0 ? ga : gb, ghi = dir > 0 ? gb : ga;
      if (glo < 0 && ghi >= 0 && ghi < 90 && glo > -90) {
        while (hi - lo > 30000) { var m = (lo + hi) / 2; if (cg(target, m) < 0) lo = m; else hi = m; }
        return Math.round((lo + hi) / 2);
      }
      a = b; ga = gb;
    }
    return null;
  }
  function crossPrev(target, ms) { return cross(target, ms, -1); }
  function crossNext(target, ms) { return cross(target, ms, 1); }
  function meters(it) {
    var ms = nowMs(), out = [], p = it.p, st;
    function retroM(pl) {
      var r = RSTEP[pl]; if (!r || !retroAt(pl,ms)) return;
      var w = win(function (t) { return retroAt(pl,t); }, ms, r[0], r[1]);
      out.push({ lab: PN[pl] + ' متراجع ظاهريًا', a: 'بدأ التراجع', b: 'يعود مباشرًا', w: w });
    }
    if (it.id.charAt(0) === 'w' || it.id.charAt(0) === 'v') {
      st = STEP[p]; var key = it.vedic ? 1 : 0;
      var cur = it.s, f = function (t) { return sgn(lonAt(p,t) - (key ? ayan(t) : 0)) === cur; };
      var w = win(f, ms, st[0], st[1]);
      out.push({ lab: 'مدة بقاء ' + PN[p] + ' في برج ' + SG[cur] + (key ? ' (النجمي)' : ''), a: 'دخل البرج', b: 'يغادر البرج', w: w });
      retroM(p);
    } else if (it.id.charAt(0) === 'r') {
      retroM(p);
    } else if (it.kind === 'aspect') {
      var q = it.q, A = ASPA[it.asp], sa = STEP[p][0], sb = STEP[q][0], s2 = Math.min(sa, sb);
      if (s2 > 864e5 * 1.5) s2 = Math.max(432e5, s2 / 2);
      var mx = 2400, g = function (t) { var d = Math.abs(wrap(lonAt(p,t) - lonAt(q,t))); if (d > 180) d = 360 - d; return Math.abs(d - A) <= 5; };
      var w2 = win(g, ms, s2, mx);
      var ex = exacts(p, q, A, w2.s, w2.e, s2);
      out.push({ lab: PN[p] + ' ' + ASPN[it.asp] + ' ' + PN[q] + ' (ضمن ٥ درجات)', a: 'دخلت المدار', b: 'تخرج من المدار', w: w2, ex: ex });
    } else if (it.kind === 'phase') {
      if (it.ph === 'cur') {
        var nm = phaseName(elong(ms));
        var w3 = win(function (t) { return phaseName(elong(t)) === nm; }, ms, 3 * 36e5, 200);
        out.push({ lab: 'مدة طور ' + nm, a: 'بدأ الطور', b: 'ينتهي الطور', w: w3 });
      } else {
        var tg = it.ph === 'nnew' ? 0 : 180, nx = crossNext(tg, ms), pv = crossPrev(tg === 0 ? 180 : 0, ms);
        if (nx && pv) out.push({ lab: it.ph === 'nnew' ? 'من البدر الأخير إلى القمر الجديد' : 'من القمر الجديد الأخير إلى البدر', a: it.ph === 'nnew' ? 'آخر بدر' : 'آخر قمر جديد', b: it.ph === 'nnew' ? 'القمر الجديد' : 'البدر', w: { s: pv, e: nx }, ex: [] , endExact: true });
      }
    } else if (it.ecl) {
      var off = /solar/.test(it.ecl.id) ? 0 : 180, A2 = window.Astronomy, pk = null;
      try { var ee = off === 0 ? A2.SearchGlobalSolarEclipse(new Date(ms - 6 * 864e5)) : A2.SearchLunarEclipse(new Date(ms - 6 * 864e5)); pk = ee.peak.date.getTime(); } catch (x) { }
      var w4 = win(function (t) { return T().eclAt ? T().eclAt(t, off) : false; }, ms, 36e5, 120);
      out.push({ lab: it.title + ': نافذة التأثير', a: 'تبدأ النافذة', b: 'تنتهي النافذة', w: w4, ex: pk ? [pk] : [], exLab: off === 0 ? 'ذروة الكسوف' : 'ذروة الخسوف' });
    }
    return out;
  }
  var UN = { h: ['ساعة', 'ساعتان', 'ساعات', 'ساعة'], d: ['يوم', 'يومان', 'أيام', 'يومًا'], m: ['شهر', 'شهران', 'أشهر', 'شهرًا'], y: ['سنة', 'سنتان', 'سنوات', 'سنة'], n: ['دقيقة', 'دقيقتان', 'دقائق', 'دقيقة'] };
  function plu(n, u) { var w = UN[u]; return n === 1 ? w[0] : n === 2 ? w[1] : (n.toLocaleString('ar-EG') + ' ' + (n <= 10 ? w[2] : w[3])); }
  function fdur(ms) {
    var m = Math.max(0, ms) / 6e4, h = m / 60, d = h / 24;
    if (m < 60) return plu(Math.max(1, Math.round(m)), 'n');
    if (h < 48) return plu(Math.round(h), 'h');
    if (d < 60) return plu(Math.round(d), 'd');
    if (d < 730) { var mo = Math.round(d / 30.44); return plu(mo, 'm'); }
    var y = Math.floor(d / 365.25), r = Math.round((d - y * 365.25) / 30.44); if (r === 12) { y++; r = 0; }
    return plu(y, 'y') + (r ? ' و' + plu(r, 'm') : '');
  }
  function fwhen(ms, tm) {
    var d = new Date(ms), zone = pickedSkyMoment()?.zone, o = {timeZone:zone, day: 'numeric', month: 'long' }; if (Math.abs(ms - nowMs()) > 270 * 864e5 || d.getFullYear() !== new Date(nowMs()).getFullYear()) o.year = 'numeric';
    var s = d.toLocaleDateString('ar-EG', o); if (tm) s += '، ' + d.toLocaleTimeString('ar-EG', {timeZone:zone, hour: 'numeric', minute: '2-digit' });
    return s;
  }
  function meterHTML(l) {
    var now = nowMs(), w = l.w, len = (w.e - w.s), tm = len < 6 * 864e5, pc = Math.max(0, Math.min(100, (now - w.s) / len * 100));
    var A = w.so ? 'قبل أكثر من ' + fdur(now - w.s) : fwhen(w.s, tm), B = w.eo ? 'بعد أكثر من ' + fdur(w.e - now) : fwhen(w.e, tm || l.endExact);
    var tot = (w.so || w.eo) ? (w.so && w.eo ? 'مدة تفوق ' + fdur(len) : 'مدة تفوق ' + fdur(len)) : 'المدة الكلية ' + fdur(len);
    var mid = now < w.e ? 'مضى ' + fdur(now - w.s) + ' · باقي ' + fdur(w.e - now) : 'انتهى';
    var h = '<div class="nt-m"><div class="nt-ml">' + esc(l.lab) + '</div><div class="nt-bar"><i style="width:' + pc.toFixed(1) + '%"></i><b style="right:' + pc.toFixed(1) + '%"></b></div>' +
      '<div class="nt-me"><div><small>' + esc(l.a) + '</small><strong>' + esc(A) + '</strong></div><div class="nt-mc"><strong>' + esc(mid) + '</strong><small>' + esc(tot) + '</small></div><div><small>' + esc(l.b) + '</small><strong>' + esc(B) + '</strong></div></div>';
    if (l.ex && l.ex.length) h += '<div class="nt-mx"><small>' + esc(l.exLab || 'لحظة الدقة التامة') + '</small>' + (l.ex.length > 6 ? l.ex.filter(function (x) { return x >= now - 40 * 864e5; }).slice(0, 6) : l.ex).map(function (x) { return '<span' + (x < now ? ' class="past"' : '') + '>' + esc(fwhen(x, true)) + '</span>'; }).join('') + '</div>';
    return h + '</div>';
  }

  /* كل كارت عبور يفتح صفحته المستقلة /transits/<planet>-in-<sign>/ (١٢٠ صفحة موجودة) */
  var SGS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
  function trURL(it) {
    if (!it || it.vedic || it.ecl || it.kind === 'aspect' || it.kind === 'phase' || it.kind === 'retro') return null;
    if (!PN[it.p] || it.s == null || it.s < 0 || it.s > 11) return null;
    return '/transits/' + it.p + '-in-' + SGS[it.s] + '/';
  }
  /* الكارت رابط حقيقي للصفحة (للبحث، وللفتح في تبويب جديد، وللضغط المطوّل)،
     لكن اللمس العادي يفتح الورقة داخل نفس الصفحة فورًا بنفس الستايل، بلا تحميل صفحة. */
  function cardTap(e, c) {
    if (!c || !c.dataset.id) return false;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.button != null && e.button !== 0)) return false;
    e.preventDefault();
    openSheet(c.dataset.id);
    return true;
  }
  function openSheet(id) {
    var it = ITEMS.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    if (SHEET) { SHEET.remove(); SHEET = null; } else pushH();
    var el = document.createElement('div'); el.id = 'nowtr-sheet'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.style.setProperty('--bg', 'url(' + it.bg + ')');
    var pool = PAGE ? ITEMS : ITEMS.filter(function (i) { return i.kind === 'now' || i.kind === 'slow'; });
    var ix = pool.indexOf(it), nx = pool[(ix + 1) % pool.length];
    el.innerHTML = '<div class="nt-bg"></div><div class="nt-sin"><button type="button" class="nt-x nt-x2" data-close aria-label="إغلاق"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg></button>' +
      '<div class="nt-top"><div class="nt-big">' + visual(it) + '</div><span class="nt-tg">' + it.school + (it.kind === 'aspect' ? ' · زاوية' : it.kind === 'phase' ? ' · طور القمر' : it.kind === 'retro' ? ' · تراجع' : '') + '</span><div class="nt-orn"><i></i><b>✦</b><i></i></div><h1>' + esc(it.title) + '</h1><p class="nt-ss">' + esc(it.sub) + '</p></div>' +
      '<div class="nt-mtr"></div><div class="nt-pan"><div class="nt-txt"><p class="nt-wait">جارٍ تحميل النص…</p></div></div>' +
      '<div class="nt-foot"><button type="button" data-close class="nt-b1">إغلاق</button><button type="button" class="nt-b2" data-next="' + esc(nx.id) + '">' + esc(nx.title) + '<i>←</i></button></div></div>';
    document.body.appendChild(el); SHEET = el;
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) return closeBtn();
      var n = e.target.closest('[data-next]'); if (n) { openSheet(n.dataset.next); var si = document.querySelector('#nowtr-sheet .nt-sin'); if (si) si.scrollTop = 0; }
    });
    setTimeout(function () { try { var mb = el.querySelector('.nt-mtr'); if (!mb) return; var L = meters(it); mb.innerHTML = L.map(meterHTML).join(''); if (!L.length) mb.remove(); } catch (x) { var m2 = el.querySelector('.nt-mtr'); if (m2) m2.remove(); } }, 30);
    ensure().then(function () {
      var t = el.querySelector('.nt-txt'); if (!t) return;
      var m = text(it), h = '';
      m.forEach(function (x, i) { h += x.charAt(0) === '#' ? '<h4>' + esc(x.slice(2)) + '</h4>' : '<p' + (i === 0 ? ' class="nt-lead"' : '') + '>' + esc(x) + '</p>'; });
      t.innerHTML = h;
    });
  }
  function mount() {
    var rootHome=/^\/(?:index\.html)?$/.test(location.pathname);
    // General readings now belong to Sky; the Home sign forecast stays in place.
    if(rootHome)return true;
    var forecast=rootHome?document.querySelector('#home #dfx'):null;
    var ts=forecast||document.getElementById('dfx-tr');
    if (!ts || !window.Astro || !T() || document.getElementById('nowtr')) return false;
    var at=Date.now(), items=[];
    HOME = document.createElement('section'); HOME.id = 'nowtr'; HOME.setAttribute('aria-label','العبورات الفلكية العامة');
    if(forecast)forecast.after(HOME);
    else ts.parentNode.insertBefore(HOME,ts);
    function finish(value){items=value;HOME.removeAttribute('aria-busy');renderHome(items,at);}
    function fallback(){
      try{finish(build(at));}catch(e){HOME.removeAttribute('aria-busy');HOME.innerHTML='<a href="/live-sky/transits/">عرض العبورات والزوايا الفلكية</a>';}
    }
    // Compute the same transit list outside the UI thread, not during the initial page render.
    if(rootHome&&document.documentElement.hasAttribute('data-aq-home-stable')&&window.Worker){
      HOME.setAttribute('aria-busy','true');
      HOME.innerHTML=Object.keys(HOME_SCHOOLS).map(function(school){return '<section class="nt-home-school"><header class="aq-general-school-head"><h2>'+HOME_SCHOOLS[school]+'</h2><a class="aq-general-school-all" href="/live-sky/transits/?school='+school+'">عرض الكل</a></header><div class="nt-track"><div class="nt-card nt-editorial" role="status" style="display:grid!important;place-items:center;min-height:272px!important;background:#fffdf8!important;color:#632239!important">جارٍ تحميل العبورات…</div></div></section>';}).join('');
      var started=false, observer=null;
      function start(){
        if(started)return;started=true;if(observer)observer.disconnect();
        if(window.AqHomeDemand)window.AqHomeDemand.release('signs');
        at=Date.now();
        try{
          var worker=new Worker('/assets/js/live-sky-compute-worker.js?v=20261222-sky-responsive'),finished=false;
          var timeout=setTimeout(function(){settle(null);},25000);
          function settle(value){if(finished)return;finished=true;clearTimeout(timeout);worker.terminate();if(Array.isArray(value))finish(value);else setTimeout(fallback,0);}
          worker.onmessage=function(e){settle(e.data.result);};worker.onerror=function(){settle(null);};
          worker.postMessage({id:1,type:'list',stamp:at});
        }catch(e){setTimeout(fallback,0);}
      }
      if(window.IntersectionObserver){observer=new IntersectionObserver(function(entries){if(entries.some(function(e){return e.isIntersecting;}))start();},{rootMargin:'500px 0px'});observer.observe(HOME);}
      else start();
    }else{fallback();}
    HOME.addEventListener('click', function (e) {
      var link=e.target.closest('a.nt-card[data-id]');
      if(!link||!HOME.contains(link)||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!window.AqOpenHomeForecastSheet)return;
      var section=link.closest('[data-nt-home-school]');
      if(!section)return;
      var pool=homeSchoolItems(items,section.dataset.ntHomeSchool);
      var index=pool.findIndex(function(it){return it.id===link.dataset.id;});
      if(index<0||!Number.isFinite(at))return;
      function makeTransitReading(i){
        var it=pool[i], next=(i+1)%pool.length;
        var model={event:true,kicker:'عقيق أسترو · العبورات الفلكية العامة',title:it.title,
          label:new Intl.DateTimeFormat('ar-EG',{dateStyle:'long'}).format(new Date(at))+' · '+it.school,
          load:function(){
            var ready=window.AqHomeDemand?window.AqHomeDemand.release('signs'):Promise.resolve();
            return ready.then(ensure).then(function(){
              var lines=text(it,false,at).filter(function(line){return line&&line.trim();});
              return {lead:lines.shift(),more:lines};
            });
          }};
        if(pool.length>1){
          model.nextTitle=pool[next].title;
          model.next=function(){return makeTransitReading(next);};
        }
        return model;
      }
      if(window.AqOpenHomeForecastSheet(link,makeTransitReading(index)))e.preventDefault();
    });
    return true;
  }

  /* General sky transits: the original cards, meters and full readings, shown inside Sky. */
  function oneCard(it, school) {
    var href = pageURL(it.id,school);
    return '<a class="nt-card" href="' + esc(href) + '" style="--bg:url(' + esc(it.bg) + ')"><span class="nt-sh"></span>' +
      '<span class="nt-tx"><span class="nt-tags"><b>' + (it.kind === 'aspect' ? 'زاوية' : it.kind === 'phase' ? 'طور' : it.kind === 'retro' ? 'تراجع' : 'الآن') + '</b><i class="' + (it.school === 'فيدي' ? 'nt-v' : 'nt-w') + '">' + it.school + '</i></span>' +
      '<strong>' + esc(it.title) + '</strong><em>' + esc(it.sub) + '</em>' + (it.line ? '<small>' + esc(it.line) + '</small>' : '') +
      '<span class="nt-more">عرض المزيد<i>←</i></span></span>' +
      '<span class="nt-vis">' + visual(it) + '</span></a>';
  }
  function renderAll(root, skySchool) {
    var school = ''; try { school = (new URLSearchParams(location.search)).get('school') || ''; } catch (e) { }
    var embedded = root.hasAttribute('data-sky-transits');
    if (embedded && skySchool) school = skySchool;
    if (school !== 'western' && school !== 'vedic') school = '';
    var visible = ITEMS.filter(function (i) { return !school || i.school === (school === 'western' ? 'غربي' : 'فيدي'); });
    var slow = embedded?visible.filter(function(i){return i.kind==='slow'||(i.kind==='vedic'&&SLOW[i.p]);}):[];
    var now = visible.filter(function (i) {
      return slow.indexOf(i)<0&&(i.kind === 'now' || i.kind === 'slow' || (embedded && i.kind === 'vedic'));
    });
    var rest = visible.filter(function (i) { return now.indexOf(i)<0&&slow.indexOf(i)<0; });
    var schoolURL = function (s) {
      if(embedded && parsedDate(new URLSearchParams(location.search))==null) return skyURL(new URLSearchParams({school:s}));
      return pageURL(null,s);
    };
    var showCard = function (it) { return embedded?homeCard(it,school):oneCard(it,school); };
    var cardList = function (label) {
      return embedded?'<div class="nt-track nt-sky-editorial-track nt-sky-complete-list" role="region" aria-label="'+esc(label)+'">':'<div class="nt-list">';
    };
    var schools = [['','الكل'],['western','الغربي'],['vedic','الفيدي']];
    var readingMoment=new Date(nowMs());
    var dateHeading = readingMoment.toLocaleDateString('ar-EG', {day:'numeric',month:'long',year:'numeric'});
    var today = readingMoment.toDateString() === new Date().toDateString();
    var h = '<div class="nt-pg">';
    if (embedded) {
      var heading=school==='vedic'?'العبورات الفلكية الفيدية':school==='western'?'العبورات الفلكية الغربية':'العبورات والزوايا الفلكية العامة';
      var intro=!school?'تابع العبورات والزوايا الفلكية العامة في النظامين الغربي والفيدي، وفق التاريخ المختار.':school==='vedic'
        ? 'تابع مواقع الكواكب وانتقالاتها في الأبراج النجمية حسب الحساب الفيدي. قد يختلف موضع الكوكب عن القراءة الغربية لأن مرجع الحساب مختلف.'
        : 'تعرّف إلى مواقع الكواكب في الأبراج الاستوائية، وتابع انتقالاتها والزوايا بينها والكواكب المتراجعة في التاريخ المختار.';
      var moment = pickedSkyMoment(), zone = moment?.zone;
      var isLive=parsedDate(new URLSearchParams(location.search))==null && (!moment || moment.live);
      var dayParts = new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(readingMoment);
      var dateValues = Object.fromEntries(dayParts.map(function (x) { return [x.type,x.value]; }));
      var iso=[dateValues.year,dateValues.month,dateValues.day].join('-');
      var dateLabel=readingMoment.toLocaleDateString('ar-EG-u-ca-gregory-nu-latn',{timeZone:zone,weekday:'long',day:'numeric',month:'long',year:'numeric'});
      h += '<header class="nt-sky-glass"><div class="nt-sky-date">'+
        (isLive ? '<span class="nt-sky-date-mode">تُحدَّث العبورات تلقائيًا</span>' : '')+
        '<span class="nt-sky-date-stamp"><b>تاريخ القراءة</b><time datetime="'+esc(iso)+'">'+esc(dateLabel)+'</time></span>'+
        (isLive ? '' : '<a href="' + esc(skyURL(new URLSearchParams({school:school}))) + '">العودة إلى العرض الحي</a>') +
        '</div><h2>'+esc(heading)+'</h2><p class="nt-sky-intro">'+esc(intro)+'</p><p class="nt-sky-school-hint" id="nt-sky-school-hint">اختر كيف تقرأ السماء: بالنظام الغربي أو الفيدي.</p><button type="button" class="nt-sky-school-jump" aria-controls="nt-sky-school-options" aria-label="الانتقال إلى اختيار النظام"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 7 6 6 6-6m-12 6 6 6 6-6"/></svg></button></header>';
    }
    h += '<nav class="nt-chips" aria-label="اختيار نظام العبور"'+(embedded?' id="nt-sky-school-options" aria-describedby="nt-sky-school-hint"':'')+'>' + schools.map(function (entry) {
      return '<a href="' + esc(schoolURL(entry[0])) + '"' + (school === entry[0] ? ' class="on" aria-current="page"' : '') + '>' + entry[1] + '</a>';
    }).join('') + '</nav><div class="nt-body">';
    if (embedded) {
      h += '<div class="nt-general-board">'+generalBoard(ITEMS,nowMs(),school)+'</div>';
      var boardIds=new Set(homeSchoolItems(ITEMS,'western').concat(homeSchoolItems(ITEMS,'vedic')).map(function(it){return it.id;}));
      var extra=visible.filter(function(it){return !boardIds.has(it.id);});
      if(extra.length)h += '<section class="nt-home-school"><header class="aq-general-school-head"><h2>بقية العبورات</h2></header><div class="nt-track" tabindex="0" role="group" aria-label="بقية العبورات">'+extra.map(function(it){return homeCard(it,it.school==='فيدي'?'vedic':'western',nowMs());}).join('')+'</div></section>';
    } else {
    var listTitle = embedded && school === 'vedic' ? 'العبورات الفيدية' : (today ? 'العبورات الجارية' : 'العبورات في ' + dateHeading);
    if (now.length) h += '<h2 class="nt-sec">' + esc(listTitle) + '</h2>' + cardList(listTitle) + now.map(showCard).join('') + '</div>';
    if (slow.length) h += '<h2 class="nt-sec">العبورات البطيئة</h2>' + cardList('العبورات البطيئة') + slow.map(showCard).join('') + '</div>';
    if (rest.length) h += '<h2 class="nt-sec">بقية العبورات</h2>' + cardList('بقية العبورات') + rest.map(showCard).join('') + '</div>';
    }
    if (!visible.length) h += '<p class="nt-empty">لا توجد عبورات لهذا الاختيار.</p>';
    h += '</div></div>';
    root.innerHTML = h;
    if (embedded) {
      var jump = root.querySelector('.nt-sky-school-jump');
      var options = root.querySelector('#nt-sky-school-options');
      if (jump && options) jump.addEventListener('click', function () {
        var active = options.querySelector('[aria-current="page"]') || options.querySelector('a');
        if (active) active.focus({preventScroll:true});
        options.scrollIntoView({block:'center', behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      });
    }
    if (window.AqUpGlyphs) window.AqUpGlyphs();
  }
  var refreshSkyTransitText = null;
  ['aq:sky-texts', 'aq:sky-aspects-ready'].forEach(function (name) {
    document.addEventListener(name, function () { if (refreshSkyTransitText) refreshSkyTransitText(); });
  });
  function renderOne(root, it) {
    var embedded = root.hasAttribute('data-sky-transits');
    if (!embedded) {
      document.title = it.title + ' | عقيق أسترو';
      var oldHeading=document.querySelector('.nt-h1'); if(oldHeading) oldHeading.hidden=true;
    }
    var school = new URLSearchParams(location.search).get('school');
    school = embedded ? (it.school === 'فيدي' ? 'vedic' : 'western') : (school === 'western' || school === 'vedic' ? school : '');
    var backLabel = embedded ? (school === 'vedic' ? 'العبورات الفيدية' : 'العبورات الغربية') : 'كل العبورات';
    var filtered = school ? ITEMS.filter(function (item) { return item.school === (school === 'western' ? 'غربي' : 'فيدي'); }) : ITEMS;
    var pool = filtered.indexOf(it) < 0 ? ITEMS : filtered;
    var idx=pool.indexOf(it), next=pool.length>1 ? pool[(idx+1)%pool.length] : null;
    var tag = embedded ? 'h3' : 'h1';
    root.innerHTML = '<div class="nt-bg" style="--bg:url(' + esc(it.bg) + ')"></div><div class="nt-sin">' +
      '<div class="nt-backbar"><a class="nt-back" href="' + esc(pageURL(null,school)) + '"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>' + backLabel + '</span></a></div>' +
      '<article class="nt-one">' +
      '<div class="nt-top"><div class="nt-big">' + visual(it) + '</div><span class="nt-tg">' + it.school + (it.kind === 'aspect' ? ' · زاوية' : it.kind === 'phase' ? ' · طور القمر' : it.kind === 'retro' ? ' · تراجع' : '') + '</span>' +
      '<div class="nt-orn" aria-hidden="true"><i></i><i></i></div><' + tag + ' class="nt-reading-title" tabindex="-1">' + esc(it.title) + '</' + tag + '><p class="nt-ss">' + esc(it.sub) + '</p></div>' +
      '<div class="nt-mtr"></div><div class="nt-pan"><div class="nt-txt"><p class="nt-wait">جارٍ تحميل النص…</p></div></div>' +
      '<div class="nt-foot"><a class="nt-b1" href="' + esc(pageURL(null,school)) + '">' + backLabel + '</a>' + (next ? '<a class="nt-b2" href="' + esc(pageURL(next.id,school)) + '">التالي: ' + esc(next.title) + '<i>←</i></a>' : '') + '</div></article></div>';
    if (window.AqUpGlyphs) window.AqUpGlyphs();
    var mb = root.querySelector('.nt-mtr');
    try { var L = meters(it); if (mb) { mb.innerHTML = L.map(meterHTML).join(''); if (!L.length) mb.remove(); } } catch (e) { if (mb) mb.remove(); }
    var readingBody = root.querySelector('.nt-txt'), lastText = null;
    function paintText() {
      if (!readingBody || !root.contains(readingBody)) return;
      var m = text(it, embedded), o = '';
      m.forEach(function (x, i) { o += x.charAt(0) === '#' ? '<h4>' + esc(x.slice(2)) + '</h4>' : '<p' + (i === 0 ? ' class="nt-lead"' : '') + '>' + esc(x) + '</p>'; });
      if (o !== lastText) {
        lastText = o;
        readingBody.innerHTML = o || '<p class="nt-empty">لا يوجد نص لهذا العبور.</p>';
      }
    }
    if (embedded) refreshSkyTransitText = paintText;
    ensure().then(paintText);
  }
  function parsedDate(query) {
    var raw=query.get('at') || '', ms=/^-?\d{1,13}$/.test(raw) ? Number(raw) : NaN;
    return ms>=Date.UTC(1900,0,1) && ms<Date.UTC(2101,0,1) ? ms : null;
  }

  var SKY_REFRESH_MS=5*60*1000;
  function pickedSkyMoment() {
    return document.body.classList.contains('aq-live-sky-tabs') && window.AqeeqSkyMoonMoment?.();
  }
  function skyRefreshStamp() {
    var moment = pickedSkyMoment();
    return Number.isFinite(moment?.utcMs) ? moment.utcMs : Math.floor(Date.now()/SKY_REFRESH_MS)*SKY_REFRESH_MS;
  }
  function transitSheetGlyph(key) {
    var paths = window.AqeeqGL || {};
    var shape = paths[key] || 'M12 2v20M2 12h20M5 5l14 14M5 19 19 5';
    return '<span class="aq-tr-glyph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + esc(shape) + '"/></svg></span>';
  }
  var nativeTransitAssets;
  function prepareSkyTransitReading(it) {
    nativeTransitAssets = nativeTransitAssets || ensure();
    var jobs = [nativeTransitAssets];
    if (it.kind === 'retro' && window.AqSkyTexts?.load) jobs.push(window.AqSkyTexts.load());
    if (it.kind === 'aspect' && !it.vedic && window.AqAspLib?.prepareReading) {
      var order = ['sun','moon'].concat(ORDER.slice(2));
      var pair = [it.p,it.q].sort(function (a,b) { return order.indexOf(a)-order.indexOf(b); }).join('|') + '|' + (it.asp === 'sextile' ? 'sext' : it.asp);
      window.AqAspLib.get(pair, true, true);
      jobs.push(window.AqAspLib.prepareReading(pair));
    }
    return Promise.allSettled(jobs);
  }
  function renderNativeTransitSheet(dialog, it, school) {
    var pool = ITEMS.filter(function (item) { return item.school === it.school; });
    var next = pool.length > 1 ? pool[(pool.indexOf(it)+1)%pool.length] : null;
    var phaseOrPlanet = it.ecl ? (/solar/.test(it.ecl.id) ? 'sun' : 'moon') : it.p;
    var typeLabel = it.kind === 'aspect' ? 'زاوية' : it.kind === 'phase' ? 'طور القمر' : it.kind === 'retro' ? 'تراجع' : 'عبور';
    var modeLabel = school === 'vedic' ? 'فيدي' : 'غربي';
    var art = transitSheetGlyph(phaseOrPlanet) +
      (it.kind === 'aspect' ? '<span class="aq-tr-angle">' + ({conj:'☌',sextile:'⚹',square:'□',trine:'△',opp:'☍'}[it.asp] || '') + '</span>' + transitSheetGlyph(it.q) : '');
    dialog.querySelector('.aq-tr-sheet-body').innerHTML =
      '<article class="nt-one"><header class="aq-tr-sheet-head"><div class="aq-tr-art" aria-hidden="true">' + art + '</div><div>' +
      '<small class="aq-tr-kind">' + esc(modeLabel + ' · ' + typeLabel) + '</small>' +
      '<h3 id="aq-tr-sheet-title" tabindex="-1">' + esc(it.title) + '</h3><p>' + esc(it.sub) + '</p></div></header>' +
      '<div class="nt-mtr"></div><div class="aq-tr-reading" aria-busy="true"><p class="aq-tr-wait" role="status">جارٍ تحميل القراءة…</p></div></article>';
    var footer = dialog.querySelector('.aqm-sheet-foot');
    var nextButton = footer.querySelector('[data-aq-tr-next]');
    nextButton.hidden = !next;
    nextButton.dataset.href = next ? pageURL(next.id, school) : '';
    nextButton.querySelector('b').textContent = next ? next.title : '';
    var mb = dialog.querySelector('.nt-mtr');
    function fillMeters(){
      if(!dialog.open||!dialog.contains(mb))return;
      var stamp=nowMs();
      function paint(values){if(!dialog.open||!dialog.contains(mb))return;mb.innerHTML=values.filter(function(m){return m.w&&m.w.e>m.w.s;}).map(meterHTML).join('');if(!mb.children.length)mb.remove();}
      skyJob('meters',stamp,it).then(paint,function(){if(dialog.open&&dialog.contains(mb)&&stamp===nowMs()){try{paint(meters(it));}catch(_){mb.remove();}}});
    }
    requestAnimationFrame(function(){setTimeout(fillMeters,0);});
    var reading = dialog.querySelector('.aq-tr-reading');
    var showText = function () {
      if (!dialog.open || !dialog.contains(reading)) return;
      reading.innerHTML = text(it,true).map(function (line,i) {
        return line.charAt(0) === '#' ? '<h4>' + esc(line.slice(2)) + '</h4>' :
          '<p' + (i ? '' : ' class="aq-tr-lead"') + '>' + esc(line) + '</p>';
      }).join('');
      reading.setAttribute('aria-busy','false');
    };
    Promise.resolve().then(function () { return prepareSkyTransitReading(it); }).then(showText,showText);
  }
  function renderSkyTransit(root, overlay) {
    refreshSkyTransitText = null;
    var q = new URLSearchParams(location.search), want = q.get('t');
    var school = q.get('school') === 'vedic' ? 'vedic' : q.get('school') === 'western' ? 'western' : '';
    var stamp = parsedDate(q);
    if (stamp == null) stamp = skyRefreshStamp();
    if (!ITEMS.length || pickedTransitMs !== stamp) {
      pickedTransitMs = stamp;
      ITEMS = build();
    }
    var it = want && ITEMS.find(function (item) { return item.id === want; });
    if (it) school = it.school === 'فيدي' ? 'vedic' : 'western';
    var key = school + '|' + stamp;
    if (root.dataset.transitListKey !== key || (!it && (root.dataset.transitHistory || '') !== (q.get('at') || ''))) {
      renderAll(root,school);
      root.dataset.transitListKey = key;
      root.dataset.transitHistory = q.get('at') || '';
    }
    var warning = root.querySelector('[data-transit-unavailable]');
    if (warning) warning.remove();
    if (it) overlay.open(it, school);
    else {
      overlay.close();
      if (want) {
        var intro = root.querySelector('.nt-sky-glass');
        (intro || root).insertAdjacentHTML(intro ? 'afterend' : 'afterbegin','<p class="nt-when" role="status" data-transit-unavailable>هذا العبور غير متاح في التاريخ المحدد. إليك العبورات المتاحة.</p>');
      }
    }
  }

  function mountSkyTransit() {
    if (!/^\/live-sky(?:\/|$)/.test(location.pathname) || !window.Astro || !T()) return false;
    var tabs = document.querySelector('#swc .swt-bar'), prev = document.getElementById('swp-planets');
    if (!tabs || !prev || !tabs.querySelector('#swt-planets')) return false;
    var tab = document.createElement('button');
    tab.id='swt-transits'; tab.type='button'; tab.className='swt-t'; tab.dataset.tab='transits';
    tab.setAttribute('role','tab'); tab.setAttribute('aria-selected','false'); tab.setAttribute('aria-controls','swp-transits');
    tab.innerHTML='<span class="swt-l">العبورات</span>';
    tabs.querySelector('#swt-planets').after(tab);
    var panel=document.createElement('div');
    panel.id='swp-transits'; panel.className='swt-p'; panel.hidden=true;
    panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',tab.id);
    panel.innerHTML='<div id="nowtr-standalone" data-sky-transits></div>';
    prev.after(panel);
    var root=panel.querySelector('#nowtr-standalone');
    var sheet = document.createElement('dialog');
    sheet.className = 'aq-tr-sheet';
    sheet.setAttribute('aria-labelledby','aq-tr-sheet-title');
    sheet.innerHTML = '<div class="aq-tr-grip" aria-hidden="true"></div><div class="aq-tr-sheet-body"></div>' +
      '<div class="aqm-sheet-foot"><button type="button" class="aqm-foot-next" data-aq-tr-next><span class="aqm-foot-l"><small>القراءة التالية</small><b></b></span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><button type="button" class="aqm-foot-close" data-aq-tr-close>إغلاق</button></div>';
    panel.appendChild(sheet);
    var openerId = '', closing = false, activeSheetKey = '', openFrame = 0;
    var overlay = {
      open: function (it, school) {
        var k = it.id + '|' + school + '|' + nowMs();
        if (sheet.open && k === activeSheetKey) return;
        cancelAnimationFrame(openFrame);
        var apply = function () {
          if (panel.hidden || location.hash !== '#sky' || new URLSearchParams(location.search).get('t') !== it.id) return;
          activeSheetKey = k;
          renderNativeTransitSheet(sheet,it,school);
          if (!sheet.open) sheet.showModal();
          sheet.querySelector('.aq-tr-sheet-body').scrollTop = 0;
          sheet.querySelector('#aq-tr-sheet-title').focus({preventScroll:true});
        };
        if (panel.hidden) openFrame = requestAnimationFrame(apply);
        else apply();
      },
      close: function () {
        cancelAnimationFrame(openFrame); activeSheetKey = ''; closing = false;
        if (!sheet.open) return;
        sheet.close();
        var trigger = [].find.call(root.querySelectorAll('[data-id]'),function (card) { return card.dataset.id === openerId; });
        if (!panel.hidden) (trigger || tab).focus({preventScroll:true});
        openerId = '';
      }
    };
    function closeReading() {
      if (closing || !sheet.open) return;
      if (history.state && history.state.aqSkyTransitDialog) { closing = true; history.back(); return; }
      var q = new URLSearchParams(location.search);
      q.delete('t');
      history.replaceState(history.state,'',skyURL(q));
      draw(false);
    }
    sheet.addEventListener('cancel',function (event) { event.preventDefault(); closeReading(); });
    sheet.addEventListener('click',function (event) {
      if (event.target.closest('[data-aq-tr-close]')) return closeReading();
      if (event.target === sheet) {
        var rect = sheet.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeReading();
        return;
      }
      var next = event.target.closest('[data-aq-tr-next]');
      if (next && next.dataset.href && !closing) {
        history.replaceState(history.state,'',next.dataset.href);
        draw(false);
      }
    });
    var drawGeneration=0, listCache=new Map(), listPending=new Map();
    function loadList(stamp){
      if(listCache.has(stamp))return Promise.resolve(listCache.get(stamp));
      if(listPending.has(stamp))return listPending.get(stamp);
      var job=skyJob('list',stamp).then(function(items){if(listCache.size>=3)listCache.delete(listCache.keys().next().value);listCache.set(stamp,items);return items;}).finally(function(){listPending.delete(stamp);});
      listPending.set(stamp,job);return job;
    }
    // Warm the same exact selected instant only after the chart has appeared.
    // The ephemeris runs off the UI thread, so rapid taps/scrolls remain usable.
    var warmed=false;
    function warmList(){
      if(warmed||!nativeSkySearch()||!pickedSkyMoment()?.utcMs)return;
      warmed=true;
      var stamp=skyRefreshStamp();
      if(window.requestIdleCallback)requestIdleCallback(function(){loadList(stamp).catch(function(){});},{timeout:2000});
      else setTimeout(function(){loadList(stamp).catch(function(){});},150);
    }
    document.addEventListener('aq:sky-chart-aspects',warmList);
    warmList();
    function draw(jump) {
      var generation=++drawGeneration,q=new URLSearchParams(location.search), stamp=parsedDate(q);
      if(stamp==null)stamp=skyRefreshStamp();
      function finish(){
        if(generation!==drawGeneration||panel.hidden||new URLSearchParams(location.search).get('view')!=='transits')return;
        try { renderSkyTransit(root,overlay); }
        catch (_) { overlay.close(); root.innerHTML='<p class="nt-empty" role="status">تعذّر تحميل العبورات الآن. حدّث الصفحة للمحاولة من جديد.</p>'; }
        if(jump&&!new URLSearchParams(location.search).has('t'))requestAnimationFrame(function(){if(!panel.hidden&&!sheet.open)panel.scrollIntoView({block:'start'});});
      }
      if(nativeSkySearch()&&(!ITEMS.length||pickedTransitMs!==stamp)){
        if(root.dataset.transitListKey){delete root.dataset.transitListKey;root.innerHTML='<p class="nt-empty" role="status">جارٍ تحميل العبورات…</p>';}
        else if(!root.firstElementChild)root.innerHTML='<p class="nt-empty" role="status">جارٍ تحميل العبورات…</p>';
        loadList(stamp).then(function(items){
          if(generation!==drawGeneration||panel.hidden||new URLSearchParams(location.search).get('view')!=='transits')return;
          pickedTransitMs=stamp;ITEMS=items;finish();
        },function(){finish();});
        return;
      }
      finish();
    }
    var jumpOnOpen=false;
    tab.addEventListener('click',function () {
      var q = new URLSearchParams(location.search);
      if (q.get('view') !== 'transits') {
        try { history.replaceState(history.state,'',skyURL(q)); } catch (_) {}
      }
      if(nativeSkySearch()){
        if(!root.firstElementChild)root.innerHTML='<p class="nt-empty" role="status">جارٍ تحميل العبورات…</p>';
        var jump=jumpOnOpen;
        requestAnimationFrame(function(){setTimeout(function(){if(!panel.hidden&&new URLSearchParams(location.search).get('view')==='transits')draw(jump);},0);});
      }else draw(jumpOnOpen);
    });
    function route(jump) {
      if (new URLSearchParams(location.search).get('view') !== 'transits' || location.hash !== '#sky') return;
      if (panel.hidden) { jumpOnOpen=jump; tab.click(); jumpOnOpen=false; }
      else draw(jump);
    }
    panel.addEventListener('click',function (event) {
      var link=event.target.closest('a[href^="/live-sky/?"],a[href^="/live-sky/transits/?"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (link.classList.contains('nt-transits-now') && pickedSkyMoment()?.live === false) {
        var nowButton = document.querySelector('#swc .swc-quick [data-off="0"]');
        if (nowButton) { event.preventDefault(); nowButton.click(); return; }
      }
      var dest = new URL(link.href), nextState = Object.assign({},history.state);
      delete nextState.aqSkyTransitDialog;
      if (dest.searchParams.has('t')) { nextState.aqSkyTransitDialog = true; openerId = link.dataset.id || ''; }
      try { history.pushState(nextState,'',link.href); } catch (_) { return; }
      event.preventDefault(); route(!dest.searchParams.has('t'));
    });
    // Keep shared reading URLs pinned until the visitor explicitly changes the chart controls.
    document.addEventListener('aq:sky-controls-changed', function () {
      var q = new URLSearchParams(location.search);
      if (q.get('view') !== 'transits') return;
      if (q.has('t') || q.has('at')) {
        q.delete('t'); q.delete('at');
        try { history.replaceState(history.state,'',skyURL(q)); } catch (_) { return; }
      }
      if (!panel.hidden) draw(false);
    });
    // Only the visible, live list refreshes. A selected event/date keeps its exact timestamp.
    var refreshQueued=false;
    function canRefreshSkyList() {
      var q=new URLSearchParams(location.search);
      return !document.hidden&&!panel.hidden&&location.hash==='#sky'&&q.get('view')==='transits'&&!q.has('t')&&
        parsedDate(q)==null&&pickedSkyMoment()?.live!==false&&pickedTransitMs!==skyRefreshStamp();
    }
    function refreshSkyList() {
      if(refreshQueued||!canRefreshSkyList())return;
      refreshQueued=true;
      var run=function(){
        refreshQueued=false;
        if(!canRefreshSkyList())return;
        var rails=[].slice.call(root.querySelectorAll('.nt-sky-editorial-track'));
        var offsets=rails.map(function(el){return el.scrollLeft;});
        var focused=document.activeElement;
        var id=root.contains(focused)&&focused.getAttribute('data-id');
        var href=root.contains(focused)&&focused.getAttribute('href');
        draw(false);
        [].forEach.call(root.querySelectorAll('.nt-sky-editorial-track'),function(el,i){if(Number.isFinite(offsets[i]))el.scrollLeft=offsets[i];});
        if(id||href){
          var target=[].find.call(root.querySelectorAll('a'),function(el){
            return id?el.getAttribute('data-id')===id:el.getAttribute('href')===href;
          });
          if(target)target.focus({preventScroll:true});
        }
      };
      if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:1800});
      else setTimeout(run,60);
    }
    setInterval(refreshSkyList,SKY_REFRESH_MS);
    document.addEventListener('visibilitychange',refreshSkyList);
    window.addEventListener('focus',refreshSkyList);
    window.addEventListener('pageshow',refreshSkyList);
    window.addEventListener('popstate',function () {
      if (new URLSearchParams(location.search).get('view') === 'transits') route(!sheet.open);
      else { overlay.close(); if (!panel.hidden) tabs.querySelector('#swt-planets').click(); }
    });
    if (location.hash === '#sky') route(true);
    else window.addEventListener('hashchange',function startSkyTab() {
      if (location.hash !== '#sky') return;
      window.removeEventListener('hashchange',startSkyTab);
      route(true);
    });
    return true;
  }

  function standalone() {
    var root = document.getElementById('nowtr-standalone');
    if (!root || root.hasAttribute('data-sky-transits') || !window.Astro) return false;
    if (!ITEMS.length) {
      pickedTransitMs = parsedDate(new URLSearchParams(location.search));
      try { ITEMS = build(); } catch (e) { return false; }
    }
    var want = root.getAttribute('data-nowtr-item') || null; try { want = (new URLSearchParams(location.search)).get('t') || want; } catch (e) { }
    if (want) {
      var it = ITEMS.filter(function (x) { return x.id === want; })[0];
      if (!it) { var k = root.getAttribute('data-nowtr-kind'); if (k) it = ITEMS.filter(function (x) { return x.kind === k; })[0]; }
      if (!it) { root.innerHTML = '<p class="nt-empty">هذا العبور لم يعد في السماء الآن. <a href="/live-sky/?view=transits#sky">كل العبورات الآن</a></p>'; return true; }
      renderOne(root, it); return true;
    }
    renderAll(root); return true;
  }

  window.AqNowTr = { meters: meters, build: build, text: text, ensure: ensure, items: function () { return ITEMS; } };
  function chartBeforeHome() {
    return /^\/natal-chart(?:\/(?:index\.html)?)?$/.test(location.pathname) &&
      (!location.hash || location.hash === '#chart');
  }
  function startHomeTransitProbe() {
    var tries = 0, iv = setInterval(function () {
      if (mountSkyTransit() || standalone() || mount() || ++tries > 80) clearInterval(iv);
    }, 400);
  }
  if (chartBeforeHome()) {
    window.addEventListener('hashchange', function resumeHomeTransitProbe() {
      if (chartBeforeHome()) return;
      window.removeEventListener('hashchange', resumeHomeTransitProbe);
      startHomeTransitProbe();
    });
  } else {
    startHomeTransitProbe();
  }
})();
