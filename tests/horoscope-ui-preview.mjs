import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await chromium.launch({headless:true});
await fs.mkdir('horoscope-ui-preview',{recursive:true});
try{
 for(const width of [320,390,768,1440]){
  const page=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1});
  await page.clock.setFixedTime(new Date('2026-12-20T12:15:00Z'));
  let homeCards, homeDaily;
  const domainText=()=>page.locator('.aq-hrs-sheet .aq-hrs-area').allTextContents();
  const identities = selector => page.locator(selector).evaluateAll(cards=>cards.map(c=>[c.querySelector('strong').textContent.trim(),c.getAttribute('href')]));
  if(width===390){
   await page.addInitScript(()=>localStorage.setItem('aq-sky-sign','7'));
   await page.goto('http://127.0.0.1:8765/#home',{waitUntil:'domcontentloaded'});
   const cards=page.locator('#dfx .aq-home-sign-card[data-aq-slot]');
   await cards.first().waitFor({timeout:90000});
   homeCards=await identities('#dfx .aq-home-sign-card[data-aq-slot]');
   assert(homeCards.length>=2);
   const consent=page.getByRole('button',{name:'رفض',exact:true});
   if(await consent.isVisible()) await consent.click();
   await page.locator('#dfx [data-hr-sign="7"]').click();
   await page.locator('#dfx a[data-home-main-cta][aria-haspopup="dialog"]').click();
   await page.locator('.aq-hrs-sheet[open]').waitFor();
   homeDaily=await domainText();
   await page.locator('.aq-hrs-foot-close').click();
  }
  await page.route('**/assets/images/report-2027/zodiac/*.svg',route=>route.abort());
  const offRouteRequests=[];
  const network=await page.context().newCDPSession(page);
  await network.send('Network.enable');
  network.on('Network.requestWillBeSent',event=>{
   if(new URL(event.request.url).pathname.endsWith('/featured-content.json'))
    console.log('catalog initiator',JSON.stringify(event.initiator.stack?.callFrames?.slice(0,6)||[]));
  });
  page.on('request',req=>{
   const pathname=new URL(req.url()).pathname;
   if(/\/(?:featured-content\.json|destiny-matrix-data\.js)$/.test(pathname))offRouteRequests.push(pathname);
  });
  await page.goto('http://127.0.0.1:8765/daily-horoscope/#signs',{waitUntil:'domcontentloaded'});
  await page.locator('#sgf-day-tab').waitFor({state:'visible',timeout:90000});
  const consent=page.getByRole('button',{name:'رفض',exact:true});
  if(await consent.isVisible()) await consent.click();
  const picker=page.locator('#picker .sg-pick');
  await picker.first().waitFor({state:'visible',timeout:30000});
  assert.equal(await picker.count(),12);
  assert.equal(await page.locator('[data-aq-forecast-hub-way]').count(),0);
  const rail=page.locator('#picker');
  assert.deepEqual(await rail.locator('.horo-rail-sketch').evaluateAll(nodes=>nodes.map(x=>x.dataset.horoSign)),Array.from({length:12},(_,i)=>String(i+1)));
  const railLayout=await rail.evaluate(el=>{
   el.scrollLeft=0;
   const bounds=el.getBoundingClientRect();
   const tiles=[...el.querySelectorAll('.sg-pick')].map(x=>x.getBoundingClientRect());
   return {rows:new Set(tiles.map(x=>Math.round(x.top))).size,overflow:el.scrollWidth>el.clientWidth,
     peek:tiles[3].left<bounds.left && tiles[3].right>bounds.left,
     allFit:tiles.length===12 && tiles.every(tile=>tile.left>=bounds.left-1 && tile.right<=bounds.right+1)};
  });
  assert.equal(railLayout.rows,1);
  if(width>=760){
   assert.equal(railLayout.overflow,false,'all 12 signs fit without desktop scrolling');
   assert(railLayout.allFit);
  } else {
   assert(railLayout.overflow,'mobile sign rail stays swipeable');
   if(width<=600) assert(railLayout.peek);
   await rail.evaluate(el=>el.scrollLeft=-el.scrollWidth);
  }
  await picker.last().click();
  assert.equal(await picker.last().getAttribute('aria-pressed'),'true');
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
  const hero=page.locator('#signs .horo-overview');
  assert.equal(await hero.getByRole('heading').textContent(),'توقعات برجك');
  assert.equal(await hero.locator('.horo-picker-jump').count(),0);
  assert.match(await hero.locator('p').textContent(),/لليوم والأسبوع والشهر والسنة.*العبورات والزوايا/);
  assert(await hero.evaluate(el=>el.getBoundingClientRect().bottom <= document.querySelector('#sg-cur > .sg-bar').getBoundingClientRect().top+1));
  const signTitle=page.locator('#sg-cur .horo-sign-line');
  assert.equal(await signTitle.textContent(),'نبض السماء على برجك');
  assert(await signTitle.isVisible());
  assert.equal(await signTitle.evaluate(x=>getComputedStyle(x,'::before').backgroundColor),'rgb(217, 58, 58)');
  assert.equal(await hero.evaluate(x=>getComputedStyle(x).backgroundColor),'rgba(0, 0, 0, 0)');
  assert.equal(await hero.evaluate(x=>getComputedStyle(x).borderTopWidth),'0px');
  assert.equal(await hero.getByRole('heading').evaluate(x=>getComputedStyle(x,'::before').display),'none');

  assert.equal(await page.locator('#signs .center > .aq-sky-pulse-title').isVisible(),false);
  const jump=page.locator('#sg-cur > .sg-bar').getByRole('button',{name:'اختر برجك لعرض توقعاتك',exact:true});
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
  if(width===390) {
   await page.locator('#signs').evaluate(el=>el.scrollTo({top:0,behavior:'instant'}));
   await hero.waitFor({state:'visible'});
   await page.screenshot({path:'horoscope-ui-preview/390-top-overview.png'});
   await page.locator('#picker').screenshot({path:'horoscope-ui-preview/390-picker.png'});
  }
  const names=['توقعات يومك','توقعات الفترات','العبورات والزوايا','دورات الكواكب'];
  assert.equal(await page.locator('.sgday-tab-row [role=tab]:not([hidden])').count(),4);
  assert.equal(await page.locator('.sgday-tab-row').getByRole('tab',{name:'نبض اليوم',exact:true}).count(),0);
  for(let i=0;i<names.length;i++){
   const tab=page.locator('#panel .sgday-tab-row').getByRole('tab',{name:names[i],exact:true});
   if(i<2) await tab.click();
   else {
    await tab.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
    const position=()=>page.evaluate(()=>({
     top:document.querySelector('#panel .sgday-tab-row').getBoundingClientRect().top,
     offset:document.getElementById('signs').scrollTop,
     window:window.scrollY
    }));
    const before=await position();
    await tab.click();
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const after=await position();
    assert(before.offset>0 || before.window>0,JSON.stringify(before));
    assert(Math.abs(after.top-before.top)<2,JSON.stringify({before,after}));
   }
   await page.waitForFunction(name=>[...document.querySelectorAll('#panel .sgday-tab-row button')].some(x=>x.textContent.trim()===name&&x.getAttribute('aria-selected')==='true'),names[i]);
   const selectors=['#sg-day-cards [data-kind=daily]','#sg-editorial .sgday-card','#panel .sg-lrow','#panel .sg-lrow'];
   await page.locator(selectors[i]).first().waitFor({state:'visible',timeout:90000});
   assert.equal(await page.locator('.horo-tab-guide,.horo-guide-jump').count(),0);
   if(i===2){
    const grid=page.locator('#panel .sg-chips');
    const tiles=await grid.locator('.sg-chip').evaluateAll(els=>els.map(el=>{
     const r=el.getBoundingClientRect(), label=el.querySelector('b').textContent;
     return {label,x:r.x,y:r.y,width:r.width,right:r.right,overflow:el.scrollWidth>el.clientWidth+1};
    }));
    assert.deepEqual(tiles.map(x=>x.label),['الشمس','القمر','التراجع']);
    assert(tiles.every(x=>x.y===tiles[0].y && x.x>=0 && x.right<=width && !x.overflow));
    assert(tiles[0].x>tiles[1].x && tiles[1].x>tiles[2].x);
    if(width===390) await grid.screenshot({path:'horoscope-ui-preview/390-transit-summary.png'});
   }
   if(i>=2){
    if(i===3) await page.locator('#panel [data-sgper="far"]').click();
    const pairs=page.locator('#panel .sg-lrow .sg-pair:visible');
    if(await pairs.count()){
     const all=await pairs.evaluateAll(els=>els.map(el=>({
      background:getComputedStyle(el).backgroundColor,image:getComputedStyle(el).backgroundImage,
      disks:[...el.querySelectorAll('.sg-bd')].map(b=>[getComputedStyle(b).borderRadius,getComputedStyle(b).width,getComputedStyle(b).height])
     })));
     assert(all.every(x=>x.background==='rgba(0, 0, 0, 0)'&&x.image==='none'&&x.disks.length===2&&x.disks.every(([radius,w,h])=>radius==='50%'&&w==='32px'&&h==='32px')));
     if(width===390&&i===3) await pairs.first().locator('xpath=..').screenshot({path:'horoscope-ui-preview/390-clean-pair.png'});
    }
    if(i===3) await page.locator('#panel [data-sgper="near"]').click();
   }
   assert.equal(await page.locator('#panel .pv-list').count(),0);
   const foot=page.locator('#panel .horo-link-cards');
   assert(await foot.isVisible());
   assert.deepEqual(await foot.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),['/zodiac-traits/','/live-sky/','/natal-chart/']);
   assert.equal(await foot.locator('.horo-link-action').count(),3);
   await page.waitForFunction(()=>{
    const links=[...document.querySelectorAll('#panel .horo-link-cards a')];
    return links.length===3 && links.every((el,k)=>el.getBoundingClientRect().height>0 && (!k || el.getBoundingClientRect().top > links[k-1].getBoundingClientRect().bottom));
   },null,{timeout:10000});
   if(i===1){
    assert.equal(await page.locator('#sg-editorial .sgday-card').count(),3);
    assert.equal(await page.locator('#panel .sgday-events:visible,#panel .sg-trbox:visible,#panel .sg-lper:visible').count(),0);
    if(width===390) await page.locator('#panel').screenshot({path:'horoscope-ui-preview/390-periods-guide.png'});
   }
   if(i===3){
    assert.match(await page.locator(selectors[i]).first().textContent(),/القمر/);
    if(width===390) await foot.screenshot({path:'horoscope-ui-preview/390-related-glass.png'});
   }

   if(i===0){
    const rail='#sg-day-cards > #sgday-home-rail';
    assert.equal(await page.locator('#sgday-home-rail').count(),1);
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
    await featured.and(page.locator(':focus')).waitFor({state:'attached',timeout:5000});
    // A background reading refresh after the sheet closes must not discard
    // keyboard focus by detaching and reattaching the native card rail.
    await page.evaluate(()=>window.__aqSignsRerender?.());
    await featured.and(page.locator(':focus')).waitFor({state:'attached',timeout:5000});

   }
   const metrics=await page.evaluate(()=>{const tabs=[...document.querySelectorAll('#panel .sgday-tab-row button:not([hidden])')],wrap=document.querySelector('#signs>.wrap').getBoundingClientRect();return {viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,wrapLeft:wrap.left,wrapRight:wrap.right,tabRows:new Set(tabs.map(x=>Math.round(x.getBoundingClientRect().top))).size,tabMin:Math.min(...tabs.map(x=>x.getBoundingClientRect().height)),bar:getComputedStyle(document.querySelector('#panel .sgday-tab-row')).backgroundColor,active:getComputedStyle(document.querySelector('#panel .sgday-tab-row button[aria-selected=true]')).backgroundImage}});
   assert(metrics.wrapLeft>=-2&&metrics.wrapRight<=width+2,JSON.stringify(metrics));
   assert(metrics.tabMin>=44,JSON.stringify(metrics));
   assert.equal(metrics.scrollWidth,width,JSON.stringify(metrics));
   assert.equal(metrics.tabRows,1,JSON.stringify(metrics));
   assert.equal(metrics.bar,'rgb(244, 235, 220)',JSON.stringify(metrics));
   assert.match(metrics.active,/linear-gradient.*132, 34, 69/,JSON.stringify(metrics));
   console.log(width,names[i],JSON.stringify(metrics));
   await page.screenshot({path:`horoscope-ui-preview/${width}-${i}.png`});
   if(i<4){
    const card=page.locator(selectors[i]).first();
    assert.match(await card.textContent(),i===0?/عرض تفاصيل يومك/:/عرض التفاصيل/);
    await card.click();
    if(i===0){
     const dialog=page.locator('.aq-hrs-sheet[open]');
     await dialog.waitFor({timeout:30000});
     assert.equal(await dialog.locator('#aq-hrs-heading').textContent(),'توقعات برج العقرب');
     assert(await dialog.getByRole('heading',{name:'نبض يومك',exact:true}).isVisible());
     assert.equal(await dialog.getByRole('heading',{name:'سؤال اليوم',exact:true}).count(),1);
     assert.equal(await dialog.locator('.dfx-facts').count(),0);
     const cards=await domainText();
     assert(cards.length>=10);
     if(homeDaily) assert.deepEqual(cards,homeDaily);
     const colors=await dialog.locator('.aq-hrs-area').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).getPropertyValue('--glass').trim()));
     assert(new Set(colors).size>=3);
     assert(await dialog.locator('.aq-hrs-area[data-area="career"] .aq-hrs-score').isVisible());
     assert.deepEqual(await dialog.locator('.aq-hrs-scroll > :first-child').evaluate(el=>[el.tagName,el.className]),['P','aq-hrs-lead']);
     assert(await dialog.locator('.aq-hrs-deeper').evaluate(el=>el.nextElementSibling.classList.contains('aq-hrs-section-title')));
     const more=dialog.locator('.aq-hrs-area[data-area="career"] .aq-hrs-expand');
     await more.click();
     assert.equal(await more.getAttribute('aria-expanded'),'true');
     assert(await more.evaluate(el=>!el.previousElementSibling.hidden && el.previousElementSibling.getBoundingClientRect().bottom<=el.getBoundingClientRect().top));
     if(width===390) await dialog.screenshot({path:'horoscope-ui-preview/390-score-glass.png'});
     const date=await dialog.locator('.aq-hrs-date').textContent();
     await dialog.locator('.aq-hrs-next').click();
     assert.equal(await dialog.locator('#aq-hrs-heading').textContent(),'توقعات برج القوس');
     assert.equal(await dialog.locator('.aq-hrs-date').textContent(),date);
     await dialog.locator('.aq-hrs-foot-close').click();
     await dialog.waitFor({state:'hidden'});
     await card.and(page.locator(':focus')).waitFor({state:'attached',timeout:5000});
     continue;
    }
    await page.locator("#sgs-sheet [role=dialog]").waitFor({state:"visible",timeout:30000});
    assert.equal(await page.locator('#sgs-sheet .horo-sheet-icon').count(),1);
    assert.equal(await page.locator('#sgs-sheet .aqm-sheet-x').isVisible(),false);
    const dialog=page.locator('#sgs-sheet [role=dialog]');
    assert.equal(await dialog.getAttribute('aria-labelledby'),'horo-active-reading');
    assert(await dialog.locator('.aqm-foot-close').isVisible());
    if(i===1){
     const links=page.locator('#sg-editorial .sgday-card');
     assert.equal(await links.count(),3);
     assert.equal(await page.locator('#sg-editorial [data-sgf-copy]').evaluate(el=>getComputedStyle(el).borderTopWidth),'0px');
     assert.equal(await page.locator('#sgday-home-rail').count(),0);
     const labels=['الأسبوع','الشهر','السنة'];
     for(const [pos,key] of ['week','month','year'].entries()){
      assert.match(await links.nth(pos).getAttribute('href'),new RegExp('/'+key+'/$'));
      assert.equal(await dialog.locator('h3').textContent(),'توقعات '+labels[pos]);
      if(pos===0){
       assert.equal(await links.nth(pos).locator('.sgday-title').textContent(),'توقعات الأسبوع');
       assert.match(await links.nth(pos).locator('.sgday-meta').textContent(),/الأسبوع · من .+ إلى .+ \d{4}/);
      }
      const original=await page.evaluate(async k=>{
       const html=await (await fetch('/signs/scorpio/'+k+'/')).text();
       return [...new DOMParser().parseFromString(html,'text/html').querySelectorAll('#np-card .np-flow p')].map(x=>x.textContent);
      },key);
      assert(original.length>5);
      assert.deepEqual(await dialog.locator('.swp-fold p').allTextContents(),original);
      if(pos<2) await dialog.locator('[data-sgn]').click();
     }
    }
    assert.equal(await dialog.locator('.aqm-sheet-foot').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(248, 239, 217)');

    const prose=page.locator('#sgs-sheet .swp-fold p').first();
    assert(Number(await prose.evaluate(el=>getComputedStyle(el).fontWeight))>=650);
    const fold=page.locator('#sgs-sheet details > summary').first();
    if(await fold.isVisible()){
      const isScore = await fold.evaluate(x=>x.classList.contains('horo-extra-summary'));
      if(isScore){
        assert(await fold.getByText('عرض التفاصيل',{exact:true}).isVisible());
        assert(await fold.locator('.horo-extra-preview').isVisible());
        assert.equal(await fold.evaluate(x=>getComputedStyle(x,'::after').display),'none');
      }else{
        assert.equal(await fold.evaluate(x=>getComputedStyle(x,'::after').inlineSize),'30px');
      }
      await fold.click();
      assert(await fold.evaluate(x=>x.parentElement.open));
      if(isScore){
        assert(await fold.getByText('إخفاء التفاصيل',{exact:true}).isVisible());
        assert(await fold.locator('xpath=..').locator('p').first().isVisible());
      }
    }
    await page.screenshot({path:`horoscope-ui-preview/${width}-modal-${i}.png`});
    const close=page.locator("#sgs-sheet .aqm-foot-close");
    await close.click();
    await page.locator("#sgs-sheet [role=dialog]").waitFor({state:"hidden",timeout:30000});
   }
  }
  // Guests reading forecasts must not fetch hidden article/matrix data.
  assert.deepEqual(offRouteRequests,[], 'forecast tabs should not request unrelated catalogs');
  if(width===390){
   const catalog=page.waitForRequest(req=>new URL(req.url()).pathname.endsWith('/featured-content.json'),{timeout:30000});
   await page.locator('[data-aqh-search]').evaluate(btn=>btn.click());
   await catalog;
   await page.locator('#aqh-q').waitFor({state:'visible',timeout:30000});
  }
  await page.close();
 }
 const navigation=await browser.newPage({viewport:{width:390,height:844}});
 try{
  await navigation.goto('http://127.0.0.1:8765/daily-horoscope/#chart',{waitUntil:'domcontentloaded'});
  await navigation.waitForURL(/\/natal-chart\/(?:#.*)?$/,{timeout:30000});
  assert.equal(new URL(navigation.url()).pathname,'/natal-chart/');
 }finally{await navigation.close();}
} finally{await browser.close()}
