/* عقيق أسترو — إشعارات الويب (اشتراك + خطة اليوم)
   يحمّل بعد supabase-client.js. لا يعمل إلا لمستخدم مسجّل وعنده خريطة محفوظة.
   الموافقة تظهر مرة واحدة، وبعدها الاشتراك يتحدّث لوحده. */
(function () {
  'use strict';

  var VAPID_PUBLIC = 'BIZa_IFAvq0VdJJ4WzAdENy984jUEjPR6_zx2StkXsLeSgC5lD8TtRYSphwkL8_ggx9HqGUAeLeVifE0DjW6-Ps';
  var ICON = '/icons/icon-192.png';
  var BADGE = '/icons/favicon-96.png';
  var ASKED_KEY = 'aq_notif_asked_v1';
  var SLOTS = [
    { slot: 'morning', h: 8, m: 10, kind: 'long' },
    { slot: 'noon', h: 13, m: 40, kind: 'question' },
    { slot: 'evening', h: 18, m: 20, kind: 'transit' },
    { slot: 'night', h: 22, m: 5, kind: 'short' }
  ];

  var PLANET = {
    sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ',
    jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو'
  };
  var ASPECT = {
    conj: 'يقترن بـ', opp: 'يقابل', sq: 'يربّع', tri: 'يثلّث', sx: 'يسدّس'
  };

  var THEME = {
    sun: 'الطاقة التي تصرفها اليوم في الخارج أرخص مما تظن. الشمس تضع ضوءها على موضع كنت تخفيه تحت الانشغال.',
    moon: 'ما تشعر به اليوم أقدم من اليوم نفسه. القمر يمرّ على موضع تعرف ردّة فعله جيداً.',
    mercury: 'حديث لم يُقل بعد يشتغل في رأسك أكثر من اللازم. عطارد يلمس ما تفكر فيه دائماً.',
    venus: 'قيمتك تُقاس اليوم بما تقبله من الآخرين. راقب ما توافق عليه بسرعة.',
    mars: 'الغضب اليوم ليس دليلاً على قوة، بل على حدٍّ تريد أن تحميه.',
    jupiter: 'شيء فيك يريد أن يتّسع، وأنت تؤجله خوفاً من حجمه.',
    saturn: 'حدٌّ لا تستطيع تجاوزه اليوم، وليس أمامك إلا أن تحترمه.',
    uranus: 'قرار تظن أنه مفاجئ كان جاهزاً منذ زمن، وينتظر فقط إذناً منك.',
    neptune: 'شيء تظنه واضحاً اليوم ليس كذلك. الوضوح يعود بعد يومين.',
    pluto: 'ما تحاول السيطرة عليه هو ما يسيطر عليك.'
  };

  var CLOSE = {
    conj: 'ما يبدأ اليوم لا يشبه ما ينتهي. راقب الساعة الأولى.',
    opp: 'الضغط يجيء من الخارج، لكن الجواب منك.',
    sq: 'التوتر ليس خطأً؛ هو المكان الذي يتغيّر فيه شيء.',
    tri: 'الباب مفتوح اليوم، لكنه لا يبقى مفتوحاً.',
    sx: 'فرصة صغيرة، إن لم تُستَخدم اليوم لا تعود بنفس الشكل.'
  };

  var QUESTIONS = [
    'كيف أفرّق بين ما أريده وما أخاف أن أفقده؟',
    'ما الذي أفعله حتى لا يظن أحد أنني توقفت؟',
    'لو لم يكن أحد يراقب، ما الذي كنت سأتوقف عنه اليوم؟',
    'ما الذي أسمّيه صبراً وهو في الحقيقة خوف من الكلام؟',
    'متى كانت آخر مرة قلت فيها «لا» ولم أشرح بعدها؟',
    'ما الذي أخذه مني الوقت، وما الذي أخذته أنا من نفسي؟',
    'لمن أقول «أنا بخير» وأنا أعرف أنني لست كذلك؟',
    'ما الشيء الذي أفعله لأنه يشبهني، وما الشيء الذي أفعله لأنه يشبه ما يتوقعونه مني؟',
    'ما الذي سأندم على تأجيله بعد سنة؟',
    'أين أضع طاقتي لأنها تستحق، وأين أضعها لأنني تعوّدت؟',
    'ما الذي أخافه في أن أكون مرتاحاً؟',
    'كم من قراراتي هذا الشهر كانت إجابات على سؤال لم يسألني أحد؟'
  ];

  var SHORTS = [
    'اليوم للإغلاق لا للبداية',
    'لا تُجِب قبل أن تعرف ما تشعر به',
    '«لا» مرة واحدة، بهدوء، ومن غير تفسير',
    'الهدوء على السطح، والازدحام تحت',
    'لا تقرر شيئاً قبل الرابعة',
    'أغلق باباً واحداً اليوم، ولو صغيراً',
    'الجواب الذي تؤجله هو الجواب',
    'شيء واحد يكفي اليوم',
    'لا تُفسّر نفسك لمن لم يسأل',
    'الراحة ليست مكافأة، بل شرط',
    'ما تشعر به الآن سيمرّ، لكنه صحيح',
    'لا تُقارن بدايتك بمنتصف غيرك'
  ];

  var RETRO = {
    mercury: 'ثلاثة أسابيع تعود فيها محادثات لم تُغلق، وتظهر فيها أخطاء قديمة كأنها جديدة. لا توقّع الآن، ولا تُرسل الرسالة التي كتبتها وأنت متعب.',
    venus: 'أربعة أسابيع يعود فيها حديث قديم، أو سؤال قديم عن قيمتك. لا تُغلق باباً الآن؛ الأبواب تُغلق بعد أن تهدأ.',
    mars: 'شهران تنخفض فيهما سرعتك، ويصبح الغضب أقرب إلى السطح. لا تبدأ معركة جديدة هذا الأسبوع.',
    jupiter: 'أشهر يعود فيها سؤال الاتساع: أين أضع طاقتي؟ لا توسّع شيئاً قبل أن تعرف ما تريد أن يكبر.',
    saturn: 'أشهر تُعيد فيها النظر في حدٍّ وضعته لنفسك. بعض الحدود كانت حماية، وبعضها صار سجناً.',
    uranus: 'أشهر يتغيّر فيها ما ظننته ثابتاً. لا تقاوم التغيير، فقط لا تتخذه كله في يوم واحد.',
    neptune: 'أشهر يضعف فيها الوضوح. لا توقّع عقداً، ولا تُبنِ حكماً على ما تشعر به الآن.',
    pluto: 'أشهر تُعاد فيها ترتيب أشياء عميقة. ما يخرج من حياتك الآن كان قد انتهى قبل ذلك.'
  };

  var SIGNS = ['الحمل', 'الثور', 'الجوزاء', 'السرطان', 'الأسد', 'العذراء', 'الميزان', 'العقرب', 'القوس', 'الجدي', 'الدلو', 'الحوت'];

  function supabaseClient() { return window.aqeeqSupabase || null; }
  function todayKey(d) {
    var t = d || new Date();
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  }
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h);
  }
  function pickFrom(arr, seed) { return arr[seed % arr.length]; }

  /* ---------- حساب العبور الشخصي ---------- */
  function aspectsTo(natalLon, transLon) {
    var d = Math.abs(((transLon - natalLon) % 360 + 540) % 360 - 180);
    var orbs = [[0, 'conj', 3], [180, 'opp', 3], [90, 'sq', 2.5], [120, 'tri', 2.5], [60, 'sx', 2]];
    for (var i = 0; i < orbs.length; i++) {
      if (Math.abs(d - orbs[i][0]) <= orbs[i][2]) return { type: orbs[i][1], orb: Math.abs(d - orbs[i][0]) };
    }
    return null;
  }
  var WEIGHT = { pluto: 10, saturn: 9, uranus: 8, neptune: 8, jupiter: 7, mars: 6, sun: 5, venus: 4, mercury: 3, moon: 2 };

  function strongestTransit(natal, nowBodies) {
    var best = null;
    Object.keys(nowBodies).forEach(function (tk) {
      if (!PLANET[tk] || tk === 'moon') return;
      var t = nowBodies[tk];
      if (!t || typeof t.lon !== 'number') return;
      natal.forEach(function (nb) {
        if (!PLANET[nb.key]) return;
        var a = aspectsTo(nb.lon, t.lon);
        if (!a) return;
        var score = (WEIGHT[tk] || 1) * 10 + (WEIGHT[nb.key] || 1) * 4 - a.orb * 3;
        if (!best || score > best.score) best = { t: tk, n: nb.key, type: a.type, orb: a.orb, score: score };
      });
    });
    return best;
  }

  function stationOrIngress(natalIgnored, nowBodies, ydBodies) {
    var keys = Object.keys(PLANET);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var t = nowBodies[k], y = ydBodies[k];
      if (!t || !y) continue;
      var tr = (typeof t.retro === 'boolean') ? t.retro : (typeof t.speed === 'number' ? t.speed < 0 : false);
      var yr = (typeof y.retro === 'boolean') ? y.retro : (typeof y.speed === 'number' ? y.speed < 0 : false);
      if (tr !== yr) return { kind: 'station', planet: k, retro: tr };
      if (t.sign !== y.sign) return { kind: 'ingress', planet: k, sign: t.sign };
    }
    return null;
  }

  /* نخطّط ٧ أيام قدام في كل مرة يفتح فيها المستخدم الموقع: اللي ما يفتحش بكرة
     يبقى عنده إشعارات لباقي الأسبوع بدل ما يقف خالص. */
  var HORIZON_DAYS = 7;

  function buildPlan(natalChart, seedKey, dayOffset) {
    var Astro = window.Astro, T = window.AqTransit;
    if (!Astro || !T || !natalChart || !natalChart.bodies) return null;
    var offset = Math.max(0, Math.floor(dayOffset || 0));
    var now = Date.now();
    var dayStart = new Date();
    dayStart.setHours(0, 0, 0, 0);
    dayStart = new Date(dayStart.getTime() + offset * 864e5);
    var noon = dayStart.getTime() + 12 * 36e5;          /* منتصف اليوم المحلي */
    var nowBodies = T.bodies(noon);
    var ydBodies = T.bodies(noon - 864e5);
    var natal = natalChart.bodies.filter(function (b) { return PLANET[b.key]; });
    var seed = hash(seedKey + '|' + todayKey(dayStart));

    var out = [];

    /* 1) تذكير طويل من أقوى عبور */
    var top = strongestTransit(natal, nowBodies);
    if (top) {
      out.push({
        kind: 'long',
        title: PLANET[top.t] + ' ' + ASPECT[top.type] + ' ' + PLANET[top.n] + ' في خريطتك',
        body: THEME[top.t] + ' ' + CLOSE[top.type]
      });
    } else {
      out.push({ kind: 'long', title: pickFrom(SHORTS, seed), body: 'اليوم لا شيء يضغط عليك من السماء. استخدم الهدوء في شيء أُجّل.' });
    }

    /* 2) سؤال */
    out.push({ kind: 'question', title: pickFrom(QUESTIONS, seed >> 3), body: '' });

    /* 3) عبور جديد: رجوع أو دخول برج */
    var ev = stationOrIngress(null, nowBodies, ydBodies);
    if (ev && ev.kind === 'station') {
      var nm = PLANET[ev.planet];
      out.push({
        kind: 'transit',
        title: ev.retro ? (nm + ' يبدأ رجوعه اليوم') : (nm + ' يستأنف سيره اليوم'),
        body: RETRO[ev.planet] || ''
      });
    } else if (ev && ev.kind === 'ingress') {
      out.push({
        kind: 'transit',
        title: PLANET[ev.planet] + ' يدخل ' + SIGNS[ev.sign] + ' اليوم',
        body: 'ثلاثة أسابيع يتغيّر فيها مزاج الأشياء الصغيرة. راقب ما يتحرك من غير أن تدفعه.'
      });
    }

    /* 4) قصير */
    out.push({ kind: 'short', title: pickFrom(SHORTS, seed >> 7), body: '' });

    var rows = out.map(function (item) {
      var slot = SLOTS.filter(function (s) { return s.kind === item.kind; })[0];
      if (!slot) return null;
      var fire = new Date(dayStart.getTime());
      fire.setHours(slot.h, slot.m, 0, 0);
      return {
        day: todayKey(dayStart),
        slot: slot.slot,
        kind: item.kind,
        title: item.title,
        body: item.body || '',
        url: '/#for-you',
        fire_at: fire.toISOString(),
        status: 'pending'
      };
    }).filter(Boolean);

    /* لا نُرجع موعدًا فات: لو فتح الموقع ١١ بالليل، مش معقوله يوصله إشعار ٨ الصبح. */
    return rows.filter(function (r) { return new Date(r.fire_at).getTime() > now; });
  }

  /* ---------- واجهة الموافقة ---------- */
  function injectStyle() {
    if (document.getElementById('aq-notif-style')) return;
    var css = ''
      + '.aq-nf{position:fixed;inset-inline:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:9998;'
      + 'background:linear-gradient(160deg,rgba(255,255,255,.97),rgba(255,250,240,.95));border:1px solid rgba(200,150,58,.55);'
      + 'border-radius:22px;box-shadow:0 18px 40px rgba(120,70,30,.22);padding:15px 16px 13px;font-family:Cairo,system-ui,sans-serif;direction:rtl}'
      + '.aq-nf b{display:block;font-weight:800;font-size:.95rem;color:#5a182a;margin:0 0 4px}'
      + '.aq-nf p{margin:0 0 12px;font-size:.79rem;font-weight:600;color:#5c4a3d;line-height:1.7}'
      + '.aq-nf .r{display:flex;gap:8px}'
      + '.aq-nf button{flex:1;font-family:Cairo,sans-serif;font-weight:800;font-size:.8rem;border-radius:999px;padding:9px 0;cursor:pointer;border:1px solid rgba(200,150,58,.6)}'
      + '.aq-nf .go{background:linear-gradient(135deg,#5a182a,#7d2a41);color:#fdf3df;border-color:rgba(90,24,42,.8)}'
      + '.aq-nf .no{background:rgba(255,255,255,.9);color:#8a6a2f}'
      + '.aq-nf .x{position:absolute;inset-inline-start:10px;top:8px;background:none;border:0;color:#b08a45;font-size:.9rem;padding:2px 6px}';
    var s = document.createElement('style');
    s.id = 'aq-notif-style';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function showConsent(onYes, onNo) {
    injectStyle();
    var box = document.createElement('div');
    box.className = 'aq-nf';
    box.innerHTML = '<button class="x" type="button" aria-label="إغلاق">×</button>'
      + '<b>إشعارات عقيق</b>'
      + '<p>3 أو 4 إشعارات في اليوم من خريطتك، مش أكتر. تقدر توقفها في أي وقت.</p>'
      + '<div class="r"><button class="go" type="button">شغّلها</button><button class="no" type="button">مش دلوقتي</button></div>';
    document.body.appendChild(box);
    function close() { if (box.parentNode) box.parentNode.removeChild(box); }
    box.querySelector('.x').addEventListener('click', function () { close(); onNo(); });
    box.querySelector('.no').addEventListener('click', function () { close(); onNo(); });
    box.querySelector('.go').addEventListener('click', function () { close(); onYes(); });
  }

  /* ---------- الاشتراك ---------- */
  function urlBase64ToUint8Array(base64String) {
    var padding = '='.repeat((4 - base64String.length % 4) % 4);
    var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(base64);
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; ++i) out[i] = raw.charCodeAt(i);
    return out;
  }

  async function ensureSubscribed(supabase, userId) {
    if (!('serviceWorker' in navigator)) return false;
    var reg;
    try { reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' }); }
    catch (e) { return false; }
    await navigator.serviceWorker.ready;
    var sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC)
      });
    }
    var j = sub.toJSON ? sub.toJSON() : { endpoint: sub.endpoint, keys: {} };
    var keys = j.keys || {};
    if (!j.endpoint || !keys.p256dh || !keys.auth) return false;
    var tz = 'UTC';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) {}
    var res = await supabase.from('push_subscriptions').upsert({
      user_id: userId,
      endpoint: j.endpoint,
      p256dh: keys.p256dh,
      auth_key: keys.auth,
      tz: tz,
      ua: (navigator.userAgent || '').slice(0, 300),
      disabled: false
    }, { onConflict: 'endpoint' });
    return !res.error;
  }

  async function planToday(supabase, userId) {
    var ctx = null;
    try { ctx = window.AqeeqChartContext && window.AqeeqChartContext.getMine(); } catch (e) {}
    var chart = ctx && ctx.ch ? ctx.ch : null;
    if (!chart) return false;
    var rows = [];
    for (var d = 0; d < HORIZON_DAYS; d++) {
      var part = buildPlan(chart, userId, d) || [];
      for (var i = 0; i < part.length; i++) { part[i].user_id = userId; rows.push(part[i]); }
    }
    if (!rows.length) return false;
    var res = await supabase.from('notification_queue').upsert(rows, { onConflict: 'user_id,day,slot', ignoreDuplicates: true });
    return !res.error;
  }

  async function boot() {
    var supabase = supabaseClient();
    if (!supabase || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    var sess;
    try { sess = await supabase.auth.getSession(); } catch (e) { return; }
    var session = sess && sess.data ? sess.data.session : null;
    if (!session) return;
    var uid = session.user.id;

    var prof;
    try {
      prof = await supabase.from('profiles').select('birth_date').eq('id', uid).maybeSingle();
    } catch (e) { return; }
    if (!prof || prof.error || !prof.data || !prof.data.birth_date) return;

    if (Notification.permission === 'granted') {
      var ok = await ensureSubscribed(supabase, uid).catch(function () { return false; });
      if (ok) await planToday(supabase, uid).catch(function () {});
      return;
    }
    if (Notification.permission === 'denied') return;

    /* بلا أي كرت أو زرار مننا: أول لمسة طبيعية من المستخدم بنطلب فيها إذن النظام مرة واحدة.
       النافذة اللي بتظهر بيرسمها الأيفون/الأندرويد نفسه، ومفيش طريقة نستغنى عنها تقنيًا. */
    armPermission(supabase, uid);
  }

  var armed = false;
  function armPermission(supabase, uid) {
    if (armed) return;
    armed = true;
    function grant() {
      ensureSubscribed(supabase, uid).then(function (ok) {
        if (ok) planToday(supabase, uid).catch(function () {});
      }).catch(function () {});
    }
    function ask() {
      document.removeEventListener('pointerdown', ask, true);
      document.removeEventListener('touchend', ask, true);
      var p;
      try { p = Notification.requestPermission(); } catch (e) { return; }
      if (p && p.then) p.then(function (r) { if (r === 'granted') grant(); }).catch(function () {});
      else if (Notification.permission === 'granted') grant();
    }
    document.addEventListener('pointerdown', ask, true);
    document.addEventListener('touchend', ask, true);
  }

  function start() {
    boot().catch(function () {});
    /* إعادة التخطيط عند تغيّر الجلسة (دخول جديد) */
    var supabase = supabaseClient();
    if (supabase && supabase.auth && supabase.auth.onAuthStateChange) {
      supabase.auth.onAuthStateChange(function (evt, session) {
        if (session && Notification.permission === 'granted') {
          ensureSubscribed(supabase, session.user.id)
            .then(function (ok) { if (ok) return planToday(supabase, session.user.id); })
            .catch(function () {});
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.AqeeqNotifications = { buildPlan: buildPlan, planToday: planToday, ensureSubscribed: ensureSubscribed, showConsent: showConsent };
})();
