/* يبني صفحة /chart/house/ — البيوت الاثنا عشر.
   الأسماء والمجالات من جدول HOUSES في assets/js/inline/page-06.js، والكواكب من PLANETS.
   سطر «معنى البيت» لكل بيت من كتابتي (مفيش جدول بيه في الموقع) — مذكور في تقرير التسليم.
   التشغيل: node scripts/build-house-page.mjs (idempotent) */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const STAMP = '202612071000';
const PLANET_ORDER = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

const src = fs.readFileSync(path.join(ROOT, 'assets/js/inline/page-06.js'), 'utf8');
const grab = (re, what) => { const m = src.match(re); if (!m) throw new Error('parse failed: ' + what); return m[1]; };
const parseObj = (body) => {
  const o = {};
  [...body.matchAll(/([a-zA-Z]+):\s*"([^"]*)"/g)].forEach(x => { o[x[1]] = x[2]; });
  [...body.matchAll(/([a-zA-Z]+):\s*(-?\d+)/g)].forEach(x => { if (!(x[1] in o)) o[x[1]] = Number(x[2]); });
  return o;
};
const HOUSES = [...grab(/const HOUSES = (\[[\s\S]*?\n\]);/, 'HOUSES').matchAll(/\{([^{}]+)\}/g)].map(m => parseObj(m[1]));
const PLANETS = {};
[...grab(/const PLANETS = \{([\s\S]*?)\n\};/, 'PLANETS').matchAll(/^\s*([a-z]+):\s*\{([^}]*)\}/gm)].forEach(m => { PLANETS[m[1]] = parseObj(m[2]); });
if (HOUSES.length !== 12) throw new Error('bad HOUSES');
if (PLANET_ORDER.some(k => !PLANETS[k] || !PLANETS[k].n)) throw new Error('missing planet');

const MEANINGS = [
  'بيت البداية والجسد: الشكل اللي بتظهر بيه أول ما تدخل مكان، والانطباع اللي الناس بتاخده عنك قبل ما تتكلم.',
  'بيت اللي بتملكه: فلوسك، وقيمتك عند نفسك، وإيه اللي بتعتبره ملكك أصلًا.',
  'بيت الكلام والتعلّم القريب: إخواتك وجيرانك، والطريقة اللي بتفكر وتتكلم بيها.',
  'بيت الجذور: البيت اللي كبرت فيه، وعيلتك، والإحساس الداخلي بالأمان.',
  'بيت الفرح والتعبير: الحب، واللعب، والإبداع، والأولاد.',
  'بيت الشغل اليومي: الروتين، والصحة، والخدمة اللي بتعملها من غير ما حد يشوفها.',
  'بيت الآخر: الشريك، واللي بتقابلهم وجهًا لوجه، والتعاقدات.',
  'بيت التحوّل: اللي بتملكه مع غيرك، والخسارة، والتغيّر العميق اللي بيعدّي من غير رجعة.',
  'بيت المعنى: السفر البعيد، والدراسة العالية، والإيمان اللي بيوجّه قراراتك.',
  'بيت المكانة: شغلك العام، وسمعتك، واللي عايز الناس تفتكرك بيه.',
  'بيت الجماعة: الأصحاب، والفرق، والأهداف الكبيرة اللي بتتحقق مع غيرك.',
  'بيت المخفي: اللي بتخفيه حتى عن نفسك، والراحة اللي محتاجها بعيد عن الناس.'
];
if (MEANINGS.length !== 12) throw new Error('bad MEANINGS');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CSS = `<link rel="stylesheet" href="../../assets/css/seo-pages.css?v=${STAMP}">\n<link rel="stylesheet" href="../../assets/css/dyn-pages-v1.css?v=${STAMP}">`;
const HEADER = '<header class="t"><a href="../../"><img src="../../assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="../../#chart">افتح التطبيق</a></header>';
const NAV = '<nav class="o"><a href="../../natal-chart/">الخريطة الفلكية</a><a href="../../transits/">العبورات</a><a href="../../signs/">الأبراج</a><a href="../../">الرئيسية</a></nav>';
const FOOTER = '<footer>© 2026 عقيق. جميع الحقوق محفوظة</footer>';

const h0 = HOUSES[0], m0 = MEANINGS[0];
const URL0 = 'https://aqeeqastro.com/chart/house/?h=1';
const TITLE = 'البيت ' + h0.n + ': ' + h0.area + ' | عقيق أسترو';
const DESC = 'البيت ' + h0.n + ' في الخريطة الفلكية مجاله ' + h0.area + '. اقرأ معناه، وشوف كل كوكب في البيت ' + h0.n + ' على حدة في عقيق أسترو.';

const ld = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Article', '@id': URL0 + '#article', 'headline': TITLE, 'description': DESC, 'inLanguage': 'ar', 'url': URL0, 'mainEntityOfPage': URL0, 'isPartOf': { '@id': 'https://aqeeqastro.com/#website' }, 'publisher': { '@id': 'https://aqeeqastro.com/#org' } },
    { '@type': 'BreadcrumbList', 'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'عقيق أسترو', 'item': 'https://aqeeqastro.com/' },
      { '@type': 'ListItem', 'position': 2, 'name': 'البيوت الاثنا عشر', 'item': 'https://aqeeqastro.com/chart/house/' },
      { '@type': 'ListItem', 'position': 3, 'name': 'البيت ' + h0.n, 'item': URL0 }
    ] }
  ]
});

const tabs = HOUSES.map((x, i) => '<a href="./?h=' + (i + 1) + '"' + (i === 0 ? ' aria-current="page"' : '') + '>البيت ' + x.n + '</a>').join('');
const planets = PLANET_ORDER.map(k => {
  const p = PLANETS[k];
  return '<li><a href="../../you/planet/?p=' + k + '&amp;h=1"><b>' + (p.g ? p.g + ' ' : '') + p.n + ' في البيت ' + h0.n + '</b><span>' + esc(p.theme || '') + '</span></a></li>';
}).join('');

const body = '<div class="dn-block"><h2>إيه معنى البيت ' + h0.n + '؟</h2>' +
    '<p>البيوت الاثنا عشر بتقسّم السماء لاثني عشر مجال من مجالات الحياة، والبيت ' + h0.n + ' مجاله <b>' + esc(h0.area) + '</b>.</p>' +
    '<p>' + esc(m0) + '</p>' +
    '<p>البيت بيتحدد من خريطتك أنت: هو المكان اللي بيبان فيه الكوكب في لحظة ميلادك، والكوكب اللي فيه بيصب طاقته في المجال ده.</p></div>' +
  '<div class="dn-block"><h2>كل كوكب في البيت ' + h0.n + '</h2>' +
    '<p>أي كوكب ممكن يقع في البيت ' + h0.n + '، وكل واحد بيشتغل فيه بشكل مختلف:</p>' +
    '<ul class="dn-grid">' + planets + '</ul></div>';

const data = {
  order: PLANET_ORDER,
  planets: Object.fromEntries(PLANET_ORDER.map(k => [k, PLANETS[k]])),
  houses: HOUSES.map(h => ({ n: h.n, area: h.area })),
  meanings: MEANINGS
};

const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(TITLE)}</title><meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${URL0}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${URL0}"><meta property="og:title" content="${esc(TITLE)}"><meta property="og:description" content="${esc(DESC)}">
<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
${CSS}
<script type="application/ld+json" id="hs-ld">${ld}</script>
</head><body>
${HEADER}
<main class="dn-wrap">
<nav class="dn-crumbs" aria-label="مسار التنقل"><a href="../../">الرئيسية</a> › <a href="../../chart/">الخريطة</a> › <a href="./">البيوت</a></nav>
<nav class="dn-tabs" id="hs-tabs" aria-label="البيوت الاثنا عشر">${tabs}</nav>
<div class="dn-hero"><span class="g" id="hs-glyph" aria-hidden="true">1</span>
<div class="dn-hero-t"><h1 id="hs-h1">البيت ${esc(h0.n)}</h1>
<p class="d" id="hs-sub">مجاله: ${esc(h0.area)}</p>
<ul class="dn-chips" id="hs-chips"><li>البيت 1 من 12</li><li>${esc(h0.area)}</li></ul></div></div>
<div id="hs-body">${body}</div>
<div class="dn-cta-box"><p id="hs-cta-note">عايز تعرف بيوت خريطتك أنت؟</p><a class="cta" href="../../#chart">احسب خريطتك</a></div>
${NAV}
</main>
${FOOTER}
<script type="application/json" id="hs-data">${JSON.stringify(data)}</script>
<script defer src="../../assets/js/house-page-v1.js?v=${STAMP}"></script>
</body></html>`;

const out = path.join(ROOT, 'chart/house');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html, 'utf8');
console.log('wrote chart/house/index.html', html.length, 'chars');
