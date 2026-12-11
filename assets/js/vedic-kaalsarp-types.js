/* كال سارب دوشا: الأنواع الاثنا عشر بالاسم + الفرق بين الكاملة والجزئية + التفعيل في فترة راهو وكيتو.
   طبقة عرض فوق شاشة الدوشا الموجودة: تُلحق بطاقة بعدها ولا تغيّر أي حساب آخر. */
(function () {
  'use strict';
  if (window.__aqKsTypes) return;
  window.__aqKsTypes = true;
  var SG = ['الحمل','الثور','الجوزاء','السرطان','الأسد','العذراء','الميزان','العقرب','القوس','الجدي','الدلو','الحوت'];
  var PLANETS = ['sun','moon','mars','mercury','jupiter','venus','saturn'];
  var NM = { sun:'الشمس', moon:'القمر', mars:'المريخ', mercury:'عطارد', jupiter:'المشتري', venus:'الزهرة', saturn:'زحل' };
  function norm(x) { return ((x % 360) + 360) % 360; }
  function sgn(l) { return Math.floor(norm(l) / 30); }
  function body(ch, k) {
    var l = (ch && ch.bodies) || [], i;
    if (k === 'rahu') k = 'node';
    for (i = 0; i < l.length; i++) if (String(l[i].key).toLowerCase() === k) return l[i];
    if (k === 'node') for (i = 0; i < l.length; i++) if (String(l[i].key).toLowerCase() === 'truenode') return l[i];
    return null;
  }
  function analyze(ch) {
    var r = body(ch, 'rahu'); if (!r) return null;
    var rl = norm(r.lon), kl = norm(rl + 180), inside = [], outside = [], withRahu = [], withKetu = [];
    PLANETS.forEach(function (k) {
      var b = body(ch, k); if (!b) return;
      var d = norm(b.lon - rl);
      if (d < 180) inside.push(k); else outside.push(k);
      if (sgn(b.lon) === sgn(rl)) withRahu.push(k);
      if (sgn(b.lon) === sgn(kl)) withKetu.push(k);
    });
    var hemmed = (inside.length === 7 || inside.length === 0);
    var out = { inside: inside, outside: outside, withRahu: withRahu, withKetu: withKetu, hemmed: hemmed, dir: (inside.length === 7 ? 'direct' : (inside.length === 0 ? 'reverse' : null)), state: 'none' };
    if (hemmed && !withRahu.length && !withKetu.length) out.state = 'full';
    else if (hemmed) out.state = 'partial';
    else if (inside.length === 6 || inside.length === 1) out.state = 'partial';
    out.reason = hemmed ? (withRahu.length || withKetu.length ? 'conj' : 'clean') : (inside.length === 6 || inside.length === 1 ? 'one-out' : 'split');
    if (ch && ch.known && ch.asc != null) {
      var lag = sgn(ch.asc);
      out.rahuHouse = ((sgn(rl) - lag + 12) % 12) + 1;
      out.ketuHouse = ((sgn(kl) - lag + 12) % 12) + 1;
    } else if (ch && ch.bodies) {
      var mo = body(ch, 'moon');
      if (mo) { out.rahuHouseFromMoon = ((sgn(rl) - sgn(mo.lon) + 12) % 12) + 1; }
    }
    out.rahuSign = sgn(rl); out.ketuSign = sgn(kl);
    return out;
  }
  var T = {
    what: 'كال سارب دوشا تتشكل حين تقع الكواكب السبعة كلها على جانب واحد من محور راهو وكيتو، فتصير محصورة بين الرأس والذيل كما تحيط الحية بجسدها. النوع يتحدد من البيت الذي يقف فيه راهو، والبيت هو ما يقرأه المفسرون: أي منطقة من حياتك يقع عليها الضغط، وأي منطقة يُطلب منها التفريغ.',
    full: 'كاملة (بورنا): السبعة كلهم داخل القوس، ولا كوكب يقف مع راهو أو كيتو في البرج نفسه. هذا هو الشكل الكامل الذي تعنيه الكتب، وأثره يظهر في البيت الذي يقف فيه راهو وبيت كيتو المقابل له.',
    partial: 'جزئية (أرد): صورتان. الأولى أن يخرج كوكب واحد من القوس فيبقى ستة داخله، والثانية أن يكون السبعة داخل القوس لكن أحدهم يقف مع راهو أو كيتو في البرج نفسه. بعض المدارس تعدّ الثانية إلغاءً كاملًا، وأكثرها يعدّها تخفيفًا؛ والحساب هنا يذكر السبب بصراحة.',
    oneOut: 'السبب عندك: {p} خارج القوس، والبقية بين راهو وكيتو.',
    conj: 'السبب عندك: {p} في برج راهو أو كيتو نفسه، والبقية داخل القوس.',
    dasha: 'التفعيل: أثر المحور لا يسير طول العمر بالقوة نفسها. يثقل في فترة راهو الكبرى أو كيتو الكبرى، وفي فتراتهما الفرعية، وخصوصًا في فترة راهو/كيتو أو كيتو/راهو. خارج هذه الفترات يبقى المحور جزءًا من الخريطة لا حكمًا عليها. وقوة الكوكب الحاكم لبرج راهو وكيتو تخفف أو تشدد.',
    school: 'الاسم لا يضيف حكمًا: المحور هو ما يُقرأ. الكتب الكلاسيكية لا تسمي كال سارب أصلًا، والأسماء الاثنا عشر من التقليد الحديث، لكن قراءة راهو في كل بيت قديمة ومعروفة.'
  };

  var TYPES = [
    { n:'أنانت', h:1, ax:'الذات والشراكة', t:'راهو في البيت الأول: الضغط على صورتك أنت، وعلى جسدك وثقتك بنفسك، وكيتو في السابع يفكك ما تعلق به في الآخر. تمر بمراحل تعيد فيها تعريف نفسك، وتشعر أن الشريك يرى نسخة منك لم تكتمل بعد. ما يساعد: أن تبني هوية لا تعتمد على رأي أحد.' },
    { n:'كوليك', h:2, ax:'المال والأهل', t:'راهو في الثاني: طمع في الأمان المادي وكلام يُقال في غير وقته، وكيتو في الثامن يقلب الأعماق. المال يأتي على دفعات ثم يتسرب، والأسرار العائلية تطفو. ما يساعد: ميزانية مكتوبة وحدود واضحة في المال مع الأهل.' },
    { n:'فاسوكي', h:3, ax:'الجهد والتواصل', t:'راهو في الثالث: طاقة عالية في المحاولة والكلام والمبادرات الصغيرة، وكيتو في التاسع يفقدك الثقة في الطريق الكبير. تبدأ كثيرًا وتترك نصفه، وتتعلم بالمحاولة لا بالنصيحة. من أنفع صور المحور: راهو في بيت النمو. ما يساعد: إتمام شيء واحد صغير كل شهر.' },
    { n:'شانخبال', h:4, ax:'البيت والطالع العام', t:'راهو في الرابع: قلّة استقرار في البيت والأمان الداخلي، وكيتو في العاشر يفكك طموح الشهرة. تنتقل كثيرًا أو تحس أن مكانك ليس هنا. ما يساعد: أن تصنع أمانًا داخليًا لا يعتمد على جدران، وأن تفصل قيمتك عن منصبك.' },
    { n:'بادما', h:5, ax:'الإبداع والأولاد', t:'راهو في الخامس: رغبة قوية في التميز والإبداع والأولاد، وكيتو في الحادي عشر يفرغ الدوائر والأصدقاء. موهبة تحتاج صبرًا، وحمل أو أولاد قد يتأخرون أو يحتاجون عناية. ما يساعد: أن تُنجز للفكرة نفسها لا للأضواء.' },
    { n:'مها بادما', h:6, ax:'الصحة والخصوم', t:'راهو في السادس: صراع مع الخصوم والديون والصحة، وكيتو في الثاني عشر يفتح باب التخلي. راهو هنا في بيت النمو، فتخرج من الأزمات أقوى مما دخلت. ما يساعد: روتين صحي ثابت وتصفية الديون أولًا بأول.' },
    { n:'تاكشاك', h:7, ax:'الزواج والشراكات', t:'راهو في السابع: انجذاب إلى شريك مختلف أو غريب عن محيطك، وتأخير في الترسيم أو صدام بعد الزواج، وكيتو في الأول يجعلك تتخلى عن نفسك في العلاقة. ما يساعد: اتفاق واضح على الحدود قبل الارتباط، وعدم قرار الزواج في فترة ضغط.' },
    { n:'كاركوتاك', h:8, ax:'التحولات والإرث', t:'راهو في الثامن: فضول تجاه الأسرار والماوراء والمال المشترك، وكيتو في الثاني يفرغ الجيوب والكلام. تحولات مفاجئة في الإرث أو في مصدر الرزق. ما يساعد: تجنب المخاطرة بالمال كله، وتوثيق كل اتفاق مالي.' },
    { n:'شانخاتشود', h:9, ax:'الحظ والأب والإيمان', t:'راهو في التاسع: بحث دائم عن معنى، وربما سفر أو دراسة متأخرة، وكيتو في الثالث يقطع مع الإخوة أو الجهد القريب. علاقتك بالأب أو بالمرجعية تحتاج ترتيبًا. ما يساعد: أن تختار معلمًا واحدًا وتكمله بدل أن تتنقل بين عشر مدارس.' },
    { n:'غاتاك', h:10, ax:'المكانة والمهنة', t:'راهو في العاشر: طموح مهني عالٍ وسمعة تتقلب، وكيتو في الرابع يفرغ البيت. ترتفع سريعًا ثم يهدأ كل شيء فجأة، وتشعر أن النجاح لا يستقر. ما يساعد: أن تفصل من أنت عمّا تعمل، وأن تحتفظ بجذر ثابت في البيت.' },
    { n:'فيشدهر', h:11, ax:'المكاسب والدوائر', t:'راهو في الحادي عشر: رغبة كبيرة في المكاسب والأصدقاء والنفوذ، وكيتو في الخامس يفرغ المتعة والإبداع. الأرباح غير منتظمة: مبلغ كبير ثم فراغ. ما يساعد: أن تحول المكسب إلى أصل ثابت، وأن تختار دائرة صغيرة مخلصة.' },
    { n:'شيشناغ', h:12, ax:'التخلي والروح', t:'راهو في الثاني عشر: انجذاب للسفر والروح والعزلة، وكيتو في السادس يفرغ الصراع اليومي. خسائر غير مفهومة وانسحاب من المواجهة، وحاجة حقيقية للصمت. ما يساعد: أن تجعل العزلة موعدًا لا هروبًا، وأن تتابع النوم والصحة.' }
  ];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function typeOf(a) { return a && a.rahuHouse ? TYPES[a.rahuHouse - 1] : null; }
  function reasonText(a) {
    if (!a) return '';
    if (a.reason === 'conj') {
      var p = (a.withRahu.concat(a.withKetu)).map(function (k) { return NM[k]; }).join('، ');
      return T.conj.replace('{p}', p);
    }
    if (a.reason === 'one-out') return T.oneOut.replace('{p}', a.outside.map(function (k) { return NM[k]; }).join('، ') || a.inside.map(function (k) { return NM[k]; }).join('، '));
    return '';
  }
  function block(ch) {
    var a = analyze(ch); if (!a) return '';
    var t = typeOf(a);
    var stateTxt = a.state === 'full' ? T.full : (a.state === 'partial' ? T.partial : '');
    var h = '<section class="eam-card vx ks"><h4>كال سارب دوشا · الأنواع الاثنا عشر</h4>';
    h += '<p class="dq-lead">' + esc(T.what) + '</p>';
    if (t) {
      h += '<div class="vc-head"><span class="vc-kick">النوع</span><h4>' + esc(t.n) + ' · راهو في البيت ' + a.rahuHouse + '</h4>';
      h += '<p class="vc-band"><b>المحور:</b> ' + esc(t.ax) + ' — راهو في ' + esc(SG[a.rahuSign]) + ' (البيت ' + a.rahuHouse + ')، وكيتو في ' + esc(SG[a.ketuSign]) + ' (البيت ' + a.ketuHouse + ').</p>';
      h += '<p class="vc-band">' + esc(t.t) + '</p></div>';
    } else if (a.rahuHouseFromMoon) {
      h += '<p class="vc-note">وقت الميلاد غير معروف، فالنوع لا يتحدد (هو مربوط ببيت راهو من الطالع). راهو في برج ' + esc(SG[a.rahuSign]) + '، ويقع في البيت ' + a.rahuHouseFromMoon + ' من القمر.</p>';
    }
    if (stateTxt) {
      h += '<p><b>' + (a.state === 'full' ? 'كاملة' : 'جزئية') + ':</b> ' + esc(stateTxt) + '</p>';
      var r = reasonText(a); if (r) h += '<p class="vc-note">' + esc(r) + '</p>';
    }
    h += '<p><b>التفعيل:</b> ' + esc(T.dasha) + '</p>';
    h += '<ul class="ks-types">' + TYPES.map(function (x, i) { return '<li class="' + (t && t.n === x.n ? 'on' : '') + '">' + esc(x.n) + ' <small>راهو في البيت ' + x.h + ' · ' + esc(x.ax) + '</small></li>'; }).join('') + '</ul>';
    h += '<p class="vc-note">' + esc(T.school) + '</p></section>';
    return h;
  }
  var Core = window.AqDoshaCore;
  if (Core && Core.compute) {
    var oc = Core.compute;
    Core.compute = function (ch) {
      var res = oc.apply(this, arguments);
      try {
        var a = analyze(ch);
        if (res && res.doshas && res.doshas.kaalsarp && a) {
          var t = typeOf(a);
          if (a.state === 'partial' && res.doshas.kaalsarp.present === true) res.doshas.kaalsarp.present = 'partial';
          if (a.state !== 'none') {
            if (t) res.doshas.kaalsarp.lines.push('النوع: ' + t.n + ' — راهو في البيت ' + a.rahuHouse + '، وكيتو في البيت ' + a.ketuHouse + '.');
            var r = reasonText(a); if (r) res.doshas.kaalsarp.lines.push(r);
          }
        }
        res.__ks = a;
      } catch (e) {}
      return res;
    };
  }
  function inject(result, ch) {
    var V = window.AqVedic; if (!V || !V.render) return;
    var html = block(ch); if (!html) return;
    var host = result.querySelector('.dq-wrap');
    var box = document.createElement('div'); box.className = 'vx-wrap ks-wrap'; box.innerHTML = html;
    if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling); else result.appendChild(box);
  }
  var V = window.AqVedic;
  if (V && V.render) {
    var or = V.render;
    V.render = function (result, ch, natal, helpers) {
      or.apply(this, arguments);
      try { inject(result, ch); } catch (e) { console.warn(e); }
    };
  }
  window.AqKaalSarpTypes = { analyze: analyze, block: block, TYPES: TYPES };
})();
