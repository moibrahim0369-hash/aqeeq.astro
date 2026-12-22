/* Run with local HTTP server on port 8765. Tests both ordinary and fixed scroll surfaces. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const [route,id,offset] of [['live-sky','sky',1450],['daily-horoscope','signs',900]]){
   await page.goto('http://localhost:8765/',{waitUntil:'domcontentloaded'});
   await page.locator('#dfx [data-hr-sign]').first().waitFor();
   await page.evaluate(()=>window.scrollTo({top:1250,behavior:'instant'}));await page.waitForTimeout(500);
   const before=await page.evaluate(()=>scrollY);
   const link=page.locator(`.aq-strip a[href="/${route}/"]`);const box=await link.boundingBox();assert.ok(box);
   // A real tap on the fixed header must not move the document into view.
   await page.touchscreen.tap(Math.max(2,Math.min(388,box.x+box.width/2)),box.y+box.height/2);
   await page.waitForURL(new RegExp(`/${route}/`));await page.locator('#'+id).waitFor({state:'visible'});
   await page.waitForTimeout(1200);assert.ok(!new URL(page.url()).searchParams.has('_r'),'old release must not redirect');
   await page.evaluate(({id,offset})=>document.getElementById(id).scrollTo({top:offset,behavior:'instant'}),{id,offset});await page.waitForTimeout(500);
   const inner=await page.evaluate(id=>document.getElementById(id).scrollTop,id);
   await page.goBack({waitUntil:'domcontentloaded'});await page.waitForTimeout(4800);
   assert.ok(Math.abs((await page.evaluate(()=>scrollY))-before)<=2,`${route}: Home exact position`);
   await page.goForward({waitUntil:'domcontentloaded'});await page.waitForTimeout(4800);
   assert.ok(Math.abs((await page.evaluate(id=>document.getElementById(id).scrollTop,id))-inner)<=2,`${route}: inner exact position`);
   console.log(route, before, inner, 'restored');
  }
  assert.deepEqual(errors,[]);
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
