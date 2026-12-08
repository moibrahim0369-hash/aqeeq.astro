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
  ['assets/js/pulse-core.js', /function pulseSections\(i, L\) \{[\s\S]*?\n  \}/],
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

/* حرس الختم: كل صفحة لازم تحمل ختم الإصدار الحالي في version.json، وإلا البناء متوقف.
   ده بيمنع أي إعادة توليد (سكربتات build-*) إنها ترجّع ختم قديم لصفحة اتختمت قبل كده. */
{
  const rel = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).release;
  const walk = (dir, out = []) => {
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (d.isDirectory()) { if (['node_modules', '.git', '.github'].includes(d.name)) continue; walk(path.join(dir, d.name), out); }
      else if (d.name.endsWith('.html')) out.push(path.join(dir, d.name));
    }
    return out;
  };
  const stale = [];
  for (const p of walk(ROOT)) {
    const s = fs.readFileSync(p, 'utf8');
    for (const m of s.matchAll(/(?:src|href)="((?!https?:|\/\/|#|data:|mailto:|tel:)[^"?#]+\.(?:js|css|webmanifest))(\?[^"#]*)?"/g)) {
      if ((m[2] || '') !== '?v=' + rel) stale.push(path.relative(ROOT, p) + ' → ' + m[1] + (m[2] || ' (بلا ختم)'));
    }
  }
  if (stale.length) {
    console.error('✗ ' + stale.length + ' أصل محلي بختم غير ' + rel + ' — شغّل: node scripts/stamp-release.js ' + rel);
    stale.slice(0, 8).forEach(x => console.error('  ' + x));
    bad++;
  } else console.log('✓ كل الصفحات تحمل ختم الإصدار ' + rel);
}

/* حرس نبض اليوم: الحزمة المشحونة لا تحمل نسختها من أقسام الكارت، بل تستدعي pulse-core.js.
   وpulse-core.js نفسه مولّد من page-06.js ومحمول في index.html قبل الحزمة. */
{
  const stubRe = /function pulseSections\(i, L\) \{ return window\.AqPulseCore\.sections\(i, L\); \}/;
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const shipped = [...html.matchAll(/src="(assets\/dist\/[^"?]+\.js)/g)].map(m => m[1]);
  const carriers = shipped.filter(rel => fs.existsSync(path.join(ROOT, rel)) && fs.readFileSync(path.join(ROOT, rel), 'utf8').includes('function pulseSections'));
  if (carriers.length !== 1) { console.error('✗ حزمة أقسام النبض في index.html: وجدت ' + carriers.length); bad++; }
  else if (!stubRe.test(fs.readFileSync(path.join(ROOT, carriers[0]), 'utf8'))) {
    console.error('✗ ' + carriers[0] + ' ما زال يحمل نسخته من pulseSections بدل استدعاء window.AqPulseCore.');
    bad++;
  } else console.log('✓ ' + carriers[0] + ' يستدعي pulse-core بدل نسخته من الأقسام');
  if (!/<script defer src="assets\/js\/pulse-core\.js\?v=\d+"><\/script>/.test(html)) { console.error('✗ وسم pulse-core.js في index.html ناقص أو غير مغلق'); bad++; }
  if (html.indexOf('pulse-core.js') < 0) { console.error('✗ index.html لا يحمّل assets/js/pulse-core.js'); bad++; }
  else if (html.indexOf('pulse-core.js') > html.indexOf('aq-bundle-js2-bdeaca2ae4.js')) { console.error('✗ pulse-core.js يجب أن يُحمّل قبل حزمة النبض في index.html'); bad++; }
}

/* حرس الحزم: أي تعديل CSS/JS من غير إعادة بناء الحزم لازم يوقف البناء */
{
  try {
    const { execFileSync } = await import('node:child_process');
    const out = execFileSync(process.execPath, [path.join(ROOT, 'scripts/build-asset-bundles.mjs'), '--check'], { encoding: 'utf8' });
    process.stdout.write(out);
  } catch (e) {
    const msg = (e.stdout || '') + (e.stderr || '');
    console.error(msg.trim() || '✗ فحص حزم الأصول فشل');
    bad++;
  }
}

if (bad) { console.error('\nالبناء متوقف: ' + bad + ' ملف مولّد لا يطابق مصدره.'); process.exit(1); }
