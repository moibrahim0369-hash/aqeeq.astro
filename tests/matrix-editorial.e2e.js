/* Private editorial payloads are deliberately not present in the repository.
 * Test the native UI with a synthetic protected-content response instead. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.BASE||'http://127.0.0.1:8816';
const sample=(position,number,preview=false)=>({schemaVersion:1,mode:'individual',position,number,version:'test-only',preview,blocks:[{k:'h2',t:'عنوان تجريبي للموضع '+position},{k:'p',t:'هذه بيانات اختبار مصطنعة للتحقق من العرض فقط.'}],reflection_question:'سؤال تجريبي؟'});
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{});
 try {
 for(const [width,preview] of [[320,true],[390,false],[1366,false]]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG'});
  await ctx.route('**/*',async r=>{
   const url=r.request().url();
   if(url.includes('/functions/v1/astro-content')&&r.request().method()==='POST'){
    const b=r.request().postDataJSON();const files={};
    for(const path of b?.paths||[]){
     const m=/^matrix\/editorial\/individual\/(core|personal)-(\d+)\.json$/.exec(path);
     if(m)files[path]=preview?{locked:true,hook:sample(m[1],Number(m[2]),true)}:sample(m[1],Number(m[2]));
    }
    return r.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({locked:preview,files})});
   }
   const m=/\/assets\/data\/matrix\/editorial\/individual\/(core|personal)-(\d+)\.json/.exec(url);
   if(m&&url.startsWith(base))return r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(sample(m[1],Number(m[2]),preview))});
   return url.startsWith(base)||/^(blob|data):/.test(url)?r.continue():r.abort();
  });
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'/destiny-matrix/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1000);
  const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
  async function calc(day,month,year){
   await p.locator('#m-name').fill('اختبار');
   const pick=p.locator('#m-date').locator('xpath=..').locator('select');
   await pick.nth(0).selectOption(String(day));await pick.nth(1).selectOption(String(month));await pick.nth(2).selectOption(String(year));
   await p.locator('#mform button[type=submit]').click();
   await p.locator('#mresult[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});
  }
  await calc(6,5,1999);
  async function check(position='core'){
   const key=position==='core'?'core':'personal_A';
   const id=position==='core'?'center':'personal';
   const n=await p.locator('#mresult svg.aqm-svg [data-position='+key+']').getAttribute('data-arcana');
   const section=p.locator('#aqm-sec-'+id);await section.locator('.aqm-acc-header').click();
   const unit=section.locator('.aqm-editorial-unit');await unit.waitFor({state:'visible',timeout:20000});
   assert.ok((await unit.locator('.aqm-slot-title').textContent()).includes('الأركانا '+n));
   assert.equal(await unit.locator('.aqm-g-h1').textContent(),'عنوان تجريبي للموضع '+position);
   assert.equal(await section.locator('.aqm-content-grid').isVisible(),false,'legacy grid must be hidden');
   assert.equal(await unit.locator('.aqm-reflection').count(),preview?0:1);
   await section.locator('[data-aq-matrix-close]').click();assert.equal(await unit.isVisible(),false);
   return n;
  }
  const old=await check();const oldPersonal=await check('personal');
  await p.locator('[data-aq-workspace-tab=expert]').click();
  await p.locator('#mresult svg.aqm-svg [data-position=core]').evaluate(n=>n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));
  assert.equal(await p.locator('[data-aq-workspace-tab=read]').getAttribute('aria-selected'),'true');
  await p.locator('#aqm-sec-center .aqm-editorial-unit').waitFor({state:'visible'});
  assert.equal(await p.locator('#aqm-sec-center .aqm-content-grid').isVisible(),false);
  await p.locator('#aqm-sec-center [data-aq-matrix-close]').click();
  await p.locator('[data-aq-workspace-tab=expert]').click();
  await p.locator('#mresult svg.aqm-svg [data-position=personal_A]').evaluate(n=>n.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true})));
  assert.equal(await p.locator('[data-aq-workspace-tab=read]').getAttribute('aria-selected'),'true');
  await p.locator('#aqm-sec-personal .aqm-editorial-unit').waitFor({state:'visible'});
  assert.equal(await p.locator('#aqm-sec-personal .aqm-g-h1').textContent(),'عنوان تجريبي للموضع personal');
  await p.locator('#aqm-sec-personal [data-aq-matrix-close]').click();
  await p.locator('[data-aqrb-action=new]:visible').click();await calc(8,7,1994);
  const updated=await check();assert.notEqual(old,updated);const updatedPersonal=await check('personal');assert.notEqual(oldPersonal,updatedPersonal);
  assert.deepEqual(errors,[]);console.log('PASS editorial center and personal',width,preview?'guest preview':'full',old,updated);
  await ctx.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
