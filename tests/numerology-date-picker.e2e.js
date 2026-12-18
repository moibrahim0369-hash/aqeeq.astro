// Local Chromium regression for the real shared date selector component.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  let errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.setContent('<style>form{margin-top:100px;padding:12px}.aq-ds,.aq-dsx{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}select{min-height:44px;width:100%}.aq-ds-src,.aq-dsx-src{position:absolute;width:1px;height:1px;opacity:0}</style><form id="mform"><input id="m-date" type="date" required><button>go</button></form><form id="lpform"><input id="lp-date" type="date" required></form><form id="mxc-form"><input id="mxc-d1" type="date"><input id="mxc-d2" type="date"></form><form id="mxk-form"><input id="mxk-d" type="date"></form>');
  await page.evaluate(()=>{window.timerCount=0;let orig=window.setInterval;window.setInterval=(...a)=>{window.timerCount++;return orig(...a)};});
  let js=path.join(__dirname,'../assets/js/date-selects.js');
  await page.addScriptTag({path:js});await page.addScriptTag({path:js});
  await page.addStyleTag({path:path.join(__dirname,'../assets/css/numerology-focus-stability.css')});
  assert.equal(await page.locator('.aq-ds').count(),5);
  assert.equal(await page.evaluate(()=>window.timerCount),1);
  const wrap=page.locator('#m-date + .aq-ds');
  await wrap.locator('.aq-ds-y').selectOption('2000');await wrap.locator('.aq-ds-m').selectOption('2');
  await wrap.locator('.aq-ds-d').selectOption('29');
  assert.equal(await page.locator('#m-date').inputValue(),'2000-02-29');
  await wrap.locator('.aq-ds-y').selectOption('1900');
  assert.equal(await page.locator('#m-date').inputValue(),'');
  assert.equal(await wrap.locator('.aq-ds-d').inputValue(),'');
  assert.equal(await wrap.locator('option[value="29"]').first().isDisabled(),true);
  await wrap.locator('.aq-ds-d').selectOption('28');
  assert.equal(await page.locator('#m-date').inputValue(),'1900-02-28');
  await page.locator('#lp-date').evaluate(x=>{x.value='1999-09-25';x.dispatchEvent(new Event('input',{bubbles:true}))});
  assert.equal(await page.locator('#lp-date + .aq-ds .aq-ds-d').inputValue(),'25');
  await page.locator('#mxc-d1').evaluate(x=>x.value='2002-09-09');
  await page.waitForTimeout(600);
  assert.equal(await page.locator('#mxc-d1 + .aq-ds .aq-ds-y').inputValue(),'2002');
  const before=await page.locator('#mform').boundingBox();
  await wrap.locator('.aq-ds-d').focus();
  assert.equal(await page.evaluate(()=>document.activeElement.className),'aq-ds-d');
  const after=await page.locator('#mform').boundingBox();
  assert.deepEqual(before,after);
  assert.equal(await wrap.locator('.aq-ds-d').evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
  await page.evaluate(()=>{const i=document.createElement('input');i.type='date';i.id='mc-date';document.body.append(i)});
  await page.waitForSelector('#mc-date + .aq-dsx');
  assert.equal(await page.evaluate(()=>window.timerCount),1);
  assert.deepEqual(errors,[]);
  console.log('PASS numerology date picker: leap-year, no silent clamp, autofill, one sync timer, focus geometry, dynamic fields');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
