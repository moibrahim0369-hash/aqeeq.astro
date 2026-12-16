#!/usr/bin/env node
/* يبني صفحة مستقلة لكل عبور: /transits/<planet>-in-<sign>/index.html
   المصدر: assets/data/transits/<planet>.json  (planet, sign, details, effect, duration)
   فوق: «تفاصيل العبور» (النص + المدة) — تحت: «تأثيره على البرج» (النص الكامل).
   نص عادي داخل <p>، قابل للتحديد والنسخ. لا يلمس أي صفحة موجودة. */
import fs from 'node:fs';
import path from 'node:path';
import { renderCanonicalTransit } from './lib/canonical-transit-reader.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = path.join(ROOT, 'assets/data/transits');
const OUT = path.join(ROOT, 'transits');
// Pilot only: expand after browser and performance validation.
const NATIVE_READER_PILOTS = new Set(['moon-in-taurus', 'neptune-in-aries']);
const NATIVE_SHELL = fs.readFileSync(path.join(ROOT, 'live-sky/index.html'), 'utf8');
const STAMP = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).release;

const SIGNS = [
  ['aries', 'الحمل'], ['taurus', 'الثور'], ['gemini', 'الجوزاء'], ['cancer', 'السرطان'],
  ['leo', 'الأسد'], ['virgo', 'العذراء'], ['libra', 'الميزان'], ['scorpio', 'العقرب'],
  ['sagittarius', 'القوس'], ['capricorn', 'الجدي'], ['aquarius', 'الدلو'], ['pisces', 'الحوت']
];
const SIGN_AR = Object.fromEntries(SIGNS);

/* عناوين الأقسام والأسماء العربية للكواكب */
const PLANET_AR = {
  sun: 'الشمس', moon: 'القمر', mercury: 'عطارد', venus: 'الزهرة', mars: 'المريخ',
  jupiter: 'المشتري', saturn: 'زحل', uranus: 'أورانوس', neptune: 'نبتون', pluto: 'بلوتو'
};
const THEME = {
  sun: 'الحضور والهوية', moon: 'المزاج والحاجة', mercury: 'الفكر والكلام والتنقل',
  venus: 'الحب والقيمة والذوق', mars: 'الدافع والحدّة', jupiter: 'الاتساع والمعنى',
  saturn: 'الحدود والالتزام', uranus: 'التغيير والتحرر', neptune: 'الحلم والضباب',
  pluto: 'العمق والتحول'
};

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* لافتات المسرح التي تتكرر في كل صفحة: «مشهد من هذه الأيام:»، «ومشهد آخر:»، «نصيحة غريبة:»، «والوعد:».
   تُزال من النص المعروض فتعود الجملة إلى سياقها، ولا يُحذف حرف من المتن. */
const STAGE = /(^|[\n.؟!]\s*)(?:و?مشهد\s+(?:من هذه (?:الأيام|السنوات|السنة)|آخر|أخير يلخص العبور|صغير يلخص الدرس)|نصيحة غريبة|والوعد)\s*:\s*/g;
const destage = (s) => String(s || '').replace(STAGE, '$1');

/* جمل تنبيه المدة: واحدة في معظم الصفحات، وتتكرر حرفيًا. تُجمع في سطر واحد تحت «المدة» بدل أن تعود فقرة في كل صفحة. */
const CAVEAT = /^(?:و?المدة (?:هنا|تقريبية)|ولا ينبغي أخذ هذه المدة)/;
function splitCaveat(text) {
  const body = [];
  const caveat = [];
  for (const s of String(text || '').split(/(?<=[.!؟])\s+/)) {
    if (!s.trim()) continue;
    (CAVEAT.test(s.trim()) ? caveat : body).push(s.trim());
  }
  return { body: body.join(' '), caveat: caveat.join(' ') };
}

/* تقسيم النص الطويل لفقرات عند نهايات الجمل، بحد أدنى للفقرة */
function paras(text, min = 220) {
  const parts = String(text || '').split(/(?<=[.!؟])\s+/).filter(Boolean);
  const out = [];
  let cur = '';
  for (const s of parts) {
    cur = cur ? cur + ' ' + s : s;
    if (cur.length >= min) { out.push(cur); cur = ''; }
  }
  if (cur) { if (out.length) out[out.length - 1] += ' ' + cur; else out.push(cur); }
  return out;
}

function page(t, all) {
  const pAr = PLANET_AR[t.planet] || t.planet;
  const sAr = SIGN_AR[t.sign] || t.sign;
  const slug = `${t.planet}-in-${t.sign}`;
  const title = `${pAr} في ${sAr}`;
  const desc = `ماذا يعني ${pAr} في ${sAr}: تفاصيل العبور ومدته، ثم تأثيره الكامل على مواليد ${sAr}.`;
  const url = `https://aqeeqastro.com/transits/${slug}/`;

  const det = splitCaveat(destage(t.details));
  const detailParas = paras(det.body, 180).map((p) => `<p>${esc(p)}</p>`).join('\n');
  const effectParas = paras(destage(t.effect), 260).map((p) => `<p>${esc(p)}</p>`).join('\n');

  const others = all
    .filter((x) => x.planet === t.planet && x.sign !== t.sign)
    .map((x) => `<a href="../${x.planet}-in-${x.sign}/">${PLANET_AR[x.planet] || x.planet} في ${SIGN_AR[x.sign]}</a>`)
    .join('');

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    inLanguage: 'ar',
    mainEntityOfPage: url,
    publisher: { '@type': 'Organization', name: 'عقيق أسترو', url: 'https://aqeeqastro.com/' }
  };

  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}: التفاصيل ومدته وتأثيره على ${esc(sAr)} | عقيق أسترو</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="stylesheet" href="../../assets/css/seo-pages.css?v=${STAMP}">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head><body>
<header class="t"><a href="../../"><img src="../../assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="/#astro-maps/transit">أداة العبور الفلكي</a></header>
<main>
<h1>${esc(title)}</h1>
<p class="lead">${esc(THEME[t.planet] || '')} في ${esc(sAr)}. التفاصيل أولًا، ثم ما يعنيه هذا العبور لك.</p>

<section id="details">
<h2>تفاصيل العبور</h2>
${detailParas}
<p><b>المدة:</b> ${esc(t.duration || '')}</p>
${det.caveat ? `<p class="note">${esc(det.caveat)}</p>` : ''}
</section>

<section id="effect">
<h2>التأثير العام على برج ${esc(sAr)}</h2>
${effectParas}
</section>

<nav class="o"><h2>عبورات ${esc(pAr)} في بقية الأبراج</h2>${others}</nav>
<footer>© 2026 عقيق. جميع الحقوق محفوظة</footer>
</main>
</body></html>
`;
}

const files = fs.existsSync(DATA) ? fs.readdirSync(DATA).filter((f) => f.endsWith('.json')) : [];
let count = 0;
for (const f of files) {
  const doc = JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
  const list = doc.transits || doc.items || [];
  for (const t of list) {
    if (!t.planet || !t.sign) continue;
    const dir = path.join(OUT, `${t.planet}-in-${t.sign}`);
    fs.mkdirSync(dir, { recursive: true });
    const slug = `${t.planet}-in-${t.sign}`;
    const article = page(t, list);
    const output = NATIVE_READER_PILOTS.has(slug) ? renderCanonicalTransit(article, NATIVE_SHELL, slug) : article;
    fs.writeFileSync(path.join(dir, 'index.html'), output, 'utf8');
    count++;
  }
}
console.log(`built ${count} transit page(s) from ${files.length} file(s)`);
