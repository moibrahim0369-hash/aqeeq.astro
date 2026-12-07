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
/* حرس الانزلاق: صفحة-06 مصدرها index.src.html، لكن الصفحة الحيّة تحمّل حزمة assets/dist مولّدة.
   طالما البناء مقفول (README_LOCK) الحزمة تُرقّع يدويًا، فتختلف النسختان بصمت. هنا نلزم الحزمة
   المشحونة فعليًا (المذكورة في index.html) بأن تحمل تعبير FORECAST_LABEL نفسه الموجود في المصدر. */
{
  const labelRe = /const FORECAST_LABEL = [^;]+;/;
  const srcLabel = (srcText.match(labelRe) || [])[0];
  const norm = s => s.replace(/\s+/g, '');
  if (!srcLabel) { console.error('✗ FORECAST_LABEL غير موجود في ' + SRC + ' — حدّث حرس الانزلاق في هذا الملف'); bad++; }
  else {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const shipped = [...html.matchAll(/src="(assets\/dist\/[^"?]+\.js)/g)].map(m => m[1]);
    const carriers = shipped.filter(rel => fs.existsSync(path.join(ROOT, rel)) && fs.readFileSync(path.join(ROOT, rel), 'utf8').includes('FORECAST_LABEL'));
    if (carriers.length !== 1) {
      console.error('✗ حزمة FORECAST_LABEL في index.html: وجدت ' + carriers.length + ' — لا أستطيع التحقق من تطابق التسمية');
      bad++;
    } else {
      const text = fs.readFileSync(path.join(ROOT, carriers[0]), 'utf8');
      if (!norm(text).includes(norm(srcLabel))) {
        console.error('✗ ' + carriers[0] + ' يحمل تسمية فترة تختلف عن المصدر ' + SRC + '.');
        console.error('  المصدر: ' + srcLabel);
        console.error('  رقّع الحزمة بنفس التعبير أو أعد البناء.');
        bad++;
      } else console.log('✓ ' + carriers[0] + ' يحمل نفس تسمية الفترة');
    }
  }
}
if (bad) { console.error('\nالبناء متوقف: ' + bad + ' ملف مولّد لا يطابق مصدره.'); process.exit(1); }
