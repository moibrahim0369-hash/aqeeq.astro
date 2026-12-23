/* BASE=http://127.0.0.1:8816 node tests/matrix-workspace.e2e.js */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.BASE||'http://127.0.0.1:8816';
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{});
 try {
 for(const width of [320,390,1366]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG'});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'/destiny-matrix/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1000);
  const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
  await p.locator('#m-name').fill('اختبار');
  const pick=p.locator('#m-date').locator('xpath=..').locator('select');
  await pick.nth(0).selectOption('6');await pick.nth(1).selectOption('5');await pick.nth(2).selectOption('1999');
  await p.locator('#mform button[type=submit]').click();
  await p.locator('#mresult[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});
  const row=p.locator('#mresult [data-aq-workspace-tabs]');assert.equal(await row.locator('[role=tab]').count(),6);
  async function tab(k){
   await row.locator('[data-aq-workspace-tab='+k+']').click();
   const panel=p.locator('[data-aq-workspace-panel='+k+']');
   assert.equal(await panel.isVisible(),true);assert.equal(await p.locator('#mresult [data-aq-workspace-panel]:visible').count(),1);
   await p.waitForTimeout(150);
   const selected=row.locator('[data-aq-workspace-active]');assert.equal(await selected.count(),1);
   assert.equal(await selected.getAttribute('data-aq-workspace-tab'),k);
   assert.equal(await selected.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(112, 38, 63)');
   assert.equal(await row.locator('[aria-selected=true]').count(),1);
   assert.equal(await row.locator('[aria-selected=true]').getAttribute('data-aq-workspace-tab'),k);
   return panel;
  }
  assert.equal(await row.locator('[data-aq-workspace-tab=quiz]').count(),0);
  for(const k of ['chak','lines','fc','read'])await tab(k);
  // Simulate the legacy scroll observer selecting the wrong anchor.
  await row.evaluate(n=>{for(const t of n.querySelectorAll('.aqm-tab')){t.classList.remove('is-active');t.setAttribute('aria-selected','false')}n.querySelector('[data-aq-workspace-tab=chak]').classList.add('is-active');n.querySelector('[data-aq-workspace-tab=chak]').setAttribute('aria-selected','true')});
  await p.waitForTimeout(100);assert.equal(await row.locator('[aria-selected=true]').getAttribute('data-aq-workspace-tab'),'read');
  const code=await tab('code');
  const actual=await p.evaluate(()=>{
   const seen=new Set(),m={};
   for(const n of document.querySelectorAll('#mresult svg.aqm-svg [data-position][data-arcana]')){
    if(seen.has(n.dataset.position))continue;seen.add(n.dataset.position);m[n.dataset.arcana]=(m[n.dataset.arcana]||0)+1;
   }
   return Object.values(m).filter(v=>v>1).sort((a,b)=>b-a);
  });
  const repeated=await code.locator('details summary small').allTextContents();
  assert.deepEqual(repeated.map(x=>x==='موضعان'?2:Number(x.split(' ')[0])),actual);
  const exp=await tab('expert'),templates=exp.locator('.aqmx-template');
  assert.equal(await templates.count(),12);
  await templates.first().locator('summary').click();
  const inputs=templates.first().locator('input[type=checkbox]');await inputs.first().waitFor();
  assert.equal(await inputs.count(),15);await inputs.nth(2).uncheck();
  await templates.first().getByRole('button',{name:'معاينة هيكل التقرير'}).click();assert.equal(await templates.first().locator('.aqmx-draft li').count(),14);
  const tail=templates.nth(1);await tail.locator('summary').click();await tail.locator('input').waitFor();
  await tail.getByRole('button',{name:'معاينة هيكل التقرير'}).click();assert.equal(await tail.locator('.aqmx-draft li').count(),1);
  // A cue/scroll target stays below the actual sticky site navigation.
  await p.locator('#mresult .aqm-cue').evaluate(n=>n.click());await p.waitForTimeout(150);
  const clearance=await p.evaluate(()=>document.querySelector('[data-aq-workspace-tabs]').getBoundingClientRect().top-document.querySelector('body > header.aqh-header').getBoundingClientRect().bottom);
  assert.ok(clearance>=0,'tab bar behind header at '+width+': '+clearance);
  await tab('read');await p.locator('#aqm-sec-center .aqm-acc-header').click();assert.equal(await p.locator('#aqm-sec-center.open').count(),1);
  await p.locator('[data-aqrb-action=new]:visible').click();assert.equal(await p.locator('#mresult').isVisible(),false);assert.equal(await p.locator('#mform').isVisible(),true);
  assert.deepEqual(errors,[]);console.log('PASS matrix workspace',width);await ctx.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
