import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {hasCompatiblePublicHeaderAssets} from '../scripts/lib/public-reading-shell.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('all public-reading shell pages including archival forecasts have one modern header with compatible versioned assets',()=>{
 const paths=[];
 for(const prefix of ['signs','transits','all-pages','forecast-reading'])for(const p of fs.readdirSync(path.join(root,prefix),{recursive:true}))if(p.endsWith('index.html')){const rel=prefix+'/'+p;const h=read(rel);if(h.includes('<!-- aq-public-shell:start -->'))paths.push(rel);}
 assert.ok(paths.length>=726);
 for(const p of paths){const h=read(p),headers=h.match(/<!-- aq-public-shell:start -->[\s\S]*?<!-- aq-public-shell:end -->/g);assert.equal(headers.length,1,p);assert.ok(headers[0].includes('aq-public-forecast-header'),p);assert.ok(headers[0].includes('aq-public-bell'),p);assert.ok(headers[0].includes('class="aq-strip-search"'),p);assert.ok(hasCompatiblePublicHeaderAssets(h),p);}
 assert.ok(read('forecast-reading/index.html').includes('name="robots" content="noindex,follow"'));
});
