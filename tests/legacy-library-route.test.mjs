import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
const source=fs.readFileSync(new URL('../assets/js/legacy-library-route.js',import.meta.url),'utf8');
test('old article directories open the correct library topic and deep links keep their actual meaning',()=>{
 for(const [pathname,hash,search,expected] of [
  ['/signs.html','','','/library/?topic=zodiac'],['/signs.html','#signs/libra','','/signs/libra/'],
  ['/transits.html','','','/library/?topic=planets'],['/planets.html','','','/library/?topic=planets'],
  ['/article.html','','?slug=saturn-myths','/articles/saturn-myths/'],['/article.html','','?article=vedic-sun-in-aries','/articles/vedic-sun-in-aries/'],
  ['/article.html','','?slug=../invalid','/library/'],['/article.html','','','/library/'],
 ]){
  let to=null;vm.runInNewContext(source,{URLSearchParams,location:{pathname,hash,search,replace:u=>to=u}});assert.equal(to,expected);
 }
 const version='sha256-'+createHash('sha256').update(source).digest('hex').slice(0,16);
 for(const p of ['signs.html','transits.html','planets.html','article.html']){
  const html=fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');assert.ok(html.includes('legacy-library-route.js?v='+version));assert.ok(html.includes('rel="canonical" href="https://aqeeqastro.com/library/"'));
 }
});
