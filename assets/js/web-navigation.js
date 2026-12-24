/* Publish the approved calculator opening in the parser's first document, not
 * as a late replacement after the full calculator bundle initializes. */
(function(){
  var hash=window.AqNativeRoute?.hash||'',section=hash.replace(/^#/,'').split('/')[0];
  if(!['matrix','lifepath','matrix-child','matrix-compat','lifepath-compat','compat','vedic-match','astro-maps','saju','kigaku','ziwei','gk','tol'].includes(section))return;
  if(document.readyState!=='loading'||document.getElementById('aqrb-early-css'))return;
  document.write('<link id="aqrb-early-css" rel="stylesheet" href="/assets/css/chart-result-banner.css?v=20261214-layout-lock"><script src="/assets/js/native-opening.js?v=20261222-stable-opening"><\/script>');
})();
/* Browser navigation; retain the tab bar for the installed standalone app. */
(function () {
  'use strict';
  var root = document.documentElement;
  var installed = navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  if (installed) root.setAttribute('data-aqn-installed', '');

  // The existing router may delay the hash change for its entrance animation.
  var signupIntent = false;
  try { if(location.hash==='#account'&&sessionStorage.getItem('aq-native-signup')==='1'){signupIntent=true;sessionStorage.removeItem('aq-native-signup');document.addEventListener('DOMContentLoaded',showSignup,{once:true});} } catch(_){}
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
    body.innerHTML="\n <p class=\"dr-kicker\">وصول سريع</p>\n <div class=\"dr-quick\">\n <a href=\"/#individual\" class=\"dr-primary\"><span>كل الخرائط والأدوات</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a>\n <a href=\"/#signs\" ><span>توقعات الأبراج</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a>\n </div>\n <p class=\"dr-kicker dr-groups-heading\">تصفّح الأقسام</p>\n <div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-my-charts\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 2.5 21.5 12 12 21.5 2.5 12ZM12 8v8m-4-4h8\"/></svg><span>الخرائط الشخصية</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-my-charts\" hidden><a href=\"/natal-chart/\" ><span>الخريطة الفلكية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/destiny-matrix/\" ><span>مصفوفة القدر</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/destiny-matrix-child/\" ><span>مصفوفة الطفل</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/life-path/\" ><span>مسار الحياة</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/saju/\" ><span>الساجو · الأعمدة الأربعة</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-traditions\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5h16v14H4zM4 5l16 14M20 5 4 19\"/></svg><span>الخرائط الغربية والفيدية</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-traditions\" hidden><a href=\"/#individual\" ><span>دليل الخرائط الغربية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/transits/\" ><span>العبور الفلكي</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/solar-return/\" ><span>العودة الشمسية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/annual-profections/\" ><span>التوجيهات السنوية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/eclipses/\" ><span>الكسوف والخسوف</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/lunar-nodes/\" ><span>العقد القمرية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/vedic-maps/\" ><span>دليل الخرائط الفيدية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/vedic-dasha/\" ><span>فترات الداشا</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-matching\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 20S4 15.5 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6.5-8 11-8 11Z\"/></svg><span>التوافق والعلاقات</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-matching\" hidden><a href=\"/#relationships\" ><span>الروابط والعلاقات</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/synastry/\" ><span>خريطة التوافق الفلكية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/destiny-matrix-compatibility/\" ><span>توافق مصفوفة القدر</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/life-path-compatibility/\" ><span>توافق مسار الحياة</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/vedic-marriage-match/\" ><span>توافق الزواج الفيدي · ٣٦ غونا</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-sky\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 15A8 8 0 0 1 9 4a8.4 8.4 0 1 0 11 11Zm-4-8h5m-2.5-2.5v5\"/></svg><span>السماء والتوقعات</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-sky\" hidden><a href=\"/live-sky/\" ><span>السماء الآن</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#signs\" ><span>توقعات الأبراج</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#for-you\" ><span>لك · نافذتك اليومية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-reports\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 5h6l2 2 2-2h6v13h-6l-2 2-2-2H4ZM12 7v13\"/></svg><span>القراءات والتقارير</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-reports\" hidden><a href=\"/invest/\" ><span>التقارير المدفوعة</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/vedic-year-2027/\" ><span>قراءة سنتك 2027</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/karmic-tail/\" ><span>الذيل الكارمي</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/library/\" ><span>مكتبة عقيق</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div><div class=\"aqn-acc\"><button type=\"button\" class=\"aqn-acc-btn\" aria-expanded=\"false\" aria-controls=\"dr-about\"><span class=\"dr-section-name\"><svg class=\"dr-icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.55\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 7h.01M11 11h1v6h1M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z\"/></svg><span>عن عقيق</span></span><svg class=\"aqn-acc-chev\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m6 9 6 6 6-6\"/></svg></button><div class=\"aqn-acc-panel\" id=\"dr-about\" hidden><a href=\"/#about\" ><span>من نحن</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#contact\" ><span>التواصل</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#terms\" ><span>الشروط</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#privacy\" ><span>سياسة الخصوصية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a><a href=\"/#disclaimer\" ><span>إخلاء المسؤولية</span><svg class=\"dr-arrow\" aria-hidden=\"true\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M19 12H5m6-6-6 6 6 6\"/></svg></a></div></div>";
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
    // Go straight to the canonical native Sky page from the drawer.
    body.querySelectorAll('a[href="/#sky"],a[href="#sky"]').forEach(function(a){a.href='/live-sky/';});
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


/* دليل الخرائط: يحوّل رأس الدليل من صفحة تحريرية إلى مدخل واضح للخرائط. */
(function () {
  'use strict';
  function polishMapsHub() {
    var hub = document.getElementById('individual');
    if (!hub || hub.classList.contains('aq-maps-atelier')) return;
    hub.classList.add('aq-maps-atelier');

    var kicker = hub.querySelector('.mg-kicker');
    var title = hub.querySelector('#ind-h');
    var lead = hub.querySelector('.mg-lead');
    if (kicker) kicker.remove();
    if (title) title.textContent = 'خرائط عقيق';
    if (lead) lead.textContent = 'كل الخرائط الفلكية الغربية والفيدية، وقراءات الأرقام والتوافق والمدارس الأخرى، في مكان واحد. اختر ما يناسب سؤالك من غير ما تتنقّل بين مواقع مختلفة.';

    [].forEach.call(hub.querySelectorAll('.mg-panel-intro'), function (intro) {
      var head = intro.querySelector('h2');
      if (head) head.textContent = 'ابدأ بهذه الخرائط';
      [].forEach.call(intro.querySelectorAll('p,.mg-jump'), function (item) { item.remove(); });
    });
    [].forEach.call(hub.querySelectorAll('.mg-chart-label'), function (label) { label.remove(); });

    var style = document.createElement('style');
    style.id = 'aq-maps-atelier-style';
    style.textContent = '#individual.aq-maps-atelier .mg-intro{position:relative;margin-bottom:26px;padding:30px 0 3px;text-align:center}#individual.aq-maps-atelier .mg-intro:after{content:"";display:block;width:70px;height:2px;margin:17px auto 0;background:linear-gradient(90deg,transparent,#b78a52,transparent)}#individual.aq-maps-atelier .mg-kicker{letter-spacing:.08em;color:#9a7541}#individual.aq-maps-atelier .mg-intro h1{font-family:Amiri,serif!important;font-size:clamp(2.35rem,8vw,4.7rem)!important;color:#5a1931!important}#individual.aq-maps-atelier .mg-lead{max-width:39ch;margin:12px auto 0;color:#685754}#individual.aq-maps-atelier .mg-tablist{margin:0 0 28px;padding:13px;border:1px solid rgba(183,138,82,.34);border-radius:24px;background:linear-gradient(135deg,rgba(255,255,255,.82),rgba(247,237,216,.7));box-shadow:0 14px 32px rgba(80,34,42,.1),inset 0 1px 0 rgba(255,255,255,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}#individual.aq-maps-atelier .mg-tab{border-radius:15px!important;border:1px solid rgba(174,142,92,.22)!important;background:rgba(255,255,255,.62)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.8)}#individual.aq-maps-atelier .mg-tab[aria-selected="true"],#individual.aq-maps-atelier .mg-tab.is-active{background:linear-gradient(135deg,#f6e5ad,#e7c982)!important;border-color:#b78a52!important;box-shadow:0 7px 16px rgba(121,79,41,.19),inset 0 1px 0 rgba(255,255,255,.72)!important;color:#5e2a35!important}#individual.aq-maps-atelier .mg-panel-intro{margin:0 0 18px;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;text-align:right}#individual.aq-maps-atelier .mg-panel-intro .mg-group{margin:0!important;padding:0 0 11px!important;border-bottom:1px solid rgba(183,138,82,.45);color:#6b2239!important;font-size:1.28rem!important}#individual.aq-maps-atelier .mg-cards{display:grid;gap:16px}#individual.aq-maps-atelier .mg-cards .mg-row{position:relative;overflow:hidden;border:1px solid rgba(183,138,82,.34)!important;border-radius:22px!important;background:linear-gradient(135deg,rgba(255,255,255,.88),rgba(250,241,225,.79))!important;box-shadow:0 14px 28px rgba(70,23,40,.1),inset 0 1px 0 rgba(255,255,255,.92)!important;transform:translateZ(0);transition:transform .2s ease,box-shadow .2s ease}#individual.aq-maps-atelier .mg-cards .mg-row:after{opacity:.22!important}#individual.aq-maps-atelier .mg-cards .mg-row:active{transform:translateY(1px) scale(.99);box-shadow:0 8px 16px rgba(70,23,40,.12)!important}#individual.aq-maps-atelier .mg-cards .mg-art{border-radius:17px!important;background:linear-gradient(145deg,#fffdf8,#f2e4d6)!important;box-shadow:inset 0 1px 0 #fff,0 6px 15px rgba(91,46,28,.08)}@media(min-width:700px){#individual.aq-maps-atelier .mg-cards .mg-row:hover{transform:translateY(-3px);box-shadow:0 20px 34px rgba(70,23,40,.14),inset 0 1px 0 rgba(255,255,255,.95)!important}}@media(max-width:520px){#individual.aq-maps-atelier .mg-intro{padding-top:27px}#individual.aq-maps-atelier .mg-tablist{padding:10px;border-radius:20px;margin-bottom:23px}#individual.aq-maps-atelier .mg-cards{gap:13px}#individual.aq-maps-atelier .mg-cards .mg-row{border-radius:19px!important}}';
    document.head.appendChild(style);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', polishMapsHub, { once: true });
  else polishMapsHub();
})();


/* دليل الخرائط: بطاقات مضغوطة بدل البانرات الأفقية الطويلة. */
(function () {
  'use strict';
  var labels = {
    '/vedic-d1-rashi/': 'D1 · راشي',
    '/vedic-chart/': 'D1 · راشي',
    '/vedic-sun-chart/': 'Sūrya Lagna · الشمس',
    '/vedic-moon-chart/': 'Chandra Lagna · القمر',
    '/vedic-d9-navamsa/': 'D9 · نافامشا',
    '/vedic-d10-dashamsha/': 'D10 · داشامشا',
    '/vedic-d2-hora/': 'D2 · هورا',
    '/vedic-d60-shashtiamsha/': 'D60 · شاستيامشا',
    '/vedic-nakshatra/': 'Nakshatra · النكشاترا',
    '/natal-chart/': 'Natal Chart · غربية',
    '/astrological-transit/': 'Transits · العبور',
    '/solar-return/': 'Solar Return · عودة',
    '/synastry/': 'Synastry · توافق'
  };
  function compactCards() {
    var hub = document.getElementById('individual');
    if (!hub || hub.classList.contains('aq-maps-grid')) return;
    hub.classList.add('aq-maps-grid');
    [].forEach.call(hub.querySelectorAll('.mg-cards .mg-row'), function (card) {
      var href = card.getAttribute('href') || '';
      var copy = card.querySelector('.mg-copy');
      if (copy && labels[href] && !copy.querySelector('.mg-card-meta')) {
        var meta = document.createElement('span');
        meta.className = 'mg-card-meta';
        meta.textContent = labels[href];
        copy.insertBefore(meta, copy.firstChild);
      }
    });
    var style = document.createElement('style');
    style.id = 'aq-maps-grid-style';
    style.textContent = '#individual.aq-maps-grid .mg-cards{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px!important}#individual.aq-maps-grid .mg-cards .mg-row{display:flex!important;flex-direction:column;align-items:stretch;gap:12px!important;min-height:0;padding:13px!important;border-radius:20px!important}#individual.aq-maps-grid .mg-cards .mg-art{width:100%;height:100px;aspect-ratio:auto!important;flex:none;border-radius:14px!important}#individual.aq-maps-grid .mg-cards .mg-art svg{width:82%;max-height:92px}#individual.aq-maps-grid .mg-cards .mg-copy{display:flex;flex:1;flex-direction:column;min-width:0}#individual.aq-maps-grid .mg-card-meta{display:block;min-height:18px;margin:0 0 5px;color:#987544;font-size:.7rem;font-weight:800;letter-spacing:.015em;line-height:1.35}#individual.aq-maps-grid .mg-cards .mg-copy :is(h2,h3){font-size:1.04rem!important;line-height:1.35;margin:0 0 7px!important;color:#5a1931!important}#individual.aq-maps-grid .mg-cards .mg-copy p{display:-webkit-box;overflow:hidden;-webkit-line-clamp:3;-webkit-box-orient:vertical;margin:0!important;padding-top:8px;border-top:1px solid rgba(183,138,82,.24);font-size:.82rem!important;line-height:1.65!important}#individual.aq-maps-grid .mg-cards .mg-copy .mg-detail{display:none!important}#individual.aq-maps-grid .mg-cards .mg-link{margin-top:auto!important;min-height:0!important;padding:10px 0 0!important;background:transparent!important;color:#722b45!important;font-size:.8rem!important;font-weight:800!important;box-shadow:none!important}#individual.aq-maps-grid .mg-cards .mg-link span[aria-hidden="true"]{font-size:1.05rem}#individual.aq-maps-grid .mg-cards .mg-row:after{inset-inline:14px!important}#individual.aq-maps-grid .mg-cards .mg-row:hover .mg-link{background:transparent!important;color:#4f1730!important}@media(max-width:820px){#individual.aq-maps-grid .mg-cards{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px!important}#individual.aq-maps-grid .mg-cards .mg-row{padding:12px!important;gap:10px!important}#individual.aq-maps-grid .mg-cards .mg-art{height:88px}#individual.aq-maps-grid .mg-cards .mg-copy :is(h2,h3){font-size:.96rem!important}#individual.aq-maps-grid .mg-cards .mg-copy p{font-size:.76rem!important;line-height:1.58!important;-webkit-line-clamp:3}#individual.aq-maps-grid .mg-card-meta{font-size:.64rem;margin-bottom:4px}#individual.aq-maps-grid .mg-cards .mg-link{font-size:.73rem!important;padding-top:8px!important}}@media(max-width:360px){#individual.aq-maps-grid .mg-cards{grid-template-columns:1fr}#individual.aq-maps-grid .mg-cards .mg-row{display:grid!important;grid-template-columns:92px minmax(0,1fr)}#individual.aq-maps-grid .mg-cards .mg-art{height:92px;grid-row:span 1}}';
    document.head.appendChild(style);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', compactCards, { once: true });
  else compactCards();
})();


/* تسميات خرائط الجيوتيش فوق الرسم، لا داخل نص البطاقة. */
(function () {
  'use strict';
  var vedic = {
    '/vedic-d1-rashi/': ['راشي', 'D1'], '/vedic-chart/': ['راشي', 'D1'],
    '/vedic-sun-chart/': ['سوريا لاغنا', 'الشمس'], '/vedic-moon-chart/': ['تشاندرا لاغنا', 'القمر'],
    '/vedic-d9-navamsa/': ['نافامشا', 'D9'], '/vedic-d10-dashamsha/': ['داشامشا', 'D10'],
    '/vedic-d2-hora/': ['هورا', 'D2'], '/vedic-d60-shashtiamsha/': ['شاستيامشا', 'D60'],
    '/vedic-nakshatra/': ['النكشاترا', 'Nakshatra']
  };
  function placeVedicStamps() {
    var hub = document.getElementById('individual'); if (!hub || hub.classList.contains('aq-vedic-stamps')) return;
    hub.classList.add('aq-vedic-stamps');
    [].forEach.call(hub.querySelectorAll('.mg-card-meta'), function (item) { item.remove(); });
    [].forEach.call(hub.querySelectorAll('.mg-cards .mg-row'), function (card) {
      var info = vedic[card.getAttribute('href') || ''];
      var art = card.querySelector('.mg-art');
      if (!info || !art || card.querySelector('.mg-map-stamp')) return;
      var stamp = document.createElement('div');
      stamp.className = 'mg-map-stamp';
      stamp.innerHTML = '<span>' + info[0] + '</span><bdi dir="ltr">' + info[1] + '</bdi>';
      card.insertBefore(stamp, art);
    });
    var style = document.createElement('style'); style.id = 'aq-vedic-stamps-style';
    style.textContent = '#individual.aq-maps-atelier .mg-intro{padding-top:52px!important}#individual.aq-maps-atelier .mg-kicker{display:none!important}#individual.aq-maps-grid .mg-map-stamp{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:23px;color:#7a5735;font-size:.77rem;font-weight:800;line-height:1.25}#individual.aq-maps-grid .mg-map-stamp bdi{padding:3px 8px;border:1px solid rgba(183,138,82,.48);border-radius:999px;background:#fff9ed;color:#6b2239;font-size:.75rem;letter-spacing:.03em}@media(max-width:520px){#individual.aq-maps-atelier .mg-intro{padding-top:45px!important}#individual.aq-maps-grid .mg-map-stamp{font-size:.7rem;min-height:20px}#individual.aq-maps-grid .mg-map-stamp bdi{font-size:.68rem;padding:3px 7px}}';
    document.head.appendChild(style);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', placeVedicStamps, { once: true });
  else placeVedicStamps();
})();


/* دليل موحّد لكل خرائط الـVarga المتاحة فعليًا في الموقع. */
(function () {
  'use strict';
  var maps = {
    '/vedic-d1-rashi/': ['راشي', 'D1', 'خريطة الميلاد الأساسية', 'الطالع ومواقع الكواكب في البيوت؛ البداية لأي قراءة فيدية.'],
    '/vedic-chart/': ['راشي', 'D1', 'خريطة الميلاد الأساسية', 'الطالع ومواقع الكواكب في البيوت؛ البداية لأي قراءة فيدية.'],
    '/vedic-d2-hora/': ['هورا', 'D2', 'المال والموارد', 'أسلوب الكسب والحفظ والدعم المادي؛ لمن يريد فهم علاقته بالموارد.'],
    '/vedic-d3-drekkana/': ['دريكانا', 'D3', 'الإخوة والشجاعة', 'الإخوة والمبادرة والمهارات العملية وطريقة الحركة في الحياة.'],
    '/vedic-d4-chaturthamsha/': ['تشاتورثامشا', 'D4', 'البيت والاستقرار', 'السكن والعقار والجذور وكل ما يمنحك إحساسًا بالأمان.'],
    '/vedic-d5-panchamsha/': ['بانتشامشا', 'D5', 'النفوذ والتأثير', 'المكانة والتأثير بين الناس؛ تقسيم إضافي خارج الخرائط الست عشرة الأساسية.'],
    '/vedic-d6-shashthamsha/': ['شاشتامشا', 'D6', 'الضغوط وكيف تتعامل معها', 'مصادر الإرهاق والاحتكاك وطريقة التعامل مع التحديات اليومية.'],
    '/vedic-d7-saptamsha/': ['سابتامشا', 'D7', 'الأبناء والإبداع', 'الأبناء والامتداد وما تخلّفه من أثر، مع جانبك الإبداعي.'],
    '/vedic-d8-ashtamsha/': ['أشتامشا', 'D8', 'التحولات', 'التحولات العميقة والمفاجآت وما يغيّر مسار الحياة دفعة واحدة.'],
    '/vedic-d9-navamsa/': ['نافامشا', 'D9', 'الارتباط والنضج', 'الزواج والارتباط وقوة الكواكب مع النضج؛ تُقرأ دائمًا إلى جانب D1.'],
    '/vedic-d10-dashamsha/': ['داشامشا', 'D10', 'المهنة والسمعة', 'مسارك المهني وما تُعرف به في العالم وطبيعة مسؤولياتك.'],
    '/vedic-d11-ekadashamsha/': ['إيكاداشامشا', 'D11', 'المكاسب والدوائر', 'المكاسب والشبكات الاجتماعية؛ تقسيم إضافي له قواعد قراءة خاصة.'],
    '/vedic-d12-dvadashamsha/': ['دواداشامشا', 'D12', 'الوالدان والسلالة', 'ما ورثته من الوالدين وخط العائلة والجذور الشخصية.'],
    '/vedic-d16-shodashamsha/': ['شوداشامشا', 'D16', 'الراحة والرفاه', 'الرفاهية والمركبات والمتع المادية وما يجعل الحياة أسهل.'],
    '/vedic-d20-vimshamsha/': ['فيمشامشا', 'D20', 'المسار الروحي', 'الممارسة الروحية والصفاء الداخلي وما يقوّي صلتك بالمعنى.'],
    '/vedic-d24-siddhamsha/': ['سيدهامشا', 'D24', 'التعليم والمعرفة', 'الدراسة والمعرفة وطريقة تحصيل العلم والنجاح الأكاديمي.'],
    '/vedic-d27-bhamsha/': ['بهامشا', 'D27', 'القوة والتحمّل', 'مواطن القوة والضعف والتحمل الداخلي؛ يحتاج وقت ميلاد دقيق.'],
    '/vedic-d30-trimshamsha/': ['تريمشامشا', 'D30', 'الأزمات والأنماط الصعبة', 'الاختبارات الخفية والأنماط التي تستنزفك؛ تُقرأ بحذر مع الخريطة الأصلية.'],
    '/vedic-d40-khavedamsha/': ['خافيدامشا', 'D40', 'أثر خط الأم', 'أنماط الدعم والتعقيد الموروثة من الخط الأمومي؛ قراءة متقدمة.'],
    '/vedic-d45-akshavedamsha/': ['أكشافيدامشا', 'D45', 'أثر خط الأب', 'أنماط الدعم والتعقيد الموروثة من الخط الأبوي؛ قراءة متقدمة.'],
    '/vedic-d60-shashtiamsha/': ['شاستيامشا', 'D60', 'الجذور والكارما', 'الأنماط العميقة والجذور الكارمية في تقاليد الجيوتيش؛ لا تُقرأ من دون وقت ميلاد موثوق.']
  };
  function enrichVargas() {
    var hub = document.getElementById('individual'); if (!hub || hub.classList.contains('aq-varga-complete')) return;
    hub.classList.add('aq-varga-complete');
    [].forEach.call(hub.querySelectorAll('.mg-cards .mg-row'), function (card) {
      var info = maps[card.getAttribute('href') || '']; if (!info) return;
      var stamp = card.querySelector('.mg-map-stamp');
      if (!stamp) {
        stamp = document.createElement('div'); stamp.className = 'mg-map-stamp';
        var art = card.querySelector('.mg-art'); if (art) card.insertBefore(stamp, art);
      }
      stamp.innerHTML = '<span>' + info[0] + '</span><bdi dir="ltr">' + info[1] + '</bdi>';
      var title = card.querySelector('.mg-copy h3'); if (title) title.textContent = info[2];
      var description = card.querySelector('.mg-copy p:not(.mg-detail)'); if (description) description.textContent = info[3];
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enrichVargas, { once: true });
  else enrichVargas();
})();


/* كروت الدليل: قائمة عمودية كاملة، لا شبكة مضغوطة. */
(function () {
  'use strict';
  function restoreVerticalCards() {
    var hub = document.getElementById('individual'); if (!hub || hub.classList.contains('aq-maps-vertical')) return;
    hub.classList.add('aq-maps-vertical');
    [].forEach.call(hub.querySelectorAll('.mg-cards .mg-row'), function (card) {
      var href = card.getAttribute('href') || '';
      var title = card.querySelector('.mg-copy h3');
      if (title && (href === '/vedic-d1-rashi/' || href === '/vedic-chart/')) title.textContent = 'الخريطة الميلادية الفيدية';
    });
    var style = document.createElement('style'); style.id = 'aq-maps-vertical-style';
    style.textContent = '#individual.aq-maps-vertical .mg-cards{display:grid!important;grid-template-columns:1fr!important;gap:16px!important}#individual.aq-maps-vertical .mg-cards .mg-row{display:grid!important;grid-template-columns:minmax(118px,24%) minmax(0,1fr);align-items:center;gap:clamp(14px,4vw,32px)!important;width:100%;padding:clamp(15px,3vw,24px)!important;border-radius:22px!important}#individual.aq-maps-vertical .mg-cards .mg-art{grid-column:1;width:100%;height:auto;min-height:112px;aspect-ratio:1.28!important;align-self:center;border-radius:16px!important}#individual.aq-maps-vertical .mg-cards .mg-copy{grid-column:2;display:block!important;min-width:0}#individual.aq-maps-vertical .mg-cards .mg-copy :is(h2,h3){font-size:clamp(1.05rem,3vw,1.35rem)!important;margin:0 0 7px!important}#individual.aq-maps-vertical .mg-cards .mg-copy p{display:block!important;overflow:visible!important;-webkit-line-clamp:unset!important;margin:0!important;padding-top:0!important;border-top:0!important;font-size:clamp(.84rem,2vw,.98rem)!important;line-height:1.78!important}#individual.aq-maps-vertical .mg-cards .mg-copy .mg-detail{display:block!important;margin-top:6px!important;color:#75635c!important}#individual.aq-maps-vertical .mg-cards .mg-link{display:inline-flex!important;align-items:center;gap:8px;margin-top:12px!important;padding:8px 13px!important;min-height:38px!important;border-radius:10px;background:#6b2239!important;color:#fffaf5!important;font-size:.84rem!important;box-shadow:0 6px 12px rgba(80,24,46,.16)!important}#individual.aq-maps-vertical .mg-cards .mg-row:hover .mg-link{background:#4f1730!important;color:#fff!important}#individual.aq-maps-vertical .mg-map-stamp{grid-column:1;grid-row:1;margin:0 0 -3px!important;align-self:end}#individual.aq-maps-vertical .mg-row:has(.mg-map-stamp) .mg-art{grid-row:2}#individual.aq-maps-vertical .mg-row:has(.mg-map-stamp) .mg-copy{grid-row:1 / span 2}#individual.aq-maps-vertical .mg-row:not(:has(.mg-map-stamp)) .mg-art{grid-row:1}#individual.aq-maps-vertical .mg-row:not(:has(.mg-map-stamp)) .mg-copy{grid-row:1}@media(max-width:520px){#individual.aq-maps-vertical .mg-cards{gap:13px!important}#individual.aq-maps-vertical .mg-cards .mg-row{grid-template-columns:108px minmax(0,1fr);gap:13px!important;padding:14px!important;border-radius:19px!important}#individual.aq-maps-vertical .mg-cards .mg-art{min-height:96px;border-radius:14px!important}#individual.aq-maps-vertical .mg-cards .mg-copy :is(h2,h3){font-size:1rem!important;line-height:1.4!important}#individual.aq-maps-vertical .mg-cards .mg-copy p{font-size:.79rem!important;line-height:1.68!important}#individual.aq-maps-vertical .mg-cards .mg-copy .mg-detail{display:none!important}#individual.aq-maps-vertical .mg-cards .mg-link{margin-top:9px!important;padding:7px 10px!important;min-height:34px!important;font-size:.75rem!important}}';
    document.head.appendChild(style);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', restoreVerticalCards, { once: true });
  else restoreVerticalCards();
})();


/* مسارات التوقعات: نفصل الأبراج الغربية العامة عن قراءة القمر الفيدية.
   الهوم يحتفظ ببرج الشخص المختار، والزر العام يفتح صفحة التوقعات الأصلية. */
(function () {
  'use strict';
  function settleForecastRoutes() {
    // The general calendar and planetary hours now have their own canonical public route.
    [].forEach.call(document.querySelectorAll('a.aq-free-header[href*="daily-horoscope"]'), function (link) {
      link.href = '/daily-horoscope/';
    });
    var section = document.getElementById('signs');
    var current = section && section.querySelector('.sg-cur');
    if (current && !section.hasAttribute('data-aq-horoscope-page') && !section.querySelector('.aq-signs-directory-link')) {
      var link = document.createElement('a');
      link.className = 'aq-signs-directory-link';
      link.href = '/daily-horoscope/';
      link.innerHTML = '<span>افتح توقعات الأبراج</span><b aria-hidden="true">←</b>';
      current.insertAdjacentElement('afterend', link);
    }
    if (!document.getElementById('aq-signs-stability')) {
      var style = document.createElement('style'); style.id = 'aq-signs-stability';
      style.textContent = '#signs .arch,#signs .sg-sec,#signs .sg-editorial,#signs .pv-list{animation:none!important;transform:none!important}#signs .pv-card,#signs .sg-tabs button,#signs .sg-pick{will-change:auto!important}#signs .pv-card{transition:background-color .18s ease,border-color .18s ease,box-shadow .18s ease!important}.aq-signs-directory-link{display:flex;align-items:center;justify-content:center;gap:.45rem;width:max-content;max-width:100%;margin:12px auto 0;padding:.62rem 1rem;border:1px solid rgba(112,38,61,.28);border-radius:999px;background:#fffaf1;color:#69233a;font-weight:800;font-size:.9rem;text-decoration:none;box-shadow:0 6px 16px rgba(67,28,40,.08)}.aq-signs-directory-link:hover,.aq-signs-directory-link:focus-visible{background:#69233a;border-color:#69233a;color:#fffaf1}@media(prefers-reduced-motion:reduce){#signs *,.aq-signs-directory-link{transition:none!important}}';
      document.head.appendChild(style);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', settleForecastRoutes, { once: true });
  else settleForecastRoutes();
})();


/* Shared public footer; leave unrelated app routes untouched. */
(() => {
  if (!/^\/(?:natal-chart|karmic-tail|vedic-year-2027|life-path|destiny-matrix|vedic-chart|saju|nine-star-ki|zi-wei-dou-shu|destiny-matrix-child|destiny-matrix-compatibility|life-path-compatibility|solar-return|lunar-return|vedic-d1-rashi|vedic-d9-navamsa|vedic-dasha|vedic-ashtakavarga|vedic-d10-dashamsha|vedic-d11-ekadashamsha|vedic-d12-dvadashamsha|vedic-d16-shodashamsha|vedic-d2-hora|vedic-d20-vimshamsha|vedic-d24-siddhamsha|vedic-d27-bhamsha|vedic-d3-drekkana|vedic-d30-trimshamsha|vedic-d4-chaturthamsha|vedic-d40-khavedamsha|vedic-d45-akshavedamsha|vedic-d5-panchamsha|vedic-d6-shashthamsha|vedic-d60-shashtiamsha|vedic-d7-saptamsha|vedic-d8-ashtamsha|vedic-moon-chart|vedic-nakshatra|vedic-pratyantar|vedic-sade-sati|vedic-shadbala|vedic-sun-chart|vedic-varshaphala|synastry|planetary-returns|secondary-progressions|solar-arc|draconic-chart|annual-profections|eclipses|lunar-nodes|vedic-marriage-match|gene-keys|tree-of-life|composite-chart|name-numerology|vedic-varga-charts|astrological-transit|annual-return|signs\/[a-z]+)\/(?:index\.html)?$/.test(location.pathname) || document.querySelector('script[data-aq-site-footer-rollout]')) return;
  const script = document.createElement('script');
  script.defer = true; script.dataset.aqSiteFooterRollout = '';
  script.src = '/assets/js/public-guide-footer.js?v=4';
  document.head.append(script);
})();

/* Position restoration for native pages sharing this header. */
(function(){function add(){if(window.__aqReaderPosition||document.querySelector('script[src*="reader-position.js"]'))return;var s=document.createElement('script');s.src='/assets/js/reader-position.js?v=sha256-6fc8e7605db4c44a';document.head.append(s);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add,{once:true});else add();})();

/* Shared strict location selection for calculator forms. */
(function(){if(window.top!==window||document.querySelector('script[src*="public-birth-places.js"]'))return;const s=document.createElement('script');s.src='/assets/js/public-birth-places.js?v=1';s.defer=true;document.head.append(s);})();


/* aq-centered-masthead-label-v1 */
(function(){
  var hint='aqeeq_header_signed_in_hint_v1', known=null, link=null, label=null;
  function update() {
    link=document.querySelector('header.aqh-header .aqh-join');label=link&&link.querySelector('span');
    if(!label)return;
    var current=window.AqSession;
    if(current&&current.known)known=!!current.user;
    var ar=document.documentElement.dir!=='ltr';
    var value=known===true?'حسابي':known===false?'دخول':label.textContent.trim()==='حسابي'?'حسابي':'دخول';
    if(!ar)value=known===true||value==='حسابي'?'My account':'Sign in';
    label.removeAttribute('data-i18n-ar');label.removeAttribute('data-i18n-en');
    if(label.textContent!==value)label.textContent=value;
  }
  function confirmed(e){
    known=!!(e.detail&&e.detail.user);
    try{if(known)localStorage.setItem(hint,'1');else localStorage.removeItem(hint);}catch(_){}
    queueMicrotask(update);
  }
  document.addEventListener('aq:session',confirmed);
  function init(){update();if(label)new MutationObserver(update).observe(label,{childList:true,characterData:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

/* Aqeeq notification v2: the shared native header owns the bell before legacy target handlers. */
(function(){'use strict';if(window.__aqDailyBellBound)return;window.__aqDailyBellBound=true;
var bell=null,panel=null,feed=null,pending=null,observer=null;var selector='#aq-bell';
function seed(b){if(!b)return;var d=new Date(),key='forecast:'+d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),seen={};try{seen=JSON.parse(localStorage.getItem('aq_bell_seen_general_v2')||'{}')||{};}catch(_){}b.textContent='1';b.hidden=!!seen[key];}
function ensureBadge(btn){if(!btn)return null;var old=btn.querySelector('.aq-n-badge:not([data-bell-v2])');if(!old){old=document.createElement('i');old.className='aq-n-badge';old.hidden=true;btn.prepend(old);}old.style.setProperty('display','none','important');var b=btn.querySelector('[data-bell-v2]');if(!b){b=document.createElement('i');b.className='aq-n-badge';b.setAttribute('data-bell-v2','');b.hidden=true;btn.append(b);seed(b);}return b;}
function sync(){var b=document.querySelector(selector);if(!b)return;if(bell&&bell!==b){close();panel?.remove();panel=null;feed=null;}bell=b;ensureBadge(b);if(!observer){var h=b.closest('header')||b.parentElement;if(h){observer=new MutationObserver(sync);observer.observe(h,{childList:true,subtree:true});}}}
function close(){if(!panel||panel.hidden)return;panel.hidden=true;bell?.setAttribute('aria-expanded','false');feed?.close();}
function ensurePanel(){if(panel)return;document.querySelectorAll('.aq-notif:not([data-bell-v2])').forEach(function(p){if(p.hidden)p.remove();});panel=document.createElement('div');panel.className='aq-notif';panel.dataset.bellV2='1';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','الإشعارات');document.body.append(panel);}
function fallback(error){if(!panel||panel.hidden)return;panel.replaceChildren();var h=document.createElement('div');h.className='aq-n-h';var name=document.createElement('b');name.textContent='الإشعارات';var x=document.createElement('button');x.type='button';x.textContent='إغلاق';x.addEventListener('click',close);h.append(name,x);var p=document.createElement('p');p.className='aq-n-empty';p.setAttribute('role','status');p.textContent=error?'تعذر تحميل الإشعارات؛ أعد فتح الجرس للمحاولة مرة أخرى.':'جارٍ تحميل إشعارات السماء…';panel.append(h,p);if(error){[['العبورات والزوايا الفلكية','/live-sky/transits/'],['توقعات الأبراج','/daily-horoscope/']].forEach(function(pair){var a=document.createElement('a');a.className='aq-n-all';a.textContent=pair[0];a.href=pair[1];panel.append(a);});}}
function open(){ensurePanel();panel.hidden=false;bell.setAttribute('aria-expanded','true');if(feed){feed.open();return;}fallback(false);if(pending)return;var load=window.AqeeqBellFeed?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src='/assets/js/bell-notifications.js?v=sha256-80bd395bf3576d50';s.async=true;s.onload=ok;s.onerror=no;document.head.append(s);});pending=load.then(function(){if(!window.AqeeqBellFeed)throw Error('feed unavailable');feed=window.AqeeqBellFeed.attach({host:panel,badgeEl:ensureBadge(bell),isOpen:function(){return !panel.hidden;},legacy:true,onClose:close});if(!panel.hidden)feed.open();}).catch(function(){fallback(true);}).finally(function(){pending=null;});}
document.addEventListener('click',function(e){var target=e.target.closest?.(selector);if(target){e.preventDefault();e.stopImmediatePropagation();sync();if(panel&&!panel.hidden)close();else open();return;}if(panel&&!panel.hidden&&!panel.contains(e.target))close();},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});window.addEventListener('hashchange',close);window.addEventListener('popstate',close);
document.addEventListener('visibilitychange',function(){if(!document.hidden){sync();if(feed)feed.badge();else seed(ensureBadge(bell));}});document.addEventListener('aq:session',function(e){sync();feed?.setUser(e.detail?.user||null);});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sync,{once:true});else sync();setTimeout(sync,800);setTimeout(sync,2500);
})();
