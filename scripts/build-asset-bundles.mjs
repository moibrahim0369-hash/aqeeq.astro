/* يدمج ستايلات وسكربتات index.html في حزم صغيرة بترتيبها الأصلي بالحرف.
   - كل مجموعة = لينكات/سكربتات متتالية بنفس النوع، وما بينهمش <style> ولا سكربت inline.
   - الترتيب محفوظ، والـdefer محفوظ، والسكربتات module والملفات اللي فيها "use strict" مبتتدمجش.
   - @import جوه أي ملف بيتحوّل لمحتوى الملف المستورد مكانه.
   - المانيفست scripts/asset-bundles.json بيحفظ مصادر كل حزمة، فالبناء التاني بيبني من المصادر
     مش من الحزم نفسها. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const HTML = path.join(ROOT, 'index.html');
const MANIFEST = path.join(ROOT, 'scripts/asset-bundles.json');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const hashOf = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10);

const TOKEN_RE = /<link\b[^>]*>|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi;

/* ملفات لازم تفضل لوحدها: سكربتات الصفحة بتتعرف عليها بالاسم (home-final-embedded) */
const KEEP_ALONE = new Set(['home-final-embedded.css']);
const JS_KEEP_ALONE = new Set(['assets/js/pulse-core.js', 'assets/js/astro-engine.js']);
function isStylesheet(t) {
  if (!/^<link/i.test(t) || !/rel=["']stylesheet["']/i.test(t) || /media=/i.test(t) || /integrity=/i.test(t)) return false;
  const href = /href=["']([^"']+)["']/i.exec(t);
  return !(href && KEEP_ALONE.has(href[1].split('?')[0]));
}
function scriptInfo(t) {
  if (!/^<script/i.test(t)) return null;
  const open = t.slice(0, t.indexOf('>') + 1);
  const m = /\bsrc=["']([^"']+)["']/i.exec(open);
  if (!m) return null;
  if (/type=["']module["']/i.test(open)) return { kind: 'module', src: m[1] };
  return { kind: /\bdefer\b/i.test(open) ? 'defer' : 'plain', src: m[1] };
}
const cleanSrc = (s) => s.split('?')[0];

function startsStrict(src) {
  const t = read(src).replace(/^\uFEFF/, '').trimStart();
  return /^["']use strict["']/.test(t);
}

/* @import داخل ملف CSS: نحط محتوى الملف المستورد مكانه */
function inlineImports(src, depth = 0) {
  let text = read(src);
  if (depth > 3) return text;
  const dir = path.posix.dirname(src);
  return text.replace(/@import\s+url\(\s*["']?([^"')]+)["']?\s*\)\s*;?/g, (_, target) => {
    const resolved = path.posix.normalize(path.posix.join(dir, target));
    return `/* ==== ${resolved} (imported) ==== */\n` + inlineImports(resolved, depth + 1);
  });
}

/* url() النسبية بتتحسب من مكان الحزمة (assets/css)، فنعيد كتابتها من مجلد الملف الأصلي */
function rewriteUrls(cssText, srcDir) {
  return cssText.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (all, q, target) => {
    if (/^(data:|https?:|\/\/|#|\/)/i.test(target)) return all;
    const abs = path.posix.normalize(path.posix.join(srcDir, target));
    return `url(${q}${path.posix.relative('assets/css', abs)}${q})`;
  });
}
function cssBundleContent(sources) {
  return sources.map((s) => `/* ==== ${s} ==== */\n` + rewriteUrls(inlineImports(s), path.posix.dirname(s)).replace(/\s*$/, '\n')).join('\n');
}
function jsBundleContent(sources) {
  return sources.map((s) => `/* ==== ${s} ==== */\n` + read(s).replace(/\s*$/, '')).join('\n;\n') + '\n';
}

/* ---------- بناء قائمة المجموعات ---------- */
const html = fs.readFileSync(HTML, 'utf8');
const tokens = [];
for (const m of html.matchAll(TOKEN_RE)) tokens.push({ text: m[0], start: m.index, end: m.index + m[0].length });

const manifest = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : null;

let cssGroups = [];
let jsGroups = [];
let mode = 'derive';

if (manifest) {
  // إعادة بناء: اقرأ مجموعات الحزم الموجودة في الصفحة وطابقها بالمانيفست بالترتيب
  const cssTags = tokens.filter((t) => isStylesheet(t.text) && /aq-bundle-\d+-[0-9a-f]+\.css/.test(t.text));
  const jsTags = tokens.filter((t) => {
    const i = scriptInfo(t.text);
    return i && i.kind !== 'module' && /aq-bundle-\d+-[0-9a-f]+\.js/.test(i.src);
  });
  if (cssTags.length !== manifest.css.length || jsTags.length !== manifest.js.length) {
    console.error(`✗ عدد الحزم في index.html (${cssTags.length} css / ${jsTags.length} js) مش مطابق للمانيفست (${manifest.css.length} / ${manifest.js.length})`);
    process.exit(1);
  }
  cssGroups = manifest.css.map((g) => ({ sources: g.sources, tag: cssTags[manifest.css.indexOf(g)] }));
  jsGroups = manifest.js.map((g) => ({ sources: g.sources, defer: g.defer, tag: jsTags[manifest.js.indexOf(g)] }));
  mode = 'rebuild';
} else {
  // أول بناء: اشتق المجموعات من الروابط الفردية
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    if (isStylesheet(t.text)) {
      const run = [];
      while (i < tokens.length && isStylesheet(tokens[i].text)) { run.push(tokens[i]); i++; }
      cssGroups.push({ sources: run.map((r) => cleanSrc(/href=["']([^"']+)["']/i.exec(r.text)[1])), run });
      continue;
    }
    const info = scriptInfo(t.text);
    if (info && info.kind !== 'module' && !startsStrict(cleanSrc(info.src)) && !JS_KEEP_ALONE.has(cleanSrc(info.src))) {
      const kind = info.kind;
      const run = [];
      while (i < tokens.length) {
        const inf = scriptInfo(tokens[i].text);
        if (!inf || inf.kind !== kind || startsStrict(cleanSrc(inf.src)) || JS_KEEP_ALONE.has(cleanSrc(inf.src))) break;
        run.push(tokens[i]); i++;
      }
      if (run.length > 1) jsGroups.push({ sources: run.map((r) => cleanSrc(scriptInfo(r.text).src)), defer: kind === 'defer', run });
      continue;
    }
    i++;
  }
}

/* ---------- اكتب الحزم وبدّل الوسوم ---------- */
const edits = [];
function writeBundle(kind, idx, content, defer) {
  const ext = kind === 'css' ? 'css' : 'js';
  const dir = kind === 'css' ? 'assets/css' : 'assets/js';
  const prefix = kind === 'css' ? 'aq-bundle' : 'aq-bundle';
  const h = hashOf(content);
  const name = `${dir}/${prefix}-${idx}-${h}.${ext}`;
  fs.writeFileSync(path.join(ROOT, name), content);
  // نظّف النسخ القديمة بنفس الرقم
  for (const f of fs.readdirSync(path.join(ROOT, dir))) {
    if (new RegExp(`^${prefix}-${idx}-[0-9a-f]+\\.${ext}$`).test(f) && `${dir}/${f}` !== name) fs.unlinkSync(path.join(ROOT, dir, f));
  }
  return { name, defer };
}

const CHECK = process.argv.includes('--check');
if (CHECK) {
  // فحص فقط: احسب هاش كل مجموعة من مصادرها وقارنه بالملف الموجود
  let bad = 0;
  for (const [i, g] of cssGroups.entries()) {
    const h = hashOf(cssBundleContent(g.sources));
    const f = `assets/css/aq-bundle-${i}-${h}.css`;
    if (!fs.existsSync(path.join(ROOT, f))) { console.error(`✗ حزمة CSS ${i} قديمة — شغّل: node scripts/build-asset-bundles.mjs`); bad++; }
  }
  for (const [i, g] of jsGroups.entries()) {
    const h = hashOf(jsBundleContent(g.sources));
    const f = `assets/js/aq-bundle-${i}-${h}.js`;
    if (!fs.existsSync(path.join(ROOT, f))) { console.error(`✗ حزمة JS ${i} قديمة — شغّل: node scripts/build-asset-bundles.mjs`); bad++; }
  }
  if (bad) process.exit(1);
  console.log(`✓ الحزم مطابقة لمصادرها (${cssGroups.length} CSS / ${jsGroups.length} JS)`);
  process.exit(0);
}

const newCssManifest = [];
cssGroups.forEach((g, idx) => {
  const content = cssBundleContent(g.sources);
  const { name } = writeBundle('css', idx, content);
  newCssManifest.push({ sources: g.sources, file: name });
  if (mode === 'derive') {
    const start = g.run[0].start, end = g.run[g.run.length - 1].end;
    edits.push({ start, end, text: `<link rel="stylesheet" href="${name}">` });
  } else {
    edits.push({ start: g.tag.start, end: g.tag.end, text: g.tag.text.replace(/href=["'][^"']+["']/, `href="${name}"`) });
  }
});

const newJsManifest = [];
jsGroups.forEach((g, idx) => {
  const content = jsBundleContent(g.sources);
  const { name } = writeBundle('js', idx, content, g.defer);
  newJsManifest.push({ sources: g.sources, defer: g.defer, file: name });
  const attr = g.defer ? ' defer' : '';
  if (mode === 'derive') {
    const start = g.run[0].start, end = g.run[g.run.length - 1].end;
    edits.push({ start, end, text: `<script src="${name}"${attr}></script>` });
  } else {
    edits.push({ start: g.tag.start, end: g.tag.end, text: g.tag.text.replace(/src=["'][^"']+["']/, `src="${name}"`) });
  }
});

edits.sort((a, b) => b.start - a.start);
let out = html;
for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
fs.writeFileSync(HTML, out);
fs.writeFileSync(MANIFEST, JSON.stringify({ css: newCssManifest, js: newJsManifest }, null, 1) + '\n');

const cssFiles = newCssManifest.reduce((n, g) => n + g.sources.length, 0);
const jsFiles = newJsManifest.reduce((n, g) => n + g.sources.length, 0);
console.log(`${mode === 'derive' ? 'بنى' : 'حدّث'} ${newCssManifest.length} حزمة CSS (من ${cssFiles} ملف) و${newJsManifest.length} حزمة JS (من ${jsFiles} ملف)`);
