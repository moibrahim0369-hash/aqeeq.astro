/* Browser navigation; retain the tab bar for the installed standalone app. */
(function () {
  'use strict';
  var root = document.documentElement;
  var installed = navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  if (installed) root.setAttribute('data-aqn-installed', '');

  // The existing router may delay the hash change for its entrance animation.
  var signupIntent = false;
  function showSignup() {
    if (!signupIntent || location.hash !== '#account') return;
    signupIntent = false;
    var user = document.getElementById('acct-user');
    var tab = document.querySelector('#account .acct-tabs [data-mode="signup"]');
    if (tab && (!user || user.hidden)) tab.click();
  }
  window.addEventListener('hashchange', function () {
    if (location.hash === '#account') showSignup();
    else signupIntent = false;
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-aqn-signup]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    signupIntent = true;
    showSignup();
  });

  document.addEventListener('DOMContentLoaded', function () {
    var user = document.getElementById('acct-user');
    var signup = document.querySelector('#aqh-menu [data-aqn-signup]');
    if (!user || !signup) return;
    var sync = function () { signup.hidden = !user.hidden; };
    new MutationObserver(sync).observe(user, { attributes: true, attributeFilter: ['hidden'] });
    sync();
  });
})();

/* Keep the original drawer controller and its search/language/account hooks. */
(function () {
  'use strict';
  function mount() {
    var root=document.documentElement;
    if (root.hasAttribute('data-aqn-installed')) return;
    var nav=document.getElementById('aqh-menu'), burger=document.getElementById('aqh-burger');
    if (!nav || !burger || nav.classList.contains('aq-editorial-drawer')) return;
    var head=nav.querySelector('.aqn-dr-head'), title=nav.querySelector('.aqn-dr-title'), body=nav.querySelector('.aqn-dr-body');
    var close=nav.querySelector('[data-aqn-close]'), scrim=document.getElementById('aqn-drawer-scrim');
    if (!head || !title || !body || !close || !scrim) return;
    var account=[].slice.call(body.querySelectorAll('.aqn-web-account,.aqn-web-signup,a[href="#home"]'));
    nav.classList.add('aq-editorial-drawer');
    head.classList.add('dr-mast');
    title.insertAdjacentHTML('beforebegin',"<div class=\"dr-brand\"><img src=\"/assets/images/brand/logo-mark-160.png\" width=\"43\" height=\"43\" alt=\"\"><div><strong>عقيق أسترو</strong><small>دليل الموقع</small></div></div>"); title.remove();
    body.innerHTML="\n <p class=\"dr-kicker\">وصول سريع</p>\n <div class=\"dr-quick\">\n <a href=\"/#individual\" class=\"dr-primary\"><span>كل الخرائط والأدوات</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a>\n <a href=\"/today/\" ><span>توقعات اليوم</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a>\n </div>\n <p class=\"dr-kicker dr-groups-heading\">تصفّح الأقسام</p>\n <div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-my-charts\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2.5 21.5 12 12 21.5 2.5 12ZM12 8v8m-4-4h8\"/></svg><span>الخرائط الشخصية</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-my-charts\" hidden><a href=\"/natal-chart/\" ><span>الخريطة الفلكية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/destiny-matrix/\" ><span>مصفوفة القدر</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/destiny-matrix-child/\" ><span>مصفوفة الطفل</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/life-path/\" ><span>مسار الحياة</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/saju/\" ><span>الساجو · الأعمدة الأربعة</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-traditions\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5h16v14H4zM4 5l16 14M20 5 4 19\"/></svg><span>الخرائط الغربية والفيدية</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-traditions\" hidden><a href=\"/#individual\" ><span>دليل الخرائط الغربية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/transits/\" ><span>العبور الفلكي</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/solar-return/\" ><span>العودة الشمسية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/annual-profections/\" ><span>التوجيهات السنوية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/eclipses/\" ><span>الكسوف والخسوف</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/lunar-nodes/\" ><span>العقد القمرية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/vedic-maps/\" ><span>دليل الخرائط الفيدية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/vedic-dasha/\" ><span>فترات الداشا</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-matching\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20S4 15.5 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6.5-8 11-8 11Z\"/></svg><span>التوافق والعلاقات</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-matching\" hidden><a href=\"/#relationships\" ><span>الروابط والعلاقات</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/synastry/\" ><span>خريطة التوافق الفلكية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/destiny-matrix-compatibility/\" ><span>توافق مصفوفة القدر</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/life-path-compatibility/\" ><span>توافق مسار الحياة</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/vedic-marriage-match/\" ><span>توافق الزواج الفيدي · ٣٦ غونا</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-sky\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 15A8 8 0 0 1 9 4a8.4 8.4 0 1 0 11 11Zm-4-8h5m-2.5-2.5v5\"/></svg><span>السماء والتوقعات</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-sky\" hidden><a href=\"/live-sky/\" ><span>السماء الآن</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/daily-horoscope/\" ><span>توقعات الأبراج</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#for-you\" ><span>لك · نافذتك اليومية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-reports\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5h6l2 2 2-2h6v13h-6l-2 2-2-2H4ZM12 7v13\"/></svg><span>القراءات والتقارير</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-reports\" hidden><a href=\"/invest/\" ><span>التقارير المدفوعة</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/vedic-year-2027/\" ><span>قراءة سنتك 2027</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/karmic-tail/\" ><span>الذيل الكارمي</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/library/\" ><span>مكتبة عقيق</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-about\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 7h.01M11 11h1v6h1M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z\"/></svg><span>عن عقيق</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-about\" hidden><a href=\"/#about\" ><span>من نحن</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#contact\" ><span>التواصل</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#terms\" ><span>الشروط</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#privacy\" ><span>سياسة الخصوصية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#disclaimer\" ><span>إخلاء المسؤولية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div>";
    var accountRow=document.createElement('div'); accountRow.className='dr-account';
    account.forEach(function(node){
      if(node.getAttribute('href')==='#home'){node.setAttribute('href','/');node.classList.add('dr-home');}
      var marker=node.querySelector('svg');if(marker)marker.remove();
      node.insertAdjacentHTML('beforeend',"<svg class=\"dr-arrow\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg>");
      accountRow.appendChild(node);
    });
    body.appendChild(accountRow);
    nav.style.cssText += ';'+"position:fixed!important;inset:auto!important;inset-block:0!important;inset-inline:0 auto!important;height:100dvh!important;max-height:none!important;width:min(88vw,370px)!important;max-width:100%!important;transform:none!important;margin:0!important;border-radius:0!important;border-start-end-radius:18px!important;border-end-end-radius:18px!important;padding:0!important;background:#faf3e8!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;overflow:hidden!important;z-index:16001!important;box-shadow:0 0 44px #21130e38!important";
    scrim.style.cssText += ';position:fixed!important;inset:0!important;background:#261a1859!important;z-index:16000!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important';
    function panel(button,on) {
      var content=document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-expanded',on?'true':'false');
      if(content)content.hidden=!on;
    }
    nav.addEventListener('click',function(e) {
      var button=e.target.closest('.aqn-acc-btn');
      if(!button || !nav.contains(button))return;
      e.stopPropagation();
      var open=button.getAttribute('aria-expanded')!=='true';
      nav.querySelectorAll('.aqn-acc-btn').forEach(function(el){panel(el,el===button&&open);});
    },true);
    function syncMenu() {
      if(nav.hidden)return;
      var path=location.pathname,hash=location.hash;
      body.querySelectorAll('a[href]').forEach(function(link){
        var to=new URL(link.href,location.origin);
        var on=to.pathname===path && to.hash===hash;
        link.classList.toggle('on',on);
        if(on)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
      });
    }
    new MutationObserver(syncMenu).observe(nav,{attributes:true,attributeFilter:['hidden']});
    [close,scrim].forEach(function(el){el.addEventListener('click',function(){requestAnimationFrame(function(){if(nav.hidden)burger.focus({preventScroll:true});});});});
    // Keep same-page navigation for hash routes in the root shell.
    if(location.pathname==='/' || location.pathname==='/index.html')body.querySelectorAll('a[href^="/#"]').forEach(function(a){var u=a.getAttribute('href');a.setAttribute('href',u.slice(1));});
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount);
  else mount();
})();

/* Keep the embedded directory in older standalone tool pages in sync. */
document.addEventListener('DOMContentLoaded', function () {
  var destinations = {"#chart":"/natal-chart/","#matrix":"/destiny-matrix/","#lifepath":"/life-path/","#astro-maps/transit":"/astrological-transit/","#astro-maps/year":"/annual-return/","#saju":"/saju/","#kigaku":"/nine-star-ki/","#ziwei":"/zi-wei-dou-shu/"};
  document.querySelectorAll('#individual a.mg-row[href^="#"]').forEach(function (card) {
    var href = destinations[card.getAttribute('href')];
    if (href) card.setAttribute('href', href);
  });
}, {once:true});
