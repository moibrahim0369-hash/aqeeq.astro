import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
await mkdir('live-sky-guide-preview',{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});
try {
  for (const width of [360,390,1440]) {
    const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
    await page.goto('http://127.0.0.1:8765/live-sky/',{waitUntil:'domcontentloaded'});
    const general=page.locator('.aq-sky-guide-full'), shell=page.locator('.aq-sky-guide-shell'), divider=page.locator('.aq-sky-guide-break');
    const tabs=page.locator('#sky [role="tablist"] [role="tab"]');
    const first=page.locator('#aq-planets-guide');
    await first.waitFor({state:'visible'});
    await general.waitFor({state:'visible'});
    assert.equal(await general.locator('h2').count(),1);
    assert.ok(await general.locator('p').count()>25);
    assert.equal(await page.locator('#sky .aq-elements-guide-head .aq-sky-guide-badge').count(),6);
    assert.equal(await tabs.count(),6);
    assert.equal(await shell.evaluate(e=>getComputedStyle(e).borderTopWidth),'1px');
    assert.equal(await general.evaluate(e=>getComputedStyle(e).borderTopWidth),'1px');
    assert.ok(await general.evaluate(e=>e.getBoundingClientRect().width<e.parentElement.getBoundingClientRect().width));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const canonical=await page.locator('link[rel=canonical]').getAttribute('href');
    assert.equal(canonical,'https://aqeeqastro.com/live-sky/');
    await page.evaluate(async()=>{await document.fonts.ready;});
    const frame=async (locator,file)=> {
      await locator.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForFunction(sel=>{const r=document.querySelector(sel)?.getBoundingClientRect();return !!r&&r.top>65&&r.top<innerHeight-95;},locator===divider?'.aq-sky-guide-break':'#aq-planets-guide-title',{timeout:8000});
      await page.screenshot({path:file,animations:'disabled'});
    };
    await frame(page.locator('#aq-planets-guide-title'),`live-sky-guide-preview/quick-${width}.png`);
    await frame(divider,`live-sky-guide-preview/transition-${width}.png`);
    await page.locator('#swt-asp').click();
    await page.locator('#aq-aspects-guide').waitFor({state:'visible'});
    assert.equal(await general.isVisible(),true);
    await page.close();
  }
} finally {await browser.close();}
