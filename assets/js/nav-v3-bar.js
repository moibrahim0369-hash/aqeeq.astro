/* AQEEQ ASTRO — شريط التنقل السفلي الجديد (nav-v3 المعتمد 2026-12-03)
   موبايل فقط. لا يلمس سطح المكتب ولا منطق الموقع القديم: يفتح نفس الأقسام الموجودة بالهاش. */
(function () {
  'use strict';
  if (window.__aqnV3) return;
  window.__aqnV3 = 1;

  var P = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  var ICO = {
    day: P('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>'),
    disc: P('<circle cx="12" cy="12" r="8.8"/><path d="M15.6 8.4l-2.2 5-5 2.2 2.2-5z"/>'),
    home: P('<path d="M4 11.2 12 4.2l8 7v8.2a1 1 0 0 1-1 1h-5.2v-6h-3.6v6H5a1 1 0 0 1-1-1z"/>'),
    bond: P('<circle cx="9" cy="12" r="5.4"/><circle cx="15" cy="12" r="5.4"/>'),
    you: P('<circle cx="12" cy="8.2" r="3.6"/><path d="M4.6 20.2a7.4 7.4 0 0 1 14.8 0"/>')
  };
  var TABS = [
    { id: 'day', n: 'يومك', i: 'day', h: '#today' },
    { id: 'disc', n: 'اكتشف', i: 'disc', h: '#featured-content' },
    { id: 'home', n: 'الرئيسية', i: 'home', mid: 1, h: '#home' },
    { id: 'bond', n: 'الروابط', i: 'bond', h: '#relationships' },
    { id: 'you', n: 'أنت', i: 'you', h: '#for-you' }
  ];

  function tabFor(hash) {
    var h = (hash || '').toLowerCase();
    if (h === '' || h === '#home' || h === '#top') return 'home';
    if (h.indexOf('#today') === 0) return 'day';
    if (h.indexOf('#featured') === 0) return 'disc';
    if (h.indexOf('#compat') === 0 || h.indexOf('#relationships') === 0 || h.indexOf('#synastry') === 0 ||
        h.indexOf('#composite') === 0 || h.indexOf('#matrix-compat') === 0 || h.indexOf('#lifepath-compat') === 0) return 'bond';
    if (h.indexOf('#for-you') === 0 || h.indexOf('#account') === 0) return 'you';
    return null;
  }

  var nav = null, items = null, midbtn = null, shape = null, path = null, glass = null, today = null;

  function build() {
    if (document.getElementById('aqn-v3')) { nav = document.getElementById('aqn-v3'); return; }
    nav = document.createElement('nav');
    nav.id = 'aqn-v3';
    nav.setAttribute('aria-label', 'التنقل السفلي');
    nav.innerHTML = '<div class="n3-glass" aria-hidden="true"></div>' +
      '<svg class="n3-shape" aria-hidden="true"><path fill="none" stroke="rgba(206,166,96,.42)" stroke-width="1.1"></path></svg>' +
      '<div class="n3-items"></div>' +
      '<a class="n3-midbtn" href="#home" data-t="home" aria-label="الرئيسية">' + ICO.home + '</a>';
    document.body.appendChild(nav);

    items = nav.querySelector('.n3-items');
    items.innerHTML = TABS.map(function (t) {
      if (t.mid) return '<a href="' + t.h + '" class="n3-mid" data-t="' + t.id + '"><span>' + t.n + '</span></a>';
      return '<a href="' + t.h + '" data-t="' + t.id + '"><span class="n3-ico">' + ICO[t.i] + '</span><span>' + t.n + '</span></a>';
    }).join('');
    midbtn = nav.querySelector('.n3-midbtn');
    shape = nav.querySelector('.n3-shape');
    path = nav.querySelector('.n3-shape path');
    glass = nav.querySelector('.n3-glass');
    /* الموقع يلغي backdrop-filter بـ!important على كل العناصر؛ نفرضه inline */
    var BD = 'blur(38px) saturate(1.12) brightness(1.06)';
    glass.style.setProperty('backdrop-filter', BD, 'important');
    glass.style.setProperty('-webkit-backdrop-filter', BD, 'important');

    today = document.createElement('div');
    today.id = 'aqn-today';
    today.setAttribute('aria-hidden', 'true');
    today.innerHTML = '<div class="n3-empty"><div><b>يومك</b><p>قراءتك اليومية هتظهر هنا.</p></div></div>';
    document.body.appendChild(today);

    nav.addEventListener('click', onClick);
    window.addEventListener('resize', drawShape);
    window.addEventListener('orientationchange', function () { setTimeout(drawShape, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawShape).catch(function () {});
  }

  function drawShape() {
    if (!nav) return;
    var W = nav.clientWidth, H = nav.clientHeight;
    if (W < 40 || H < 20) return;
    var mid = items.querySelector('a.n3-mid');
    var nx = mid ? (mid.offsetLeft + mid.offsetWidth / 2) : (W / 2);
    nav.style.setProperty('--nx', nx + 'px');
    var R = 26, NW = 34, ND = 42;
    /* التجويف كان 86px حوالين زر 42px، فكان محتوى الصفحة بيبان في الفراغ فوق الشريط.
       بقى ملاصق للزر. ?navfix=0 يرجّع التجويف القديم. */
    if (!/[?&]navfix=0/.test(location.search)) { NW = 34; ND = 42; }
    var d = 'M ' + R + ' 0 L ' + (nx - NW) + ' 0 C ' + (nx - 32) + ' 0 ' + (nx - 27) + ' ' + ND + ' ' + nx + ' ' + ND +
      ' C ' + (nx + 27) + ' ' + ND + ' ' + (nx + 32) + ' 0 ' + (nx + NW) + ' 0 L ' + (W - R) + ' 0 Q ' + W + ' 0 ' + W + ' ' + R +
      ' L ' + W + ' ' + H + ' L 0 ' + H + ' L 0 ' + R + ' Q 0 0 ' + R + ' 0 Z';
    shape.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    path.setAttribute('d', d);
    try { glass.style.webkitClipPath = 'path("' + d + '")'; glass.style.clipPath = 'path("' + d + '")'; } catch (e) {}
  }

  function setActive(tab) {
    if (!nav || !tab) return;
    Array.prototype.forEach.call(nav.querySelectorAll('a[data-t]'), function (a) {
      a.classList.toggle('on', a.getAttribute('data-t') === tab);
    });
  }

  /* تاب «يومك» بياخد كارت اليوم الموجود في الرئيسية بدل ما يفضل بلاسهولدر.
     مش بنبني نظام جديد: بننسخ نفس الكارت (clone) جوّه الأوفيرلاي. */
  var todayTries = 0;
  function fillToday() {
    if (!today || today.getAttribute('data-filled') === '1') return;
    /* الزائر عنده بوابة دخول من gate-v1 بتملأ الشاشة، فمش بنحط كارت ورا البوابة.
       في وضع المراجعة مفيش بوابة، فبنكمّل: كارت اليوم لو موجود، وإلا دعوة تاريخ ميلاد. */
    if (!(window.AqSession && window.AqSession.user) && !window.AQ_REVIEW_OPEN) return;
    var src = document.querySelector('.dfx-card.dfx-daily') || document.getElementById('fc-now');
    if (!src) {
      /* الكارت في الرئيسية بيتحمّل بعد الشريط، فبنحاول كام مرة بدل ما نسيب البلاسهولدر */
      if (todayTries++ < 12) setTimeout(function () { if (today.classList.contains('is-on')) fillToday(); }, 400);
      else if (window.AQ_REVIEW_OPEN) {
        /* مفيش كارت متاح للزائر: بنطلب تاريخ الميلاد بدل بلاسهولدر فاضي */
        today.innerHTML = '<div class="n3-empty"><div><b>يومك</b><p>نافذتك اليومية بتتكتب من تاريخ ميلادك.</p><p><a class="btn" href="#chart">أدخل تاريخ ميلادك</a></p></div></div>';
        today.setAttribute('data-filled', '1');
      }
      return;
    }
    var wrap = document.createElement('div');
    wrap.className = 'n3-today-body';
    var clone = src.cloneNode(true);
    /* الرسمة الكبيرة في الكارت بتاخد ألوانها من CSS الرئيسية، وجوه الشيت بتطلع سودة.
       بنشيلها هنا (زخرفة) والنص بيفضل زي ما هو. */
    Array.prototype.forEach.call(clone.querySelectorAll('svg'), function (sv) {
      if (sv.getBoundingClientRect().width > 120) sv.parentNode && sv.parentNode.removeChild(sv);
    });
    wrap.appendChild(clone);
    today.innerHTML = '';
    today.appendChild(wrap);
    today.setAttribute('data-filled', '1');
  }

  function update() {
    if (!nav) return;
    var t = tabFor(location.hash);
    if (t) setActive(t);
    var on = (location.hash || '').toLowerCase().indexOf('#today') === 0;
    if (on) fillToday(); else todayTries = 0;
    today.classList.toggle('is-on', on);
    today.setAttribute('aria-hidden', on ? 'false' : 'true');
    /* الشيت مظبوط على الموبايل بس (CSS جوه ميديا <1100px). على الديسكتوب نخليه مخفي زي الأصل. */
    var mobile = !!(window.matchMedia && window.matchMedia('(max-width:1099.98px)').matches);
    if (on && mobile) today.style.setProperty('display', 'flex', 'important'); else today.style.removeProperty('display');
  }

  function go(h) {
    if (!h) return;
    if ((location.hash || '') === h) { update(); return; }
    location.hash = h;
  }

  function onClick(e) {
    var a = e.target.closest ? e.target.closest('a[data-t]') : null;
    if (!a || !nav.contains(a)) return;
    e.preventDefault();
    var t = a.getAttribute('data-t');
    if (t === 'you') {
      var yb = document.getElementById('aq-you-item');
      if (yb && yb.isConnected) { setActive('you'); yb.click(); return; }
      go('#for-you');
      return;
    }
    go(a.getAttribute('href'));
  }

  function pad() {
    var mobile = window.matchMedia('(max-width:1099.98px)').matches;
    if (mobile) document.body.style.setProperty('padding-bottom', 'calc(92px + env(safe-area-inset-bottom,0px))', 'important');
    else document.body.style.removeProperty('padding-bottom');
  }

  /* صفحات الأقسام صفحات كاملة بـposition:fixed وبتمرّر جوّاها — نضيف مسافة أسفلها
     عشان آخر عنصر (زي زر حساب التوافق) يبان فوق الشريط. inline !important بيكسب أي قاعدة. */
  function tailSpace() {
    var mobile = window.matchMedia('(max-width:1099.98px)').matches;
    var sel = 'section.sec, section.fc-page, #aqn-today, .aqh-menu, .aqn-sheet, #account, #for-you';
    Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
      if (!mobile) { el.style.removeProperty('padding-bottom'); return; }
      var r = el.getBoundingClientRect();
      if (r.height < 40 || r.width < 40) { el.style.removeProperty('padding-bottom'); return; }
      el.style.setProperty('padding-bottom', 'calc(104px + env(safe-area-inset-bottom,0px))', 'important');
    });
  }

  function init() {
    if (!document.body || !document.documentElement.hasAttribute('data-aqn-installed')) return;
    build();
    pad();
    update();
    drawShape();
    tailSpace();
    setTimeout(tailSpace, 900);
    setTimeout(tailSpace, 2500);
    window.addEventListener('hashchange', function () { update(); tailSpace(); setTimeout(tailSpace, 400); });
    window.addEventListener('resize', function () { pad(); tailSpace(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
