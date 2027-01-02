import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright');
const base=process.env.AQ_RESULT_TEST_ORIGIN||'http://127.0.0.1:8765';
const browser=await chromium.launch({headless:true});
const all=[2,3,4,7,9,10,12,16,20,24,27,30,40,45,60,5,6,8,11];
const actual=async (page,selector)=>await page.locator(selector).evaluate(svg=>Object.fromEntries([...svg.querySelectorAll('.vc-body[data-planet]')].map(p=>[p.dataset.planet,[Number(p.closest('.vc-house').dataset.sign),Number(p.closest('.vc-house').dataset.house)]])));
const expected=async(page,n)=>page.evaluate(n=>{
 const m=AqVedicChart.build(AqVedic.last.ch,n);
 return Object.fromEntries([['lagna',[m.lagna,1]],...m.items.map(x=>[x.key,[x.sign,x.house+1]])]);
},n);
async function calculate(page,route,{unknown=false,date='1996-06-14'}={}){
 const formId='eam-form',outId='eam-result';
 await page.goto(base+'/'+route+'/',{waitUntil:'domcontentloaded',timeout:40000});
 await page.locator('#'+formId).waitFor({state:'visible',timeout:30000});
 await page.waitForFunction(id=>{const b=document.querySelector('#'+id+' button[type=submit]');return !!b&&!b.disabled&&!!window.AqVedicChart;},formId,{timeout:30000});
  await page.evaluate(({id,unknown,date})=>{
   const form=document.getElementById(id),dispatch=(n)=>{n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));};
   const set=(n,v)=>{if(n){n.value=v;dispatch(n);}};
   for(const n of form.querySelectorAll('input[id*="name"],input[id$="-n"],input[id$="-n1"],input[id$="-n2"]'))set(n,'اختبار');
   for(const n of form.querySelectorAll('input[type=date]'))set(n,date);
   for(const n of form.querySelectorAll('input[type=time]'))set(n,'10:15');
   for(const n of form.querySelectorAll('input[type=checkbox][id*="unknown"],input[type=checkbox][id*="notime"]')){n.checked=unknown;dispatch(n);}
   for(const n of form.querySelectorAll('select')){
    let desired=n.matches('.aq-ds-y,.aq-dsx-y')?date.split('-')[0]:n.matches('.aq-ds-m,.aq-dsx-m')?String(+date.split('-')[1]):n.matches('.aq-ds-d,.aq-dsx-d')?String(+date.split('-')[2]):null;
    if(/gender/.test(n.id))desired=/2|second|female|\-b/.test(n.id)?'female':'male';
    if(desired&&[...n.options].some(o=>o.value===desired))set(n,desired);
   }
   for(const n of form.querySelectorAll('select[id$="-city"]')){
    const options=[...n.options],choice=options.find(o=>/القاهرة|Cairo/i.test(o.textContent))||options.find(o=>o.value&&o.value!=='manual');
    if(choice)set(n,choice.value);
    else if(options.some(o=>o.value==='manual')){set(n,'manual');const pre=n.id.slice(0,-5);set(document.getElementById(pre+'-lat'),'30.04');set(document.getElementById(pre+'-lon'),'31.23');set(document.getElementById(pre+'-off'),'2');}
   }
   for(const n of form.querySelectorAll('select[id$="-tz"]'))if([...n.options].some(o=>o.value==='2'))set(n,'2');
   // A custom time picker can replace the original input's type or clear
   // it when its unknown checkbox/city controls change. Populate the original
   // field after those dependent controls, and sync any hour/minute selects.
   for(const n of form.querySelectorAll('select')){
    const hint=(n.id+' '+n.className+' '+(n.getAttribute('aria-label')||'')).toLowerCase();
    let desired=/minute|دقيقة|aq-ts-m/.test(hint)?'15':/hour|ساعة|aq-ts-h/.test(hint)?'10':/period|am-pm|صباح|مساء/.test(hint)?'am':null;
    if(desired){const option=[...n.options].find(o=>o.value===desired||o.value===desired.padStart(2,'0')||o.textContent.trim()===desired);if(option)set(n,option.value);}
   }
   for(const n of form.querySelectorAll('input[id$="-time"],input[type=time]'))if(!n.disabled){n.value='10:15';dispatch(n);if(n.value!=='10:15')n.value='10:15';}
   // Exercise the actual native event path with values in the original controls;
   // no synthetic result markup and no call to a private calculation API.
   const submit=form.querySelector('button[type=submit]');
   const ids=[...form.querySelectorAll('input,select')].map(n=>[n.id,n.value]).filter(x=>x[0]);
   return ids;
  },{id:formId,unknown,date});
  // The unified place atlas now requires an actual listed city selection.
  // Use the public chooser just as a visitor would rather than setting the hidden select.
  {
   const form=page.locator('#'+formId);
   for(const summary of await form.locator('details.cp-more:not([open]) summary').all())if(await summary.isVisible())await summary.click();
   const cityIds=await form.locator('select[id$="-city"]').evaluateAll(nodes=>nodes.map(n=>n.id));
   if(!cityIds.length)throw Error('Missing birth place selector for '+route);
   for(const id of cityIds){
    const q=form.locator('[data-aq-city-id="'+id+'"]');
    await q.waitFor({state:'attached',timeout:15000});
    await q.evaluate(n=>{for(let p=n.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
    await q.waitFor({state:'visible',timeout:15000});
    await q.locator('input').fill('+20');
    await q.getByRole('button',{name:/مصر/}).first().click();
    await q.locator('input').fill('Fayoum');
    await q.getByRole('button',{name:/الفيوم/}).first().click();
    if(!await form.locator('#'+id).inputValue())throw Error('Place selection did not persist: '+id);
   }
  }
  await page.locator('#'+formId).evaluate(f=>f.requestSubmit(f.querySelector('button[type=submit]')));

 await page.locator('#'+outId+':not([hidden])').waitFor({state:'visible',timeout:25000});
 await page.waitForFunction(()=>!!window.AqVedic?.last&&document.getElementById('eam-result')?.classList.contains('vh-ready'),{},{timeout:25000});
 assert.equal(await page.evaluate(()=>!!AqVedic.last.ch.known),!unknown);
}
async function d1(page,route,opts={}){
 await calculate(page,route,opts);
 const root=page.locator('#eam-result .vh-d1-stage');
 await root.waitFor({state:'visible'});
 const section=root.locator('.aq-d1-vargas');
 assert.equal(await section.count(),1);
 const main=root.locator(':scope > .vc-card svg.vc-svg');
 const mainSignature=await actual(page,'#eam-result .vh-d1-stage > .vc-card svg.vc-svg');
 assert.deepEqual(await section.locator('details[data-division]').evaluateAll(xs=>xs.map(x=>Number(x.dataset.division))),all);
 assert.equal(await section.locator('details[data-division][open]').count(),0);
 assert.equal(await section.locator('svg').count(),0);
 const originalUrl=page.url();
 const signatures={};
 const divisions=opts.unknown?[2,9,60]:(opts.subset||all);
 for(const n of divisions){
  const card=section.locator('[data-division="'+n+'"]');
  if(n===2) { await card.locator('summary').focus(); await page.keyboard.press('Enter'); }
  else await card.locator('summary').click();
  await card.locator('.aq-d1-varga-body').waitFor({state:'visible',timeout:5000});
  if(opts.unknown){
   await card.locator('.aq-d1-varga-slot .aq-d1-varga-limit').waitFor({state:'visible'});
   assert.equal(await card.locator('svg,.vn-reading').count(),0);
  }else{
   const chart=card.locator('svg.vc-svg');
   await chart.waitFor({state:'visible',timeout:10000});
   const selector='#eam-result .aq-d1-vargas [data-division="'+n+'"] svg.vc-svg';
   signatures[n]=await actual(page,selector);
   assert.deepEqual(signatures[n],await expected(page,n),'Engine equivalence D'+n);
   assert.equal(await chart.locator('.vc-house').count(),12);
   const rect=await chart.boundingBox();assert.ok(rect.width<=page.viewportSize().width&&rect.height>100,'Chart viewport D'+n);
   assert.equal(await card.locator('.vc-positions').count(),1);
   const narrative=card.locator('.vn-reading');
   await narrative.locator('.vn-head').waitFor({state:'visible',timeout:18000});
   if([27,30,40,45,60].includes(n)){
    assert.ok(await narrative.locator('.vn-precision-accept').isDisabled());
    assert.equal(await narrative.locator('.vn-house').count(),0,'Fine chart reading must wait for stability');
   }else{
    assert.ok(await narrative.locator('.vn-house').count()>0,'Existing readings missing D'+n);
   }
   if(n===9){
    await card.locator('button[data-s="s"]').click();
    await card.locator('svg.vc-south').waitFor({state:'visible'});
    assert.deepEqual(await actual(page,selector),signatures[n]);
    await card.locator('button[data-s="n"]').click();
    await card.locator('svg.vc-north').waitFor({state:'visible'});
   }
  }
  assert.equal(page.url(),originalUrl,'Accordion caused navigation');
  assert.equal(await page.locator('.vh-sheet:not([hidden])').count(),0,'Unexpected sheet');
  await card.locator('.aq-d1-varga-close').click();
  await card.locator('.aq-d1-varga-body').waitFor({state:'hidden'});
 }
 assert.deepEqual(await actual(page,'#eam-result .vh-d1-stage > .vc-card svg.vc-svg'),mainSignature,'D1 unchanged');
 assert.ok(await main.isVisible());
 assert.equal(await section.locator('details[data-division][open]').count(),0);
 // D1 chart style redrawing must not remove or duplicate its sibling accordion region.
 await root.locator(':scope > .vc-card button[data-s="s"]').click();
 assert.equal(await root.locator('.aq-d1-vargas').count(),1);
 assert.equal(await section.locator('details[data-division]').count(),19);
 await root.locator(':scope > .vc-card button[data-s="n"]').click();
 // Check the actual visible result, including cards previously hidden by the legacy summary.
 const select=async id=>root.locator('.aq-v-nav button[data-view="'+id+'"]').click();
 assert.equal(await root.locator('.aq-v-nav button').count(),4);
 await select('periods');
 assert.equal(await root.locator('.aq-v-track time:visible').count(),6);
 if(!opts.unknown){
  await root.locator('.aq-v-sade > summary').click();
  await root.locator('.aq-v-sade .vh-sade-now').first().waitFor({state:'visible',timeout:30000});
  assert.ok(await root.locator('.aq-v-sade .aq-v-fold').count()>=2);
 }
 await select('patterns');
 const mars=root.locator('.aq-v-patterns .dq-it').first();
 await mars.locator('summary').click();
 await mars.locator('.dq-b').waitFor({state:'visible'});
 assert.match(await mars.innerText(),/المريخ/);
 await select('vargas');
 await root.locator('[data-jump="9"]').click();
 await section.locator('[data-division="9"][open]').waitFor({state:'visible'});
 await select('birth');
 assert.equal(page.url(),originalUrl);
 assert.deepEqual(await actual(page,'#eam-result .vh-d1-stage > .vc-card svg.vc-svg'),mainSignature);
 console.log('PASS',route,opts.unknown?'unknown time':divisions.length+' divisions',page.viewportSize().width);
 return signatures;
}
// Every dedicated numbered Varga plus the two reference charts uses the
// same intentional flat result wrapper. Check all actual route entry points.
const standaloneRoutes=[
 [2,'vedic-d2-hora'],[3,'vedic-d3-drekkana'],[4,'vedic-d4-chaturthamsha'],
 [5,'vedic-d5-panchamsha'],[6,'vedic-d6-shashthamsha'],[7,'vedic-d7-saptamsha'],
 [8,'vedic-d8-ashtamsha'],[9,'vedic-d9-navamsa'],[10,'vedic-d10-dashamsha'],
 [11,'vedic-d11-ekadashamsha'],[12,'vedic-d12-dvadashamsha'],[16,'vedic-d16-shodashamsha'],
 [20,'vedic-d20-vimshamsha'],[24,'vedic-d24-siddhamsha'],[27,'vedic-d27-bhamsha'],
 [30,'vedic-d30-trimshamsha'],[40,'vedic-d40-khavedamsha'],[45,'vedic-d45-akshavedamsha'],
 [60,'vedic-d60-shashtiamsha'],['moon','vedic-moon-chart'],['sun','vedic-sun-chart']
];
async function independent(page,n,route,primary,options={}){
 await calculate(page,route,options);
 const selector='#eam-result details[data-vh-g="c:'+n+'"].vc-detail-flat svg.vc-svg';
 const panel=page.locator('#eam-result details[data-vh-g="c:'+n+'"].vc-detail-flat');
 const chart=page.locator(selector);
 await chart.waitFor({state:'visible',timeout:20000});
 assert.equal(await panel.evaluate(p=>p.open),true,'Flat result wrapper must stay open');
 assert.equal(await panel.evaluate(p=>p.closest('#eam-result').dataset.vh),'c:'+n,'Correct standalone chart selected');
 const signature=await actual(page,selector);
 assert.deepEqual(signature,await expected(page,n),'Independent chart vs existing engine '+n);
 assert.equal(await chart.locator('.vc-house').count(),12);
 const rect=await chart.boundingBox();
 assert.ok(rect&&rect.width<=page.viewportSize().width&&rect.height>100,'Visible responsive chart '+n);
 if(primary&&typeof n==='number')assert.deepEqual(signature,primary[n],'Independent/D1 result parity D'+n);
 assert.equal(await page.locator('.aq-d1-vargas').count(),0,'Standalone must remain standalone');
 const narrative=panel.locator('.vn-reading');
 await narrative.locator('.vn-head').waitFor({state:'visible',timeout:20000});
 if(options.unknown && typeof n==='number'){
  await narrative.locator('.vn-limit').waitFor({state:'visible'});
  assert.equal(await narrative.locator('.vn-house').count(),0,'Unknown time must not create personal house readings');
 }else if([27,30,40,45,60].includes(n)){
  assert.ok(await narrative.locator('.vn-precision-accept').isDisabled(),'Sensitive reading must wait for a timing margin');
  assert.equal(await narrative.locator('.vn-house').count(),0);
 }else{
  assert.ok(await narrative.locator('.vn-house').count()>0,'Original house reading persists');
 }
 // Actual position disclosure still opens/closes, while its parent chart stays open.
 if([2,9,10,60,'moon','sun'].includes(n)){
  const positions=panel.locator('.vc-positions');
  const summary=positions.locator('summary');
  const wasOpen=await positions.evaluate(e=>e.open);
  if(!wasOpen)await summary.click();
  await positions.locator('.vc-rows').waitFor({state:'visible'});
  assert.equal(await positions.locator('.vc-r').count(),9);
  await summary.click();
  await positions.locator('.vc-rows').waitFor({state:'hidden'});
  assert.equal(await panel.evaluate(e=>e.open),true,'Nested close must not hide flat chart');
  // Both original geometries retain the calculated placements.
  const url=page.url();
  await panel.locator('button[data-s="s"]').click();
  await panel.locator('svg.vc-south').waitFor({state:'visible'});
  assert.deepEqual(await actual(page,selector),signature);
  await panel.locator('button[data-s="n"]').click();
  await panel.locator('svg.vc-north').waitFor({state:'visible'});
  assert.deepEqual(await actual(page,selector),signature);
  assert.equal(page.url(),url);
 }
 console.log('PASS standalone visible and exact',route,options.unknown?'unknown time':page.viewportSize().width);
}
try{
 const mobile=await browser.newPage({viewport:{width:390,height:844},locale:'ar-EG'});
 const primary=await d1(mobile,'vedic-chart');
 await mobile.close();
 let cursor=0;
 async function mobileWorker(){
  for(;;){
   const item=standaloneRoutes[cursor++];if(!item)return;
   const other=await browser.newPage({viewport:{width:390,height:844},locale:'ar-EG'});
   try{await independent(other,item[0],item[1],primary);}
   finally{await other.close();}
  }
 }
 // Isolated browser contexts ensure independent fresh route data and storage.
 await Promise.all([mobileWorker(),mobileWorker(),mobileWorker()]);
 const desktop=await browser.newPage({viewport:{width:1280,height:900},locale:'ar-EG'});
 await d1(desktop,'vedic-d1-rashi',{date:'1995-12-25',subset:[2,9,10,60]});
 await desktop.close();
 const desktopStandalone=await browser.newPage({viewport:{width:1280,height:900},locale:'ar-EG'});
 await independent(desktopStandalone,10,'vedic-d10-dashamsha',null,{date:'1995-12-25'});
 await desktopStandalone.close();
 const unknown=await browser.newPage({viewport:{width:320,height:780},locale:'ar-EG'});
 await d1(unknown,'vedic-chart',{unknown:true});
 await unknown.close();
 const unknownStandalone=await browser.newPage({viewport:{width:320,height:780},locale:'ar-EG'});
 await independent(unknownStandalone,60,'vedic-d60-shashtiamsha',null,{unknown:true});
 await unknownStandalone.close();
}finally{await browser.close()}
