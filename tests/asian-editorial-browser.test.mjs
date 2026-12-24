import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const source=f=>readFileSync(new URL(f,root),'utf8');
const data=(f,pattern)=>JSON.parse(source(f).match(pattern)[1]);
const sj=data('assets/js/saju-editorial-library.js',/window\.AQ_SJ = ([\s\S]*?);\n\(function\(\)/);
const kg=data('assets/js/kigaku-editorial-library.js',/window\.AQ_KG = ([\s\S]*?);\n\(function\(\)/);
const zw=data('assets/js/ziwei-editorial-library.js',/var D=([\s\S]*?);\n  var nativePalaces=/);
const unique=(values,n)=>{assert.equal(values.length,n);assert.equal(new Set(values).size,n);assert.ok(values.every(x=>typeof x==='string'&&x.length>10));};
for(const [keys,n] of [['dm',10],['elStrong',5],['elWeak',5],['elMid',5],['animal',12],['yearEl',5],['god',10],['color',5],['wallet',5],['star',3],['starNone',3],['sumDm',10],['sumEl',5],['sumAni',12]])unique(sj[keys],n);
unique(Object.values(sj.compat),12);unique(Object.values(sj.pillarDeep),4);unique(sj.trio,4);unique(sj.six,6);unique(sj.opposite,6);assert.ok(sj.dm.every(x=>x.split(/\s+/).length>=600));
for(const key of ['out','in','work','love','need','elem','elemUse','harmony','harmonyUse','yearStar','yearPalace','directory'])unique(Object.values(kg[key]),9);
unique(Object.values(kg.pair),81);unique(kg.pairOuter,9);unique(kg.pairInner,9);assert.ok(Object.values(kg.out).every(x=>x.split(/\s+/).length>=420));assert.ok(Object.values(kg.in).every(x=>x.split(/\s+/).length>=280));
for(let p=1;p<=9;p++)for(let c=1;c<=9;c++)assert.ok(kg.pair[p+'-'+c]);
unique(Object.values(zw.pal),12);unique(Object.values(zw.empty),12);assert.equal(Object.keys(zw.star).length,14);assert.equal(Object.keys(zw.minor).length,14);
unique(Object.values(zw.hua),4);for(const type of Object.keys(zw.hua)){assert.deepEqual(Object.keys(zw.huaAt[type]).sort(),Object.keys(zw.pal).sort());unique(Object.values(zw.huaAt[type]),12);}assert.ok(Object.values(zw.pal).every(x=>x.split(/\s+/).length>=380));unique(Object.values(zw.year),12);unique(Object.values(zw.dec),12);
for(const id of Object.keys(zw.star)){assert.deepEqual(Object.keys(zw.context[id]).sort(),Object.keys(zw.pal).sort());unique(Object.values(zw.context[id]),12);}
console.log('Static key coverage: Saju, Ki 81 pair readings and 9×9 context keys, Zi Wei 168 placements, 14 minor, 12 empty and four Hua passed.');

import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright');
const base=process.env.AQ_RESULT_TEST_ORIGIN||'http://127.0.0.1:8765';
const browser=await chromium.launch({headless:true});
const specs=[
  ['saju','sj','[data-sj-pillar-reading][data-aq-editorial]'],
  ['nine-star-ki','kg','.aq-kg-chart'],
  ['zi-wei-dou-shu','zw','.zw-reading-body[data-aq-editorial]']
];
try{
for(const [route,prefix,proof] of specs){
 for(const [width,unknown] of [[390,false],[1280,false],[390,true]]){
  const page=await browser.newPage({viewport:{width,height:850},acceptDownloads:true});
  const failures=[];page.on('pageerror',e=>failures.push(e.message));
  await page.goto(base+'/'+route+'/',{waitUntil:'domcontentloaded',timeout:45000});
  await page.locator('#'+prefix+'-form').waitFor({state:'visible',timeout:30000});
  await page.waitForFunction(p=>{const f=document.querySelector('#'+p+'-form button[type="submit"]');return f&&!f.disabled;},prefix,{timeout:30000});
  await page.evaluate(({p,unknown})=>{
    const f=document.getElementById(p+'-form');
    const set=(n,v)=>{if(n){n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));}};
    for(const n of f.querySelectorAll('input[id*="name"]'))set(n,'اختبار');
    for(const n of f.querySelectorAll('input[type=date]'))set(n,'1996-06-14');
    for(const n of f.querySelectorAll('input[type=time]'))set(n,'10:15');
    for(const n of f.querySelectorAll('select'))if(n.id.endsWith('-gender'))set(n,'male');
    for(const n of f.querySelectorAll('input[type=checkbox]')){n.checked=unknown;n.dispatchEvent(new Event('change',{bubbles:true}));}
    for(const n of f.querySelectorAll('select')){
      const desired=n.matches('.aq-ds-y,.aq-dsx-y')?'1996':n.matches('.aq-ds-m,.aq-dsx-m')?'6':n.matches('.aq-ds-d,.aq-dsx-d')?'14':null;
      if(desired&&[...n.options].some(o=>o.value===desired))set(n,desired);
    }
    for(const n of f.querySelectorAll('input[id$="-date"]'))set(n,'1996-06-14');
    for(const n of f.querySelectorAll('input[id$="-time"]'))if(!unknown)set(n,'10:15');
  },{p:prefix,unknown});
  await page.locator('#'+prefix+'-form button[type=submit]').click();
  const result=page.locator('#'+prefix+'-result');
  try{await result.locator(proof).first().waitFor({state:'attached',timeout:30000});}catch(e){console.log(route,width,unknown,await page.locator('#'+prefix+'-err').textContent(),await result.textContent(),failures);throw e;}
  if(prefix==='sj'){
   assert.ok(await page.evaluate(()=>window.AQ_SJ.dm.every(x=>x.split(/\s+/).length>=200)));
   assert.ok(await result.locator('[data-sj-pillar-reading][data-aq-editorial]').count()>=3);assert.ok(await result.locator('.sj-acc-body[data-aq-editorial]').count()>=1);if(unknown)assert.equal(await result.locator('[data-sj-pillar-reading="hour"]').count(),0);
   const txt=await result.textContent();assert.ok(txt.includes('يبقى لون المحفظة هنا مرتبطًا بعنصر سيد اليوم'));
   assert.equal(await page.evaluate(()=>window.AQ_SJ.god.length),10);
  }else if(prefix==='kg'){
   assert.equal(await page.evaluate(()=>Object.keys(window.AQ_KG.pair).length),81);assert.equal(await result.locator('#kg-directory .kg-reading-body[data-aq-editorial]').count(),9);
   assert.ok(await page.evaluate(()=>Object.values(window.AQ_KG.out).every(x=>x.split(/\s+/).length>=200)));
   const txt=await result.textContent();assert.ok(txt.includes('نجمتك الأساسية'));assert.ok(txt.includes('موضع نجمتك'));
  }else{
   assert.equal(await result.locator(proof).count(),12);
   assert.ok((await result.textContent()).includes('قراءة المجال'));if(unknown)assert.ok((await result.textContent()).includes('لم تُحدَّد الساعة'));else assert.ok((await result.textContent()).includes('النجمة'));
   const house=await result.locator('[data-zw-house]').first().getAttribute('data-zw-reading');
   await result.locator('[data-zw-reading="'+house+'"]').click();
   assert.ok(await result.locator('#zw-reading-'+house).evaluate(n=>n.open));
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),true);
  const acc=result.locator('details summary').first();if(await acc.count()){const details=acc.locator('..');if(!await details.evaluate(n=>n.open))await acc.click();assert.equal(await details.evaluate(n=>n.open),true);}
  const download=page.getByRole('button',{name:/استخراج بطاقة|تنزيل الخريطة|حفظ الخريطة/}).first();
  if(!unknown&&await download.count()&&await download.isVisible()){
    const pending=page.waitForEvent('download',{timeout:30000});await download.click();const dl=await pending;assert.equal(await dl.failure(),null);console.log(route,'download',dl.suggestedFilename());
  }
  const statistics=await result.locator('details').evaluateAll(ds=>ds.map(d=>({title:d.querySelector('summary')?.textContent?.trim(),words:d.textContent.trim().split(/\s+/).length}))); console.log(route,width,unknown,'verified',statistics,failures);assert.equal(failures.length,0);
  const words=key=>statistics.find(x=>x.title.includes(key))?.words||0;
  if(prefix==='sj'){assert.ok(words('سيد اليوم')>=600);assert.ok(words('لون محفظتك')>=450);assert.ok(words('أبواب شخصيتك')>=600);if(!unknown)assert.ok(words('أعمدتك الأربعة')>=850);}
  if(prefix==='kg'){assert.ok(words('نجمتك الأساسية')>=550);assert.ok(words('نجمة شخصيتك')>=450);assert.ok(words('الجمع بين النجمتين')>=270);assert.ok(words('سنتك الحالية')>=500);}
  if(prefix==='zw'&&!unknown){assert.ok((await result.locator('#zw-reading-year').textContent()).includes('طابع السنة:'));assert.ok((await result.locator('#zw-reading-decades').textContent()).includes('دورتك الحالية:'));assert.equal(await result.locator('[data-aq-cycle-editorial="flow"]').count(),4);assert.ok(await result.locator('[data-aq-cycle-editorial="decade"]').count()>=8);assert.ok(words('سنتك الحالية')>=450);assert.ok(words('دورات عمرك')>=900);const houses=statistics.filter(x=>x.title.startsWith('بيت '));assert.equal(houses.length,12);assert.ok(houses.every(x=>x.words>=500));assert.ok(words('التحولات الأربعة')>=600);}

  await page.close();
 }
}
}finally{await browser.close();}
