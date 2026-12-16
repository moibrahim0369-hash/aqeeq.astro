/* يبني صفحات الأبراج الـ١٢ + صفحة الفهرس /signs/ من نفس بيانات الموقع
   (SIGNS وELEMENTS وMODALITIES وPLANETS في assets/js/inline/page-06.js).
   مفيش نص مقفول هنا: الصفحة فيها العنوان والوصف والهيكل وفقرة تمهيدية،
   والنص الكامل بيتحمّل في المتصفح من assets/data/sign-traits/<slug>.json عبر astro-lock.
   التشغيل: node scripts/build-sign-pages.mjs  (idempotent) */
import fs from 'node:fs';
import path from 'node:path';
import { renderPublicReading } from './lib/public-reading-shell.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const PUBLIC_SHELL = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const SRC = path.join(ROOT, 'assets/js/inline/page-06.js');
const STAMP = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).release;
const LASTMOD = '2026-12-07';
const SLUGS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const PLANET_ORDER = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

const txt = fs.readFileSync(SRC, 'utf8');
const pick = (re, what) => { const m = txt.match(re); if (!m) throw new Error('parse failed: ' + what); return m[1]; };
const ELEMENTS = JSON.parse(pick(/const ELEMENTS = (\[[^;]*?\]);/, 'ELEMENTS').replace(/([{,])\s*([a-z]+):/g, '$1"$2":'));
const MODALITIES = JSON.parse(pick(/const MODALITIES = (\[[^;]*?\]);/, 'MODALITIES').replace(/([{,])\s*([a-z]+):/g, '$1"$2":'));
const signsRaw = pick(/const SIGNS = (\[[\s\S]*?\n\]);/, 'SIGNS');
const SIGNS = [...signsRaw.matchAll(/\{([^{}]+)\}/g)].map(m => {
  const o = {};
  [...m[1].matchAll(/([a-z]+):\s*"([^"]*)"/g)].forEach(x => { o[x[1]] = x[2]; });
  [...m[1].matchAll(/([a-z]+):\s*(\d+)/g)].forEach(x => { o[x[1]] = Number(x[2]); });
  return o;
});
const planetsRaw = pick(/const PLANETS = \{([\s\S]*?)\n\};/, 'PLANETS');
const PLANETS = {};
[...planetsRaw.matchAll(/^\s*([a-z]+):\s*\{\s*n:\s*"([^"]*)"/gm)].forEach(m => { PLANETS[m[1]] = m[2]; });

if (SIGNS.length !== 12) throw new Error('expected 12 signs, got ' + SIGNS.length);
if (SIGNS.some(s => !s.n || !s.g || !s.d || !s.ruler)) throw new Error('sign row missing fields');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rows = SIGNS.map((s, i) => ({
  ...s,
  i,
  slug: SLUGS[i],
  element: ELEMENTS[s.el],
  modality: MODALITIES[s.mod].n,
  rulerName: PLANETS[s.ruler] || s.ruler
}));

const NAV_LINKS = '<a href="../../secondary-progressions/">التقدم الثانوي</a><a href="../../solar-return/">العودة الشمسية</a><a href="../../natal-chart/">الخريطة الفلكية</a><a href="../../transits/">العبورات</a><a href="../../">الرئيسية</a>';

function tabs(current, base) {
  return rows.map(r => {
    const cur = r.slug === current ? ' aria-current="page"' : '';
    return '<a href="' + base + r.slug + '/"' + cur + '>' + r.g + ' ' + r.n + '</a>';
  }).join('');
}

function page(r) {
  const base = '../../';
  const title = 'برج ' + r.n + ': الشخصية والصفات والظل ومسار الوعي | عقيق أسترو';
  const desc = 'صفات برج ' + r.n + ' بالتفصيل: الهوية الطاقية، الطفولة، العلاقات، العمل، الجانب الخفي، ومسار الارتقاء. برج ' + r.element.adj + ' ' + r.modality + ' يحكمه ' + r.rulerName + '. قراءة عربية في عقيق أسترو.';
  const url = 'https://aqeeqastro.com/signs/' + r.slug + '/';
  const lead = r.n + ' برج ' + r.element.adj + ' ' + r.modality + ' يحكمه ' + r.rulerName + ': طريقه ' + r.way + '. قوته ' + r.strength + '، وظلّه ' + r.shadow + '. والدرس اللي بيكبر بيه: ' + r.growth + '.';
  const transitLinks = PLANET_ORDER.map(p => '<li><a href="' + base + 'transits/' + p + '-in-' + r.slug + '/">' + PLANETS[p] + ' في ' + r.n + '</a></li>').join('');
  const otherLinks = rows.filter(x => x.slug !== r.slug).map(x => '<li><a href="../' + x.slug + '/">' + x.g + ' ' + x.n + '</a></li>').join('');
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': url + '#article',
        'headline': 'برج ' + r.n + ': الشخصية والصفات',
        'description': desc,
        'inLanguage': 'ar',
        'url': url,
        'mainEntityOfPage': url,
        'about': { '@type': 'Thing', 'name': 'برج ' + r.n },
        'isPartOf': { '@id': 'https://aqeeqastro.com/#website' },
        'publisher': { '@id': 'https://aqeeqastro.com/#org' }
      },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': 'عقيق أسترو', 'item': 'https://aqeeqastro.com/' },
          { '@type': 'ListItem', 'position': 2, 'name': 'الأبراج', 'item': 'https://aqeeqastro.com/signs/' },
          { '@type': 'ListItem', 'position': 3, 'name': 'برج ' + r.n, 'item': url }
        ]
      }
    ]
  });

  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
<link rel="stylesheet" href="${base}assets/css/seo-pages.css?v=${STAMP}">
<link rel="stylesheet" href="${base}assets/css/sign-pages-v1.css?v=${STAMP}">
<link rel="stylesheet" href="${base}assets/css/now-pulse-v1.css?v=${STAMP}">
<script type="application/ld+json">${ld}</script>
</head><body>
<header class="t"><a href="${base}"><img src="${base}assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="/#signs">توقعات الأبراج</a></header>
<main class="sg-wrap">
<nav class="sg-crumbs" aria-label="مسار التنقل"><a href="${base}">الرئيسية</a> › <a href="../">الأبراج</a> › برج ${r.n}</nav>
<nav class="sg-tabs" aria-label="الأبراج الاثنا عشر">${tabs(r.slug, '../')}</nav>
<div class="sg-hero"><span class="g" aria-hidden="true">${r.g}</span>
<div class="sg-hero-t"><h1>برج ${r.n}: الشخصية والصفات</h1>
<p class="d">${r.d}</p>
<p class="sg-stat">${r.element.adj} · ${r.modality} · يحكمه ${r.rulerName}</p>
<button type="button" class="sg-chg-hero" data-chg>تغيير البرج</button>
<p class="sg-lead">${esc(lead)}</p></div>
</div>
<div class="np-card" id="np-card" data-sign-index="${r.i}"><h2>نبض اليوم</h2><p class="np-text">…</p></div>
<div class="sg-index" hidden><h2>محتويات الصفحة</h2><ol id="sg-index-list"></ol></div>
<div id="sg-body" class="sg-body" data-sign="${r.slug}"></div>
<div class="sg-cta-box" id="sg-nudge" hidden><p>اللي فوق ملخص الزائر. القراءة الكاملة (١١ قسم) بتفتح بحساب مجاني.</p><a class="cta" href="/#account">اعمل حسابك واقرأ الكامل</a></div>
<div class="sg-cta-box" id="sg-fallback" hidden><p>القراءة الكاملة بتفتح بالحساب. اعمل حساب مجاني وشوف كل الأقسام.</p><a class="cta" href="/#account">افتح حسابك</a></div>
<div class="sg-cta-box"><p>عايز قراءة خريطتك أنت، مش برجك بس؟</p><a class="cta" href="${base}#chart">احسب خريطتك</a></div>
<section class="sg-related"><h2>العبورات على برج ${r.n}</h2><ul class="sg-links">${transitLinks}</ul></section>
<section class="sg-related"><h2>الأبراج الأخرى</h2><ul class="sg-links">${otherLinks}</ul></section>
<div class="faq"><h2>أسئلة سريعة</h2>
<h3>ما تاريخ برج ${r.n}؟</h3><p>${r.d}.</p>
<h3>ما عنصر برج ${r.n} وكوكبه الحاكم؟</h3><p>عنصره ${r.element.n} (${r.element.adj})، ونمطه ${r.modality}، ويحكمه ${r.rulerName}.</p>
<h3>ما أبرز قوة وضعف في برج ${r.n}؟</h3><p>قوته ${esc(r.strength)}، وظلّه ${esc(r.shadow)}.</p></div>
<nav class="o">${NAV_LINKS}</nav>
</main>
<footer>© 2026 عقيق. جميع الحقوق محفوظة</footer>
<script src="${base}assets/js/astro-lock-v1.js?v=${STAMP}"></script>
<script defer src="${base}assets/js/sign-pages-v1.js?v=${STAMP}"></script>
<script defer src="${base}astronomy.min.js"></script>
<script defer src="${base}assets/js/sky-now-v1.js?v=${STAMP}"></script>
<script defer src="${base}assets/js/now-pulse-v1.js?v=${STAMP}"></script>
</body></html>`;
}

function hub() {
  const base = '../';
  const title = 'الأبراج الاثنا عشر: صفات كل برج وصفحته | عقيق أسترو';
  const desc = 'صفحة لكل برج من الأبراج الاثنا عشر: التاريخ والعنصر والكوكب الحاكم وصفات الشخصية والظل ومسار الوعي. ابدأ من برجك في عقيق أسترو.';
  const url = 'https://aqeeqastro.com/signs/';
  const cards = rows.map(r => '<li><a href="' + r.slug + '/"><span class="g" aria-hidden="true">' + r.g + '</span><b>برج ' + r.n + '</b><span>' + r.d + '</span><span>' + r.element.adj + ' ' + r.modality + ' · ' + r.rulerName + '</span></a></li>').join('');
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': url + '#page', 'url': url, 'name': 'الأبراج الاثنا عشر', 'description': desc, 'inLanguage': 'ar', 'isPartOf': { '@id': 'https://aqeeqastro.com/#website' } },
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': 'عقيق أسترو', 'item': 'https://aqeeqastro.com/' },
          { '@type': 'ListItem', 'position': 2, 'name': 'الأبراج', 'item': url }
        ]
      },
      { '@type': 'ItemList', 'name': 'الأبراج الاثنا عشر', 'itemListElement': rows.map((r, i) => ({ '@type': 'ListItem', 'position': i + 1, 'name': 'برج ' + r.n, 'url': url + r.slug + '/' })) }
    ]
  });
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
<link rel="stylesheet" href="${base}assets/css/seo-pages.css?v=${STAMP}">
<link rel="stylesheet" href="${base}assets/css/sign-pages-v1.css?v=${STAMP}">
<link rel="stylesheet" href="${base}assets/css/now-pulse-v1.css?v=${STAMP}">
<script type="application/ld+json">${ld}</script>
</head><body>
<header class="t"><a href="${base}"><img src="${base}assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="/#signs">توقعات الأبراج</a></header>
<main class="sg-wrap">
<nav class="sg-crumbs" aria-label="مسار التنقل"><a href="${base}">الرئيسية</a> › الأبراج</nav>
<h1>الأبراج الاثنا عشر</h1>
<p class="lead">لكل برج صفحة: تاريخه وعنصره وكوكبه الحاكم، وصفات الشخصية والعلاقات والعمل والظل ومسار الوعي.</p>
<ul class="sg-hub-grid">${cards}</ul>
<div class="faq"><h2>أسئلة سريعة</h2>
<h3>إيه الفرق بين برج الشمس وبرج الطالع؟</h3><p>برج الشمس هو اللي بيوصف شخصيتك العامة، والطالع هو طريقة ظهورك للناس وأول انطباع عنك.</p>
<h3>أعرف برجي من إيه؟</h3><p>من تاريخ ميلادك: الجدول فوق كل برج مكتوب جنبه تاريخ بدايته ونهايته.</p></div>
<nav class="o">${NAV_LINKS}</nav>
</main>
<footer>© 2026 عقيق. جميع الحقوق محفوظة</footer>
</body></html>`;
}

// ---- write pages
for (const r of rows) {
  const dir = path.join(ROOT, 'signs', r.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderPublicReading(page(r), PUBLIC_SHELL, `signs/${r.slug}/index.html`));
}
fs.mkdirSync(path.join(ROOT, 'signs'), { recursive: true });
// /signs/ already redirects to the approved native horoscope route. Do not resurrect the old hub.
const hubPath = path.join(ROOT, 'signs/index.html');
if (!fs.existsSync(hubPath) || !fs.readFileSync(hubPath,'utf8').includes('/daily-horoscope/')) throw Error('Missing canonical signs redirect');

// ---- sitemap block
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
const urls = rows.map(r => ({ u: 'https://aqeeqastro.com/signs/' + r.slug + '/', p: '0.7' }));
const block = '<!-- signs:start -->\n' + urls.map(x => `  <url>\n    <loc>${x.u}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${x.p}</priority>\n  </url>\n`).join('') + '<!-- signs:end -->';
if (/<!-- signs:start -->[\s\S]*?<!-- signs:end -->/.test(sm)) sm = sm.replace(/<!-- signs:start -->[\s\S]*?<!-- signs:end -->/, block);
else sm = sm.replace('</urlset>', block + '\n</urlset>');
fs.writeFileSync(smPath, sm);

const n = (sm.match(/<url>/g) || []).length;
console.log('صفحات: ' + rows.length + ' · هَب: signs/index.html · سايتماب: ' + n + ' رابط');
