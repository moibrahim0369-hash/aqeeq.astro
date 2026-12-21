#!/usr/bin/env node
/* يبني صفحة مستقلة لكل عبور: /transits/<planet>-in-<sign>/index.html
   المصدر: assets/data/transits/<planet>.json  (planet, sign, details, effect, duration)
   فوق: «تفاصيل العبور» (النص + المدة) — تحت: «تأثيره على البرج» (النص الكامل).
   نص عادي داخل <p>، قابل للتحديد والنسخ. لا يلمس أي صفحة موجودة. */
import fs from 'node:fs';
import path from 'node:path';
import { addTransitSearchGuide } from './lib/transit-search-guide.mjs';
import { renderPublicReading } from './lib/public-reading-shell.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = path.join(ROOT, 'assets/data/transits');
const OUT = path.join(ROOT, 'transits');
const PUBLIC_SHELL = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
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

const SEO_TOPICS = {
  "sun": [
    "الشجاعة والبدايات",
    "الاستقرار والقيمة",
    "التواصل والتعلم",
    "البيت والمشاعر",
    "الإبداع والقيادة",
    "العمل والنظام",
    "العلاقات والتوازن",
    "العمق والتحول",
    "السفر والمعنى",
    "الطموح والمسؤولية",
    "الأصدقاء والتجديد",
    "الخيال والختام"
  ],
  "moon": [
    "المبادرة والمزاج",
    "الراحة والأمان",
    "الفضول والتواصل",
    "الحنين والاحتواء",
    "الدفء والحضور",
    "الترتيب والاعتناء",
    "الانسجام العاطفي",
    "المشاعر العميقة",
    "الحرية والمرح",
    "الجدية والاحتواء",
    "الاستقلال والمزاج",
    "الحدس والرحمة"
  ],
  "mercury": [
    "سرعة الأفكار والكلام",
    "التفكير الهادئ والقيمة",
    "الفضول وتعدد الأفكار",
    "الذاكرة ولغة المشاعر",
    "التعبير والحضور",
    "الدقة والتحليل",
    "الحوار والتفاوض",
    "العمق والأسرار",
    "الأفكار والمعنى",
    "الواقعية والتخطيط",
    "الأفكار الجديدة",
    "الخيال والحدس"
  ],
  "venus": [
    "الانجذاب والمبادرة",
    "الأمان والحب الحسي",
    "الحوار والانجذاب",
    "الحنان والأمان",
    "الحب والتقدير",
    "الحب بالتفاصيل",
    "الشراكة والتوازن",
    "العمق والغيرة",
    "الحب والحرية",
    "الالتزام والنضج",
    "الصداقة والاستقلال",
    "الرحمة والحب"
  ],
  "mars": [
    "المبادرة والحسم",
    "الصبر والعناد",
    "الكلام والاندفاع",
    "الحماية والمشاعر",
    "الشجاعة والإبداع",
    "الطاقة والعمل الدقيق",
    "التفاوض والمواجهة",
    "الإرادة والعمق",
    "المغامرة والدافع",
    "العزيمة والطموح",
    "التمرد والابتكار",
    "الحدس والدافع"
  ],
  "jupiter": [
    "الشجاعة والفرص",
    "النمو والاستقرار",
    "التعلم واتساع الفكر",
    "البيت والجذور",
    "الإبداع والثقة",
    "التفاصيل والعمل",
    "العدل والشراكة",
    "الثقة والتحول",
    "السفر والمعنى",
    "النمو بالصبر",
    "الابتكار والجماعة",
    "الرحمة والإيمان"
  ],
  "saturn": [
    "الصبر والانضباط",
    "المال والاستقرار",
    "التواصل والتعلم",
    "الأمان والحدود",
    "التألق والمسؤولية",
    "العمل والنظام",
    "الالتزام والشراكة",
    "الثقة والتحول",
    "الإيمان والمعنى",
    "البناء والمسؤولية",
    "الجماعة والحدود",
    "الخيال والانضباط"
  ],
  "uranus": [
    "الهوية والاستقلال",
    "المال وتغيير الاستقرار",
    "الأفكار والتواصل",
    "البيت والأمان",
    "الإبداع والتحرر",
    "تجديد العمل والروتين",
    "الحرية في العلاقات",
    "الأسرار والتحول",
    "المعتقدات والحرية",
    "المهنة والهياكل",
    "الابتكار والجماعة",
    "الحدس والخيال"
  ],
  "neptune": [
    "الحلم والهوية",
    "القيمة والخيال",
    "الأفكار والحدس",
    "الذاكرة والعائلة",
    "الإبداع والمثالية",
    "الخدمة والمثالية",
    "المثالية العاطفية",
    "الأسرار والحدس",
    "الإيمان والمعتقدات",
    "الحلم والطموح",
    "المستقبل والمثالية",
    "الروحانية والحدس"
  ],
  "pluto": [
    "الهوية والتحول",
    "الموارد والقيمة",
    "الفكر والمعلومات",
    "الجذور والتحول",
    "الإبداع والقوة",
    "العمل وإعادة البناء",
    "القوة في العلاقات",
    "العمق والتجدد",
    "المعتقدات والتحول",
    "السلطة والهياكل",
    "الجماعة والتقنية",
    "الخيال والتحول"
  ]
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
  const topic = SEO_TOPICS[t.planet]?.[SIGNS.findIndex(([slug]) => slug === t.sign)];
  if (!topic) throw Error('Missing SEO topic for '+slug);
  const seoTitle = t.guide?.title || `${title}: ${topic} | عقيق أسترو`;
  const desc = t.guide?.description || (t.planet === 'moon' ? `ماذا يعني ${title}؟ اقرأ دلالات ${topic} على مزاج برج ${sAr}، وتعرّف إلى مدة مرور القمر وتأثيره العام.` : t.planet === 'sun' ? `تعرّف إلى موسم ${title} ومدته في الفلك الغربي، ودلالات ${topic} وتأثير الشهر العام على مواليد برج ${sAr}.` : `ماذا يعني ${title} وكم يدوم عبوره؟ اقرأ دلالاته في ${topic} وتأثيره العام على مواليد برج ${sAr}، مع المدة التقريبية.`);
  const seoImage = `https://aqeeqastro.com/assets/images/transits/tr-${t.planet}.jpg`;
  const url = `https://aqeeqastro.com/transits/${slug}/`;

  const det = splitCaveat(destage(t.details));
  const detailParas = paras(det.body, 180).map((p) => `<p>${esc(p)}</p>`).join('\n');
  const effectParas = paras(destage(t.effect), 260).map((p) => `<p>${esc(p)}</p>`).join('\n');

  const guide = t.guide;
  const guideHtml = guide ? '<section class="aq-shared-guide" id="transit-guide"><h2>متى يبدأ وينتهي عبور نبتون في الحمل؟</h2><ol>' + guide.dates.map(([date,label])=>'<li><time datetime="'+esc(date)+'">'+esc(date)+'</time> — '+esc(label)+'</li>').join('')+'</ol><p>'+esc(guide.timing)+'</p><p>المصادر: <a href="https://www.astro.com/swisseph/ae/neptune2000.pdf">جداول Astrodienst</a> · <a href="https://cafeastrology.com/events/neptune-enters-aries-2026/">جدول انتقالات نبتون</a></p><h2>تأثير نبتون في الحمل على الأبراج والطوالع الاثني عشر</h2><p>'+esc(guide.method)+'</p>'+guide.signs.map(([name,house,reading])=>'<section><h3>طالع '+esc(name)+' · البيت '+esc(house)+'</h3><p>'+esc(reading)+'</p></section>').join('')+'<p><a href="/natal-chart/">احسب طالعك وخريطتك الفلكية</a></p></section>' : '';

  const others = all
    .filter((x) => x.planet === t.planet && x.sign !== t.sign)
    .map((x) => `<a href="../${x.planet}-in-${x.sign}/">${PLANET_AR[x.planet] || x.planet} في ${SIGN_AR[x.sign]}</a>`)
    .join('');

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: seoTitle,
    description: desc,
    inLanguage: 'ar',
    mainEntityOfPage: url,
    publisher: { '@type': 'Organization', name: 'عقيق أسترو', url: 'https://aqeeqastro.com/' }
  };

  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(seoTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="article"><meta property="og:locale" content="ar_AR"><meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(seoTitle)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${seoImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(seoTitle)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${seoImage}">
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

${guideHtml}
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
    if (process.argv[2] && process.argv[2] !== `${t.planet}-in-${t.sign}`) continue;
    const dir = path.join(OUT, `${t.planet}-in-${t.sign}`);
    fs.mkdirSync(dir, { recursive: true });
    const slug = `${t.planet}-in-${t.sign}`;
    const article = addTransitSearchGuide(page(t, list), t);
    const output = renderPublicReading(article, PUBLIC_SHELL, `transits/${slug}/index.html`).replaceAll('/live-sky/?view=transits#sky','/live-sky/transits/?view=transits#sky');
    fs.writeFileSync(path.join(dir, 'index.html'), output, 'utf8');
    count++;
  }
}
console.log(`built ${count} transit page(s) from ${files.length} file(s)`);
