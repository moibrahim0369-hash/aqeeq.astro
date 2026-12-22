/* ==== assets/js/touch-targets-v1.js ==== */
/* أهداف اللمس: أي زر تفاعلي أصغر من 36px في الارتفاع بيتظبط على 36px على الأقل.
   بنحطها inline !important لأن قواعد الموقع بتستخدم سلاسل :not() طويلة بتغلب أي ستايلشيت. */
(function () {
  'use strict';
  var SEL = '.aqh-join, #aq-lang-toggle, .aq-lang-switch, .aqh-menu .sheet-x, .aqh-menu [data-aqh-close], .aqn-sheet [data-aqn-close], #aqn-sheet [data-aqn-close]';
  function pad() {
    var els = document.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i], r = el.getBoundingClientRect();
      if (r.height > 0 && r.height < 36) el.style.setProperty('min-height', '36px', 'important');
      if (r.width > 0 && r.width < 36) el.style.setProperty('min-width', '36px', 'important');
    }
  }
  /* وضع المراجعة: مكتبة «حسابي» بتظهر على خلفية كريمي، ونصوصها جاية بيضاء من ستايل المسجّل.
     بنلوّنها inline !important لأن قواعد الموقع بتغلب أي ستايلشيت. */
  function contrast() {
    if (window.AQ_REVIEW_OPEN !== true) return;
    var set = function (sel, color) {
      var els = document.querySelectorAll(sel);
      for (var i = 0; i < els.length; i++) els[i].style.setProperty('color', color, 'important');
    };
    set('#account .aq-library-title span', '#6B2640');
    set('#account .aq-library-header > span', '#7a6a5e');
    set('#account #aq-lib-grid p', '#55463f');
    set('#account #aq-lib-grid .aq-section-pill', '#6B2640');
  }
  /* عناوين التوافق الذهبية على الكارت الفاتح تباينها أقل من 4.5:1.
     بنغمّق الذهبي لنفس الدرجة (#8C6329 = 4.7:1 على الكريمي) من غير ما نلمس الماروني. */
  function goldFix() {
    var els = document.querySelectorAll('#compat details.cp-more>summary,#compat #syn-result summary,#compat #syn-result h5,#compat #syn-result .syn-h,#compat .syn-h');
    for (var i = 0; i < els.length; i++) {
      var m = getComputedStyle(els[i]).color.match(/rgb\((\d+), (\d+), (\d+)\)/);
      if (!m) continue;
      var r = +m[1], g = +m[2], b = +m[3];
      if (r > 100 && g > 55 && b < 140 && r > b + 20 && r - g > 12) els[i].style.setProperty('color', '#8C6329', 'important');
    }
  }
  /* المكتبة بتترسم بعد التحميل وبعد أي hashchange، فبنعيد اللون على فترات قصيرة */
  var pulseTimer = 0;
  function pulse() {
    if(pulseTimer){clearInterval(pulseTimer);pulseTimer=0;}
    if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute("data-aq-home-stable")&&/^(#home)?$/.test(location.hash)){var join=document.querySelector('.aqh-join');if(join)join.style.setProperty('min-height','36px','important');return;}
    if(document.documentElement.hasAttribute("data-aq-native-performance")&&/^\/live-sky(?:\/|$)/.test(location.pathname)){pad();return;}
    var n = 0;
    pulseTimer = setInterval(function () {
      if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute("data-aq-home-stable")&&/^(#home)?$/.test(location.hash)){clearInterval(pulseTimer);pulseTimer=0;return;}
      pad(); contrast(); goldFix(); n++;
      if (n > 22){clearInterval(pulseTimer);pulseTimer=0;}
    }, 400);
  }
  function later() { pulse(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  window.addEventListener('hashchange', function () { if(/^\/(?:index\.html)?$/.test(location.pathname)&&document.documentElement.hasAttribute('data-aq-home-stable')&&!/^(#home)?$/.test(location.hash))pulse();setTimeout(pad, 300); setTimeout(contrast, 900); setTimeout(contrast, 2000); });
  window.addEventListener('resize', function () { setTimeout(pad, 200); });
})();
;
/* ==== assets/js/pwa-v1.js ==== */
/* عقيق أسترو — تسجيل الـservice worker + زرار «ثبّت التطبيق».
   شرط محمد: أي تحديث في الموقع يوصل للتطبيق المثبّت لوحده، من غير مسح وإعادة تثبيت. */
(function () {
  'use strict';

  /* ---------- ١) التسجيل والتحديث ---------- */
  if ('serviceWorker' in navigator) {
    /* Release boot refreshes only when a newer published version is verified. */
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(function (reg) {
        var checking=false;
        function check() {
          if(checking||document.hidden||navigator.onLine===false)return;
          checking=true;
          Promise.resolve().then(function(){return reg.update();}).catch(function(){}).finally(function(){checking=false;});
        }
        // register() already checks for a newer worker. Do not fetch it twice on initial load.
        setInterval(check, 60000);
        document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
        window.addEventListener('online', check);
      }).catch(function () {});
    });

  }

  /* ---------- ٢) زرار التثبيت ---------- */
  var deferred = null, btn = null;

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function isPhoneLike() {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return true;
    return Math.min(window.innerWidth, window.innerHeight) <= 820;
  }
  function hide() { if (btn) btn.hidden = true; document.body.classList.remove('aq-install-on'); }

  /* مفيش زرار فوق شيت أو منبثق: أي طبقة ثابتة بتغطي أغلب الشاشة تعني إن في شيت مفتوح */
  function overlayOpen() {
    if (document.querySelector('dialog[open],[aria-modal="true"]')) return true;
    var vw = window.innerWidth, vh = window.innerHeight, kids = document.body.children, i, el, cs, r;
    for (i = 0; i < kids.length; i++) {
      el = kids[i];
      if (el === btn) continue;
      cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) continue;
      if (cs.position !== 'fixed' && cs.position !== 'absolute') continue;
      if (parseFloat(cs.zIndex || 0) < 900) continue;
      r = el.getBoundingClientRect();
      if (r.width >= vw * 0.75 && r.height >= vh * 0.5) return true;
    }
    return false;
  }

  var styleAdded = false;
  function reserveSpace(on) {
    if (!styleAdded) {
      var st = document.createElement('style');
      st.textContent = 'body.aq-install-on{padding-bottom:calc(134px + env(safe-area-inset-bottom,0px))!important}';
      document.head.appendChild(st);
      styleAdded = true;
    }
    document.body.classList.toggle('aq-install-on', !!on);
  }

  function sync() {
    if (!btn || !deferred) return;
    var blocked = isStandalone() || !isPhoneLike() || overlayOpen();
    btn.hidden = blocked;
    reserveSpace(!blocked);
  }

  function build() {
    if (btn) return btn;
    btn = document.createElement('button');
    btn.id = 'aq-install';
    btn.type = 'button';
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10m0 0 4-4m-4 4-4-4"/><path d="M5 17.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-1.5"/></svg><span>ثبّت التطبيق</span>';
    btn.setAttribute('aria-label', 'تثبيت عقيق أسترو كتطبيق على الجهاز');
    btn.style.cssText = 'position:fixed;z-index:2147483000;inset-inline:16px;bottom:calc(78px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border-radius:999px;border:1px solid rgba(106,32,56,.35);background:linear-gradient(180deg,#FFFDF9,#F7EFE2);color:#6A2038;font:600 1rem/1 "IBM Plex Sans Arabic",system-ui,sans-serif;box-shadow:0 10px 24px rgba(74,18,36,.18);cursor:pointer;padding:0 18px';
    btn.addEventListener('click', function () {
      if (!deferred) { hide(); return; }
      var p = deferred;
      deferred = null;
      hide();
      try { p.prompt(); } catch (e) {}
      if (p.userChoice && p.userChoice.then) p.userChoice.then(function () { p = null; });
    });
    document.body.appendChild(btn);
    return btn;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (isStandalone() || !isPhoneLike()) return;
    build().hidden = false;
    sync();
    if (!window.__aqInstallWatch) {
      window.__aqInstallWatch = 1;
      var t = null;
      var kick = function () { clearTimeout(t); t = setTimeout(sync, 160); };
      new MutationObserver(kick).observe(document.body, { childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'data-k'] });
      setInterval(sync, 1200);
      window.addEventListener('resize', kick);
    }
  });

  window.addEventListener('appinstalled', function () { deferred = null; hide(); });

  window.addEventListener('pageshow', function () { sync(); });

  if (isStandalone()) hide();
})();
