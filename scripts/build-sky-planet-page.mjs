/* يبني صفحة /sky/planet/ — موضع الكوكب في السماء الآن.
   الهيكل ثابت، والمحتوى الثابت بيتولد من جداول الموقع نفسها:
   assets/js/inline/page-06.js (PLANETS/SIGNS) وassets/data/transits/ (مقتطف قصير)
   وassets/js/daily-banner.js (سطر المباشر/المتراجع لكل كوكب).
   الموضع الحسابي (البرج/الدرجة/البيت/الحالة) بيتحسب في المتصفح من sky-now-v1.js.
   مفيش نص مقفول في الـHTML. التشغيل: node scripts/build-sky-planet-page.mjs (idempotent) */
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

const effects = {};
for (const k of PLANET_ORDER) {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/transits', k + '.json'), 'utf8'));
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

/* سطر «مباشر» و«متراجع» لكل كوكب من جدول الموقع في daily-banner.js */
const banner = fs.readFileSync(path.join(ROOT, 'assets/js/daily-banner.js'), 'utf8');
const fxBody = (banner.match(/var FX = \{([\s\S]*?)\n\s*\};/) || [])[1] || '';
const retro = {};
[...fxBody.matchAll(/([a-z]+):\s*\[\s*'([^']*)'\s*,\s*'([^']*)'\s*\]/g)].forEach(m => { retro[m[1]] = [m[2], m[3]]; });
retro.sun = ['الشمس ما بترجعش لورا أبدًا: هي دايمًا في حركة مباشرة.', 'الشمس ما بترجعش لورا أبدًا.'];
retro.moon = ['القمر ما بيتراجعش أبدًا؛ اللي بيتغير هو سرعته في البرج.', 'القمر ما بيتراجعش أبدًا.'];
for (const k of PLANET_ORDER) if (!retro[k]) throw new Error('missing retro lines: ' + k);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CSS = `<link rel="stylesheet" href="../../assets/css/seo-pages.css?v=${STAMP}">\n<link rel="stylesheet" href="../../assets/css/dyn-pages-v1.css?v=${STAMP}">\n<link rel="stylesheet" href="../../assets/css/sky-planet-v1.css?v=${STAMP}">`;
const HEADER = '<header class="t"><a href="../../"><img src="../../assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="../../#chart">افتح التطبيق</a></header>';
const NAV = '<nav class="o"><a href="../../natal-chart/">الخريطة الفلكية</a><a href="../../transits/">العبورات</a><a href="../../signs/">الأبراج</a><a href="../../">الرئيسية</a></nav>';
const FOOTER = '<footer>© 2026 عقيق. جميع الحقوق محفوظة</footer>';

const p0 = PLANETS.sun;
const URL0 = 'https://aqeeqastro.com/sky/planet/?p=sun';
const TITLE0 = p0.n + ' في السماء الآن: برجه ودرجته وحالته | عقيق أسترو';
const DESC0 = 'فين ' + p0.n + ' دلوقتي في السماء: برجه الحالي، درجته، وحالته (مباشر أو متراجع)، ومعنى ده. معنى ' + p0.n + ': ' + p0.theme + '.';

const ld = JSON.stringify({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Article', '@id': URL0 + '#article', 'headline': TITLE0, 'description': DESC0, 'inLanguage': 'ar', 'url': URL0, 'mainEntityOfPage': URL0, 'isPartOf': { '@id': 'https://aqeeqastro.com/#website' }, 'publisher': { '@id': 'https://aqeeqastro.com/#org' } },
    { '@type': 'BreadcrumbList', 'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'عقيق أسترو', 'item': 'https://aqeeqastro.com/' },
      { '@type': 'ListItem', 'position': 2, 'name': 'السماء الآن', 'item': 'https://aqeeqastro.com/#sky' },
      { '@type': 'ListItem', 'position': 3, 'name': p0.n, 'item': URL0 }
    ] }
  ]
});

const tabs = PLANET_ORDER.map(k => '<a href="./?p=' + k + '"' + (k === 'sun' ? ' aria-current="page"' : '') + '>' + PLANETS[k].g + ' ' + PLANETS[k].n + '</a>').join('');
const signList = signRows.map((s, i) => '<li><a data-sign="' + i + '" href="../../transits/sun-in-' + s.slug + '/"><b>' + p0.n + ' في ' + s.n + '</b><span>' + esc(effects.sun[i]) + '</span></a></li>').join('');

const body = '<div class="dn-block"><h2>معنى ' + p0.n + ' في التنجيم</h2>' +
    '<p>' + esc(p0.lens) + '.</p>' +
    '<p><b>بيعطي:</b> ' + esc(p0.give) + '. <b>لازم تنتبه:</b> ' + esc(p0.watch) + '.</p></div>' +
  '<div class="dn-block"><h2>' + p0.n + ' في برجه الحالي</h2>' +
    '<p class="sp-now-line" id="sp-now-line">بنحسب برجه دلوقتي…</p>' +
    '<p id="sp-now-link"></p></div>' +
  '<div class="dn-block"><h2>حالته: مباشر ولا متراجع؟</h2>' +
    '<p id="sp-state-line">بنحسب حالته دلوقتي…</p>' +
    '<p><b>الحركة المباشرة</b> معناها الكوكب ماشي في اتجاهه الطبيعي، فالموضوع اللي بيحكمه بيمشي للأمام: خطوات واضحة ونتايج بتظهر.</p>' +
    '<p><b>التراجع</b> مش نكسة. هو إن الكوكب بيبان من الأرض كأنه راجع لورا في البرج، فبدل ما تبدأ جديد، بتراجع اللي بدأته: تعيد التفكير، تصلّح، وتكمّل اللي اتساب. الوقت بيبان أبطأ، والقرارات المستعجلة بتكشف نفسها.</p></div>' +
  '<div class="dn-block"><h2>' + p0.n + ' في الأبراج الاثنا عشر</h2><ul class="dn-grid">' + signList + '</ul></div>';

const data = {
  order: PLANET_ORDER,
  planets: Object.fromEntries(PLANET_ORDER.map(k => [k, PLANETS[k]])),
  signs: signRows,
  effects,
  retro
};

const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(TITLE0)}</title><meta id="sp-desc" name="description" content="${esc(DESC0)}">
<link rel="canonical" href="${URL0}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${URL0}"><meta property="og:title" content="${esc(TITLE0)}"><meta property="og:description" content="${esc(DESC0)}">
<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/icons/favicon-48.png" sizes="48x48" type="image/png">
${CSS}
<script type="application/ld+json" id="sp-ld">${ld}</script>
</head><body>
${HEADER}
<main class="dn-wrap">
<nav class="dn-crumbs" aria-label="مسار التنقل"><a href="../../">الرئيسية</a> › <a href="../../#sky">السماء الآن</a></nav>
<nav class="dn-tabs" id="sp-tabs" aria-label="الكواكب العشرة">${tabs}</nav>
<div class="dn-hero"><span class="g" id="sp-glyph" aria-hidden="true">${p0.g}</span>
<div class="dn-hero-t"><h1 id="sp-h1">${esc(p0.n)} في السماء الآن</h1>
<p class="d" id="sp-sub">موضع ${esc(p0.n)} في سماء اللحظة دي: برجه ودرجته وحالته</p>
<ul class="dn-chips" id="sp-chips"><li>يعطي: ${esc(p0.give)}</li><li>انتبه: ${esc(p0.watch)}</li></ul></div></div>
<section class="sp-live" id="sp-live" aria-live="polite">
<div class="sp-live-h"><h2>الموضع دلوقتي</h2><span class="sp-stamp" id="sp-stamp"></span></div>
<div class="sp-cells">
<div class="sp-cell"><b>البرج</b><span id="sp-sign">—</span></div>
<div class="sp-cell"><b>الدرجة</b><span id="sp-deg">—</span></div>
<div class="sp-cell"><b>الحالة</b><span id="sp-state"><span class="sp-pending">…</span></span></div>
<div class="sp-cell"><b>السرعة</b><span id="sp-speed">—</span></div>
</div>
<p class="sp-note" id="sp-place-note">الموضع بيتحسب لحظة فتح الصفحة من محرك الموقع نفسه.</p></section>
<div id="sp-body">${body}</div>
<div class="dn-cta-box"><p id="sp-cta-note">عايز تعرف ${esc(p0.n)} فين في خريطتك أنت؟</p><a class="cta" href="../../#chart">احسب خريطتك</a></div>
${NAV}
</main>
${FOOTER}
<script type="application/json" id="dn-data">${JSON.stringify(data)}</script>
<script defer src="../../astronomy.min.js?v=${STAMP}"></script>
<script defer src="../../assets/js/sky-now-v1.js?v=${STAMP}"></script>
<script defer src="../../assets/js/sky-planet-v1.js?v=${STAMP}"></script>
</body></html>`;

const out = path.join(ROOT, 'sky/planet');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html, 'utf8');
console.log('wrote sky/planet/index.html', html.length, 'bytes');
