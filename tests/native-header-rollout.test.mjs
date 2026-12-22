import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('native calculator, Sky and traits routes share the exact Home masthead first-paint styles',()=>{
 const home=read('index.html');const ids=['aq-header-static-join','aq-home-header-first-paint'];const tags=ids.map(id=>home.match(new RegExp('<style id="'+id+'">[\\s\\S]*?<\\/style>'))[0]);
 const paths=new Set();for(const f of fs.readdirSync(root).filter(x=>/^sitemap.*\.xml$/.test(x))){for(const m of read(f).matchAll(/<loc>https:\/\/aqeeqastro\.com\/([^<]*)<\/loc>/g)){if(m[1].endsWith('.xml'))continue;const p=m[1]+'index.html';if(fs.existsSync(path.join(root,p)))paths.add(p);}}
 let count=0;for(const p of paths){const h=read(p);if(!h.includes('<header class="top top-nav aqh-header"'))continue;for(let i=0;i<ids.length;i++){assert.ok(h.includes(tags[i]),p+' '+ids[i]);assert.equal(h.split('<style id="'+ids[i]+'">').length,2,p+' '+ids[i]);}assert.ok(h.includes('id="aqh-burger"')&&h.includes('id="aq-bell"')&&h.includes('class="aq-strip-search"'),p);count++;}assert.ok(count>=102);
});
