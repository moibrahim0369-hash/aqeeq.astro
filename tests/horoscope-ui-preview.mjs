import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
await fs.mkdir('horoscope-ui-preview',{recursive:true});
try{
 for(const width of [360,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1});
  await page.goto('http://127.0.0.1:8765/daily-horoscope/#signs',{waitUntil:'domcontentloaded'});
  await page.locator('#sgf-day-tab').waitFor({state:'visible',timeout:90000});
  const consent=page.getByRole('button',{name:'رفض',exact:true});
  if(await consent.isVisible()) await consent.click();
  const names=['توقعات يومك','نبض اليوم','العبورات والزوايا','خريطة الفترات','التوقعات'];
  for(let i=0;i<names.length;i++){
   const tab=page.locator('#panel .sgday-tab-row').getByRole('tab',{name:names[i],exact:true});
   await tab.click();
   await page.waitForFunction(name=>[...document.querySelectorAll('#panel .sgday-tab-row button')].some(x=>x.textContent.trim()===name&&x.getAttribute('aria-selected')==='true'),names[i]);
   const selectors=['#sg-day-cards .sgday-card','#panel .pv-card','#panel .sg-lrow','#panel .sg-lrow','#sg-editorial [data-sgf-copy]'];
   await page.locator(selectors[i]).first().waitFor({state:'visible',timeout:90000});
   const metrics=await page.evaluate(()=>{const tabs=[...document.querySelectorAll('#panel .sgday-tab-row button')],wrap=document.querySelector('#signs>.wrap').getBoundingClientRect();return {viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,wrapLeft:wrap.left,wrapRight:wrap.right,tabRows:new Set(tabs.map(x=>Math.round(x.getBoundingClientRect().top))).size,tabMin:Math.min(...tabs.map(x=>x.getBoundingClientRect().height)),bar:getComputedStyle(document.querySelector('#panel .sgday-tab-row')).backgroundColor,active:getComputedStyle(document.querySelector('#panel .sgday-tab-row button[aria-selected=true]')).backgroundImage}});
   assert(metrics.wrapLeft>=-2&&metrics.wrapRight<=width+2,JSON.stringify(metrics));
   assert(metrics.tabMin>=44,JSON.stringify(metrics));
   assert.equal(metrics.scrollWidth,width,JSON.stringify(metrics));
   assert.equal(metrics.tabRows,1,JSON.stringify(metrics));
   assert.equal(metrics.bar,'rgb(244, 235, 220)',JSON.stringify(metrics));
   assert.match(metrics.active,/linear-gradient.*132, 34, 69/,JSON.stringify(metrics));
   console.log(width,names[i],JSON.stringify(metrics));
   if(i===4){
    const summary=page.locator('#sg-editorial .sgf-more summary').first();
    if(await summary.isVisible()){await summary.click();assert(await page.locator('#sg-editorial .sgf-more').first().getAttribute('open')!==null)}
   }
   await page.screenshot({path:`horoscope-ui-preview/${width}-${i}.png`});
   if(i===0){
    await page.locator("#sg-day-cards .sgday-card").first().click();
    await page.locator("#sgs-sheet [role=dialog]").waitFor({state:"visible",timeout:30000});
    const fold=page.locator('#sgs-sheet details > summary').first();
    if(await fold.isVisible()){
      assert.equal(await fold.evaluate(x=>getComputedStyle(x,'::after').inlineSize),'30px');
      await fold.click();
      assert(await fold.evaluate(x=>x.parentElement.open));
    }
    await page.screenshot({path:`horoscope-ui-preview/${width}-modal.png`});
    const close=page.locator("#sgs-sheet .aqm-sheet-x:visible, #sgs-sheet .aqm-foot-close:visible").first();
    await close.click();
    await page.locator("#sgs-sheet [role=dialog]").waitFor({state:"hidden",timeout:30000});
   }
  }
  await page.close();
 }
} finally{await browser.close()}
