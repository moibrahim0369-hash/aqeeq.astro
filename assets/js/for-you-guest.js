/* صفحة «لك · نافذتك اليومية» — طبقة الزائر:
   1) خلفية كريمي/ذهبي دافئة للصفحة كلها (مش أبيض فاضي على الجانبين) — inline لأن قواعد الموقع بتغلب أي ستايلشيت.
   2) تشيل شريط «رجوع / الرئيسية» وشارة العنوان والشرح القديم من الصفحة.
   لا تلمس شيئًا بعد تسجيل الدخول: الصفحة بتاخد كلاس yp-on ووقتها هي صفحة «أنت» زي ما هي. */
(function () {
  'use strict';
  var BG = 'radial-gradient(900px 380px at 50% -70px,rgba(197,160,89,.22),rgba(197,160,89,0) 72%),' +
           'radial-gradient(620px 380px at 4% 12%,rgba(139,90,63,.08),rgba(139,90,63,0) 72%),' +
           'radial-gradient(620px 380px at 96% 12%,rgba(139,90,63,.08),rgba(139,90,63,0) 72%),' +
           'linear-gradient(180deg,#FDFBF6 0%,#F6EEE0 52%,#FBF7EF 100%)';

  var preview = new URLSearchParams(location.search).get('aq_design_preview') === '1';
  var icons = {
    moon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.7 15.2A9.2 9.2 0 0 1 8.8 3.3a9.2 9.2 0 1 0 11.9 11.9Z"/></svg>',
    pattern:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6m0 6v6M3 12h6m6 0h6"/></svg>',
    cycle:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11a9 9 0 1 1-5-7.9M21 3v8h-8"/><path d="M12 7v5l3 2"/></svg>',
    book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h12a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3Zm0 13a3 3 0 0 1 3-3h12M8 8h7m-7 3h4"/></svg>',
    arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6M8 12h12"/></svg>'
  };
  var css = `
    html body section#for-you.aq-fyg-preview:not(.yp-on):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e){background:#fff!important;min-height:calc(100svh - 120px)!important;display:block!important;box-shadow:none!important;padding-block:26px 42px!important}
    #for-you.aq-fyg-preview:not(.yp-on) .wrap{max-width:880px!important;padding-inline:18px!important;width:100%;box-sizing:border-box}
    html body #for-you#for-you.aq-fyg-preview:not(.yp-on):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l) :is(.center,#fy-body,.aq-section-topbar,.sheet-x,.aq-nav-actions){display:none!important}
    #aq-fyg-home{direction:rtl;font-family:Cairo,"IBM Plex Sans Arabic",sans-serif;color:#34282a;text-align:right;max-width:800px;margin:auto}
    #aq-fyg-home *{box-sizing:border-box} #aq-fyg-home svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}
    #aq-fyg-home .fyg-hero{border:1px solid #e6d9c1;background:linear-gradient(155deg,#fff 24%,#faf6ef);border-radius:23px;padding:25px 20px 22px;position:relative;overflow:hidden;box-shadow:0 7px 22px #6b46330a}
    #aq-fyg-home .fyg-kicker{display:inline-flex;align-items:center;gap:8px;font-size:12px;line-height:1.6;font-weight:700;color:#7c3046;letter-spacing:.01em}
    #aq-fyg-home .fyg-kicker svg{width:20px;height:20px}
    #aq-fyg-home h1{font-family:inherit!important;font-weight:850!important;font-size:clamp(28px,5.1vw,39px)!important;line-height:1.42!important;letter-spacing:0!important;color:#30282a!important;margin:13px 0 9px!important;max-width:540px}
    #aq-fyg-home h1 span{color:#762940}
    #aq-fyg-home .fyg-intro{font-size:14px!important;line-height:1.95!important;color:#665a55!important;margin:0 0 20px!important;max-width:620px}
    #aq-fyg-home .fyg-actions{display:flex;flex-direction:column;gap:9px}
    #aq-fyg-home .fyg-cta{display:flex!important;text-decoration:none!important;justify-content:center;align-items:center;gap:10px;min-height:51px;padding:10px 17px;border-radius:13px;font:750 15px/1.7 Cairo,sans-serif!important;text-align:center!important;cursor:pointer}
    #aq-fyg-home .fyg-primary{background:linear-gradient(115deg,#214e39,#35664d)!important;color:#fff!important;border:1px solid #32664e;box-shadow:inset 0 1px 0 #ffffff19,0 3px 9px #1b4b3a15}
    #aq-fyg-home .fyg-secondary{background:#fff!important;color:#703047!important;border:1px solid #d9c29c}
    #aq-fyg-home .fyg-note{font-size:11.5px;line-height:1.8;text-align:center;margin:9px 0 0;color:#756b62}
    #aq-fyg-home .fyg-features{margin-top:26px}
    #aq-fyg-home h2{font-family:inherit!important;font-size:19px!important;font-weight:800!important;line-height:1.55!important;margin:0 0 6px!important;color:#30282a!important}
    #aq-fyg-home .fyg-lead{font-size:13px;line-height:1.8;color:#73675f;margin:0 0 15px}
    #aq-fyg-home .fyg-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
    #aq-fyg-home .fyg-feature{min-width:0;border:1px solid #e8e0d3;background:#fff;border-radius:16px;padding:14px;box-shadow:0 3px 11px #48332b08;display:flex;flex-direction:column;gap:7px}
    #aq-fyg-home .fyg-ic{width:38px;height:38px;display:flex;align-items:center;justify-content:center;border-radius:11px;background:#f1f5f0;color:#2c654a}
    #aq-fyg-home .fyg-feature:nth-child(2) .fyg-ic{color:#802c43;background:#f8eff2}
    #aq-fyg-home .fyg-feature h3{font:800 15px/1.55 Cairo,sans-serif!important;margin:0!important;color:#382d2c!important}
    #aq-fyg-home .fyg-feature p{font:400 12.5px/1.85 Cairo,sans-serif!important;color:#6e625a!important;margin:0!important}
    #aq-fyg-home .fyg-tag{font-size:10px;font-weight:700;color:#486a53;background:#f1f5f1;border-radius:6px;padding:3px 7px;align-self:flex-start;white-space:nowrap}
    #aq-fyg-home .fyg-example{margin-top:22px;background:#faf8f4;border:1px solid #e9dfd1;border-radius:19px;padding:16px}
    #aq-fyg-home .fyg-example-tag{font-size:11px;font-weight:700;color:#8b633c;background:#f1e6d3;border-radius:8px;padding:4px 8px;display:inline-block;margin-bottom:8px}
    #aq-fyg-home .fyg-example-rows{display:grid;gap:8px}
    #aq-fyg-home .fyg-example-row{display:flex;align-items:center;gap:12px;padding:11px 12px;background:#fff;border:1px solid #e8e0d4;border-radius:11px}
    #aq-fyg-home .fyg-example-row>div{flex:1}#aq-fyg-home .fyg-example-row strong{font-size:13.5px;color:#3f302e;display:block;margin:0 0 1px}#aq-fyg-home .fyg-example-row small{font-size:11.5px;color:#74675f;line-height:1.7;display:block}
    #aq-fyg-home .fyg-glyph{font:500 23px/1.4 "Noto Sans Symbols 2","DejaVu Sans",sans-serif;direction:ltr;color:#316249;min-width:46px;text-align:center}
    #aq-fyg-home .fyg-library{display:flex;align-items:flex-start;gap:10px;border-top:1px solid #e4d9c8;margin-top:21px;padding-top:16px;font-size:12px;color:#6e625a;line-height:1.8}
    #aq-fyg-home .fyg-library svg{color:#773147;margin-top:3px}#aq-fyg-home .fyg-library b{color:#422e33}
    @media(max-width:560px){#aq-fyg-home .fyg-grid{grid-template-columns:1fr;gap:8px}#aq-fyg-home .fyg-feature{display:grid;grid-template-columns:40px minmax(0,1fr);column-gap:10px;row-gap:3px;padding:12px 14px}#aq-fyg-home .fyg-ic{grid-row:1/4;align-self:center}#aq-fyg-home .fyg-feature h3,#aq-fyg-home .fyg-feature p,#aq-fyg-home .fyg-tag{grid-column:2}#aq-fyg-home .fyg-tag{grid-row:3}#for-you.aq-fyg-preview:not(.yp-on) .wrap{padding-inline:16px!important}}
    @media(min-width:561px){#aq-fyg-home .fyg-actions{flex-direction:row}#aq-fyg-home .fyg-cta{flex:1}#aq-fyg-home .fyg-hero{padding:34px}#aq-fyg-home .fyg-note{text-align:right}}
    html body #for-you#for-you.aq-fyg-preview:not(.yp-on) #aq-fyg-home#aq-fyg-home :is(h1,h2,h3,p,small,strong,b,span):not(.fyg-glyph):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l){font-family:Cairo,"IBM Plex Sans Arabic",sans-serif!important}
    html body #for-you#for-you.aq-fyg-preview:not(.yp-on) #aq-fyg-home#aq-fyg-home :is(h1,h2,h3):not(#_a):not(#_b):not(#_c):not(#_d):not(#_e):not(#_f):not(#_g):not(#_h):not(#_i):not(#_j):not(#_k):not(#_l){color:#30282a!important}
    #aq-fyg-home[hidden]{display:none!important}
  `;
  function renderPreview(sec) {
    var active = location.hash === '#for-you' && !sec.classList.contains('yp-on') && !window.AqSession?.user;
    sec.classList.toggle('aq-fyg-preview', active);
    var page = document.getElementById('aq-fyg-home');
    if (!active) { if (page) page.hidden = true; if(sec.dataset.aqFygPainted){sec.style.removeProperty('background');delete sec.dataset.aqFygPainted;} return; }
    if(!sec.dataset.aqFygPainted){sec.style.setProperty('background','#fff','important');sec.dataset.aqFygPainted='1';}
    if (!document.getElementById('aq-fyg-preview-css')) { var st=document.createElement('style');st.id='aq-fyg-preview-css';st.textContent=css;document.head.append(st); }
    if (!page) {
      page=document.createElement('div');page.id='aq-fyg-home';page.setAttribute('aria-label','نافذتك اليومية');
      page.innerHTML = '<div class="fyg-hero"><div class="fyg-kicker">'+icons.moon+'<span>لك | نافذتك اليومية</span></div><h1>اعرف نفسك.<br><span>افهم ما يتغيّر.</span></h1><p class="fyg-intro">مساحة شخصية تجمع قراءتك اليومية، ملامح شخصيتك ودوراتك الفلكية، اعتمادًا على بيانات ميلادك. لا تقتصر على برجك الشمسي.</p><div class="fyg-actions"><a class="fyg-cta fyg-primary" href="#account">ابدأ رحلتك '+icons.arrow+'</a><a class="fyg-cta fyg-secondary" href="#chart">جرّب خريطة ميلادك بدون حساب</a></div><p class="fyg-note">سجّل الدخول لتحفظ بياناتك وخرائطك وتعود إليها في أي وقت.</p></div>'
      + '<section class="fyg-features" aria-labelledby="fyg-how"><h2 id="fyg-how">ما الذي ستجده في صفحتك؟</h2><p class="fyg-lead">لا تتجدد كل أجزاء القراءة بالطريقة نفسها.</p><div class="fyg-grid">'
      + '<article class="fyg-feature"><span class="fyg-ic">'+icons.moon+'</span><h3>رسالة يومك</h3><p>قراءة تتجدد مع حركة القمر والعبورات اليومية، لتتأمل ما يستحق انتباهك الآن.</p><span class="fyg-tag">يتجدد يوميًا</span></article>'
      + '<article class="fyg-feature"><span class="fyg-ic">'+icons.pattern+'</span><h3>نمط شخصيتك</h3><p>اكتشف احتياجاتك العاطفية وطريقة تفكيرك وأنماط الحب من مواضع خريطتك.</p><span class="fyg-tag">ثابت من الميلاد</span></article>'
      + '<article class="fyg-feature"><span class="fyg-ic">'+icons.cycle+'</span><h3>عبوراتك ودوراتك</h3><p>تابع بداية ونهاية العبور الفلكي ومدة استمراره مع شرح موضوعه في خريطتك.</p><span class="fyg-tag">يتغير مع الوقت</span></article></div></section>'
      + '<section class="fyg-example" aria-label="مثال توضيحي"><span class="fyg-example-tag">مثال توضيحي، وليس قراءة لك</span><h2>كيف تتغير نافذتك؟</h2><div class="fyg-example-rows"><div class="fyg-example-row"><span class="fyg-glyph" aria-hidden="true">☽</span><div><strong>اليوم | فهم المشاعر</strong><small>تتبدل موضوعات القراءة اليومية مع حركة السماء.</small></div></div><div class="fyg-example-row"><span class="fyg-glyph" aria-hidden="true">♄ □ ♀</span><div><strong>دورة أطول | حدود العلاقات</strong><small>تظهر تواريخ بداية ونهاية العبور وفق خريطتك.</small></div></div></div><div class="fyg-library">'+icons.book+'<div><b>بيانات واحدة، أدوات متعددة.</b> يمكنك استخدام بيانات ميلادك المحفوظة في الخريطة الفلكية، مسار الحياة، مصفوفة القدر ومفاتيح الجينات وغيرها.</div></div></section>';
      var host=sec.querySelector('#fy-body');if(host)host.before(page);
    }
    page.hidden=false;
  }

  function paintBackground(sec) {
    var on = location.hash === '#for-you';
    if (!on) {
      /* خارج صفحة «لك»: لا نلمس إظهار/إخفاء القسم أبدًا */
      ['background', 'min-height', 'box-shadow', 'display', 'flex-direction', 'justify-content'].forEach(function (p) { sec.style.removeProperty(p); });
      return;
    }
    sec.style.setProperty('background', BG, 'important');
    sec.style.setProperty('min-height', 'calc(100vh - 68px)', 'important');
    sec.style.setProperty('display', 'flex', 'important');
    sec.style.setProperty('flex-direction', 'column', 'important');
    sec.style.setProperty('justify-content', 'center', 'important');
    sec.style.setProperty('box-shadow', 'inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(197,160,89,.18)', 'important');
  }

  function clean() {
    var sec = document.getElementById('for-you');
    if (!sec) return;
    if (preview) { renderPreview(sec); return; }
    if (sec.classList.contains('yp-on')) {
      /* بعد الدخول: نرجّع الصفحة زي ما كانت بالظبط (صفحة «أنت») */
      ['background', 'min-height', 'box-shadow', 'display', 'flex-direction', 'justify-content'].forEach(function (p) { sec.style.removeProperty(p); });
      return;
    }
    var tb = sec.querySelector('.aq-section-topbar');
    if (tb && tb.parentNode) tb.parentNode.removeChild(tb);
    var x = sec.querySelector('.sheet-x');
    if (x && x.parentNode) x.parentNode.removeChild(x);
    /* الشارة الصغيرة والشرح الطويل بيتشالوا للزائر: العنوان + كارت واحد يكفي */
    var eb = sec.querySelector('.center .eyebrow');
    if (eb && eb.parentNode) eb.parentNode.removeChild(eb);
    var intro = sec.querySelector('.center .intro');
    if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    /* العنوان في النص */
    var c = sec.querySelector('.center'), h2 = sec.querySelector('.center h2');
    if (c) c.style.setProperty('text-align', 'center', 'important');
    if (h2) { h2.style.setProperty('text-align', 'center', 'important'); h2.style.setProperty('margin-inline', 'auto', 'important'); }
    paintBackground(sec);
  }

  function later() { clean(); setTimeout(clean, 300); setTimeout(clean, 1200); setTimeout(clean, 2600); if(preview){var sec=document.getElementById('for-you');if(sec)new MutationObserver(clean).observe(sec,{attributes:true,attributeFilter:['class']});} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  window.addEventListener('hashchange', function () { setTimeout(clean, 60); setTimeout(clean, 700); });
  document.addEventListener('aq:session', function () { setTimeout(clean, 200); });
})();
