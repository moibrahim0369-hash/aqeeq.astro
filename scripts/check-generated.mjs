#!/usr/bin/env node
/* يتحقق أن كل ملف مولّد أحدث من مصدره فعليًا: يقرأ بصمة sha256 للمصدر المطبوعة في رأس الملف المولّد
   ويقارنها ببصمة المصدر الآن. لو اختلفت، المصدر تغيّر ولم يُعد التوليد، فيفشل البناء بصوت عالٍ.
   البصمة لا الزمن: git لا يحفظ تواريخ التعديل، فالاعتماد على mtime يكذب بعد أي clone.
   التشغيل: node scripts/check-generated.mjs   (يفشل بـexit 1) */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = 'assets/js/inline/page-06.js';
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const srcText = fs.readFileSync(path.join(ROOT, SRC), 'utf8');
const srcHash = sha(srcText);
const PAIRS = [
  ['assets/js/astro-engine.js', /const Astro = \(\(\) => \{[\s\S]*?\n\}\)\(\);/],
  ['assets/js/sign-question.js', /const HQ = \[[\s\S]*?\n  \];/],
];
let bad = 0;
for (const [out, blockRe] of PAIRS) {
  const p = path.join(ROOT, out);
  if (!fs.existsSync(p)) { console.error('✗ مولّد مفقود: ' + out + ' — شغّل node scripts/build-astro-engine.mjs'); bad++; continue; }
  const text = fs.readFileSync(p, 'utf8');
  const m = text.match(/source-sha256: ([0-9a-f]{64})/);
  if (!m) { console.error('✗ ' + out + ' بلا بصمة مصدر — أعد توليده بـ node scripts/build-astro-engine.mjs'); bad++; continue; }
  if (m[1] !== srcHash) {
    console.error('✗ ' + out + ' قديم: المصدر ' + SRC + ' تغيّر بعده.');
    console.error('  بصمة الملف المولّد: ' + m[1].slice(0, 12) + '…  بصمة المصدر الآن: ' + srcHash.slice(0, 12) + '…');
    console.error('  شغّل: node scripts/build-astro-engine.mjs');
    bad++; continue;
  }
  if (!blockRe.test(srcText)) { console.error('✗ الكتلة المقتطعة لم تعد موجودة في ' + SRC + ' — راجع scripts/build-astro-engine.mjs'); bad++; continue; }
  console.log('✓ ' + out + ' محدّث (' + srcHash.slice(0, 12) + '…)');
}
if (bad) { console.error('\nالبناء متوقف: ' + bad + ' ملف مولّد لا يطابق مصدره.'); process.exit(1); }
