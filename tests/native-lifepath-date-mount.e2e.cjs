'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const source=fs.readFileSync(path.join(__dirname,'../assets/js/native-lifepath-date-selects.js'),'utf8');
const shared=fs.readFileSync(path.join(__dirname,'../assets/js/date-selects.js'),'utf8');
const html='<main><section class="sec" id="lifepath"><form id="lpform"><input id="lp-date" type="date" required></form></section><section class="sec" id="chart"><form id="cform"><input id="f-date" type="date" required><input id="f-time" type="time"></form></section><section class="sec" id="matrix-compat"><form><input id="mxc-d1" type="date"><input id="mxc-d2" type="date"></form></section></main>';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:390,height:844}});let errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.route('https://fixture.invalid/**',r=>r.fulfill({contentType:'text/html',body:html}));
 async function open(path){await page.goto('https://fixture.invalid'+path);await page.evaluate(()=>{window.AqNativeRoute={hash:'#lifepath'};window.timerCount=0;let orig=window.setInterval;window.setInterval=(...a)=>{window.timerCount++;return orig(...a)}});await page.addScriptTag({content:source});await page.addScriptTag({content:shared});await page.addScriptTag({content:shared});}
 await open('/life-path/#lifepath');assert.equal(await page.locator('.aq-ds').count(),1);assert.equal(await page.locator('input').count(),5);assert.equal(await page.evaluate(()=>window.timerCount),1);
 const wrap=page.locator('#lp-date + .aq-ds');await wrap.locator('.aq-ds-y').selectOption('2000');await wrap.locator('.aq-ds-m').selectOption('2');await wrap.locator('.aq-ds-d').selectOption('29');assert.equal(await page.locator('#lp-date').inputValue(),'2000-02-29');await wrap.locator('.aq-ds-y').selectOption('1900');assert.equal(await page.locator('#lp-date').inputValue(),'');assert.equal(await wrap.locator('.aq-ds-d').inputValue(),'');
 // Preserve a value silently set by existing profile/legacy logic while its
 // hidden picker is not mounted. The original source consumes it on restore.
 await page.locator('#f-date').evaluate(e=>e.value='1992-11-18');await page.locator('#f-time').evaluate(e=>e.value='10:15');await page.evaluate(()=>location.hash='#chart');await page.waitForSelector('#f-date + .aq-ds');assert.equal(await page.locator('#f-date + .aq-ds .aq-ds-y').inputValue(),'1992');assert.equal(await page.locator('#f-time + .aq-dsx .aq-dsx-mi').inputValue(),'15');assert.equal(await page.locator('#mxc-d1 + .aq-ds').count(),1);assert.equal(await page.evaluate(()=>window.timerCount),1);
 await page.goBack();await page.waitForTimeout(100);assert.equal(await page.locator('#f-date + .aq-ds').count(),1);assert.equal(await page.locator('#lp-date + .aq-ds').count(),1);assert.equal(await page.locator('#f-date').inputValue(),'1992-11-18');
 for(const path of ['/life-path/?legacy=1#lifepath','/life-path/#chart','/life-path/?print=1#lifepath']){await open(path);assert.equal(await page.locator('#f-date + .aq-ds').count(),1,path);assert.equal(await page.locator('#mxc-d1 + .aq-ds').count(),1,path);assert.equal(await page.evaluate(()=>window.timerCount),1,path)}
 assert.deepEqual(errors,[]);console.log('PASS route-local date picker: active only, exact original leap validation, hidden value restoration, Back, legacy/print/direct, one timer');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
