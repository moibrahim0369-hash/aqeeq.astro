/* إصلاح نافذتي «ابدأ رحلتك» و«استثمر في ذاتك»:
   1) قفل حقيقي لسكرول الهوم الخلفي أثناء فتح النافذة.
   2) الرجوع/الإغلاق يرجّع الهوم لنفس مكانه.
   3) زر الرجوع في الموبايل يقفل النافذة بدل ما يطلعك من الهوم. */
(function () {
  if (window.__aqOverlayFix) return;
  window.__aqOverlayFix = 1;
  var LOCK = /(^|\s)(aqj-lock|aqv-lock)(\s|$)/;
  var homeY = 0, locked = false, savedY = 0, openHash = '', pushed = false;
  var de = document.documentElement;

  function secOpen() { try { return !!document.querySelector('.sec:target'); } catch (e) { return false; } }
  function jump(y) {
    var prev = de.style.scrollBehavior;
    de.style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    de.style.scrollBehavior = prev;
  }

  /* نتتبع مكان الهوم طالما مفيش نافذة أو صفحة مفتوحة */
  window.addEventListener('scroll', function () {
    if (locked || secOpen() || LOCK.test(document.body.className)) return;
    homeY = window.pageYOffset || 0;
  }, { passive: true });

  function lock() {
    if (locked) return;
    locked = true;
    savedY = homeY || window.pageYOffset || 0;
    openHash = location.hash;
    var b = document.body.style;
    b.position = 'fixed'; b.top = (-savedY) + 'px'; b.left = '0'; b.right = '0'; b.width = '100%';
    try { history.pushState({ aqOv: 1 }, '', location.href); pushed = true; } catch (e) { pushed = false; }
  }

  function unlock() {
    if (!locked) return;
    locked = false;
    var b = document.body.style;
    b.position = ''; b.top = ''; b.left = ''; b.right = ''; b.width = '';
    var sameHash = location.hash === openHash;
    jump(savedY);
    if (sameHash) { homeY = savedY; setTimeout(function () { jump(savedY); }, 60); }
    if (pushed) {
      pushed = false;
      if (sameHash && history.state && history.state.aqOv) { try { history.back(); } catch (e) {} }
    }
  }

  new MutationObserver(function () {
    var on = LOCK.test(document.body.className);
    if (on) lock(); else unlock();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  /* زر الرجوع في الموبايل */
  window.addEventListener('popstate', function () {
    if (!locked) return;
    pushed = false;
    var btn = document.querySelector('.aqj.is-open .aqj-closebtn, .aqv.is-open [data-aqv-close]');
    if (btn) btn.click();
  });

  /* قفل صفحة (#individual وغيرها) والرجوع للهوم: نرجّع مكانه */
  window.addEventListener('hashchange', function () {
    if (secOpen()) return;
    var h = location.hash;
    if (h && h !== '#home' && h !== '#') return;
    var y = homeY;
    if (!y) return;
    jump(y); setTimeout(function () { jump(y); }, 80); setTimeout(function () { jump(y); }, 300);
  });
})();
