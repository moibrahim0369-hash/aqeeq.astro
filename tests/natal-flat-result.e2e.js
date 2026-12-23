const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const ascii=s=>String(s).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660));
const BASE=process.env.BASE||'http://127.0.0.1:8820';
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']}:{});try{
 for(const width of [320,390,1366]){
  const context=await b.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,acceptDownloads:true});
  await context.route('**/*',r=>r.request().url().startsWith(BASE)||/^(blob|data):/.test(r.request().url())?r.continue():r.abort());
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(BASE+'/natal-chart/',{waitUntil:'domcontentloaded'});await p.locator('#cform').waitFor({state:'visible'});await p.waitForTimeout(1000);
  const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
  async function calc(initial){
   if(initial)await p.evaluate(()=>{let f=document.querySelector('#cform');document.querySelector('#f-name').value='اختبار';let d=document.querySelector('#f-date'),t=document.querySelector('#f-time'),c=document.querySelector('#f-city');d.value='1992-05-12';t.value='20:45';document.querySelector('#f-unknown').checked=false;let opt=[...c.options].find(x=>x.textContent.includes('القاهرة')&&x.value);if(opt)c.value=opt.value;for(const [e,k]of [[d,'input'],[t,'input'],[c,'change']])e.dispatchEvent(new Event(k,{bubbles:true}));f.requestSubmit();f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))});
   else await p.evaluate(()=>{const f=document.querySelector('#cform');f.requestSubmit();f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))});
   await p.locator('#result').waitFor({state:'visible',timeout:30000});
   await p.locator('.aq-result-banner[data-aqrb=result] .aqrb-matrix-profile').waitFor({state:'visible',timeout:30000});
  }
  await calc(true);
  const banner=p.locator('.aq-result-banner[data-aqrb=result]'),profile=banner.locator('.aqrb-matrix-profile');
  assert.equal(await banner.locator('h2').textContent(),'خريطتك الفلكية');assert.equal(await profile.locator('.aqrb-matrix-row').count(),4);
  assert.match(await profile.innerText(),/اختبار/);assert.match(await profile.innerText(),/12-05-1992/);assert.match(await profile.innerText(),/20:45/);
  assert.equal(await profile.evaluate(e=>getComputedStyle(e).boxShadow),'none');
  const wheel=p.locator('#result .nd-wcard');assert.equal(await wheel.evaluate(e=>getComputedStyle(e).boxShadow),'none');
  assert.equal(await wheel.evaluate(e=>getComputedStyle(e).borderTopWidth),'0px');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'whole result fits');
  await p.locator('#result .nd-tabs button').filter({hasText:'البيوت'}).click();
  const house=p.locator('[data-nd-panel=houses] .nd-row').first();await house.waitFor({state:'visible'});
  assert.equal(await house.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 255)');
  assert.ok(await house.locator('.nr-row-degree').count());
  if(width===390){await wheel.screenshot({path:'../aq-natal-flat-wheel.png'});await house.screenshot({path:'../aq-natal-flat-house.png'})}
  await house.click();const inline=p.locator('#nr-inline-reading');await inline.waitFor({state:'visible'});assert.equal(await house.getAttribute('aria-expanded'),'true');
  assert.equal(await p.locator('.ndr-sheet:not([hidden])').count(),0);
  assert.ok((await inline.innerText()).includes('إغلاق التبويب'));
  if(width===390)await inline.screenshot({path:'../aq-natal-flat-reading.png'});
  await inline.getByRole('button',{name:'إغلاق التبويب'}).click();assert.equal(await inline.count(),0);
  await p.locator('#result .nd-tabs button').filter({hasText:'الكواكب'}).click();
  const planet=p.locator('[data-nd-panel=planets] .nd-row').first();await planet.click();await inline.waitFor({state:'visible'});assert.equal(await p.locator('.ndr-sheet:not([hidden])').count(),0);
  await inline.getByRole('button',{name:'إغلاق التبويب'}).click();
  if(width===390){await profile.screenshot({path:'../aq-natal-flat-profile.png'});const d=p.waitForEvent('download',{timeout:30000});await banner.locator('[data-aqrb-action=download]').click();const file=await d;assert.match(file.suggestedFilename(),/\.png$/i)}
  await banner.locator('[data-aqrb-action=edit]').click();await p.locator('#cform').waitFor({state:'visible'});assert.equal(await p.locator('#f-name').inputValue(),'اختبار');assert.ok(['1992-05-12','12/05/1992'].includes(ascii(await p.locator('#f-date').inputValue())));assert.ok(/20:45|08:45/.test(ascii(await p.locator('#f-time').inputValue())));
  await calc(false);await banner.locator('[data-aqrb-action=new]').click();await p.locator('#cform').waitFor({state:'visible'});assert.equal(await p.locator('#f-name').inputValue(),'');
  assert.deepEqual(errors,[]);console.log('PASS natal flat result, inline houses/planets and edit/reset',width);await context.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
