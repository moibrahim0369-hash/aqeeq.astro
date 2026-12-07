/* يبني صفحتي الفهرس /chart/ و/you/ — ملفات ثابتة بلينكات بس، من غير جافاسكريبت.
   الأسماء والمجالات من جداول الموقع (PLANETS وHOUSES في assets/js/inline/page-06.js).
   التشغيل: node scripts/build-index-pages.mjs (idempotent) */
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

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CSS = `<link rel="stylesheet" href="../assets/css/seo-pages.css?v=${STAMP}">\n<link rel="stylesheet" href="../assets/css/dyn-pages-v1.css?v=${STAMP}">`;
const HEADER = '<header class="t"><a href="../"><img src="../assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="../#chart">افتح التطبيق</a></header>';
const NAV = '<nav class="o"><a href="../natal-chart/">الخريطة الفلكية</a><a href="../transits/">العبورات</a><a href="../signs/">الأبراج</a><a href="../">الرئيسية</a></nav>';
const FOOTER = '<footer>© 2026 عقيق. جميع الحقوق محفوظة</footer>';

function shell(o) {
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': o.url + '#page', 'name': o.title, 'description': o.desc, 'inLanguage': 'ar', 'url': o.url, 'isPartOf': { '@id': 'https://aqeeqastro.com/#website' } },
      { '@type': 'BreadcrumbList', 'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'عقيق أسترو', 'item': 'https://aqeeqastro.com/' },
        { '@type': 'ListItem', 'position': 2, 'name': o.crumb, 'item': o.url }
      ] }
    ]
  });
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${o.url}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${o.url}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
${CSS}
<script type="application/ld+json">${ld}</script>
</head><body>
${HEADER}
<main class="dn-wrap">
<nav class="dn-crumbs" aria-label="مسار التنقل"><a href="../">الرئيسية</a> › ${o.crumb}</nav>
<div class="dn-hero"><span class="g" aria-hidden="true">${o.glyph}</span>
<div class="dn-hero-t"><h1>${esc(o.h1)}</h1>
<p class="d">${esc(o.sub)}</p>
<ul class="dn-chips">${o.chips}</ul></div></div>
${o.body}
<div class="dn-cta-box"><p>${esc(o.cta)}</p><a class="cta" href="../#chart">احسب خريطتك</a></div>
${NAV}
</main>
${FOOTER}
</body></html>`;
}

/* ---------- /chart/ ---------- */
const planetGrid = PLANET_ORDER.map(k => {
  const p = PLANETS[k];
  return '<li><a href="planet/?p=' + k + '"><b>' + (p.g ? p.g + ' ' : '') + p.n + '</b><span>' + esc(p.theme || '') + '</span></a></li>';
}).join('');
const houseGrid = HOUSES.map((h, i) => '<li><a href="house/?h=' + (i + 1) + '"><b>البيت ' + h.n + '</b><span>' + esc(h.area) + '</span></a></li>').join('');

const chartPage = shell({
  title: 'الخريطة الفلكية: الكواكب والبيوت الاثنا عشر | عقيق أسترو',
  desc: 'كل كوكب في الخريطة الفلكية بمعناه، والبيوت الاثنا عشر بمجالاتها: ابدأ من الكوكب أو من البيت، واحسب خريطتك أنت.',
  url: 'https://aqeeqastro.com/chart/',
  crumb: 'الخريطة الفلكية',
  glyph: '◎',
  h1: 'الخريطة الفلكية',
  sub: 'الكواكب العشرة والبيوت الاثنا عشر: ابدأ من الكوكب أو من البيت',
  chips: '<li>١٠ كواكب</li><li>١٢ بيت</li>',
  body: '<div class="dn-block"><h2>الكواكب العشرة</h2><p>كل كوكب بيمثل جانب من شخصيتك، ومعناه بيتغيّر بحسب البرج والبيت اللي فيه:</p>' +
      '<ul class="dn-grid">' + planetGrid + '</ul></div>' +
    '<div class="dn-block"><h2>البيوت الاثنا عشر</h2><p>البيوت بتقسّم السماء لاثني عشر مجال من مجالات الحياة:</p>' +
      '<ul class="dn-grid">' + houseGrid + '</ul></div>' +
    '<div class="dn-block"><h2>تحب تحسب خريطتك؟</h2><p>الخريطة بتتحسب من تاريخ ومكان ميلادك، وبعدها تشوف كل كوكب في برجه وفي بيته.</p>' +
      '<p><a href="../natal-chart/">افتح صفحة حساب الخريطة الفلكية ←</a></p></div>',
  cta: 'خريطتك جاهزة في دقيقة، وبتفضل محفوظة عندك.'
});

/* ---------- /you/ ---------- */
const youGrid = PLANET_ORDER.map(k => {
  const p = PLANETS[k];
  return '<li><a href="planet/?p=' + k + '&amp;h=1"><b>' + (p.g ? p.g + ' ' : '') + p.n + ' في البيت الأول</b><span>' + esc(p.theme || '') + '</span></a></li>';
}).join('');

const youPage = shell({
  title: 'أنت: كل كوكب في بيته في خريطتك | عقيق أسترو',
  desc: 'اقرأ الكوكب في البيت: معنى كل كوكب في كل بيت من البيوت الاثنا عشر، بناءً على خريطتك أنت.',
  url: 'https://aqeeqastro.com/you/',
  crumb: 'أنت',
  glyph: '☉',
  h1: 'أنت',
  sub: 'الكوكب في البيت: إزاي طاقة الكوكب بتشتغل في مجال البيت عندك',
  chips: '<li>١٠ كواكب</li><li>١٢ بيت</li>',
  body: '<div class="dn-block"><h2>الكوكب في البيت</h2><p>نفس الكوكب بيعمل حاجة مختلفة في كل بيت. اختار الكوكب وابدأ من البيت الأول، وبعدها غيّر البيت من الصفحة نفسها:</p>' +
      '<ul class="dn-grid">' + youGrid + '</ul></div>' +
    '<div class="dn-block"><h2>إيه الفرق بين البرج والبيت؟</h2>' +
      '<p><b>البرج</b> بيقول إزاي الكوكب بيتصرف، و<b>البيت</b> بيقول فين: أي مجال من حياتك بيتأثر بيه.</p>' +
      '<p>عشان كده الكوكب الواحد ممكن يبان مختلف تمامًا من خريطة لخريطة، حتى لو في نفس البرج.</p></div>',
  cta: 'لو لسه محسبتش خريطتك، ابدأ من هنا.'
});

for (const [dir, html] of [['chart', chartPage], ['you', youPage]]) {
  const out = path.join(ROOT, dir);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), html, 'utf8');
  console.log('wrote', dir + '/index.html', html.length, 'chars');
}
