import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({args:['--no-sandbox']});
try {
  for(const width of [390,1280]) {
    const page=await browser.newPage({viewport:{width,height:844},serviceWorkers:'block'});
    const base='http://127.0.0.1:8765';
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>new URL(r.request().url()).hostname.endsWith('supabase.co')?r.abort():r.continue());
    await page.goto(base+'/',{waitUntil:'domcontentloaded'});
    await page.locator('#dfx').waitFor({state:'visible',timeout:60000});
    await page.locator('#dfx').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600);
    assert.equal(await page.locator('#home #nowtr').count(),0);
    assert.match(await page.locator('#dfx').innerText(),/توقعات برج/);
    await page.goto(base+'/live-sky/transits/?at=1797739200000',{waitUntil:'domcontentloaded'});
    const panel=page.locator('#swp-transits'), west=panel.locator('[data-nt-home-school=western]'), vedic=panel.locator('[data-nt-home-school=vedic]');
    const first=west.locator('.nt-card').first();
    await first.waitFor({state:'visible',timeout:60000});
    assert.equal(await west.locator('h2').innerText(),'العبورات والزوايا الفلكية العامة الغربية');
    assert.equal(await vedic.locator('h2').innerText(),'العبورات والزوايا الفلكية العامة الفيدية');
    assert.equal(await vedic.locator('.nt-card').count(),7);
    assert.equal(await west.locator('[data-id^=w-]').count(),10);
    assert.ok(await first.locator('.nt-ed-constellation').count()>0,'approved Home engravings should render on the native deep route');
    const styles=await first.evaluate(el=>{let s=getComputedStyle(el);return [s.backgroundColor,s.borderRadius,s.boxShadow,getComputedStyle(el.parentElement).display]});
    assert.deepEqual(styles,['rgb(255, 255, 255)','17px','none','flex']);
    assert.match(await first.innerText(),/تعمّق في القراءة/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    const t=await page.evaluate(()=>performance.timeOrigin);await first.click();
    await page.locator('dialog[open] #aq-tr-sheet-title').waitFor({timeout:30000});
    assert.equal(await page.evaluate(()=>performance.timeOrigin),t);
    await page.goBack();await first.waitFor({state:'visible'});
    await panel.locator('.nt-chips a').filter({hasText:'الفيدي'}).click();
    await vedic.locator('.nt-card').first().waitFor({state:'visible'});
    assert.equal(await west.count(),0);
    assert.equal(await panel.locator('.nt-sky-date-stamp time').getAttribute('datetime'),'2026-12-20');
    assert.deepEqual(errors,[]);await page.close();
  }
} finally{await browser.close()}
