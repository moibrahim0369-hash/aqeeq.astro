import {addTaurusPairPreview} from './taurus-pair-preview.mjs';
import {SIGNS,PERIODS,forecastNav} from './forecast-navigation.mjs';

const css='<link rel="stylesheet" href="/assets/css/forecast-way.css?v=1">';
const script='<script defer src="/assets/js/forecast-way.js?v=1"></script>';
const v2css='<link rel="stylesheet" href="/assets/css/zodiac-reading-v2.css?v=1">';
const v2script='<script defer src="/assets/js/zodiac-reading-v2.js?v=1"></script>';

// Keep the initial daily-reader placeholder tall enough that the following
// static guide stays below the viewport before the calculated reader replaces
// it. Without JS the mount is never renamed, so the original noscript reading
// remains in normal flow. The final calculated reader has a different ID.
export const dailyReaderReservation='<style id="aq-zr-daily-reserve">html.aq-reading-page:has([data-aq-sign-page-v2][data-way-period="today"]) #dfx-standalone{min-block-size:max(300px,60svh);display:grid;align-content:start} html.aq-reading-page:has([data-aq-sign-page-v2][data-way-period="today"]) #dfx-standalone #dfx-reading-status{min-height:44px;margin:12px auto;color:#666;text-align:center}</style>';
function reserveDailyReader(html,period){
 if(period!=='today'||html.includes('id="aq-zr-daily-reserve"'))return html;
 if(!html.includes('id="dfx-daily-mount"')||!html.includes('</head>'))throw Error('Missing daily reader placeholder');
 return html.replace('</head>',dailyReaderReservation+'\n</head>');
}

const META=[
 ['21 مارس – 19 أبريل','ناري','أساسي','المريخ','الماس','الحديد'],
 ['20 أبريل – 20 مايو','ترابي','ثابت','الزهرة','الزمرد','النحاس'],
 ['21 مايو – 20 يونيو','هوائي','متغير','عطارد','العقيق','الزئبق'],
 ['21 يونيو – 22 يوليو','مائي','أساسي','القمر','اللؤلؤ','الفضة'],
 ['23 يوليو – 22 أغسطس','ناري','ثابت','الشمس','الياقوت','الذهب'],
 ['23 أغسطس – 22 سبتمبر','ترابي','متغير','عطارد','الياقوت الأزرق','الزئبق'],
 ['23 سبتمبر – 22 أكتوبر','هوائي','أساسي','الزهرة','الأوبال','النحاس'],
 ['23 أكتوبر – 21 نوفمبر','مائي','ثابت','المريخ (بلوتو حديثًا)','التوباز','الحديد'],
 ['22 نوفمبر – 21 ديسمبر','ناري','متغير','المشتري','الفيروز','القصدير'],
 ['22 ديسمبر – 19 يناير','ترابي','أساسي','زحل','العقيق الأحمر','الرصاص'],
 ['20 يناير – 18 فبراير','هوائي','ثابت','زحل (أورانوس حديثًا)','الجمشت','الرصاص'],
 ['19 فبراير – 20 مارس','مائي','متغير','المشتري (نبتون حديثًا)','الأكوامارين','القصدير']
];
const artPath=i=>'/assets/images/zodiac-reading/'+(i+1)+'.svg';
const periodTitle={today:'اليوم',week:'هذا الأسبوع',month:'هذا الشهر',year:'هذه السنة'};
function readingNavigation(slug,period,i,name){
 const m=META[i],items=SIGNS.map(([key,label],j)=>`<a href="/signs/${key}/${period}/"${key===slug?' aria-current="page"':''} data-aq-fw-sign><img src="${artPath(j)}" width="36" height="36" alt="" decoding="async"><span>${label}</span></a>`).join('');
 const metadata=['العنصر','الطبيعة','الحاكم','الحجر التقليدي','المعدن التقليدي'].map((l,n)=>`<div><dt>${l}</dt><dd>${m[n+1]}</dd></div>`).join('');
 return `<div data-aq-forecast-way data-way-period="${period}" data-way-sign="${slug}" data-aq-sign-page-v2>${crumb(name,period)}
<div class="aq-zr-heading"><div><strong>برج ${name} ${periodTitle[period]}</strong><time data-aq-zr-date>تاريخ القراءة</time><span>مواليد ${m[0]}</span></div><img src="${artPath(i)}" width="106" height="106" alt="" decoding="async"></div>
<dl class="aq-zr-meta">${metadata}</dl><p class="aq-zr-tradition">التواريخ تقريبية؛ الأحجار والمعادن ارتباطات تقليدية وليست توصيات للاستخدام.</p>
<nav class="aq-fw-picker aq-zr-rail" aria-label="تغيير البرج مع الاحتفاظ بالفترة">${items}</nav>
${forecastNav(slug,period)}</div>`;
}
const skySection=`<section class="aq-zr-sky" data-aq-zr-sky aria-labelledby="aq-zr-sky-title"><h2 id="aq-zr-sky-title">كيف تؤثر السماء الحالية على برجك؟</h2><p>العبورات والزوايا الحالية وفق الفلك الغربي الاستوائي، باعتبار برجك الشمسي بداية البيت الأول. هذه قراءة عامة وليست عبورًا على خريطة ميلادك.</p><p data-aq-zr-status role="status">جارٍ حساب مواقع الكواكب والزوايا الحالية…</p><div data-aq-zr-cards></div><button data-aq-zr-retry type="button" hidden>إعادة المحاولة</button><a href="/live-sky/?view=transits#sky">شاهد السماء الآن والعبورات ←</a><noscript><p>فعّل JavaScript لحساب المواقع الحالية، أو افتح رابط السماء الآن.</p></noscript></section>`;
function upgradeWay(html,slug,period,i,name){
 const nav=readingNavigation(slug,period,i,name);
 let out=html.replace(/<div data-aq-forecast-way[\s\S]*?<\/nav><\/div>(?=\s*<(?:div|main|script|style))/,(old)=>nav);
 if(!out.includes('data-aq-sign-page-v2'))throw new Error('Missing legacy forecast way navigation');
 if(!out.includes('data-aq-zr-sky')){const marker=out.includes('<section class="sgt-guide"')?'<section class="sgt-guide"':'<section class="aq-fw-related"';out=out.replace(marker,skySection+'\n'+marker);}
 if(!out.includes(v2css))out=out.replace('</head>',v2css+'\n'+v2script+'\n</head>');
 return out;
}
const base='/daily-horoscope/';
const arrow='<span aria-hidden="true">‹</span>';
const outline=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function crumb(name, period) {
  const route=period?base+'?forecast='+period+'#signs':base+'#signs';
  return `<nav class="aq-fw-crumb" aria-label="أنت هنا"><a href="/">الرئيسية</a>${arrow}<a href="${route}">توقعات الأبراج</a>${arrow}<span aria-current="page">برج ${name}</span></nav>`;
}
function routeLink(url,title,desc,icon){
  return `<a class="aq-fw-related-card" href="${url}"><span class="aq-fw-icon">${outline(icon)}</span><span><strong>${title}</strong><small>${desc}</small></span>${arrow}</a>`;
}
export function withForecastWay(html,relative) {
  const match=/^signs\/([a-z]+)\/(today|week|month|year)\/index\.html$/.exec(relative);
  if(!match)return html;

  const [,slug,period]=match;
  const i=SIGNS.findIndex(s=>s[0]===slug);
  if(i<0)throw new Error('Unknown forecast sign: '+slug);
  const name=SIGNS[i][1], periodName=PERIODS.find(p=>p[0]===period)[1];
  if(html.includes('data-aq-sign-page-v2'))return addTaurusPairPreview(reserveDailyReader(html,period),relative);
  if(html.includes('data-aq-forecast-way'))return addTaurusPairPreview(reserveDailyReader(upgradeWay(html,slug,period,i,name),period),relative);
  const periods={'today':'اليومية','week':'الأسبوعية','month':'الشهرية','year':'السنوية'};
  const items=SIGNS.map(([key,label],j)=>`<a href="/signs/${key}/${period}/"${key===slug?' aria-current="page"':''} data-aq-fw-sign><img src="/assets/images/report-2027/zodiac/${j+1}.svg" loading="lazy" decoding="async" width="29" height="29" alt=""><span>${label}</span></a>`).join('');
  const art=`<img class="aq-fw-sign-art" src="/assets/images/report-2027/zodiac/${i+1}.svg" width="58" height="58" alt="">`;
  const navigation=`<div data-aq-forecast-way data-way-period="${period}" data-way-sign="${slug}">${crumb(name,period)}
<div class="aq-fw-entry"><div class="aq-fw-identity">${art}<div><strong>برج ${name}</strong><span>التوقعات ${periods[period]}</span></div></div><details class="aq-fw-picker"><summary>تغيير البرج ${outline('m6 9 6 6 6-6')}</summary><div class="aq-fw-picker-menu"><p>اختر برجًا لقراءة توقعات ${periodName}.</p><nav aria-label="تغيير البرج مع الاحتفاظ بالفترة">${items}</nav></div></details></div>
${forecastNav(slug,period)}</div>`;
  const ends=`<section class="aq-fw-related" aria-labelledby="aq-fw-related-title"><h2 id="aq-fw-related-title">كمّل قراءة برج ${name}</h2><nav class="aq-fw-siblings" aria-label="فترات أخرى لبرج ${name}">${PERIODS.filter(([key])=>key!==period).map(([key,label])=>`<a href="/signs/${slug}/${key}/">توقعات ${label}</a>`).join('')}</nav><div class="aq-fw-related-grid">${routeLink('/signs/'+slug+'/','صفات برج '+name,'تعرّف على شخصية البرج وطريقته في الحب والعمل.','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2')}${routeLink('/live-sky/','السماء الآن','شاهد الخريطة ومواقع الكواكب في هذه اللحظة.','M4 12a8 4 0 1 0 16 0 8 4 0 1 0-16 0Zm8-8v16m-8-8h16')}${routeLink('/natal-chart/','خريطة ميلادك','اكتشف الطالع ومواقع الكواكب وقت ميلادك.','M12 3v3m0 12v3M3 12h3m12 0h3m-2 0a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z')}</div></section>`;
  if(!html.includes('<!-- aq-public-shell:end -->')||!html.includes('<p class="sgt-foot">'))throw Error('Missing forecast navigation slot: '+relative);
  const withWay=html.replace('</head>',css+'\n'+script+'\n</head>')
    .replace('<!-- aq-public-shell:end -->',m=>m+'\n'+navigation)
    .replace('<p class="sgt-foot">',ends+'\n<p class="sgt-foot">');
  return addTaurusPairPreview(reserveDailyReader(upgradeWay(withWay,slug,period,i,name),period),relative);
}
