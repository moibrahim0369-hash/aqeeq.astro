'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 const url=process.env.AQ_STUDIO_URL||'http://127.0.0.1:8766/preview-app/jyotish-studio/';
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:900}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(url);await page.locator('.jForm').waitFor();
   assert.equal(await page.locator('.jReading').isVisible(),false);
   assert.equal(await page.locator('.jReportCol').isVisible(),false);
   await page.locator('[data-action="template"]').click();
   await page.locator('.jTotal').waitFor();
   assert.match(await page.locator('.jTotal').innerText(),/172/);
   const open=async id=>{
    const topic=page.locator('[data-topic="'+id+'"]');
    const chapter=page.locator('.jSection').filter({has:topic});
    if(!await chapter.evaluate(x=>x.open))await chapter.locator(':scope > summary').click();
    if(!await topic.evaluate(x=>x.open))await topic.locator(':scope > summary').click();
    await topic.locator('[data-slot="reading"]').waitFor();return topic;
   };
   const topic=await open('career-digital');
   assert.equal(await topic.locator('textarea').count(),5);
   await topic.locator('[data-slot="reading"]').fill('نص تجريبي لمعاينة القالب');
   await topic.locator('[data-slot="expert"]').fill('ملاحظة خاصة لا تطبع');
   await topic.locator('[data-pick]').check();
   await page.locator('.jReview').click();
   assert.match(await page.locator('.jBook').innerText(),/نص تجريبي لمعاينة القالب/);
   assert.doesNotMatch(await page.locator('.jBook').innerText(),/موضع النص|ملاحظة خاصة لا تطبع/);
   assert.equal(await page.locator('[data-action="print"]').isEnabled(),false);
   assert.match(await page.locator('.jBook').innerText(),/بيانات العميل تُضاف بعد الحساب/);
   await page.locator('[data-action="close-preview"]').click();
   await page.locator('.jSearch').fill('السوشيال');
   const again=await open('career-digital');assert.equal(await again.locator('[data-slot="reading"]').inputValue(),'نص تجريبي لمعاينة القالب');
   await page.locator('.jSearch').fill('');
   await page.locator('[data-mode="pair"]').click();
   assert.equal(await page.locator('.jReading').isVisible(),false);
   await page.locator('[data-setting="relation"]').selectOption('business');
   await page.locator('[data-action="template"]').click();
   assert.match(await page.locator('.jTotal').innerText(),/32/);
   await page.locator('.jPresets').selectOption('pair-business');
   await page.locator('[data-action="preset"]').click();
   await page.locator('.jReview').click();
   assert.match(await page.locator('.jBook').innerText(),/الشراكة المهنية والتجارية/);
   await page.locator('[data-action="close-preview"]').click();
   await page.locator('[data-mode="forecast"]').click();
   assert.equal(await page.locator('.jReading').isVisible(),false);
   const fill=async(k,v)=>page.locator('[data-person="a"][data-field="'+k+'"]').fill(v);
   await fill('date','1995-06-15');await fill('time','08:30');await fill('city','Test Cairo');
   await page.locator('.jPlace > summary').click();await fill('lat','30.0444');await fill('lon','31.2357');await fill('tz','Africa/Cairo');
   await page.locator('[data-setting="year"]').fill('2027');
   await page.locator('[data-setting="rangeKind"]').selectOption('custom');
   await page.locator('[data-setting="rangeStart"]').fill('2027-01-03');
   await page.locator('[data-setting="rangeEnd"]').fill('2027-01-05');
   await page.locator('.jCalc').click();
   await page.waitForFunction(()=>document.querySelector('.jStatus').textContent.includes('تم الحساب'));
   assert.match(await page.locator('.jTotal').innerText(),/32/);
   const range=await open('range-money');assert.match(await range.locator('.jEvidence').innerText(),/الفترة المحددة/);
   assert.equal(await range.locator('textarea').count(),6);
   await range.locator('[data-slot="timing"]').fill('نص زمني تجريبي');
   await range.locator('[data-pick]').check();await page.locator('.jReview').click();
   assert.equal(await page.locator('[data-action="print"]').isEnabled(),true);
   assert.doesNotMatch(await page.locator('.jBook').innerText(),/موضع النص|ملاحظات الخبير/);
   assert.match(await page.locator('.jBook').innerText(),/نص زمني تجريبي/);assert.match(await page.locator('.jBook').innerText(),/فترة مخصصة/);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"viewport overflow "+width);
   assert.deepEqual(errors,[]);
   if(process.env.AQ_STUDIO_SCREEN_DIR){await page.screenshot({path:process.env.AQ_STUDIO_SCREEN_DIR+'/report-'+width+'.png'});}
   await page.locator('[data-action="close-preview"]').click();await page.locator('[data-mode="individual"]').click();await page.locator('.jCalc').click();
   await page.waitForFunction(()=>document.querySelector('.jStatus').textContent.includes('تم الحساب'));
   const atlas=page.locator('.jAtlas');
   assert.equal(await atlas.evaluate(x=>x.open),false);
   assert.equal(await page.locator('.jDiagram svg').count(),0);
   await atlas.locator('summary').click();
   await page.locator('.jDiagram svg').first().waitFor();
   assert.equal(await atlas.locator('[data-map]').count(),22);
   await atlas.locator('summary').click();
   assert.equal(await atlas.evaluate(x=>x.open),false);
   const cycles=await open('cycles-3');await cycles.locator('[data-life-major]').selectOption('1');
   await cycles.locator('[data-slot="reading"]').fill('نطاق واحد');
   await cycles.locator('[data-life-major]').selectOption('2');
   assert.equal(await cycles.locator('[data-slot="reading"]').inputValue(),'');
   await cycles.locator('[data-life-major]').selectOption('1');assert.equal(await cycles.locator('[data-slot="reading"]').inputValue(),'نطاق واحد');
   assert.deepEqual(errors,[]);
   if(process.env.AQ_STUDIO_SCREEN_DIR){await page.screenshot({path:process.env.AQ_STUDIO_SCREEN_DIR+'/workspace-'+width+'.png'});}
   await page.close();console.log('PASS: browser '+width+'px – tabs, template, notes, search, presets, real date range and scoped timeline');
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
