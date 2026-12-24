import assert from 'node:assert/strict';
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
   assert.ok(await result.locator('[data-sj-pillar-reading][data-aq-editorial]').count()>=3);if(unknown)assert.equal(await result.locator('[data-sj-pillar-reading="hour"]').count(),0);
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
  await page.close();
 }
}
}finally{await browser.close();}
