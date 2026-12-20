import {addTaurusPairPreview} from './taurus-pair-preview.mjs';
import {SIGNS,PERIODS,forecastNav} from './forecast-navigation.mjs';

const css='<link rel="stylesheet" href="/assets/css/forecast-way.css?v=1">';
const script='<script defer src="/assets/js/forecast-way.js?v=1"></script>';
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
  if(html.includes('data-aq-forecast-way'))return addTaurusPairPreview(html,relative);
  const [,slug,period]=match;
  const i=SIGNS.findIndex(s=>s[0]===slug);
  if(i<0)throw new Error('Unknown forecast sign: '+slug);
  const name=SIGNS[i][1], periodName=PERIODS.find(p=>p[0]===period)[1];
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
  return addTaurusPairPreview(withWay,relative);
}
export function withForecastHubWay(html) {
  if(html.includes('data-aq-forecast-hub-way'))return html;
  const tag='<section class="sec" id="signs" data-aq-horoscope-page><div class="wrap">';
  if(!html.includes(tag))throw Error('Missing horoscope hub section');
  return html.replace('</head>',css+'\n'+script+'\n</head>')
    .replace(tag,m=>m+`<div data-aq-forecast-hub-way><nav class="aq-fw-crumb" aria-label="أنت هنا"><a href="/">الرئيسية</a>${arrow}<span aria-current="page">توقعات الأبراج</span><span data-aq-fw-crumb-sign hidden></span></nav><a class="aq-fw-hub-direct" data-aq-fw-direct hidden></a></div>`);
}
