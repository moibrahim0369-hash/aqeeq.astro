/* عقيق أسترو — أول فتح (v1 المعتمد 2026-12-03). موبايل فقط.
   شاشات بيضاء، أزرار ذهبية، الشريط مخفي حتى خطوة الجولة.
   مستقل تمامًا: لا يعدّل auth ولا profile ولا first-run القديم.
   المفتاح: window.AQ_FIRSTOPEN = {on, legacyTour, maxWidth, key}
   - on:false        → الملف لا يعمل خالص.
   - legacyTour:false → تور أول فتح القديم (#aq-fr) بيتقفل بمفتاحه المحفوظ، وكوده كما هو.
   إعادة التور القديم = legacyTour:true فقط. */
(function () {
  'use strict';
  var CFG = { on: window.AQ_AUTO_WELCOME !== false, legacyTour: (window.AQ_LEGACY_FIRST_RUN === true), maxWidth: 1100, key: 'aq-firstopen-v1' };
  window.AQ_FIRSTOPEN = CFG;
  if (!CFG.on || window.__aqfoV1) return;
  window.__aqfoV1 = 1;

  var html = document.documentElement;
  var root = null, tourEl = null, spotEl = null, idx = 0, finished = false;

  function isMobile() {
    try { return window.matchMedia('(max-width:' + CFG.maxWidth + 'px)').matches; } catch (e) { return window.innerWidth <= CFG.maxWidth; }
  }
  /* التور القديم (#aq-fr) بيتقفل بمفتاحه المحفوظ — موبايل فقط، فسطح المكتب زي ما هو. */
  try { if (!CFG.legacyTour && isMobile()) localStorage.setItem('aq-fr-seen-v1', '1'); } catch (e) {}
  function seen() { try { return localStorage.getItem(CFG.key) === '1'; } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(CFG.key, '1'); } catch (e) {} }

  var GMAIL_ICO = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
  var PHONE_ICO = '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
  var MAIL_ICO = '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z"/><path d="m4 7 8 6 8-6"/></svg>';

  function dots(n) {
    var s = '';
    for (var i = 0; i < 5; i++) s += '<i class="' + (i === n ? 'on' : '') + '"></i>';
    return '<div class="dots">' + s + '</div>';
  }

  function markup() {
    return '' +
      '<div class="stage">' +
        '<section class="s on">' +
          '<div class="body">' +
            '<div class="mark"><img src="assets/images/brand/logo-mark-160.png" alt="عقيق أسترو"></div>' +
            '<p class="wordmark">AQEEQ ASTRO</p>' +
            '<h1>عقيق أسترو</h1>' +
            '<p>منصة عربية تجمع لك علم الفلك في تطبيق واحد: خريطتك، وبرجك، وتوقعاتك، وعلاقاتك، تحت سماء واحدة.</p>' +
          '</div>' +
          '<div class="actions">' + dots(0) + '<button class="btn" data-next>التالي</button><button class="skip" type="button" data-skip>تخطّي التعريف</button></div>' +
        '</section>' +
        '<section class="s">' +
          '<div class="body">' +
            '<p class="eyebrow">من أين تبدأ</p>' +
            '<h1>خطوة واحدة، وتصل إلى مكانك</h1>' +
            '<p>تُدخل تاريخ ميلادك مرة واحدة، فنَبني لك خريطتك. بعد ذلك تجد كل يوم توقعاتك، وعبوراتك، وكل ما يهمك في مكان واحد.</p>' +
            '<p>وإن أردت، تربط شخصًا قريبًا منك وتطّلع على التوافق بينكما.</p>' +
          '</div>' +
          '<div class="actions">' + dots(1) + '<button class="btn" data-next>التالي</button><button class="skip" type="button" data-skip>تخطّي التعريف</button></div>' +
        '</section>' +
        '<section class="s">' +
          '<div class="body">' +
            '<p class="eyebrow">بياناتك الأساسية</p>' +
            '<h1>عرّفنا بنفسك</h1>' +
            '<p>الاسم واللقب، وتاريخ ومكان ميلادك. من هذه البيانات نحسب خريطتك، ومسار حياتك، ومصفوفة قدرك.</p>' +
            '<div class="field"><label for="aqfo-name">الاسم</label><input id="aqfo-name" type="text" placeholder="اسمك الأول" autocomplete="given-name"></div>' +
            '<div class="field"><label for="aqfo-nick">اللقب (ما تحب أن نناديك به)</label><input id="aqfo-nick" type="text" placeholder="اللقب"></div>' +
            '<div class="two">' +
              '<div class="field"><label for="aqfo-date">تاريخ الميلاد</label><input id="aqfo-date" type="text" placeholder="يوم / شهر / سنة" inputmode="numeric"></div>' +
              '<div class="field"><label for="aqfo-time">وقت الميلاد</label><input id="aqfo-time" type="text" placeholder="الساعة : الدقيقة"></div>' +
            '</div>' +
            '<div class="two">' +
              '<div class="field"><label for="aqfo-city">مكان الميلاد (المدينة)</label><input id="aqfo-city" type="text" placeholder="المدينة"></div>' +
              '<div class="field"><label for="aqfo-country">الدولة</label><input id="aqfo-country" type="text" placeholder="الدولة"></div>' +
            '</div>' +
            '<p class="note" style="text-align:start">يؤثر وقت الميلاد ومكانه في حساب الخريطة. إن لم تكن متأكدًا، يمكنك المتابعة وضبطهما لاحقًا.</p>' +
          '</div>' +
          '<div class="actions">' + dots(2) + '<button class="btn" data-next>التالي</button><button class="skip" type="button" data-skip>تخطّي التعريف</button></div>' +
        '</section>' +
        '<section class="s">' +
          '<div class="body">' +
            '<p class="eyebrow">الدخول</p>' +
            '<h1>سجّل دخولك</h1>' +
            '<p>لنحفظ لك خريطتك وتوقعاتك، وتعود إليها في أي وقت.</p>' +
            '<button class="btn" data-next>' + GMAIL_ICO + ' الدخول بحساب Gmail</button>' +
            '<div class="divider">أو</div>' +
            '<button class="btn ghost" type="button" data-next>' + MAIL_ICO + ' أو بالبريد الإلكتروني وكلمة السر</button>' +
          '</div>' +
          '<div class="actions">' + dots(3) + '<button class="skip" data-next>المتابعة بدون تسجيل</button></div>' +
        '</section>' +
        '<section class="s">' +
          '<div class="body">' +
            '<p class="eyebrow">وصلت</p>' +
            '<h1>هذه صفحتك</h1>' +
            '<p>من هنا تصل إلى كل شيء. سأعرض لك التبويبات في الأسفل.</p>' +
          '</div>' +
          '<div class="actions">' + dots(4) + '<button class="btn" id="aqfo-tourbtn">اعرض التبويبات</button><button class="skip" type="button" data-skip>ابدأ الاستخدام</button></div>' +
        '</section>' +
      '</div>' +
      '<div id="aqfo-tour" role="dialog" aria-live="polite">' +
        '<span class="t-num" id="aqfo-num"></span>' +
        '<p class="t-ttl" id="aqfo-ttl"></p>' +
        '<p class="t-txt" id="aqfo-txt"></p>' +
        '<div class="t-prog" id="aqfo-prog"></div>' +
        '<div class="t-row"><button class="t-done" id="aqfo-done">التالي</button><button class="t-skip" id="aqfo-skip">تخطّي</button></div>' +
      '</div>' +
      '<div id="aqfo-spot" aria-hidden="true"></div>';
  }

  function show(n) {
    var list = root.querySelectorAll('.s');
    idx = Math.max(0, Math.min(list.length - 1, n));
    for (var i = 0; i < list.length; i++) { list[i].classList.toggle('on', i === idx); list[i].scrollTop = 0; }
  }

  /* جولة التبويبات: ٥ خطوات، حلقة على كل تاب وشرح قصير */
  var STEPS = [
    { t: 'day',  n: 'يومك',     x: 'هنا تجد توقعاتك وعبورات اليوم، وكل ما يخصّ يومك في مكان واحد.' },
    { t: 'disc', n: 'اكتشف',    x: 'هنا تستكشف الأبراج والمقالات وأدوات جديدة يضيفها التطبيق.' },
    { t: 'home', n: 'الرئيسية', x: 'هنا خريطتك الفلكية وأدواتك: مصفوفة القدر، ومسار الحياة، والترانسيت.' },
    { t: 'bond', n: 'الروابط',  x: 'هنا توافقك مع من يهمّك: تربط شخصًا قريبًا وتطّلع على التوافق بينكما.' },
    { t: 'you',  n: 'أنت',      x: 'هنا حسابك وبياناتك، وقراءاتك المحفوظة، وتفضيلاتك.' }
  ];
  var AR = ['١', '٢', '٣', '٤', '٥'];
  var step = 0;

  function tabEl(id) {
    var bar = document.getElementById('aqn-v3');
    if (!bar) return null;
    if (id === 'home') return bar.querySelector('.n3-midbtn') || bar.querySelector('.n3-items a.n3-mid');
    return bar.querySelector('.n3-items a[data-t="' + id + '"] .n3-ico') || bar.querySelector('.n3-items a[data-t="' + id + '"]');
  }

  function placeSpot() {
    if (!spotEl) return;
    var el = tabEl(STEPS[step].t);
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (!r.width) return;
    var size = (STEPS[step].t === 'home') ? 88 : 34;
    spotEl.classList.toggle('mid', STEPS[step].t === 'home');
    spotEl.style.width = spotEl.style.height = size + 'px';
    spotEl.style.left = Math.round(r.left + r.width / 2 - size / 2) + 'px';
    spotEl.style.top = Math.round(r.top + r.height / 2 - size / 2) + 'px';
  }

  function renderStep() {
    var st = STEPS[step];
    var num = document.getElementById('aqfo-num'), ttl = document.getElementById('aqfo-ttl'),
        txt = document.getElementById('aqfo-txt'), prog = document.getElementById('aqfo-prog'),
        done = document.getElementById('aqfo-done');
    if (!num) return;
    num.textContent = AR[step] + ' من ٥';
    ttl.textContent = st.n;
    txt.textContent = st.x;
    var dots = '';
    for (var i = 0; i < STEPS.length; i++) dots += '<i class="' + (i === step ? 'on' : '') + '"></i>';
    prog.innerHTML = dots;
    done.textContent = (step === STEPS.length - 1) ? 'تم' : 'التالي';
    placeSpot();
    setTimeout(placeSpot, 180);
  }

  function startTour() {
    root.classList.add('aqfo-clear');
    html.classList.remove('aqfo');
    tourEl.classList.add('on');
    spotEl.classList.add('on');
    step = 0;
    renderStep();
  }

  function nextStep() {
    if (step >= STEPS.length - 1) { finish(); return; }
    step++;
    renderStep();
  }

  function finish() {
    if (finished) return;
    finished = true;
    markSeen();
    html.classList.remove('aqfo');
    if (tourEl) tourEl.classList.remove('on');
    if (spotEl) spotEl.classList.remove('on');
    if (root) {
      root.style.transition = 'opacity .25s ease';
      root.style.opacity = '0';
      setTimeout(function () { if (root && root.parentNode) root.parentNode.removeChild(root); root = null; }, 280);
    }
    window.removeEventListener('resize', placeSpot);
    window.removeEventListener('orientationchange', placeSpot);
  }

  function build() {
    if (root || seen() || !isMobile()) return;
    if (/[?&]code=/.test(location.search)) return;
    if (/[?&]nointro=1/.test(location.search)) { markSeen(); return; }
    root = document.createElement('div');
    root.id = 'aqfo';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'التعريف بعقيق أسترو');
    root.innerHTML = markup();
    document.body.appendChild(root);
    markSeen();
    tourEl = document.getElementById('aqfo-tour');
    spotEl = document.getElementById('aqfo-spot');
    html.classList.add('aqfo');

    root.addEventListener('click', function (e) {
      var n = e.target.closest('[data-next]');
      if (n) { e.preventDefault(); show(idx + 1); return; }
      if (e.target.closest('#aqfo-tourbtn')) { e.preventDefault(); startTour(); return; }
      if (e.target.closest('#aqfo-done')) { e.preventDefault(); nextStep(); return; }
      if (e.target.closest('#aqfo-skip')) { e.preventDefault(); finish(); }
      if (e.target.closest('[data-skip]')) { e.preventDefault(); finish(); }
    });
    window.addEventListener('resize', placeSpot);
    window.addEventListener('orientationchange', placeSpot);
  }

  function boot() {
    if (seen() || !isMobile()) return;
    build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 600); });
  else setTimeout(boot, 600);

  window.AqeeqFirstOpen = {
    open: function () { build(); },
    close: finish,
    reset: function () { try { localStorage.removeItem(CFG.key); } catch (e) {} }
  };
})();
