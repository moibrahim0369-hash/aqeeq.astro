#!/usr/bin/env node
/* يربط صفحات العبورات الموجودة (/transits/<planet>-in-<sign>/) بالموقع:
   1) يضيفها لـ sitemap.xml
   2) يضيف قائمة روابط كاملة في /transits/
   idempotent: بيعيد كتابة الكتلة بين علامتين بس، ومش بيلمس أي حاجة تانية في الملفين.
   التشغيل: node scripts/seo-link-transits.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://aqeeqastro.com';
const PLANETS = [
  ['sun', 'الشمس'], ['moon', 'القمر'], ['mercury', 'عطارد'], ['venus', 'الزهرة'], ['mars', 'المريخ'],
  ['jupiter', 'المشتري'], ['saturn', 'زحل'], ['uranus', 'أورانوس'], ['neptune', 'نبتون'], ['pluto', 'بلوتو']
];
const SIGNS = [
  ['aries', 'الحمل'], ['taurus', 'الثور'], ['gemini', 'الجوزاء'], ['cancer', 'السرطان'],
  ['leo', 'الأسد'], ['virgo', 'العذراء'], ['libra', 'الميزان'], ['scorpio', 'العقرب'],
  ['sagittarius', 'القوس'], ['capricorn', 'الجدي'], ['aquarius', 'الدلو'], ['pisces', 'الحوت']
];

const today = new Date().toISOString().slice(0, 10);
function lastmod(rel) {
  try {
    const d = execSync(`git log -1 --format=%cs -- "${rel}"`, { cwd: ROOT, encoding: 'utf8' }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : today;
  } catch { return today; }
}

/* الصفحات اللي موجودة فعلًا على الديسك */
const pages = [];
for (const [p, pAr] of PLANETS) {
  for (const [s, sAr] of SIGNS) {
    const slug = `${p}-in-${s}`;
    const rel = `transits/${slug}/index.html`;
    if (!fs.existsSync(path.join(ROOT, rel))) continue;
    pages.push({ slug, p, pAr, s, sAr, rel });
  }
}
if (!pages.length) { console.error('مفيش صفحات عبورات على الديسك.'); process.exit(1); }

/* ---------- 1) sitemap.xml ---------- */
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
const START = '<!-- transits:start -->', END = '<!-- transits:end -->';
const block = [START,
  ...pages.map(x => `  <url>\n    <loc>${SITE}/transits/${x.slug}/</loc>\n    <lastmod>${lastmod(x.rel)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>`),
  END].join('\n');
const prev = new RegExp(`\\s*${START}[\\s\\S]*?${END}`);
if (prev.test(sm)) sm = sm.replace(prev, '\n' + block);
else {
  if (!sm.includes('</urlset>')) { console.error('sitemap.xml مش فيه </urlset>'); process.exit(1); }
  sm = sm.replace('</urlset>', block + '\n</urlset>');
}
fs.writeFileSync(smPath, sm);

/* ---------- 2) /transits/ hub ---------- */
const hubPath = path.join(ROOT, 'transits/index.html');
let hub = fs.readFileSync(hubPath, 'utf8');
const HSTART = '<!-- transits-index:start -->', HEND = '<!-- transits-index:end -->';
const groups = PLANETS.map(([p, pAr], gi) => {
  const list = pages.filter(x => x.p === p);
  if (!list.length) return '';
  return `<details class="t-grp"${gi === 0 ? ' open' : ''}><summary><span>${pAr}</span><b>${list.length}</b></summary><div class="t-links">`
    + list.map(x => `<a href="${x.slug}/">${pAr} في ${x.sAr}</a>`).join('')
    + '</div></details>';
}).join('');
const hubBlock = `${HSTART}
<section class="t-all" id="all-transits">
<h2>كل صفحات العبورات</h2>
<p>صفحة مستقلة لكل كوكب في كل برج: تفاصيل العبور ومدته، ثم تأثيره الكامل على مواليد البرج.</p>
${groups}
</section>
<style>
.t-all{margin:1.6em 0 .4em}
.t-all h2{margin-top:1.2em}
.t-grp{margin:9px 0;padding:0 14px;border:1px solid #eadfcd;border-radius:14px;background:#fff}
.t-grp summary{display:flex;align-items:center;gap:9px;cursor:pointer;padding:10px 0;line-height:1.4;font-family:'Amiri',serif;font-size:1.08rem;color:var(--bur);list-style:none}
.t-grp summary::-webkit-details-marker{display:none}
.t-grp summary::before{content:"◂";font-size:.72em;line-height:1;opacity:.75;transition:transform .18s}
.t-grp[open] summary::before{transform:rotate(-90deg)}
.t-grp summary span{flex:1}
.t-grp summary b{font-family:'IBM Plex Sans Arabic',sans-serif;font-size:.74rem;font-weight:600;color:var(--ink2);background:#f7f1e6;border-radius:999px;padding:1px 8px}
.t-grp[open] summary{border-bottom:1px solid #f0e7d8}
.t-links{display:flex;flex-wrap:wrap;gap:8px;padding:10px 0 12px}
.t-links a{display:inline-block;padding:5px 12px;border:1px solid #eadfcd;border-radius:999px;background:#fff;color:var(--bur);text-decoration:none;font-size:.9rem;line-height:1.7}
.t-links a:hover{border-color:var(--bur)}
</style>
${HEND}`;
const hubPrev = new RegExp(`\\s*${HSTART}[\\s\\S]*?${HEND}`);
if (hubPrev.test(hub)) hub = hub.replace(hubPrev, '\n' + hubBlock);
else {
  const anchor = '<nav class="o">';
  if (!hub.includes(anchor)) { console.error('مفيش <nav class="o"> في /transits/'); process.exit(1); }
  hub = hub.replace(anchor, hubBlock + '\n' + anchor);
}
fs.writeFileSync(hubPath, hub);

/* ---------- 3) كسر الكاش لسكربت الربط في كل صفحة بتحمّله ---------- */
const VER = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).release;
let stamped = 0;
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const f = path.join(dir, e.name);
    if (e.isDirectory()) { walk(f); continue; }
    if (!e.name.endsWith('.html')) continue;
    let h = fs.readFileSync(f, 'utf8');
    if (!h.includes('seo-related-v1.js')) continue;
    const n = h.replace(/(\/?assets\/js\/seo-related-v1\.js)\?v=[^"']*/g, `$1?v=${VER}`);
    if (n !== h) { fs.writeFileSync(f, n); stamped++; }
  }
}
walk(ROOT);

console.log(`صفحات: ${pages.length} · سايتماب: ${(sm.match(/<url>/g) || []).length} رابط · الهَب: ${PLANETS.filter(p => pages.some(x => x.p === p[0])).length} مجموعة · كسر كاش: ${stamped} صفحة`);
