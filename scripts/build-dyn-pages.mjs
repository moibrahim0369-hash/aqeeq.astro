/* يبني الصفحات الديناميكية التلاتة: /chart/planet/ و/aspects/ و/you/planet/
   الهيكل ثابت، والمحتوى بيتحسب في المتصفح من بارامتر الرابط بالبيانات المدمجة (#dn-data)
   المأخوذة من نفس مصدر الموقع: assets/js/inline/page-06.js وassets/data/transits/.
   مفيش نص مقفول في الـHTML. التشغيل: node scripts/build-dyn-pages.mjs (idempotent) */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const STAMP = '202612071000';
const SLUGS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const PLANET_ORDER = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const ASPECT_SLUG = { conj: 'conjunction', sext: 'sextile', sq: 'square', tri: 'trine', opp: 'opposition' };

const src = fs.readFileSync(path.join(ROOT, 'assets/js/inline/page-06.js'), 'utf8');
const grab = (re, what) => { const m = src.match(re); if (!m) throw new Error('parse failed: ' + what); return m[1]; };
const parseObj = (body) => {
  const o = {};
  [...body.matchAll(/([a-zA-Z]+):\s*"([^"]*)"/g)].forEach(x => { o[x[1]] = x[2]; });
  [...body.matchAll(/([a-zA-Z]+):\s*(-?\d+)/g)].forEach(x => { if (!(x[1] in o)) o[x[1]] = Number(x[2]); });
  return o;
};
const SIGNS = [...grab(/const SIGNS = (\[[\s\S]*?\n\]);/, 'SIGNS').matchAll(/\{([^{}]+)\}/g)].map(m => parseObj(m[1]));
const HOUSES = [...grab(/const HOUSES = (\[[\s\S]*?\n\]);/, 'HOUSES').matchAll(/\{([^{}]+)\}/g)].map(m => parseObj(m[1]));
const ASPECTS = [...grab(/const ASPECTS = (\[[\s\S]*?\n\]);/, 'ASPECTS').matchAll(/\{([^{}]+)\}/g)].map(m => parseObj(m[1]));
const PLANETS = {};
[...grab(/const PLANETS = \{([\s\S]*?)\n\};/, 'PLANETS').matchAll(/^\s*([a-z]+):\s*\{([^}]*)\}/gm)].forEach(m => { PLANETS[m[1]] = parseObj(m[2]); });

if (SIGNS.length !== 12 || HOUSES.length !== 12 || ASPECTS.length !== 5) throw new Error('bad table sizes');
if (PLANET_ORDER.some(k => !PLANETS[k] || !PLANETS[k].n)) throw new Error('missing planet');

const signRows = SIGNS.map((s, i) => ({ slug: SLUGS[i], n: s.n, d: s.d }));
const effects = {};
for (const k of PLANET_ORDER) {
  const f = path.join(ROOT, 'assets/data/transits', k + '.json');
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const by = {};
  (j.transits || []).forEach(t => { by[t.sign] = t.effect || ''; });
  const cut = (v) => {
    const first = String(v).split(/\n+/)[0].trim();
    if (first.length <= 200) return first;
    const cutAt = first.lastIndexOf(' ', 200);
    return first.slice(0, cutAt > 80 ? cutAt : 200).trim() + '…';
  };
  effects[k] = SLUGS.map(s => cut(by[s] || ''));
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const CSS = `<link rel="stylesheet" href="../../assets/css/seo-pages.css?v=${STAMP}">\n<link rel="stylesheet" href="../../assets/css/dyn-pages-v1.css?v=${STAMP}">`;
const HEADER = '<header class="t"><a href="../../"><img src="../../assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="../../#chart">افتح التطبيق</a></header>';
const NAV = '<nav class="o"><a href="../../natal-chart/">الخريطة الفلكية</a><a href="../../transits/">العبورات</a><a href="../../signs/">الأبراج</a><a href="../../">الرئيسية</a></nav>';
const FOOTER = '<footer>© 2026 عقيق. جميع الحقوق محفوظة</footer>';

function shell(o) {
  const ld = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', '@id': o.url + '#article', 'headline': o.title, 'description': o.desc, 'inLanguage': 'ar', 'url': o.url, 'mainEntityOfPage': o.url, 'isPartOf': { '@id': 'https://aqeeqastro.com/#website' }, 'publisher': { '@id': 'https://aqeeqastro.com/#org' } },
      { '@type': 'BreadcrumbList', 'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'عقيق أسترو', 'item': 'https://aqeeqastro.com/' },
        { '@type': 'ListItem', 'position': 2, 'name': o.crumb, 'item': o.url },
        { '@type': 'ListItem', 'position': 3, 'name': o.title.split(':')[0], 'item': o.url }
      ] }
    ]
  });
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta id="dn-desc" name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${o.url}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${o.url}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
${CSS}
<script type="application/ld+json" id="dn-ld">${ld}</script>
</head><body>
${HEADER}
<main class="dn-wrap">
<nav class="dn-crumbs" aria-label="مسار التنقل"><a href="../../">الرئيسية</a> › <a href="${o.crumbHref}">${o.crumb}</a></nav>
<nav class="dn-tabs" id="dn-tabs" aria-label="${o.tabsLabel}">${o.tabs}</nav>
<div class="dn-hero"><span class="g" id="dn-glyph" aria-hidden="true">${o.glyph}</span>
<div class="dn-hero-t"><h1 id="dn-h1">${esc(o.h1)}</h1>
<p class="d" id="dn-sub">${esc(o.sub)}</p>
<ul class="dn-chips" id="dn-chips">${o.chips}</ul></div></div>
<div id="dn-body">${o.body}</div>
<div class="dn-cta-box"><p id="dn-cta-note">${esc(o.ctaNote)}</p><a class="cta" href="../../#chart">احسب خريطتك</a></div>
${NAV}
</main>
${FOOTER}
<script type="application/json" id="dn-data">${JSON.stringify(o.data)}</script>
<script defer src="../../assets/js/dyn-page-v1.js?v=${STAMP}"></script>
</body></html>`;
}

// ---------- /chart/planet/ ----------
const p0 = PLANETS.sun;
const planetBody = '<div class="dn-block"><h2>إيه دور ' + p0.n + '؟</h2><p>' + p0.lens + '.</p><p><b>بيعطي:</b> ' + p0.give + '. <b>لازم تنتبه:</b> ' + p0.watch + '.</p></div>' +
  '<div class="dn-block"><h2>' + p0.n + ' في الأبراج الاثنا عشر</h2><ul class="dn-grid">' +
  signRows.map((s, i) => '<li><a href="../../transits/sun-in-' + s.slug + '/"><b>' + p0.n + ' في ' + s.n + '</b><span>' + esc(effects.sun[i]) + '</span></a></li>').join('') + '</ul></div>';
const planetPage = shell({
  title: p0.n + ' في التنجيم: المعنى والدور | عقيق أسترو',
  desc: 'إيه دور ' + p0.n + ' في خريطتك: ' + p0.theme + '. بيعطي ' + p0.give + '، وانتبه لـ' + p0.watch + '. اقرأ ' + p0.n + ' في الأبراج الاثنا عشر في عقيق أسترو.',
  url: 'https://aqeeqastro.com/chart/planet/?p=sun',
  crumb: 'الكوكب في الخريطة', crumbHref: '../../chart/',
  tabsLabel: 'الكواكب العشرة',
  tabs: PLANET_ORDER.map(k => '<a href="./?p=' + k + '"' + (k === 'sun' ? ' aria-current="page"' : '') + '>' + PLANETS[k].g + ' ' + PLANETS[k].n + '</a>').join(''),
  glyph: p0.g, h1: p0.n + ': ' + p0.theme, sub: 'الكوكب ' + p0.n + ' في الخريطة الفلكية',
  chips: '<li>يعطي: ' + p0.give + '</li><li>انتبه: ' + p0.watch + '</li>',
  body: planetBody, ctaNote: 'عايز تعرف ' + p0.n + ' فين في خريطتك أنت؟',
  data: { kind: 'planet', order: PLANET_ORDER, planets: Object.fromEntries(PLANET_ORDER.map(k => [k, PLANETS[k]])), signs: signRows, effects }
});

// ---------- /aspects/ ----------
const A0 = ASPECTS.find(a => a.k === 'sq'), a1 = PLANETS.sun, a2 = PLANETS.moon;
const aspectTabs = ASPECTS.map(a => '<a href="./?a=sun-' + ASPECT_SLUG[a.k] + '-moon"' + (a.k === 'sq' ? ' aria-current="page"' : '') + '>' + a.n + '</a>').join('');
const aspectPage = shell({
  title: a1.n + ' ' + A0.n + ' ' + a2.n + ': معنى الزاوية | عقيق أسترو',
  desc: 'الزاوية بين ' + a1.n + ' و' + a2.n + ' في خريطتك: ' + A0.n + ' بزاوية ' + A0.ang + ' درجة. ' + A0.nat + '. اقرأ معناها بالتفصيل في عقيق أسترو.',
  url: 'https://aqeeqastro.com/aspects/?a=sun-square-moon',
  crumb: 'الزوايا الفلكية', crumbHref: '../../aspects/',
  tabsLabel: 'أنواع الزوايا',
  tabs: aspectTabs,
  glyph: '∠', h1: a1.n + ' ' + A0.n + ' ' + a2.n, sub: 'الزاوية بين ' + a1.n + ' (' + a1.theme + ') و' + a2.n + ' (' + a2.theme + ')',
  chips: '<li>' + A0.n + ' ' + A0.ang + '°</li><li>' + a1.n + ' ' + a1.g + '</li><li>' + a2.n + ' ' + a2.g + '</li>',
  body: '<div class="dn-block"><h2>طبيعة ' + A0.n + '</h2><p>' + A0.nat + '.</p><p><b>في التوقيت:</b> ' + A0.tr + '.</p></div>' +
    '<div class="dn-block"><h2>الكوكبين في الزاوية</h2><p><b>' + a1.n + ':</b> ' + a1.theme + ' — ' + a1.lens + '.</p><p><b>' + a2.n + ':</b> ' + a2.theme + ' — ' + a2.lens + '.</p></div>',
  ctaNote: 'عايز تشوف زوايا خريطتك أنت كلها؟',
  data: { kind: 'aspect', order: PLANET_ORDER, planets: Object.fromEntries(PLANET_ORDER.map(k => [k, PLANETS[k]])), aspects: ASPECTS.map(a => ({ ...a, slug: ASPECT_SLUG[a.k], g: '∠' })) }
});

// ---------- /you/planet/ ----------
const y1 = PLANETS.moon, y2 = HOUSES[3];
const youTabs = HOUSES.map((h, i) => '<a href="./?p=moon&amp;h=' + (i + 1) + '"' + (i === 3 ? ' aria-current="page"' : '') + '>البيت ' + h.n + '</a>').join('');
const youPage = shell({
  title: y1.n + ' في البيت ' + y2.n + ': معنى موضعك | عقيق أسترو',
  desc: y1.n + ' في البيت ' + y2.n + ' في خريطتك: ' + y1.theme + ' في مجال ' + y2.area + '. اقرأ المعنى بالتفصيل في عقيق أسترو.',
  url: 'https://aqeeqastro.com/you/planet/?p=moon&h=4',
  crumb: 'الكوكب في بيتك', crumbHref: '../../you/',
  tabsLabel: 'البيوت الاثنا عشر',
  tabs: youTabs,
  glyph: y1.g, h1: y1.n + ' في البيت ' + y2.n, sub: 'موضع ' + y1.n + ' في بيت ' + y2.area,
  chips: '<li>البيت ' + y2.n + '</li><li>' + y1.n + ' ' + y1.g + '</li><li>' + y1.theme + '</li>',
  body: '<div class="dn-block"><h2>إيه معنى ' + y1.n + ' في البيت ' + y2.n + '؟</h2>' +
    '<p><b>' + y1.n + '</b> هو ' + y1.theme + '. و<b>البيت ' + y2.n + '</b> هو مجال ' + y2.area + '.</p>' +
    '<p>لما يقع ' + y1.n + ' في البيت ' + y2.n + '، طاقة ' + y1.theme + ' بتشتغل في مجال ' + y2.area + '، فبتظهر ' + y1.give + '، وفي المقابل ممكن تبان ' + y1.watch + '.</p></div>',
  ctaNote: 'عايز تعرف بيوت خريطتك أنت؟',
  data: { kind: 'you', order: PLANET_ORDER, planets: Object.fromEntries(PLANET_ORDER.map(k => [k, PLANETS[k]])), houses: HOUSES.map(h => ({ n: h.n, area: h.area })) }
});

for (const [dir, html] of [['chart/planet', planetPage], ['aspects', aspectPage], ['you/planet', youPage]]) {
  const d = path.join(ROOT, dir);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), html);
}
console.log('صفحات: /chart/planet/ · /aspects/ · /you/planet/');
