/* إضافات الخريطة الفيدية: المنزل القمري، الداشا، التقسيمات D9/D10/D7، قراءة السنة وساتي ساتي. تُحسب محليًا من الخريطة النجمية. */
(function () {
  'use strict';
  var SG = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];
  var LORDS = ['كيتو', 'الزهرة', 'الشمس', 'القمر', 'المريخ', 'راهو', 'المشتري', 'زحل', 'عطارد'];
  var YRS = [7, 20, 6, 10, 7, 18, 16, 19, 17];
  var DAY = 365.25 * 864e5;
  var NK = [
    ['أشويني', 'بداية سريعة وشجاعة. تبدأ الأشياء قبل أن يفكر غيرك، ولك يد في الشفاء والمساعدة.'],
    ['بهراني', 'تحمل الثقل وتعرف الحدود. تمر بالتجارب الكبيرة وتخرج منها أكثر وضوحًا.'],
    ['كريتيكا', 'نظرتك حادة وكلمتك تقطع. تحب الصدق ولو جرح، ولا تقبل الغش.'],
    ['روهيني', 'جاذبية وحس جمالي وحب للأرض والملموس. تثمر حيث تُزرع وتكره الفوضى.'],
    ['ميريغاشيرا', 'تبحث دائمًا عن شيء ما. فضولك لا يهدأ، وتجد طريقك عبر الأسئلة.'],
    ['أردرا', 'عاصفة تنظف. تمر بأزمات تعيد تشكيلك، وتفهم الألم أكثر من غيرك.'],
    ['بونارفاسو', 'تعود وتبدأ من جديد في كل مرة. فيك أمان داخلي يرجع بعد كل خسارة.'],
    ['بوشيا', 'تغذي من حولك. فيك رعاية صافية، وغالبًا تكبر معك المسؤولية مبكرًا.'],
    ['أشليشا', 'تقرأ ما وراء الكلام. عندك حدس ثعباني الذكاء، وتحتاج أن تثق في من يستحق فقط.'],
    ['مَغا', 'هيبة موروثة وإحساس بالأصل والجذور. تميل للقيادة وتحتاج تقديرًا يليق بك.'],
    ['بورفا فالغوني', 'تحب المتعة والدفء والاحتفال. كرمك واضح وقلبك مفتوح للحب.'],
    ['أوتارا فالغوني', 'وفاء وعقد واضح. تعطي بثبات وتنتظر الشيء نفسه.'],
    ['هاستا', 'مهارة اليد وخفة الظل. تصلح الأشياء وتنجزها بصبر وذكاء عملي.'],
    ['تشيترا', 'تصنع صورة لافتة وتحب الإتقان. فيك فنان يريد أن يترك أثرًا جميلًا.'],
    ['سواتي', 'استقلال ومرونة. تميل مع الريح دون أن تنكسر، وتحتاج مساحة حرة.'],
    ['فيشاكا', 'هدف واحد وإصرار. تصل لما تريده بعد الطريق الطويل، وتكره أن تقف في منتصفه.'],
    ['أنورادا', 'صداقة ووفاء رغم المسافات. تبني دوائر قريبة وتبقى فيها طويلًا.'],
    ['جيشتا', 'الأكبر والأقوى بين إخوتك الروحيين. تحمل المسؤولية وتحب أن تُحترم سلطتك.'],
    ['مولا', 'تذهب للجذر وتقتلع. مررت بما يهدم الأساس لتبني أصدق منه.'],
    ['بورفا أشاضا', 'مياه لا تُقهر. تقنع بالكلمة والحماس، ولا تقبل الهزيمة بسهولة.'],
    ['أوتارا أشاضا', 'نصر متأخر لكنه ثابت. تبني ببطء ما يبقى.'],
    ['شرافانا', 'تسمع وتتعلم. لك أذن حساسة وحكمة تُنقل من جيل لجيل.'],
    ['دهانيشتا', 'إيقاع ونجاح مادي. تحب الموسيقى والجماعة والحركة، وتلمع حين يراك الناس.'],
    ['شاتابيشا', 'مئة طبيب. تميل للعزلة والأسرار والشفاء الغريب، ولا يفهمك كل أحد.'],
    ['بورفا بهادرابادا', 'نار روحية مزدوجة. تعيش بحدة وتغيّر ما حولك بإيمانك.'],
    ['أوتارا بهادرابادا', 'عمق هادئ وصبر كبير. تمسك مشاعرك وتتأمل الأشياء من تحت السطح.'],
    ['ريفاتي', 'ختام الرحلة والرعاية. تحمي الضعيف وتنهي الدورات بسلام.']
  ];
  var LT = [
    'كيتو فترة تفريغ. تتفكك فيها أشياء كنت متمسكًا بها، وتقترب من نفسك أكثر بعد أن يخف الزحام. لا تقاوم الفراغ، ففيه الجواب.',
    'الزهرة فترة حب وجمال ومال. تنجذب فيها الأشياء الحلوة، وتتعلم كيف تستقبل بدل أن تلاحق. حذار من الإفراط في الراحة.',
    'الشمس فترة ظهور. تُطلب منك الشجاعة وأن تقف في مكانك وتُعرف. العلاقة مع السلطة والأب تأخذ مساحة واضحة.',
    'القمر فترة مشاعر وبيت وناس. تحس بكل شيء أكثر، وتحتاج مكانًا آمنًا وعلاقات تغذي. اهتم بنومك وغذائك النفسي.',
    'المريخ فترة حركة وصراع وبناء. طاقتك مرتفعة، والغضب قريب. استخدمها في مشروع واحد جاد بدل أن تتشتت.',
    'راهو فترة رغبة وطموح غير عادي. تتحرك بسرعة وتجرب أشياء جديدة وتخرج من العادي، لكن الوهم قريب فتحقق قبل أن تلتزم.',
    'المشتري فترة توسع وحكمة وفرص. تتفتح أبواب التعلم والزواج والمال بقدر ما تلتزم بقيمك. لا تضيّع النعمة بالتكاسل.',
    'زحل فترة بناء وتدقيق وصبر. العمل الحقيقي يظهر الآن، والتأجيل يُحاسَب. ما تبنيه هنا يعيش سنوات طويلة.',
    'عطارد فترة كلام وتعلم وتجارة. عقلك سريع وتتعدد صلاتك واهتماماتك. نظّم أفكارك وكلماتك لأنها ستحمل الأثر.'
  ];
  var HT = [
    'تُحس بها على جسدك وصورتك وطريقتك في الظهور، فتتغير هويتك وتبدأ فصلًا جديدًا.',
    'تنعكس على المال والكلام والأسرة وما تعتبره قيمة لك.',
    'تحرك الشجاعة والتواصل والإخوة والمبادرات الصغيرة التي تفتح أبوابًا كبيرة.',
    'تمس البيت والأم والعقار والأمان الداخلي. غالبًا تسأل أين تنتمي.',
    'تفتح الحب والإبداع والأطفال والمتعة والمخاطرة المحسوبة.',
    'تشتغل على العمل اليومي والصحة والخدمة والديون والأعداء الظاهرين.',
    'تدور حول الشريك والزواج والشراكات والصفقات، وكيف تقف أمام الآخر.',
    'تحرك التحولات العميقة والمال المشترك والإرث والأسرار وما يُخفى.',
    'تفتح السفر والمعلم والإيمان والدراسة العليا والحظ الذي يأتي من الحكمة.',
    'تضع الضوء على المهنة والسمعة والمكانة، وماذا تُعرف به أمام الناس.',
    'تحرك الأصدقاء والمكاسب والأحلام الكبيرة والمجتمعات التي تنتمي لها.',
    'تنزل بك إلى العزلة والنوم والأحلام والخسارة الصامتة والبحث الروحي.'
  ];
  var SS = [
    'زحل في البيت الثاني عشر من قمرك: بداية ساتي ساتي. هي مرحلة تخفيف، تترك فيها ما أثقلك وتدخل عزلة مفيدة. نظّم مصاريفك ونومك.',
    'زحل فوق قمرك مباشرة: قلب ساتي ساتي. تختبر الصبر والمسؤولية على المستوى العاطفي، وكل شيء يطلب منك نضجًا. لا تقرر وأنت متعب.',
    'زحل في البيت الثاني من قمرك: الجزء الأخير من ساتي ساتي. تعيد ترتيب المال والأسرة وطريقة كلامك، ويبدأ الحمل يخف بالتدريج.'
  ];
  var SGT = ['مبادر', 'ثابت', 'متحرك الفكر', 'حنون', 'واثق', 'دقيق', 'متوازن', 'عميق', 'باحث', 'جاد', 'مستقل', 'حالم'];
  /* التقسيمات الأساسية (باراشارا). كل عنصر: المفتاح، العنوان، الموضوع، رقم التقسيم، المقدمة، الكوكب الدال، صيغة الملكية. D1 هي الخريطة النجمية نفسها أعلى الصفحة. */
  var D = [
    ['d2', 'التقسيم الثاني D2', 'المال والسيولة', 2, 'يوضح علاقتك بالمال: ما تجمعه بجهدك وما يأتيك بالرعاية والدعم. تقع كل نقطة هنا في الأسد أو السرطان فقط.', 'jupiter', 'مشتريك'],
    ['d7', 'التقسيم السابع D7', 'الأبناء والإبداع', 7, 'يوضح علاقتك بالأبناء والإبداع وما تتركه بعدك.', 'jupiter', 'مشتريك'],
    ['d9', 'التقسيم التاسع D9', 'الارتباط والدارما', 9, 'عدسة للارتباط والدارما وحال الكواكب، تُقرأ بجانب D1 ولا تبدأ في عمر ثابت.', 'venus', 'زهرتك'],
    ['d10', 'التقسيم العاشر D10', 'المهنة والمكانة', 10, 'يوضح طريقك المهني وما تُعرف به وكيف تتعامل مع النجاح.', 'saturn', 'زحلك'],
    ['d12', 'التقسيم الثاني عشر D12', 'الوالدان والجذور', 12, 'يوضح ما ورثته من والديك وأصلك، وكيف يظهر أثر البيت الأول الذي نشأت فيه.', 'sun', 'شمسك'],
    ['d60', 'التقسيم الستون D60', 'العدسة الدقيقة', 60, "تقسيم شديد الحساسية لوقت الميلاد. تُقرأ نصوصه كقراءة ضمن حدود المدخلات، لا كإثبات لحياة سابقة أو رصيد موروث.", 'moon', 'قمرك']
  ];
  var PL = [['sun', 'الشمس'], ['moon', 'القمر'], ['mars', 'المريخ'], ['mercury', 'عطارد'], ['jupiter', 'المشتري'], ['venus', 'الزهرة'], ['saturn', 'زحل'], ['node', 'راهو']];
  function norm(x) { return ((x % 360) + 360) % 360; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function body(ch, k) { var l = ch.bodies || []; for (var i = 0; i < l.length; i++) if (String(l[i].key).toLowerCase() === k) return l[i];
    /* راهو وكيتو بالعقدة المتوسطة (المعيار الكلاسيكي)؛ الحقيقية احتياط فقط لو المتوسطة غير موجودة */
    if (k === 'node') return body(ch, 'truenode'); return null; }
  function lunarUnits(x){var u=norm(x)*3/10;return Math.min(108-1e-12,Math.abs(u-Math.round(u))<1e-12?Math.round(u):u)}
  function div(lon, n) {
    var sg = Math.floor(norm(lon) / 30), pos = norm(lon) % 30, part = Math.min(n - 1, Math.floor(pos * n / 30 + 1e-11));
    var start;
    if (n === 1) return sg;                                   // D1 راشي: البرج نفسه
    if (n === 2) return ((sg % 2 === 0) === (part === 0)) ? 4 : 3; // D2 هورا: الفردي يبدأ بالأسد (الشمس) والزوجي بالسرطان (القمر)
    if (n === 12 || n === 60) start = sg;                      // D12 ودي 60: العدّ من البرج نفسه
    if (n === 9) start = (sg % 3 === 0) ? sg : (sg % 3 === 1) ? sg + 8 : sg + 4;
    if (n === 10) start = (sg % 2 === 0) ? sg : sg + 8;
    if (n === 7) start = (sg % 2 === 0) ? sg : sg + 6;
    var mod = sg % 3, odd = sg % 2 === 0, el = sg % 4;
    if (n === 3) return (sg + 4 * part) % 12;
    if (n === 4) return (sg + 3 * part) % 12;
    if (n === 16 || n === 45) start = mod === 0 ? 0 : mod === 1 ? 4 : 8;
    if (n === 20) start = mod === 0 ? 0 : mod === 1 ? 8 : 4;
    if (n === 24) start = odd ? 4 : 3;
    if (n === 27) start = [0, 3, 6, 9][el];
    if (n === 40) start = odd ? 0 : 6;
    if (n === 5) return (odd ? [0, 10, 8, 2, 6] : [1, 5, 11, 9, 7])[part];
    if (n === 6) start = odd ? 0 : 6;
    if (n === 8) start = mod === 0 ? 0 : mod === 1 ? 8 : 4;
    if (n === 11) return (sg + 11 - part) % 12; /* Raman Ekadasamsa: reverse from the sign before the source sign. */
    if (n === 30) { /* تريمشامسا: أجزاء غير متساوية */
      var T = odd ? [[5, 0], [10, 10], [18, 8], [25, 2], [30, 6]] : [[5, 1], [12, 5], [20, 11], [25, 9], [30, 7]];
      for (var q = 0; q < 5; q++) if (pos < T[q][0]) return T[q][1];
      return T[4][1];
    }
    return (start + part) % 12;
  }
  function dt(ms, timeZone) {
    var options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    if (timeZone) options.timeZone = timeZone;
    try { return new Intl.DateTimeFormat('ar-EG', options).format(new Date(ms)); }
    catch (e) { return new Date(ms).toLocaleString('ar-EG', options); }
  }
  function dashas(moonLon, birthMs, through) {
    if (!Number.isFinite(moonLon) || !Number.isFinite(birthMs)) throw new RangeError("Invalid birth data");
    moonLon=((moonLon%360)+360)%360;
    var unit = lunarUnits(moonLon)/4, n = Math.floor(unit), frac = 1 - (unit - n), i = n % 9;
    var list = [], t = birthMs - YRS[i] * (1 - frac) * DAY;
    // The first maha starts before birth. Include the next cycle if the requested date needs it.
    var count = Number.isFinite(through) ? 9 * Math.max(1, Math.floor((through-t)/(120*DAY))+1) : 9;
    if (count > 9000) throw new RangeError("Invalid date");
    for (var k = 0; k < count; k++) { var j = (i + k) % 9, len = YRS[j] * DAY; list.push({ lord: j, s: t, e: t + len }); t += len; }
    return list;
  }
  function antars(m) {
    var out = [], t = m.s, total = m.e - m.s;
    for (var k = 0; k < 9; k++) { var j = (m.lord + k) % 9, len = total * YRS[j] / 120, e=k===8?m.e:t+len; out.push({ lord: j, s: t, e: e }); t=e; }
    return out;
  }
  function cur(list, now) { for (var i = 0; i < list.length; i++) if (now >= list[i].s && now < list[i].e) return list[i]; return list[list.length - 1]; }
  function table(head, rows) { return '<div class="eam-table-wrap"><table class="eam-table"><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>'; }
  function render(result, ch, natal, helpers) {
    var moon = body(ch, 'moon'); if (!moon) return;
    window.AqVedic.last = { ch: ch, natal: natal };
    var now = Date.now(), birthMs = (natal && isFinite(natal.utcMs)) ? natal.utcMs : (ch.jde - 2440587.5) * 864e5;
    var u = Math.floor(lunarUnits(moon.lon)), n = Math.floor(u/4), pada = u%4 + 1, nk = NK[n];
    var h = '';
    h += '<section class="eam-card vx"><h4>منزلك القمري</h4><p><b>' + nk[0] + '</b> · القدم ' + pada + ' · قمرك في برج ' + SG[Math.floor(moon.lon / 30)] + ' · حاكم المنزل ' + LORDS[n % 9] + '</p><p>' + nk[1] + '</p></section>';
    var ref = Math.max(now,birthMs), ds = dashas(moon.lon, birthMs,ref), cm = cur(ds, ref), ca = cur(antars(cm), ref), tz = natal && natal.timeZone;
    var asc = ch.known ? Math.floor(ch.asc / 30) : null;
    var hs = function (b) { return asc === null || !b ? null : ((Math.floor(b.lon / 30) - asc + 12) % 12); };
    var lordKey = ['node', 'venus', 'sun', 'moon', 'mars', 'node', 'jupiter', 'saturn', 'mercury'][ca.lord];
    var lb = body(ch, lordKey); if (lb && ca.lord === 0) lb = { lon: norm(lb.lon + 180) };
    var lh = hs(lb);
    var yr = (now<birthMs?'<p>عند الميلاد تبدأ القراءة بفترة ':'<p>أنت الآن في فترة ') + LORDS[cm.lord] + ' الكبرى، وفي داخلها فترة ' + LORDS[ca.lord] + ' الصغرى، من ' + dt(ca.s, tz) + ' إلى ' + dt(ca.e, tz) + '.</p><p>' + LT[ca.lord] + '</p>';
    if (lh !== null) {
      yr += '<p>' + (ca.lord === 0 ? 'كيتو' : ca.lord === 5 ? 'راهو' : LORDS[ca.lord]) + ' في بيتك ' + (lh + 1) + ': ' + HT[lh] + '</p>';
    } else yr += '<p class="eam-note">وقت الميلاد غير معروف، لذلك لا نقدر نحدد البيت الذي تعمل فيه هذه الفترة.</p>';
    var sat = helpers && helpers.saturnSign ? helpers.saturnSign() : null;
    if (sat !== null) {
      var d = (sat - Math.floor(moon.lon / 30) + 12) % 12, idx = d === 11 ? 0 : d === 0 ? 1 : d === 1 ? 2 : -1;
      yr += '<p>' + (idx >= 0 ? SS[idx] : 'زحل الآن خارج دائرة ساتي ساتي بالنسبة لقمرك، فالضغط الأثقل ليس عليك اليوم.') + '</p>';
    }
    h += '<section class="eam-card vx"><h4>قراءة سنتك الحالية</h4>' + yr + '</section>';
    h += '<section class="eam-card vx"><h4>رحلة الفترات الكبرى (ماها داشا)</h4>' + table(['الفترة', 'من', 'إلى'], ds.map(function (x) { var carriesBirth=x.s<birthMs&&birthMs<x.e; return '<tr' + (x === cm ? ' class="vx-on"' : '') + '><th>' + LORDS[x.lord] + (x === cm ? ' · الآن' : '') + (carriesBirth ? ' · الرصيد عند الميلاد' : '') + '</th><td>' + dt(carriesBirth ? birthMs : x.s, tz) + '</td><td>' + dt(x.e, tz) + '</td></tr>'; })) + '</section>';
    h += '<section class="eam-card vx"><h4>داخل فترة ' + LORDS[cm.lord] + ' (أنتر داشا)</h4>' + table(['الفترة الصغرى', 'من', 'إلى'], antars(cm).map(function (x) { return '<tr' + (x === ca ? ' class="vx-on"' : '') + '><th>' + LORDS[x.lord] + (x === ca ? ' · الآن' : '') + '</th><td>' + dt(x.s, tz) + '</td><td>' + dt(x.e, tz) + '</td></tr>'; })) + '</section>';
    h += "<p class=\"eam-note\">الحسابات على نظام لاهيري وبيوت البرج الكامل. </p>";
    var box = document.createElement('div'); box.className = 'vx-wrap'; box.innerHTML = h;
    var host = result.querySelector('.eam-copy-anchor') || result; host.insertBefore(box, result.querySelector('.aq-copy-map-btn'));
    var top = document.createElement('div'); top.className = 'vx-wrap vx-top'; top.innerHTML = '<section class="eam-card vx vc-card" id="vx-vargas"></section>';
    var head = result.querySelector('.eam-result-head'); if (head && head.parentNode) head.parentNode.insertBefore(top, head.nextSibling); else result.insertBefore(top, result.firstChild);
    if (window.AqVedicChart) window.AqVedicChart.mount(top.querySelector('#vx-vargas'), ch, natal);
    if (window.AqeeqGender) window.AqeeqGender.apply(box, natal && natal.gender);
  }
  window.AqVedic = { T: { NK: NK, LT: LT, HT: HT, SS: SS, LORDS: LORDS, SG: SG }, render: render, div: div, lunarUnits: lunarUnits, dashas: dashas, antars: antars, current: cur };
})();
