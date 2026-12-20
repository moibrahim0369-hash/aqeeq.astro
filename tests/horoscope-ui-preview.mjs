import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
await fs.mkdir('horoscope-ui-preview',{recursive:true});
try{
 for(const width of [320,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1});
  await page.clock.setFixedTime(new Date('2026-12-20T12:15:00Z'));
  let homeCards;
  const identities = selector => page.locator(selector).evaluateAll(cards=>cards.map(c=>[c.querySelector('strong').textContent.trim(),c.getAttribute('href')]));
  if(width===390){
   await page.addInitScript(()=>localStorage.setItem('aq-sky-sign','7'));
   await page.goto('http://127.0.0.1:8765/#home',{waitUntil:'domcontentloaded'});
   const cards=page.locator('#dfx .aq-home-sign-card[data-aq-slot]');
   await cards.first().waitFor({timeout:90000});
   homeCards=await identities('#dfx .aq-home-sign-card[data-aq-slot]');
   assert(homeCards.length>=2);
  }
  await page.route('**/assets/images/report-2027/zodiac/*.svg',route=>route.abort());
  await page.goto('http://127.0.0.1:8765/daily-horoscope/#signs',{waitUntil:'domcontentloaded'});
  await page.locator('#sgf-day-tab').waitFor({state:'visible',timeout:90000});
  const consent=page.getByRole('button',{name:'رفض',exact:true});
  if(await consent.isVisible()) await consent.click();
  const picker=page.locator('#picker .sg-pick');
  await picker.first().waitFor({state:'visible',timeout:30000});
  assert.equal(await picker.count(),12);
  assert.equal(await page.locator('#picker .horo-sky-mark').count(),12);
  assert.equal(await page.locator('#sg-cur [data-sgchg]').isVisible(),false);
  // No image fetch is allowed; the correct drawing must already be present at the next paint.
  const switchOnFirstFrame = index => page.evaluate(index=>new Promise(resolve=>{
   document.querySelectorAll('#picker .sg-pick')[index].click();
   requestAnimationFrame(()=>{
    const badge=document.querySelector('#sg-cur .sg-bar-id > .sg-bd');
    const art=badge?.querySelector('svg.horo-sign-sketch');
    resolve({id:art?.dataset.horoSign,width:art?.getBoundingClientRect().width,legacy:badge?.querySelectorAll(':scope > :not(.horo-sign-sketch)').length});
   });
  }),index);
  const gemini=await switchOnFirstFrame(2);
  assert.equal(gemini.id,'3');
  assert(gemini.width>0);
  assert.equal(gemini.legacy,0);
  await page.locator('#sg-cur .sg-bar-l1 b').filter({hasText:'الجوزاء'}).waitFor();
  const birth=page.locator('#sg-cur .aq-zodiac-facts > small');
  assert.match(await birth.textContent(),/مواليد برج الجوزاء من .+ إلى .+/);
  assert(await page.locator('#sg-cur .sg-bar-l1 b').evaluate(el=>getComputedStyle(el.querySelector('.horo-sign-prefix')).color!==getComputedStyle(el.querySelector('.horo-sign-name')).color));
  const jump=page.getByRole('button',{name:'اختر برجك لعرض توقعاتك',exact:true});
  await jump.waitFor({state:'visible',timeout:30000});
  const aligned=await page.locator('#sg-cur .sg-bar-l1 b').evaluate(el=>{
   const title=el.getBoundingClientRect(), group=el.closest('.sg-bar'), banner=group.getBoundingClientRect();
   const art=group.querySelector('.horo-sign-sketch').getBoundingClientRect();
   const left=Math.min(title.left,art.left), right=Math.max(title.right,art.right);
   return Math.abs((left+right)/2-(banner.left+banner.right)/2);
  });
  assert(aligned<2,'banner title and illustration must be centered together');
  await jump.click();
  assert.equal(await page.evaluate(()=>location.hash),'#signs');
  assert(await page.locator('#picker .sg-pick[aria-pressed="true"]').evaluate(el=>el===document.activeElement));

  assert.equal(await picker.nth(2).getAttribute('aria-pressed'),'true');
  assert(await picker.last().isVisible());
  const scorpio=await switchOnFirstFrame(7);
  assert.equal(scorpio.id,'8');
  assert.equal(scorpio.legacy,0);
  await page.locator('#sg-cur .sg-bar-l1 b').filter({hasText:'العقرب'}).waitFor();
  if(width===390) await page.locator('#picker').screenshot({path:'horoscope-ui-preview/390-picker.png'});
  const names=['توقعات يومك','نبض اليوم','العبورات والزوايا','خريطة الفترات','التوقعات'];
  for(let i=0;i<names.length;i++){
   const tab=page.locator('#panel .sgday-tab-row').getByRole('tab',{name:names[i],exact:true});
   await tab.click();
   await page.waitForFunction(name=>[...document.querySelectorAll('#panel .sgday-tab-row button')].some(x=>x.textContent.trim()===name&&x.getAttribute('aria-selected')==='true'),names[i]);
   const selectors=['#sg-day-cards .sgday-card','#panel .pv-card','#panel .sg-lrow','#panel .sg-lrow','#sg-editorial [data-sgf-copy]'];
   await page.locator(selectors[i]).first().waitFor({state:'visible',timeout:90000});
   if(i<2){
    const rail=i===0?'#sg-day-cards > #sgday-home-rail':'#panel > #sgday-home-rail';
    const featured=page.locator(rail+' .sgday-card').first();
    await featured.waitFor({state:'visible',timeout:90000});
    if(homeCards) assert.deepEqual(await identities(rail+' .sgday-card'),homeCards);
    const finish=await featured.evaluate(e=>{const style=getComputedStyle(e);return [style.backgroundColor,style.backgroundImage,style.borderTopColor,style.boxShadow]});
    assert.deepEqual(finish.slice(0,3),['rgb(248, 241, 230)','none','rgb(185, 147, 86)']);
    assert.notEqual(finish[3],'none');
    const featuredCards=await identities(rail+' .sgday-card');
    const samePage=page.url();
    await featured.click();
    const sheet=page.locator('#sgs-sheet');
    const heading=sheet.locator('.sgs-hero h3');
    const next=sheet.locator('[data-sgn]');
    for(const [pos,[title,href]] of featuredCards.entries()){
      assert.match(href,/^\/(?:signs\/[^/]+\/events\/|forecast-reading\/\?)/);
      assert.equal(page.url(),samePage);
      await heading.waitFor({state:'visible'});
      assert.equal(await heading.textContent(),title);
      assert(await sheet.locator('.horo-sheet-icon').isVisible());
      assert((await sheet.locator('.swp-fold p').count())>=2);
      assert.equal(await next.locator('b').textContent(),featuredCards[(pos+1)%featuredCards.length][0]);
      if(pos+1<featuredCards.length) await next.click();
    }
    if(width===390 && i===0) await sheet.locator('[role=dialog]').screenshot({path:'horoscope-ui-preview/390-featured-reading.png'});
    await sheet.locator('.aqm-foot-close').click();
    await sheet.waitFor({state:'hidden'});
    assert(await featured.evaluate(el=>el===document.activeElement));
   }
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
   if(i<4){
    const card=page.locator(selectors[i]).first();
    assert.match(await card.textContent(),i===0?/عرض تفاصيل يومك/:/عرض التفاصيل/);
    await card.click();
    await page.locator("#sgs-sheet [role=dialog]").waitFor({state:"visible",timeout:30000});
    assert.equal(await page.locator('#sgs-sheet .horo-sheet-icon').count(),1);
    assert.equal(await page.locator('#sgs-sheet .aqm-sheet-x').isVisible(),false);
    const dialog=page.locator('#sgs-sheet [role=dialog]');
    assert.equal(await dialog.getAttribute('aria-labelledby'),'horo-active-reading');
    assert(await dialog.locator('.aqm-foot-close').isVisible());
    assert.equal(await dialog.locator('.aqm-sheet-foot').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(248, 239, 217)');

    const prose=page.locator('#sgs-sheet .swp-fold p').first();
    assert(Number(await prose.evaluate(el=>getComputedStyle(el).fontWeight))>=650);
    const fold=page.locator('#sgs-sheet details > summary').first();
    if(await fold.isVisible()){
      assert.equal(await fold.evaluate(x=>getComputedStyle(x,'::after').inlineSize),'30px');
      await fold.click();
      assert(await fold.evaluate(x=>x.parentElement.open));
    }
    await page.screenshot({path:`horoscope-ui-preview/${width}-modal-${i}.png`});
    const close=page.locator("#sgs-sheet .aqm-foot-close");
    await close.click();
    await page.locator("#sgs-sheet [role=dialog]").waitFor({state:"hidden",timeout:30000});
   }
  }
  await page.close();
 }
} finally{await browser.close()}
