#!/usr/bin/env node
/* يقتطع من assets/js/inline/page-06.js محرّك نبض اليوم وحده:
   - assets/js/pulse-core.js : الأقسام الستة (pulseSections) + signLive ومساعداتهما
   يستعمله bundle الصفحة الرئيسية عبر window.AqPulseCore، وصفحة العنصر المستقلة
   /signs/<sign>/today/?item=… تحمّله وحدها بدل الـbundle كله.
   نفس نمط build-astro-engine.mjs: مقتطع كما هو، برأس فيه بصمة المصدر، ولا يُحرَّر يدويًا.
   الاستخدام: node scripts/build-pulse-core.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = 'assets/js/inline/page-06.js';
const src = fs.readFileSync(path.join(ROOT, SRC), 'utf8');
const sha = crypto.createHash('sha256').update(src).digest('hex');
const lines = src.split('\n');

const fail = what => { console.error('✗ ' + what + ' غير موجود في ' + SRC + ' — لم يُكتب شيء.'); process.exit(1); };

/* نهاية العبارة: أول سطر يعود فيه القوس إلى الصفر وينتهي بـ; أو } */
function scan(start) {
  let depth = 0, instr = null;
  for (let i = start; i < lines.length; i++) {
    const l = lines[i];
    for (let j = 0; j < l.length; j++) {
      const c = l[j];
      if (instr) { if (c === '\\') { j++; continue; } if (c === instr) instr = null; continue; }
      if (c === '"' || c === "'" || c === '`') { instr = c; continue; }
      if (c === '/' && l[j + 1] === '/') break;
      if (c === '{' || c === '(' || c === '[') depth++;
      else if (c === '}' || c === ')' || c === ']') depth--;
    }
    if (instr === '`') instr = null;
    if (depth <= 0 && /[;}]\s*$/.test(l)) return i;
  }
  fail('نهاية غير موجودة للبلوك الذي يبدأ في السطر ' + (start + 1));
}

function symStart(pat, name) {
  const i = lines.findIndex(l => pat.test(l));
  if (i < 0) fail(name);
  return i;
}

const specs = [
  ['lines', 1, 1, 'AqIngLine'],
  ['sym', /^const ELEMENTS = /, 'elements'],
  ['sym', /^const MODALITIES = /, 'modalities'],
  ['sym', /^const SIGNS = \[/, 'signs'],
  ['sym', /^const PLANETS = \{/, 'planets'],
  ['sym', /^const PLANET_KEYS = /, 'planetkeys'],
  ['sym', /^const HOUSES = \[/, 'houses'],
  ['sym', /^  const VS = /, 'vs'],
  ['sym', /^  const gl = /, 'gl'],
  ['lines', 1965, 2003, 'ingress'],
  ['sym', /^  const HQ = \[/, 'hq'],
  ['sym', /^  const AIC = \{/, 'aic'],
  ['sym', /^  const ZI = \{/, 'zi'],
  ['sym', /^  const nAr = /, 'nAr'],
  ['sym', /^  const bdg = /, 'bdg'],
  ['sym', /^  const bdi = /, 'bdi'],
  ['sym', /^  const ASP_DEF = /, 'aspdef'],
  ['sym', /^  const ASP_MEAN = \{/, 'aspmean'],
  ['sym', /^  function rd\(\)/, 'rd'],
  ['lines', 2382, 2396, 'liveText+moonHint'],
  ['lines', 2397, 2404, 'icons+questions'],
  ['sym', /^  function signLive/, 'signLive'],
  ['sym', /^  function sgParas/, 'sgParas'],
  ['sym', /^  function guideList/, 'guideList'],
  ['sym', /^  const qBox = /, 'qBox'],
  ['sym', /^  function pulseSections/, 'pulseSections'],
];

const parts = [];
for (const spec of specs) {
  let s, e, name;
  if (spec[0] === 'sym') { s = symStart(spec[1], spec[2]); e = scan(s); name = spec[2]; }
  else { s = spec[1] - 1; e = spec[2] - 1; name = spec[3]; }
  parts.push('/* ---- ' + name + ' ---- */\n' + lines.slice(s, e + 1).join('\n'));
}

const api = `
window.AqPulseCore = {
  sections: pulseSections,
  signLive: signLive,
  /* عنصر واحد من كارت النبض، بنصه الكامل كما يظهر في شيت القراءة */
  item: function (i, key) {
    try {
      var secs = pulseSections(i, signLive(i));
      for (var n = 0; n < secs.length; n++) if (secs[n].k === key) return { k: key, t: secs[n].t, sub: secs[n].sub || '', html: secs[n].html };
    } catch (e) { return { error: String((e && e.message) || e) }; }
    return null;
  }
};
`;

const head = `/* محرّك نبض اليوم وحده: أقسام الكارت الستة ونصها الكامل، ونفس حساب signLive.
   يستعمله bundle الصفحة الرئيسية عبر window.AqPulseCore، وتستعمله صفحة العنصر
   /signs/<sign>/today/?item=… بدل تحميل الـbundle كله.
   مقتطع من ${SRC} كما هو. لا يُحرَّر يدويًا.
   source-sha256: ${sha}
   يُعاد توليده بـ node scripts/build-pulse-core.mjs */

(function () {
'use strict';

`;

const out = head + parts.join('\n\n') + '\n' + api + '\n})();\n';
const target = path.join(ROOT, 'assets/js/pulse-core.js');
const prev = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : null;
if (prev === out) console.log('= assets/js/pulse-core.js بلا تغيير');
else {
  fs.writeFileSync(target, out);
  console.log((prev ? '↻ ' : '+ ') + 'assets/js/pulse-core.js (' + out.length + ' حرفًا)');
}
execFileSync(process.execPath, [path.join(ROOT, 'scripts/check-generated.mjs')], { stdio: 'inherit' });
