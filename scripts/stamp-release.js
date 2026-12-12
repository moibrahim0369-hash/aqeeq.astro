#!/usr/bin/env node
/* One release id for the whole site: node scripts/stamp-release.js [release]
   - stamps every local .js/.css/.webmanifest URL in EVERY .html file, at any depth, generated pages included,
     with ?v=<release>  (before this, only the two root index files and the depth-1 landing pages were touched,
     so top-level pages like bold.html kept the stamp they were written with, and every /transits/ and /signs/
     page kept whatever its generator had hardcoded)
   - keeps the self-update bootstrap in the two root index files (reloads once if a cached page is older than version.json)
   - writes version.json
   - drift guard: after stamping, re-reads every page and exits 1 if any local asset still carries another stamp.
     A rebuild that forgets to stamp now fails loudly instead of shipping stale CSS. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const rel = process.argv[2] || new Date().toISOString().replace(/\D/g, '').slice(0, 12);
const SKIP_DIRS = new Set(['node_modules', '.git', '.github']);
const ROOT_INDEX = new Set(['index.html', 'index.src.html']);

const BOOT = (r) => '<script id="aq-release-boot">(function(){var R="' + r + '";window.AQ_RELEASE=R;function chk(){try{fetch("version.json?t="+Date.now(),{cache:"no-store"}).then(function(x){return x.json()}).then(function(j){if(!j||!j.release||j.release===R)return;var k="aq-rel-try",t=sessionStorage.getItem(k);if(t===j.release)return;sessionStorage.setItem(k,j.release);var u=new URL(location.href);u.searchParams.set("_r",j.release);location.replace(u.href)}).catch(function(){})}catch(e){}}document.addEventListener("visibilitychange",function(){if(!document.hidden)chk()});chk()})();</script>';

/* src/href pointing at a local .js/.css/.webmanifest, any existing query, optional fragment kept */
const REF = /((?:src|href)=")((?!https?:|\/\/|#|data:|mailto:|tel:)[^"?#]+\.(?:js|css|webmanifest))(?:\?[^"#]*)?(#[^"]*)?(")/g;
/* the same thing written inside inline scripts/JSON: assets/x.js?v=... */
const INLINE = /(assets\/[^"' ?]+\.(?:js|css))(?:\?v=[A-Za-z0-9_.-]+)/g;

function htmlFiles(dir, out = []) {
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    if (d.isDirectory()) {
      if (SKIP_DIRS.has(d.name)) continue;
      htmlFiles(path.join(dir, d.name), out);
    } else if (d.name.endsWith('.html')) {
      out.push(path.join(dir, d.name));
    }
  }
  return out;
}

const files = htmlFiles(ROOT);
let touched = 0;
for (const p of files) {
  let s = fs.readFileSync(p, 'utf8');
  const before = s;
  if (ROOT_INDEX.has(path.relative(ROOT, p))) s = s.replace(/<script id="aq-release-boot">[\s\S]*?<\/script>/, '');
  s = s.replace(REF, '$1$2?v=' + rel + '$3$4');
  s = s.replace(INLINE, '$1?v=' + rel);
  if (ROOT_INDEX.has(path.relative(ROOT, p))) s = s.replace(/<head>/, '<head>' + BOOT(rel));
  if (s !== before) { fs.writeFileSync(p, s); touched++; }
}
const nativeToolPages = path.join(__dirname, 'build-native-tool-pages.py');
if (fs.existsSync(nativeToolPages)) {
  require('child_process').execFileSync('python3', [nativeToolPages], { cwd: ROOT, stdio: 'inherit' });
}
fs.writeFileSync('version.json', JSON.stringify({ release: rel }) + '\n');

/* Drift guard: every local asset URL in every page must now carry exactly this release. */
const bad = [];
for (const p of files) {
  const s = fs.readFileSync(p, 'utf8');
  for (const m of s.matchAll(/(?:src|href)="((?!https?:|\/\/|#|data:|mailto:|tel:)[^"?#]+\.(?:js|css|webmanifest))(\?[^"#]*)?"/g)) {
    const q = m[2] || '';
    if (q !== '?v=' + rel) bad.push(path.relative(ROOT, p) + ' → ' + m[1] + (q || ' (no stamp)'));
  }
  for (const m of s.matchAll(/(assets\/[^"' ?]+\.(?:js|css))\?v=([A-Za-z0-9_.-]+)/g)) {
    if (m[2] !== rel) bad.push(path.relative(ROOT, p) + ' → ' + m[1] + '?v=' + m[2]);
  }
}

console.log('release', rel, '· pages', files.length, '· rewritten', touched);
if (bad.length) {
  console.error('\n✗ ختم قديم باقٍ في ' + bad.length + ' موضع — الصفحات دي هتخدم أصول مخزّنة قديمة:');
  bad.slice(0, 12).forEach((b) => console.error('  ' + b));
  if (bad.length > 12) console.error('  … و' + (bad.length - 12) + ' غيرها');
  process.exit(1);
}
console.log('✓ كل صفحة تحمل ?v=' + rel);
