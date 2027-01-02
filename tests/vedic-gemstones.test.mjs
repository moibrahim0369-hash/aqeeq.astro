import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const rq=createRequire('/tmp/aq-result-browser/package.json'),{chromium}=rq('playwright');
const G=createRequire(import.meta.url)('../assets/js/vedic-gemstones-engine.js');
const expectedYoga={1:'saturn',3:'mars',4:'mars',6:'saturn',9:'venus',10:'venus'};
for(let asc=0;asc<12;asc++){const roles=G.KEYS.map(key=>[key,G.role(key,asc)]);assert.equal(roles.flatMap(x=>x[1].owned).sort((a,b)=>a-b).join(','),'1,2,3,4,5,6,7,8,9,10,11,12');assert.deepEqual(roles.filter(x=>x[1].yoga).map(x=>x[0]),expectedYoga[asc]?[expectedYoga[asc]]:[]);for(const [key,r] of roles){let p=G.evaluate(key,0,asc,180,0);assert.equal(p.house,G.house(0,asc));if(['mixed','caution','node'].includes(r.type))assert.notEqual(p.status,'consider');}}
assert.deepEqual(G.aspectHouses('mars'),[4,7,8]);assert.deepEqual(G.aspectHouses('jupiter'),[5,7,9]);assert.deepEqual(G.aspectHouses('saturn'),[3,7,10]);assert.deepEqual(G.aspectHouses('rahu'),[]);assert.equal(G.dignity('sun',0),'exalted');assert.equal(G.dignity('sun',6),'debilitated');assert.equal(G.dignity('ketu',0),'uncertain');assert.equal(G.relation('moon','mercury'),'friend');assert.equal(G.relation('mercury','moon'),'enemy');
assert.equal(G.compute({known:false}).planets.length,9);
const dirNames=['all-pages','vedic-maps'];
for(const dir of dirNames){const src=fs.readFileSync(new URL('../'+dir+'/index.html',import.meta.url),'utf8');assert.equal((src.match(/href="\/vedic-gemstones\/"/g)||[]).length,1,dir+' unique gemstone discovery');}
const sitemap=fs.readFileSync(new URL('../sitemap.xml',import.meta.url),'utf8');assert.equal((sitemap.match(/<loc>https:\/\/aqeeqastro\.com\/vedic-gemstones\/<\/loc>/g)||[]).length,1);
const index=fs.readFileSync(new URL('../sitemap-index.xml',import.meta.url),'utf8');assert.ok(index.includes('<loc>https://aqeeqastro.com/sitemap.xml</loc>'));
const canonical=fs.readFileSync(new URL('../vedic-gemstones/index.html',import.meta.url),'utf8');assert.equal((canonical.match(/rel="canonical" href="https:\/\/aqeeqastro\.com\/vedic-gemstones\/"/g)||[]).length,1);
assert.deepEqual(Object.keys(G.DETAILS).sort(),G.KEYS.slice().sort());assert.deepEqual(Object.keys(G.EDITORIAL_DEPTH).sort(),G.KEYS.slice().sort());const editorialTexts=new Set();
for(const k of G.KEYS){const detail=G.DETAILS[k];assert.ok(detail.body.length>=4);const expanded=G.EDITORIAL_DEPTH[k];assert.equal(expanded.length,4);assert.ok([...detail.body,...expanded.map(x=>x.text)].join(' ').trim().split(/\s+/).length>=500,k+' lacks substantial editorial coverage');assert.equal(detail.steps.length,3);for(const p of [...detail.body,...detail.steps,...expanded.map(x=>x.text)]){assert.ok(!editorialTexts.has(p),k+' repeated editorial copy');editorialTexts.add(p);}}
const native=fs.readFileSync(new URL('../assets/js/aq-native-runtime-7.min.js',import.meta.url),'utf8');
const lunar=native.indexOf('function lunarUnits('),start=native.lastIndexOf('function norm(x)',lunar),end=native.indexOf('function table(head,rows)',lunar);
assert.ok(start>=0&&lunar>start&&end>lunar);
const raw=native.slice(start,end);
assert.ok(raw.includes('function dashas(')&&raw.includes('function antars('));
const core=new Function('var YRS=[7,20,6,10,7,18,16,19,17],DAY=365.25*864e5;'+raw+';return {dashas,antars,current:cur};')(),keys=['ketu','venus','sun','moon','mars','rahu','jupiter','saturn','mercury'];
const birth=Date.UTC(1999,8,25),now=Date.UTC(2026,11,24);
for(let longitude=0;longitude<360;longitude+=3.1){let a=G.dasha(longitude,birth,now),m=core.current(core.dashas(longitude,birth),now),t=core.current(core.antars(m),now);assert.equal(a.maha.lord,keys[m.lord]);assert.equal(a.antara.lord,keys[t.lord]);assert.equal(a.antara.e,t.e);}
for(let i=0;i<=108;i++){
 const lon=i*360/108;
 for(const instant of [birth,birth+121*365.25*86400000]){
  const g=G.dasha(lon,birth,instant),m=core.dashas(lon,birth,instant).find(x=>x.s<=instant&&instant<x.e);
  if(instant===birth)assert.equal(g.maha.lord,keys[Math.floor(i/4)%9]);
  assert.equal(g.maha.s,m.s);assert.equal(g.maha.e,m.e);
  assert.equal(g.antara.e,core.current(core.antars(m),instant).e);
 }
}
assert.equal(G.evaluate('sun',0,5,0,0).status,'caution');
assert.equal(G.evaluate('jupiter',90,8,0,0).status,'review');
const browser=await chromium.launch({headless:true}),base='http://127.0.0.1:8765';
try{
for(const width of [320,390,1280]){
 const page=await browser.newPage({viewport:{width,height:850}}),errors=[],personal=[];page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(/PERS_TEST|1999-09-25/.test(r.url()+' '+(r.postData()||'')))personal.push(r.url());});
 const directory=width===320?'all-pages':width===390?'vedic-maps':'all-pages';
 await page.goto(base+'/'+directory+'/',{waitUntil:'domcontentloaded'});const link=page.locator('a[href="/vedic-gemstones/"]');assert.equal(await link.count(),1);await link.click();await page.waitForURL(base+'/vedic-gemstones/');assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'https://aqeeqastro.com/vedic-gemstones/');
 await page.waitForFunction(()=>window.AqVedicGems&&window.Astro&&window.AqBirthAtlas);
 if(width===390){const actual=await page.evaluate(()=>{const seen={};const base=Date.UTC(1999,8,25),norm=x=>(x%360+360)%360,keys=window.AqVedicGems.KEYS;for(let i=0;i<48;i++){const utc=base+i*1800000,sky=Astro.vedicSky(utc),a=Astro.lahiriAyanamsa(sky.jde),refAsc=Math.floor(norm(Astro.chart({utcMs:utc,lat:30.06263,lon:31.24967,hs:'whole',known:true}).asc-a)/30);if(seen[refAsc]!==undefined)continue;const ch=AqVedicGems.compute({Astro,utcMs:utc,lat:30.06263,lon:31.24967,nowMs:Date.UTC(2026,11,24)});const ref=Object.fromEntries(sky.bodies.map(b=>[b.key,norm(b.lon-a)]));ref.rahu=ref.node;ref.ketu=norm(ref.rahu+180);seen[refAsc]=ch.asc===refAsc&&ch.planets.every(p=>Math.abs(p.longitude-ref[p.key])<1e-9&&p.house===(p.sign-refAsc+12)%12+1);if(Object.keys(seen).length===12)break;}return seen;});assert.equal(Object.keys(actual).length,12);assert.ok(Object.values(actual).every(Boolean));}
 await page.locator('#vg-name').fill('PERS_TEST');await page.locator('#vg-date').fill('1999-09-25');
 await page.locator('#vg-time').fill('07:16');await page.locator('#vg-place').fill('+20');
 await page.locator('#vg-place-list button').filter({hasText:/مصر/}).first().click();
 await page.locator('#vg-place').fill('Cairo');await page.locator('#vg-place-list button').filter({hasText:/القاهرة/}).first().click();
 assert.match(await page.locator('#vg-place-note').innerText(),/Africa\/Cairo/);
 await page.locator('#vg-submit').click();await page.locator('#vg-result-title').waitFor({state:'visible'});
 const fact=await page.evaluate(()=>{const u=Astro.localToUtcMs(1999,9,25,7,16,'Africa/Cairo','reject'),s=Astro.vedicSky(u),a=Astro.lahiriAyanamsa(s.jde),n=x=>((x%360)+360)%360,places=Object.fromEntries(s.bodies.map(b=>[b.key,Math.floor(n(b.lon-a)/30)]));return {asc:Math.floor(n(Astro.chart({utcMs:u,lat:30.06263,lon:31.24967,hs:'whole',known:true}).asc-a)/30),sun:places.sun};});
 assert.match(await page.locator('#vg-summary').innerText(),new RegExp(G.SIGNS[fact.asc]));
 assert.equal(await page.locator('[data-jump]').count(),9);assert.equal(await page.locator('[data-reading]').count(),9);assert.equal(await page.locator('[data-reading] li').count(),27);assert.equal(await page.locator('[data-reading] [data-editorial="depth"] h3').count(),36);assert.equal(await page.locator('#vg-compare [data-editorial="comparison"] p').count(),5);assert.equal(await page.locator('#vg-method [data-editorial="method"] p').count(),5);for(const k of G.KEYS){await page.locator('[data-jump="vg-gem-'+k+'"]').click();assert.equal(await page.locator('#vg-gem-'+k+' [data-editorial="depth"] p:visible').count(),4);assert.ok((await page.locator('#vg-gem-'+k+' [data-reading]').innerText()).trim().split(/\s+/).length>=500);await page.locator('#vg-gem-'+k+' .vg-close').click();}
 await page.locator('[data-jump="vg-gem-sun"]').click();assert.equal(await page.locator('#vg-gem-sun').getAttribute('open'),'');
 assert.match(await page.locator('#vg-gem-sun').innerText(),new RegExp(G.SIGNS[fact.sun]));
 await page.locator('#vg-gem-sun .vg-close').click();assert.equal(await page.locator('#vg-gem-sun').getAttribute('open'),null);
 await page.locator('#vg-compare summary').click();await page.locator('#vg-a').selectOption('moon');await page.locator('#vg-b').selectOption('mercury');assert.match(await page.locator('#vg-comparison').innerText(),/خصم/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
 await page.locator('#vg-edit').click();assert.equal(await page.locator('#vg-name').inputValue(),'PERS_TEST');await page.locator('#vg-unknown').check();await page.locator('#vg-submit').click();await page.locator('#vg-result-title').waitFor({state:'visible'});assert.match(await page.locator('#vg-summary').innerText(),/دليل عام دون تخصيص/);assert.equal(await page.locator('#vg-compare').count(),0);assert.equal(await page.locator('[data-reading]').count(),9);assert.equal(await page.locator('[data-reading] [data-editorial="depth"] h3').count(),36);for(const k of G.KEYS){await page.locator('[data-jump="vg-gem-'+k+'"]').click();assert.equal(await page.locator('#vg-gem-'+k+' [data-editorial="depth"] p:visible').count(),4);await page.locator('#vg-gem-'+k+' .vg-close').click();}
 await page.locator('#vg-new').click();assert.equal(await page.locator('#vg-date').inputValue(),'');assert.equal(await page.locator('#vg-place').inputValue(),'');assert.equal(await page.locator('#vg-name').inputValue(),'');
 assert.deepEqual(errors,[]);assert.deepEqual(personal,[]);await page.close();
}
}finally{await browser.close();}
console.log('12 ascendant role fixtures, 9 gemstone records, 3 viewport entry-point flows, unknown-time and privacy checks passed');