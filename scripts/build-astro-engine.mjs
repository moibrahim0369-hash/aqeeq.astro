#!/usr/bin/env node
/* يقتطع من assets/js/inline/page-06.js ملفين مولّدين تحملهما الصفحات المستقلة:
   - assets/js/astro-engine.js  : محرّك الحساب الفلكي (const Astro = ...)
   - assets/js/sign-question.js : جدول أسئلة اليوم (const HQ = [...]) الذي يقرأه sign-daily.js من window.AqSky
   كل ملف يحمل في رأسه بصمة sha256 للمصدر. التوليد متكرر بلا أثر: الملف لا يُعاد كتابته إن لم يتغيّر ناتجه،
   وفي آخره يعمل scripts/check-generated.mjs فيفشل البناء إن بقي أي ملف مولّد قديمًا.
   الاستخدام: node scripts/build-astro-engine.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = 'assets/js/inline/page-06.js';
const src = fs.readFileSync(path.join(ROOT, SRC), 'utf8');
const sha = crypto.createHash('sha256').update(src).digest('hex');
const grab = (re, what) => { const m = src.match(re); if (!m) { console.error('✗ ' + what + ' غير موجود في ' + SRC + ' — لم يُكتب شيء.'); process.exit(1); } return m[0]; };
const engine = grab(/const Astro = \(\(\) => \{[\s\S]*?\n\}\)\(\);/);
const hq = grab(/const HQ = \[[\s\S]*?\n  \];/);
const head = (name, note) => '/* ' + name + '\n   ' + note + '\n   مقتطع من ' + SRC + ' كما هو. لا يُحرَّر يدويًا.\n   source-sha256: ' + sha + '\n   يُعاد توليده بـ node scripts/build-astro-engine.mjs */\n';
const outputs = [
  ['assets/js/astro-engine.js', head('محرّك الحساب الفلكي وحده.', 'يستعمله في صفحات مستقلة تحتاج حساب المواضع دون واجهة الصفحة الرئيسية.') + engine + "\nif (typeof window !== 'undefined') window.Astro = Astro;\n"],
  ['assets/js/sign-question.js', head('أسئلة اليوم الاثنا عشر.', 'sign-daily.js يقرأ window.AqSky.HQ؛ هذه الصفحات لا تحمّل سكربت الصفحة الرئيسية.') + '(function () {\n' + hq + "\n  if (typeof window !== 'undefined') window.AqSky = Object.assign(window.AqSky || {}, { HQ: HQ });\n})();\n"],
];
for (const [rel, text] of outputs) {
  const p = path.join(ROOT, rel);
  const prev = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
  if (prev === text) { console.log('= ' + rel + ' بلا تغيير'); continue; }
  fs.writeFileSync(p, text);
  console.log((prev ? '↻ ' + rel + ' أُعيد توليده' : '+ ' + rel + ' أُنشئ') + ' (' + text.length + ' حرفًا)');
}
execFileSync(process.execPath, [path.join(ROOT, 'scripts/check-generated.mjs')], { stdio: 'inherit' });
