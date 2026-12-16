import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(pathToFileURL(process.env.AQ_PLAYWRIGHT).href);
const browser=await chromium.launch({headless:true});
const origin='http://127.0.0.1:8765';
const paths=['/transits/moon-in-taurus/','/transits/neptune-in-aries/','/transits/','/signs/aquarius/','/signs/gemini/today/','/signs/aquarius/week/','/signs/taurus/month/','/signs/aries/year/'];
try{
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1});
  // Layout and public content tests do not require account data or third-party calls.
  await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  for(const path of paths){
   const page=await context.newPage();
   const response=await page.goto(origin+path,{waitUntil:'domcontentloaded'});
   assert.equal(response.status(),200,path);
   await page.locator('.aq-public-header .aqh-brand').waitFor({state:'visible'});
   await page.locator('main h1').first().waitFor({state:'visible'});
   assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://aqeeqastro.com'+path);
   assert.equal(await page.locator('.aq-public-header .aqh-brand').getAttribute('href'),'/');
   assert.equal(await page.locator('.aq-public-header .aqh-join').getAttribute('href'),'/#account');
   assert.equal(await page.locator('.aq-public-header .aq-strip a[href="/daily-horoscope/"]').count(),1);
   await page.locator('.aq-public-menu summary').click();
   assert.equal(await page.locator('.aq-public-menu').getAttribute('open'),'');
   await page.locator('.aq-public-menu summary').click();
   if(path.includes('-in-')){
    for(const id of ['details','effect']) assert.ok(await page.locator('#'+id+' p').count(),id+' '+path);
    assert.equal(await page.locator('#nowtr-standalone').count(),1);
   }
   if(/\/(week|month|year)\/$/.test(path)){
     assert.ok((await page.locator('#np-card .np-flow').textContent()).length>100,path);
   }
   const size=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
   assert.ok(size.scroll<=size.width+2,JSON.stringify({path,width,size}));
   console.log('✓',width,path);
   await page.close();
  }
  await context.close();
 }
}finally{await browser.close();}
