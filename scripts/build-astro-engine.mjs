#!/usr/bin/env node
/* يقتطع محرّك الحساب الفلكي (const Astro = ...) من assets/js/inline/page-06.js
   إلى assets/js/astro-engine.js، لتحمله صفحات مستقلة دون سكربت الصفحة الرئيسية كله. */
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const src = fs.readFileSync(path.join(ROOT, 'assets/js/inline/page-06.js'), 'utf8');
const m = src.match(/const Astro = \(\(\) => \{[\s\S]*?\n\}\)\(\);/);
if (!m) { console.error('engine block not found'); process.exit(1); }
const head = '/* محرّك الحساب الفلكي وحده، مقتطع من assets/js/inline/page-06.js كما هو.\n   يستعمله في صفحات مستقلة تحتاج حساب المواضع دون واجهة الصفحة الرئيسية.\n   يُعاد توليده بـ node scripts/build-astro-engine.mjs — لا يُحرَّر يدويًا. */\n';
fs.writeFileSync(path.join(ROOT, 'assets/js/astro-engine.js'), head + m[0] + "\nif (typeof window !== 'undefined') window.Astro = Astro;\n");
console.log('astro-engine.js rebuilt');
