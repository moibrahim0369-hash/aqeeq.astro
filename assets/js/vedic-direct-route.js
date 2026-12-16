/* Old directory bookmarks land on the current Vedic tab, not another list. */
(() => {
  const params = new URLSearchParams(location.search);
  const standalone = /^\/vedic-(?:chart|d1-rashi|sun-chart|moon-chart|d(?:2-hora|3-drekkana|4-chaturthamsha|5-panchamsha|6-shashthamsha|7-saptamsha|8-ashtamsha|9-navamsa|10-dashamsha|11-ekadashamsha|12-dvadashamsha|16-shodashamsha|20-vimshamsha|24-siddhamsha|27-bhamsha|30-trimshamsha|40-khavedamsha|45-akshavedamsha|60-shashtiamsha)|nakshatra|dasha|pratyantar|sade-sati|shadbala|ashtakavarga|varshaphala|marriage-match)\/$/.test(location.pathname);
  /* The standalone Vedic URLs intentionally share the same result engine as
     the home route.  Some older static copies were published without the
     mount node, leaving a header-only page.  Restore the mount before the
     deferred Vedic engine boots; calculations themselves remain untouched. */
  const mount = () => {
    if (!standalone || document.getElementById('astro-maps')) return;
    const main = document.querySelector('main') || document.body;
    const section = document.createElement('section');
    section.className = 'sec alt y27';
    section.id = 'astro-maps';
    section.setAttribute('aria-labelledby', 'eam-h');
    section.innerHTML = '<div class="wrap"><a class="sheet-x" href="#home" aria-label="إغلاق">✕</a><div class="aq-section-topbar"><a class="aq-back-home-btn" href="#home">← العودة للرئيسية</a></div><div class="y27-intro center eam-hero"><span class="eyebrow">عقيق أسترو · الخريطة الفيدية</span><h2 id="eam-h">خريطتك الفيدية</h2><p class="intro">اقرأ خريطتك بنظام لاهيري والأبراج النجمية والبيوت الكاملة.</p></div><form class="y27-form cform mxp-card eam-form" id="eam-form" novalidate autocomplete="off"><div class="field"><label>تاريخ الميلاد</label><input id="eam-b-date" type="date" required></div><div class="field"><label>وقت الميلاد</label><input id="eam-b-time" type="time"></div><label class="y27-chk"><input id="eam-b-unknown" type="checkbox"> لا أعرف وقت ميلادي</label><div class="field"><label>بلد أو مدينة الميلاد</label><select id="eam-b-city"></select></div><div class="field"><label>صيغة الخطاب (اختياري)</label><select id="eam-b-gender" data-gender-select data-gender-group="self"><option value="">بدون تحديد</option><option value="male">ذكر</option><option value="female">أنثى</option></select></div><p class="ferr eam-f-err" id="eam-b-err" role="alert" hidden></p><button class="btn" type="submit">افتح خريطتي</button><button class="y27-link" type="button" id="eam-b-fill">تعبئة من بيانات حسابي</button><p class="eam-f-ok" id="eam-b-ok" hidden></p></form><div id="eam-content" aria-live="polite"></div><div class="y27-explain eam-explain" id="eam-explain"></div></div>';
    main.prepend(section);
  };
  mount();
  const repairSharedStubs = () => {
    const date = document.getElementById('f-date');
    if (date && !date.closest('.field')) {
      const field = document.createElement('div');
      field.className = 'field';
      date.replaceWith(field);
      field.appendChild(date);
    }
    if (typeof window.__aqCITIES !== 'function') window.__aqCITIES = () => [];
  };
  const loadScript = (src, done) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    script.onload = done;
    script.onerror = () => console.warn('تعذر تحميل جزء من محرك الخريطة الفيدية.');
    document.head.appendChild(script);
  };
  /* Standalone result URLs used to put the calculation bundle at the very end
     of a copied home document.  Some browsers left that deferred asset behind
     the UI bundle, so the form appeared but could not calculate.  Load the
     two existing bundles in their required order here instead. */
  if (standalone && !window.__aqVedicStandaloneRuntime) {
    window.__aqVedicStandaloneRuntime = true;
    repairSharedStubs();
    loadScript('/assets/dist/aq-bundle-js2-bdeaca2ae4.js?v=20261216-vedic-runtime', () => {
      loadScript('/assets/js/aq-bundle-7-7c0095ea3d.js?v=20261216-vedic-ui', () => {
        document.dispatchEvent(new Event('aqeeq:vedic-runtime-ready'));
      });
    });
  }
  if (location.pathname === '/vedic-varga-charts/' && location.hash === '#astro-maps/sidereal' && !params.has('vedic')) {
    location.replace('/?maps=vedic#individual');
    return;
  }
  if (params.get('maps') !== 'vedic') return;
  const select = () => {
    if (location.hash === '#individual') document.getElementById('mg-tab-vedic')?.click();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', select, {once:true});
  else select();
})();
