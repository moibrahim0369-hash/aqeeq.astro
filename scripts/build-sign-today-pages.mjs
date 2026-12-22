#!/usr/bin/env node
/* يبني صفحة مستقلة لنبض اليوم لكل برج: /signs/<sign>/today/
   المحتوى نفسه الذي تعرضه نافذة «نبض اليوم»: AqSignDaily.compose(i) من assets/js/sign-daily.js
   لا نصوص جديدة هنا؛ الصفحة قالب فقط، والنص يأتي من المكتبة نفسها. */
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { renderPublicReading } from './lib/public-reading-shell.mjs';
import { buildForecastSnapshots } from './lib/forecast-snapshot.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const PUBLIC_SHELL = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
import { SIGNS, STYLE_TAG, forecastNav, signCalendarLink } from './lib/forecast-navigation.mjs';

const snapshots = buildForecastSnapshots(ROOT);
const signLiveVersion = 'sha256-' + createHash('sha256').update(fs.readFileSync(path.join(ROOT,'assets/js/sign-live-texts.js'))).digest('hex').slice(0,16);

// Evergreen explanation of the same relative-house calculation used by AqSignDaily.compose.
function houseGuide(name, signIndex) {
  const rows = SIGNS.map((_, offset) => {
    const [, moonName] = SIGNS[(signIndex + offset) % SIGNS.length];
    const house = new Intl.NumberFormat('ar', { numberingSystem: 'arab' }).format(offset + 1);
    return `<tr><th scope="row">${moonName}</th><td>${house}</td></tr>`;
  }).join('');
  return `<section class="sgt-guide" aria-labelledby="sgt-guide-title">
<h2 id="sgt-guide-title">كيف تقرأ نبض اليوم لبرج ${name}؟</h2>
<p>تتغيّر القراءة مع حركة القمر. نبدأ العدّ من برج ${name} باعتباره البيت الأول، ثم نتابع ترتيب الأبراج حتى نصل إلى موقع القمر. الجدول يوضح هذا العدّ من البرج، وليس بيوت خريطة الميلاد الشخصية.</p>
<h3>توقعات برج ${name} في الحب والعمل والمال</h3>
<p>في هذه الطريقة لا يُقرأ القمر بصورة واحدة طوال الشهر. مثلًا، عندما يكون في ${SIGNS[(signIndex + 1) % SIGNS.length][1]} يُقرأ من برج ${name} في البيت الثاني (المال والموارد)، وفي ${SIGNS[(signIndex + 6) % SIGNS.length][1]} في البيت السابع (العلاقات والشراكات)، وفي ${SIGNS[(signIndex + 9) % SIGNS.length][1]} في البيت العاشر (العمل والمسؤوليات). هذه أمثلة على طريقة القراءة وليست وعدًا بحدث معين اليوم. راجع <a href="/live-sky/">موقع القمر الآن</a> لمعرفة المشهد الفلكي.</p>
<details><summary>جدول بيوت القمر بالنسبة إلى برج ${name}</summary>
<table><thead><tr><th scope="col">البرج الذي فيه القمر</th><th scope="col">البيت في القراءة</th></tr></thead><tbody>${rows}</tbody></table>
</details></section>`;
}
const page = (slug, name, i) => `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>برج ${name} اليوم: توقعاتك اليومية وحظك اليوم | عقيق أسترو</title>
<meta name="description" content="توقعات برج ${name} اليوم في الحب والعمل والمال بحسب قراءة حركة القمر، مع دليل تأثيراته على برجك وروابط توقعات الأسبوع والشهر والسنة.">
<meta property="og:type" content="website">
<meta property="og:locale" content="ar_AR">
<meta property="og:site_name" content="عقيق أسترو">
<meta property="og:url" content="https://aqeeqastro.com/signs/${slug}/today/">
<meta property="og:title" content="برج ${name} اليوم: توقعاتك اليومية وحظك اليوم | عقيق أسترو">
<meta property="og:description" content="توقعات برج ${name} اليوم في الحب والعمل والمال بحسب قراءة حركة القمر، مع دليل تأثيراته على برجك وروابط توقعات الأسبوع والشهر والسنة.">
<meta property="og:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="برج ${name} اليوم: توقعاتك اليومية وحظك اليوم | عقيق أسترو">
<meta name="twitter:description" content="توقعات برج ${name} اليوم في الحب والعمل والمال بحسب قراءة حركة القمر، مع دليل تأثيراته على برجك وروابط توقعات الأسبوع والشهر والسنة.">
<meta name="twitter:image" content="https://aqeeqastro.com/assets/images/og-aqeeq-2.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage","@id":"https://aqeeqastro.com/signs/${slug}/today/","url":"https://aqeeqastro.com/signs/${slug}/today/","name":"برج ${name} اليوم: توقعاتك اليومية وحظك اليوم | عقيق أسترو","description":"توقعات برج ${name} اليوم في الحب والعمل والمال بحسب قراءة حركة القمر، مع دليل تأثيراته على برجك وروابط توقعات الأسبوع والشهر والسنة.","inLanguage":"ar","isPartOf":{"@id":"https://aqeeqastro.com/#website"}}</script>
<link rel="canonical" href="https://aqeeqastro.com/signs/${slug}/today/">
<link rel="alternate" hreflang="ar" href="https://aqeeqastro.com/signs/${slug}/today/"/>
<link rel="alternate" hreflang="x-default" href="https://aqeeqastro.com/signs/${slug}/today/"/>
<meta name="robots" content="index,follow">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="stylesheet" href="../../../assets/css/seo-pages.css?v=202612091150">
<link rel="stylesheet" href="../../../assets/css/now-pulse-v1.css?v=202612091150">
<link rel="stylesheet" href="../../../assets/css/sign-pages-v1.css?v=202612091150">
<style>
html,body{margin:0;background:#fbf7ef;color:#241d1f}
.sgt-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px 6px;max-width:680px;margin:0 auto}
.sgt-bar a{color:#6b1e34;text-decoration:none;font-weight:700;font-size:.92rem}
.sgt-bar .sgt-brand{display:flex;align-items:center;gap:8px;font-weight:800}
.sgt-bar .sgt-brand img{width:28px;height:28px;border-radius:8px}
.sgt-main{max-width:680px;margin:0 auto;padding:8px 16px 60px}
.sgt-main h1{font-size:1.5rem;color:#6b1e34;margin:10px 0 14px}
.sgt-foot{margin:26px 0 0;font-size:.9rem}
.sgt-foot a{color:#6b1e34;font-weight:700;text-decoration:none}
.np-card.sgt-item>h2{font-size:.78rem;color:#8a6b52;font-weight:700;letter-spacing:.04em;margin:0 0 10px}
.np-sub{font-size:.92rem;color:#8a6b52;margin:0 0 12px}
.np-flow p{font-size:1.02rem;line-height:1.95;margin:0 0 14px}
.np-flow ul{margin:0 0 14px;padding-inline-start:20px}
.np-flow li{line-height:1.9;margin:0 0 8px}
.sgt-guide{margin:24px 0;color:#422c29;line-height:1.9}.sgt-guide h2{color:#6b1e34;font-size:1.15rem}.sgt-guide summary{cursor:pointer;color:#6b1e34;font-weight:700}.sgt-guide table{width:100%;margin-top:8px;border-collapse:collapse}.sgt-guide :is(th,td){text-align:start;padding:5px 8px;border-bottom:1px solid #e8d7ba}
</style>
${STYLE_TAG}
</head><body>
<div class="sgt-bar"><a class="sgt-brand" href="/"><img src="/assets/images/brand/logo-mark-160.png" alt="">عقيق أسترو</a><a href="../">برج ${name}</a></div>
<main class="sgt-main">
<h1>نبض اليوم · برج ${name}</h1>
${forecastNav(slug, 'today')}
<div class="np-card" id="np-card" data-sign-index="${i}"><h2>نبض اليوم</h2><div id="sgt-body">${snapshots[i]}</div><noscript><p class="np-text">هذه قراءة محفوظة بتاريخها. شغّل جافاسكربت للاطلاع على القراءة المتجددة.</p></noscript></div>
${houseGuide(name, i)}
<p class="sgt-foot"><a href="../">صفات برج ${name} كاملة</a> · <a href="/signs/?period=today#free-forecasts">كل الأبراج</a> · ${signCalendarLink(slug)}</p>
</main>
<script src="../../../astronomy.min.js?v=202612091150"></script>
<script src="../../../assets/js/astro-engine.js?v=202612091150"></script>
<script src="../../../assets/js/sign-live-texts.js?v=${signLiveVersion}"></script>
<script src="../../../assets/js/sign-question.js?v=202612091150"></script>
<script src="../../../assets/js/sign-daily.js?v=202612091150"></script>
<script>
(function () {
  var i = ${i}, box = document.getElementById('sgt-body'), tries = 0;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function run() {
    var D = window.AqSignDaily;
    if (!D) { if (tries++ < 40) return setTimeout(run, 150); if (!box.querySelector('[data-aq-forecast-snapshot]')) box.innerHTML = '<p class="np-text">تعذّر تحميل نبض اليوم الآن.</p>'; return; }
    var c = null; try { c = D.compose(i); } catch (e) { }
    if (!c || !c.paras || !c.paras.length) { if (!box.querySelector('[data-aq-forecast-snapshot]')) box.innerHTML = '<p class="np-text">لا يوجد نبض لهذا اليوم بعد.</p>'; return; }
    var h = '';
    if (c.lead) h += '<p class="np-text"><b>' + esc(c.lead) + '</b></p>';
    h += c.paras.map(function (t) { return '<p class="np-text">' + esc(t) + '</p>'; }).join('');
    if (c.q) h += '<p class="np-text"><b>سؤال اليوم:</b> ' + esc(c.q) + '</p>';
    if (box.innerHTML !== h) box.innerHTML = h;
  }
  var ITEM = ""; try { ITEM = new URLSearchParams(location.search).get("item") || ""; } catch (e) { }
  function item() {
    var C = window.AqPulseCore;
    if (!C) { if (tries++ < 80) return setTimeout(item, 150); box.innerHTML = '<p class="np-text">تعذّر تحميل القراءة الآن.</p>'; return; }
    var it = null; try { it = C.item(i, ITEM); } catch (e) { }
    if (!it || it.error) { box.innerHTML = '<p class="np-text">لا توجد قراءة لهذا العنصر اليوم.</p>'; return; }
    try { document.title = it.t + " · برج ${name} | عقيق أسترو"; } catch (e) { }
    var h1 = document.querySelector(".sgt-main h1"); if (h1) h1.textContent = it.t;
    var card = document.getElementById('np-card'); if (card) card.classList.add('sgt-item');
    box.innerHTML = (it.sub ? '<p class="np-sub">' + esc(it.sub) + '</p>' : '') + '<div class="np-flow">' + it.html + '</div>';
  }
  /* pulse-core.js بيتحمّل بس لما يكون فيه ?item= — الصفحة العادية تفضل بنفس السكربتات ونفس عدد الطلبات */
  if (ITEM) {
    var sc = document.createElement("script");
    sc.src = "../../../assets/js/pulse-core.js";
    sc.onload = function () { setTimeout(item, 300); };
    sc.onerror = function () { box.innerHTML = '<p class="np-text">تعذّر تحميل القراءة الآن.</p>'; };
    document.head.appendChild(sc);
  } else {
    run();
    function refresh() { if (!document.hidden && window.AqSignDaily) run(); }
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', function (e) { if (e.persisted) refresh(); });
    setInterval(refresh, 15 * 60 * 1000);
  }
})();
</script>
</body></html>
`;

SIGNS.forEach(([slug, name], i) => {
  const dir = path.join(ROOT, 'signs', slug, 'today');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderPublicReading(page(slug, name, i), PUBLIC_SHELL, `signs/${slug}/today/index.html`));
});
// Only stable, bare canonicals. The saved reading shows its real generation time; no artificial lastmod.
const smPath = path.join(ROOT, 'sitemap.xml');
const sm = fs.readFileSync(smPath, 'utf8');
if (!sm.includes('</urlset>')) throw new Error('Expected sitemap URL set');
const block = '<!-- sign-today:start -->\n' + SIGNS.map(([slug]) =>
  '  <url>\n    <loc>https://aqeeqastro.com/signs/' + slug + '/today/</loc>\n  </url>'
).join('\n') + '\n<!-- sign-today:end -->';
const dailyBlock = /<!-- sign-today:start -->[\s\S]*?<!-- sign-today:end -->/;
const next = dailyBlock.test(sm) ? sm.replace(dailyBlock, block) : sm.replace('</urlset>', block + '\n</urlset>');
if (next !== sm) fs.writeFileSync(smPath, next);
console.log('built ' + SIGNS.length + ' sign today pages');
