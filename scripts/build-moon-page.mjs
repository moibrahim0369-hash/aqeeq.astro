/* يبني صفحة /moon/ — القمر بالتفصيل.
   الثابت من جداول الموقع (PLANETS/SIGNS من page-06.js، ومقتطف effect من assets/data/transits/moon.json)،
   والحساب في المتصفح من sky-now-v1.js. مفيش بيوت ومفيش نص مقفول.
   التشغيل: node scripts/build-moon-page.mjs (idempotent) */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const STAMP = '202612071000';
const SLUGS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const PLANET_ORDER = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

const src = fs.readFileSync(path.join(ROOT, 'assets/js/inline/page-06.js'), 'utf8');
const grab = (re, what) => { const m = src.match(re); if (!m) throw new Error('parse failed: ' + what); return m[1]; };
const parseObj = (body) => {
  const o = {};
  [...body.matchAll(/([a-zA-Z]+):\s*"([^"]*)"/g)].forEach(x => { o[x[1]] = x[2]; });
  [...body.matchAll(/([a-zA-Z]+):\s*(-?\d+)/g)].forEach(x => { if (!(x[1] in o)) o[x[1]] = Number(x[2]); });
  return o;
};
const SIGNS = [...grab(/const SIGNS = (\[[\s\S]*?\n\]);/, 'SIGNS').matchAll(/\{([^{}]+)\}/g)].map(m => parseObj(m[1]));
const PLANETS = {};
[...grab(/const PLANETS = \{([\s\S]*?)\n\};/, 'PLANETS').matchAll(/^\s*([a-z]+):\s*\{([^}]*)\}/gm)].forEach(m => { PLANETS[m[1]] = parseObj(m[2]); });
if (SIGNS.length !== 12) throw new Error('bad SIGNS');
if (PLANET_ORDER.some(k => !PLANETS[k] || !PLANETS[k].n)) throw new Error('missing planet');

const signRows = SIGNS.map((s, i) => ({ slug: SLUGS[i], n: s.n, d: s.d }));

const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/transits/moon.json'), 'utf8'));
const by = {};
(j.transits || []).forEach(t => { by[t.sign] = t.effect || ''; });
const cut = (v) => {
  const first = String(v).split(/\n+/)[0].trim();
  if (first.length <= 200) return first;
  const cutAt = first.lastIndexOf(' ', 200);
  return first.slice(0, cutAt > 80 ? cutAt : 200).trim() + '…';
};
const effects = SLUGS.map(s => cut(by[s] || ''));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CSS = `<link rel="stylesheet" href="../assets/css/seo-pages.css?v=${STAMP}">\n<link rel="stylesheet" href="../assets/css/dyn-pages-v1.css?v=${STAMP}">\n<link rel="stylesheet" href="../assets/css/moon-page-v1.css?v=${STAMP}">`;
const HEADER = '<header class="t"><a href="../"><img src="../assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="../#chart">افتح التطبيق</a></header>';
const NAV = '<nav class="o"><a href="../natal-chart/">الخريطة الفلكية</a><a href="../transits/">العبورات</a><a href="../signs/">الأبراج</a><a href="../">الرئيسية</a></nav>';
const FOOTER = '<footer>© 2026 عقيق. جميع الحقوق محفوظة</footer>';

const p = PLANETS.moon;
const URL0 = 'https://aqeeqastro.com/moon/';
const TITLE = 'القمر الآن: برجه وطوره | عقيق أسترو';
const DESC = 'فين القمر دلوقتي: برجه ودرجته، طوره ونسبة إضاءته، وموعد الطور الجاي. ومعنى القمر: ' + p.theme + '.';

const ld = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Article', '@id': URL0 + '#article', 'headline': TITLE, 'description': DESC, 'inLanguage': 'ar', 'url': URL0, 'mainEntityOfPage': URL0, 'isPartOf': { '@id': 'https://aqeeqastro.com/#website' }, 'publisher': { '@id': 'https://aqeeqastro.com/#org' } },
    { '@type': 'BreadcrumbList', 'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'عقيق أسترو', 'item': 'https://aqeeqastro.com/' },
      { '@type': 'ListItem', 'position': 2, 'name': 'القمر', 'item': URL0 }
    ] }
  ]
});

const signList = signRows.map((s, i) => '<li><a data-sign="' + i + '" href="../transits/moon-in-' + s.slug + '/"><b>القمر في ' + s.n + '</b><span>' + esc(effects[i]) + '</span></a></li>').join('');

const body = '<div class="dn-block"><h2>معنى القمر في التنجيم</h2>' +
    '<p>' + esc(p.lens) + '.</p>' +
    '<p><b>بيعطي:</b> ' + esc(p.give) + '. <b>لازم تنتبه:</b> ' + esc(p.watch) + '.</p></div>' +
  '<div class="dn-block"><h2>الطور الجاي</h2>' +
    '<div class="mn-next" id="mn-next"><span class="mn-pending">بنحسب المواعيد…</span></div>' +
    '<p class="mn-note">المواعيد محسوبة بتوقيت القاهرة.</p></div>' +
  '<div class="dn-block"><h2>القمر في الأبراج الاثنا عشر</h2><ul class="dn-grid">' + signList + '</ul></div>';

const data = {
  order: PLANET_ORDER,
  planets: Object.fromEntries(PLANET_ORDER.map(k => [k, PLANETS[k]])),
  signs: signRows,
  effects
};

const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(TITLE)}</title><meta name="description" content="${esc(DESC)}">
<link rel="canonical" href="${URL0}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${URL0}"><meta property="og:title" content="${esc(TITLE)}"><meta property="og:description" content="${esc(DESC)}">
<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
${CSS}
<script type="application/ld+json">${ld}</script>
</head><body>
${HEADER}
<main class="dn-wrap">
<nav class="dn-crumbs" aria-label="مسار التنقل"><a href="../">الرئيسية</a> › القمر</nav>
<div class="dn-hero"><span class="g" aria-hidden="true">☽</span>
<div class="dn-hero-t"><h1>القمر الآن: برجه وطوره</h1>
<p class="d">موضع القمر في سماء اللحظة دي، وطوره، وموعد الطور الجاي</p>
<ul class="dn-chips"><li>يعطي: ${esc(p.give)}</li><li>انتبه: ${esc(p.watch)}</li></ul></div></div>
<section class="mn-live" aria-live="polite">
<div class="mn-live-h"><h2>القمر دلوقتي</h2><span class="mn-stamp" id="mn-stamp"></span></div>
<div class="mn-cells">
<div class="mn-cell"><b>البرج</b><span id="mn-sign">—</span></div>
<div class="mn-cell"><b>الدرجة</b><span id="mn-deg">—</span></div>
<div class="mn-cell"><b>الطور</b><span id="mn-phase">—</span></div>
<div class="mn-cell"><b>الإضاءة</b><span id="mn-illum">—</span></div>
</div>
<p class="mn-phase-line" id="mn-phase-line">بنحسب طور القمر دلوقتي…</p>
</section>
<div id="mn-body">${body}</div>
<div class="dn-cta-box"><p>عايز تعرف القمر فين في خريطتك أنت؟</p><a class="cta" href="../#chart">احسب خريطتك</a></div>
${NAV}
</main>
${FOOTER}
<script type="application/json" id="mn-data">${JSON.stringify(data)}</script>
<script defer src="../astronomy.min.js?v=${STAMP}"></script>
<script defer src="../assets/js/sky-now-v1.js?v=${STAMP}"></script>
<script defer src="../assets/js/sky-moon-v1.js?v=${STAMP}"></script>
</body></html>`;

const out = path.join(ROOT, 'moon');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html, 'utf8');
console.log('wrote moon/index.html', html.length, 'chars');
