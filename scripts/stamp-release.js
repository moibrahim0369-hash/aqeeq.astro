#!/usr/bin/env node
/* One release id for the whole site: node scripts/stamp-release.js
   - stamps every local .js/.css/.webmanifest URL in index.html + index.src.html with ?v=<release>
   - writes version.json and the self-update bootstrap (reloads once if a cached page is older than version.json). */
const fs = require('fs');
const rel = process.argv[2] || new Date().toISOString().replace(/\D/g, '').slice(0, 12);
const BOOT = (r) => '<script id="aq-release-boot">(function(){var R="' + r + '";window.AQ_RELEASE=R;function chk(){try{fetch("version.json?t="+Date.now(),{cache:"no-store"}).then(function(x){return x.json()}).then(function(j){if(!j||!j.release||j.release===R)return;var k="aq-rel-try",t=sessionStorage.getItem(k);if(t===j.release)return;sessionStorage.setItem(k,j.release);var u=new URL(location.href);u.searchParams.set("_r",j.release);location.replace(u.href)}).catch(function(){})}catch(e){}}window.addEventListener("pageshow",function(e){if(e.persisted)chk()});document.addEventListener("visibilitychange",function(){if(!document.hidden)chk()});chk()})();</script>';
for (const f of ['index.html', 'index.src.html']) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<script id="aq-release-boot">[\s\S]*?<\/script>/, '');
  s = s.replace(/((?:src|href)=")((?!https?:|\/\/|#|data:)[^"?#]+\.(?:js|css|webmanifest))(?:\?[^"]*)?(")/g, '$1$2?v=' + rel + '$3');
  s = s.replace(/(assets\/[^"' ?]+\.(?:js|css))\?v=[A-Za-z0-9_-]+/g, '$1?v=' + rel);
  s = s.replace(/<head>/, '<head>' + BOOT(rel));
  fs.writeFileSync(f, s);
}
// SEO landing pages (<section>/index.html): stamp their local .css so a new release is never served stale.
for (const d of fs.readdirSync('.', { withFileTypes: true })) {
  const f = d.name + '/index.html';
  if (!d.isDirectory() || !fs.existsSync(f)) continue;
  const t = fs.readFileSync(f, 'utf8');
  const u = t.replace(/(href=")((?!https?:|\/\/|#|data:)[^"?#]+\.css)(?:\?[^"]*)?(")/g, '$1$2?v=' + rel + '$3');
  if (u !== t) fs.writeFileSync(f, u);
}
fs.writeFileSync('version.json', JSON.stringify({ release: rel }) + '\n');
console.log('release', rel);
