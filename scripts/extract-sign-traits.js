#!/usr/bin/env node
/* يستخرج أقسام الأبراج من الملف المولَّد إلى مصدرها assets/data/sign-traits/<sign>.json
   (المجلد الأصلي مش موجود في الريبو). التشغيل مرة واحدة، وبعدها build-sign-traits.js هو اللي يبني. */
const fs = require('fs');
const path = require('path');
const ORDER = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces'];
global.window = {};
require(path.resolve(__dirname, '../assets/js/sign-traits-lib.js'));
const T = global.window.AQ_SIGN_TRAITS;
const outDir = path.resolve(__dirname, '../assets/data/sign-traits');
fs.mkdirSync(outDir, { recursive: true });
let n = 0;
ORDER.forEach((k, i) => {
  const secs = T[i];
  if (!Array.isArray(secs) || secs.length !== 11) { console.log('skip', k, secs && secs.length); return; }
  fs.writeFileSync(path.join(outDir, k + '.json'), JSON.stringify(secs, null, 1) + '\n', 'utf8');
  n++;
});
console.log('wrote', n, 'sign source files to assets/data/sign-traits/');
