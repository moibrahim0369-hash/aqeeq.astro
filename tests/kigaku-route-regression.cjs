'use strict';
// Offline production-route verification against settled, byte-exact baseline
// from the balanced diagnostic cohort (PR 689, workflow 52668280218).
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const expected={known:'cae6faf70e3314225085f70e5d5400ef4414b09e888f87197a7e9706ef63a778',unknown:'3e80c67b6819b6ef894ca022de6389e2b2cc1743bb16e0cea8f8d044b90ce763'};
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
 const p=await context.newPage(),errors=[],blocked=[];p.on('pageerror',e=>errors.push(String(e)));
 // Fix the current year-board clock to the diagnostic date, not the birth date.
 // Freeze Date only: Playwright's clock replaces PerformanceNavigationTiming,
 // which makes real navigation entries unavailable to this startup check.
 await p.addInitScript(({now})=>{
   const NativeDate=Date;
   const fixed=new Proxy(NativeDate,{
     apply(){return new NativeDate(now).toString();},
     construct(target,args,newTarget){return Reflect.construct(target,args.length?args:[now],newTarget);},
     get(target,key,receiver){return key==='now'?()=>now:Reflect.get(target,key,receiver);}
   });
   window.Date=fixed;
 },{now:Date.parse('2026-12-30T03:12:00Z')});
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'){blocked.push(u.origin);return r.abort();}let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f});}catch{return r.fulfill({status:404,body:'fixture missing'});}});
 await p.goto(base+'/nine-star-ki/',{waitUntil:'load',timeout:60000});
 const d=p.locator('#kg-date + .aq-dsx-date'),tm=p.locator('#kg-time + .aq-dsx-time'),form=p.locator('#kg-form'),btn=form.locator('button[type=submit]'),out=p.locator('#kg-result');
 const edit=p.locator('#kigaku [data-aqrb="kg-result"] [data-aqrb-action="edit"]'),fresh=p.locator('#kigaku [data-aqrb="kg-result"] [data-aqrb-action="new"]');
 await d.waitFor({state:'visible',timeout:15000});await tm.waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#kg-tz')?.options.length>0);
 const startup=await p.evaluate(()=>({ms:performance.now(),load:performance.getEntriesByType('navigation')[0].loadEventEnd,dom:document.querySelectorAll('*').length,options:document.querySelectorAll('option').length,dates:document.querySelectorAll('.aq-ds:has(.aq-ds-y),.aq-dsx-date').length,time:document.querySelectorAll('.aq-dsx-time').length,forms:document.forms.length}));
 assert.ok(startup.dates<=2&&startup.time===1&&startup.dom<14000&&startup.options<4000);assert.equal(startup.forms,22);
 async function fillKnown(){await d.locator('.aq-dsx-y').selectOption('1994');await d.locator('.aq-dsx-m').selectOption('2');await d.locator('.aq-dsx-d').selectOption('4');await tm.locator('.aq-dsx-h').selectOption('8');await tm.locator('.aq-dsx-mi').selectOption('15');await tm.locator('.aq-dsx-ap').selectOption('am');await p.locator('#kg-tz').selectOption('9');await p.locator('#kg-name').fill('اختبار محلي');}
 async function snapshot(){return p.evaluate(()=>{const r=document.querySelector('#kg-result'),svg=r.querySelector('.aq-kg-chart');return {svg:svg.outerHTML,stars:[svg.dataset.kgPrincipal,svg.dataset.kgCharacter],readings:[...r.querySelectorAll('details.kg-reading')].map(d=>({id:d.id,text:d.textContent})),text:r.textContent};});}
 async function settled(){let prev=await snapshot(),key=JSON.stringify(prev),stableSince=Date.now(),deadline=Date.now()+12000;while(Date.now()<deadline){await p.waitForTimeout(150);const cur=await snapshot(),next=JSON.stringify(cur);if(next!==key){prev=cur;key=next;stableSince=Date.now();}if(Date.now()-stableSince>=1000)return prev;}throw Error('Kigaku result did not stabilize');}
 async function submit(unknown){const start=Date.now();await btn.click();await out.locator('.aq-kg-chart').waitFor({state:'visible',timeout:30000});if(unknown)await p.waitForFunction(()=>document.querySelector('#kg-reading-calculation')?.textContent.includes('لم تُدخل وقت الميلاد'));await p.waitForSelector('#kg-result #kg-reading-pair .kg-reading-body[data-aq-extra-editorial="1"]',{state:'attached',timeout:15000});const ready=Date.now()-start;await edit.waitFor({state:'visible',timeout:15000});const result=await settled();const key=unknown?'unknown':'known',digest=sha(result);console.log('KIGAKU_RESULT '+JSON.stringify({key,digest,stars:result.stars,readings:result.readings.length,ready}));assert.equal(digest,expected[key],key+' full settled text and SVG');assert.deepEqual(result.stars,unknown?['6','5']:['7','6']);assert.equal(result.readings.length,17);return result;}
 await fillKnown();
 assert.equal(await p.locator('#kg-date').evaluate(e=>e.value),'1994-02-04');
 assert.equal(await p.locator('#kg-time').evaluate(e=>e.value),'08:15');
 const known=await submit(false);
 const ts=Date.now();await p.locator('#kg-reading-principal > summary').click();await p.locator('#kg-reading-principal[open] .kg-reading-body').waitFor({state:'visible'});const first=Date.now()-ts;
 await p.locator('#kg-reading-principal [data-kg-close]').click();assert.equal(await p.locator('#kg-reading-principal').getAttribute('open'),null);
 await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});
 assert.equal(await p.locator('#kg-date').evaluate(e=>e.value),'1994-02-04');assert.equal(await p.locator('#kg-time').evaluate(e=>e.value),'08:15');assert.equal(await p.locator('#kg-tz').inputValue(),'9');
 await p.locator('#kg-notime').check();assert.equal(await p.locator('#kg-notime').isChecked(),true);const unknown=await submit(true);
 await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.locator('#kg-notime').uncheck();
 // Edit keeps the selected date/time and offset; re-entering same known time must be exact.
 await fillKnown();const recalculated=await submit(false);assert.deepEqual(recalculated,known);
 await fresh.waitFor({state:'visible'});await fresh.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.waitForFunction(()=>!document.querySelector('#kg-date').value&&!document.querySelector('#kg-time').value&&!document.querySelector('#kg-name').value);
 assert.equal(await p.locator('#kg-notime').isChecked(),false);assert.equal(await out.locator('.aq-kg-chart').count(),0);
 assert.deepEqual(errors,[]);
 console.log('KIGAKU_ROUTE_REGRESSION '+JSON.stringify({startup,first,knownDigest:sha(known),unknownDigest:sha(unknown),readings:17,errors,blockedCount:blocked.length}));
 await context.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
