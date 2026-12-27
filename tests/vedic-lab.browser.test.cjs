'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright'),{spawn}=require('node:child_process'),path=require('node:path');
(async()=>{
 const root=path.resolve(__dirname,'..'),port=8794,base='http://127.0.0.1:'+port,server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:root,stdio:'ignore'});let browser;
 try{
  for(let i=0;i<50;i++){try{if((await fetch(base+'/vedic-lab/')).ok)break}catch{}await new Promise(r=>setTimeout(r,80))}
  browser=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  // An isolated one-city fixture exercises the exact production atlas parser and chooser.
  await page.route('**/assets/data/live-sky-places.v1.json',r=>r.fulfill({json:{countries:{EG:['مصر','Egypt','Cairo','20']},zones:['Africa/Cairo'],cities:[[360630,'Cairo','القاهرة','Cairo', 'EG',30.04,31.24,0,10000000,true]]}}));
  await page.goto(base+'/vedic-lab/');await page.locator('#diagram svg').waitFor();
  assert.match(await page.locator('#explore').innerText(),/البيت 6.*الدلو/);
  assert.match(await page.locator('#explore').innerText(),/زحل/);
  for(const layout of ['south','east','north']){await page.locator('[data-layout='+layout+']').click();assert.equal(await page.locator('#diagram [data-house]').count(),12);assert.match(await page.locator('#diagram [data-house="6"]').getAttribute('aria-label'),/الدلو/)}
  await page.locator('[data-explore=aspect]').click();assert.equal(await page.locator('#diagram .aspect').count(),3);for(const h of [3,8,12])assert.equal(await page.locator('#diagram [data-house="'+h+'"]').evaluate(e=>e.classList.contains('aspect')),true);
  await page.locator('#house-buttons [data-house="5"]').click();assert.match(await page.locator('#explore').innerText(),/الجدي/);
  await page.locator('#asc-sign').selectOption('6');assert.match(await page.locator('#chart-summary').innerText(),/الميزان/);await page.locator('#reset-example').click();
  await page.locator('#manual-editor summary').click();await page.locator('#ps-node').selectOption('0');await page.locator('#pd-node').fill('12');assert.match(await page.locator('#ketu-preview').innerText(),/الميزان/);
  await page.locator('#quiz [data-answer]').first().click();await page.locator('#next-question').click();assert.match(await page.locator('#quiz').innerText(),/سؤال 2/);
  await page.locator('[data-mode=real]').click();await page.locator('#birth-date').fill('2000-01-01');await page.locator('#birth-time').fill('12:00');
  await page.locator('#place-query').fill('القاهرة');await page.locator('#places button').first().click();await page.locator('#birth button[type=submit]').click();await page.locator('#chart-content').waitFor();
  assert.equal(await page.locator('#positions tr[data-key]').count(),9);assert.match(await page.locator('#birth-status').innerText(),/UTC 2000-01-01/);
  const a=await page.locator('#chart-summary').innerText();await page.locator('#division').selectOption('9');assert.match(await page.locator('#chart-desc').innerText(),/D9/);assert.equal(await page.locator('#positions tr[data-key]').count(),9);
  await page.locator('#division').selectOption('1');assert.equal(await page.locator('#chart-summary').innerText(),a);
  await page.locator('[data-explore=nak]').click();assert.match(await page.locator('#explore').innerText(),/القدم/);
  if(process.env.LAB_SCREENSHOT)await page.screenshot({path:process.env.LAB_SCREENSHOT,fullPage:true});
  for(const width of [320,390,1280]){await page.setViewportSize({width,height:900});const overflow=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,out:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.left<-1||r.right>innerWidth+1)&&!e.closest('.tablewrap')}).slice(0,12).map(e=>[e.tagName,e.id,String(e.className),Math.round(e.getBoundingClientRect().left),Math.round(e.getBoundingClientRect().right)])}));assert.ok(overflow.scroll<=width+1,'horizontal overflow at '+width+': '+JSON.stringify(overflow))}
  await page.locator('[data-mode=manual]').click();await page.locator('#copy-real').click();assert.equal(await page.locator('#positions tr[data-key]').count(),9);
  assert.deepEqual(errors,[]);console.log('PASS: browser modes, atlas fixture, live engine, D1/D9, three drawings, aspects, quiz, and responsive widths');
 }finally{if(browser)await browser.close();server.kill()}
})().catch(e=>{console.error(e);process.exit(1)});
