
const { chromium } = require(process.argv[2]);
const fs=require('node:fs');
const assert=require('node:assert/strict');
const mode=process.env.VARIANT;
const w=Number(process.env.WIDTH);
const waitForHashMs=50000;
(async()=>{
 const out={variant:mode, viewport:w};
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 try {
  const context=await browser.newContext({viewport:{width:w,height:852},
    isMobile:w<600, hasTouch:w<600, locale:'ar-EG',timezoneId:'Africa/Cairo'});
  await context.route('**/*',async r=>{if(new URL(r.request().url()).hostname==='127.0.0.1')await r.continue();else await r.abort();});
  const page=await context.newPage();
  page.setDefaultTimeout(18000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.name));
  const start='http://127.0.0.1:17994/natal-chart/?lab='+mode+'&dfxdate=2026-12-13#chart';
  await page.goto(start,{waitUntil:'domcontentloaded',timeout:45000});
  const chart=page.locator('#chart');
  const c=chart.locator('#cform input[aria-label="ابحث عن مدينة الميلاد"]');
  try {
   await c.fill('الإسكندرية');
   const option=page.getByRole('option',{name:/الإسكندرية.*مصر/});
   await option.click();
   out.city=await c.inputValue();
   assert.equal(out.city,'الإسكندرية');
   for(const [key,label] of [['اليوم','١٢'],['الشهر','مايو'],['السنة','١٩٩٢']]){
     await chart.locator('#cform select[aria-label="'+key+'"]').first().selectOption({label});
   }
   await chart.locator('#f-unknown').check();
   await chart.getByRole('button',{name:'احسب خريطتك',exact:true}).click();
   const result=chart.locator('#result');
   await result.waitFor({state:'visible',timeout:23000});
   const wheel=result.locator('.nd-root:not(.pd-root) svg.nd-wheel');
   await wheel.waitFor({state:'visible',timeout:20000});
   const draft=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('aq-report-draft')));
   out.coords=[draft.birthData.lat,draft.birthData.lon];
   assert.ok(Math.abs(out.coords[0]-31.2)<0.2&&Math.abs(out.coords[1]-29.9)<0.2,'calculated Alexandria coordinates');
   assert.equal(draft.birthData.known,false);
   assert.equal(draft.birthData.placeName,'الإسكندرية');
   out.bodyLongitudes=draft.chartData.bodies.map(x=>[x.key,x.lon]);
   assert.ok(out.bodyLongitudes.length>=10&&out.bodyLongitudes.every(x=>Number.isFinite(x[1])));
   out.planets=await wheel.locator('.nd-pl').count();
   out.wheelHasSize=await wheel.evaluate(x=>x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0);
   assert.ok(out.planets>=8&&out.wheelHasSize,'active wheel renders computed planets');
   out.afterResultFocus=await page.evaluate(()=>document.activeElement?.tagName||'');
   out.wheelFingerprint=await wheel.locator('.nd-pl').evaluateAll(nodes=>nodes.map(n=>({transform:n.getAttribute('transform'),text:n.textContent.trim(),positions:[...n.querySelectorAll('circle,text,line')].map(el=>['x','y','cx','cy','x1','y1','x2','y2','transform'].map(a=>el.getAttribute(a)))})));
   assert.ok(new Set(out.wheelFingerprint.map(n=>JSON.stringify([n.transform,n.positions]))).size>=8,'computed planet placements are distinct');
   assert.ok(await chart.locator('#f-unknown').isChecked(),'unknown birth time stayed selected');
   assert.ok(!(await chart.locator('#cform').isVisible()),'input form hides after result');
   out.cityToWheel=true;
  } catch (e) { out.cityToWheel=false;out.cityFailure=e.message.slice(0,300); }
  try {
   await page.waitForFunction(t=>performance.now()>=t,waitForHashMs,{timeout:75000,polling:250});
   const before=await page.evaluate(()=>({origin:performance.timeOrigin,now:performance.now(),home:!!document.querySelector('#dfx'),transit:!!document.querySelector('#nowtr'),hash:location.hash,clientWidth:document.documentElement.clientWidth}));
   out.beforeHome=before;
   assert.equal(before.hash,'#chart');
   if(mode!=='base'){assert.equal(before.home,false);assert.equal(before.transit,false);}
   await page.evaluate(()=>{location.hash='#home';});
   const home=page.locator('#home');
   await home.waitFor({state:'visible',timeout:14000});
   await home.locator('#dfx .dfx-daily').first().waitFor({state:'visible',timeout:16000});
   out.forecasts=true;
   await home.locator('#nowtr .nt-card').first().waitFor({state:'visible',timeout:14000});
   out.transit=true;
   const after=await page.evaluate(()=>({origin:performance.timeOrigin,hash:location.hash,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}));
   assert.equal(after.origin,before.origin,'same document');
   assert.equal(after.hash,'#home');
   out.sameDocument=true;
   out.homeViewportOverflow=after.overflow;
  } catch (e) {out.homeFailure=e.message.slice(0,380);}
  out.errorTypes=[...new Set(errors)];
 } catch(e) {out.fatal=e.message.slice(0,350);}
 finally{await browser.close();}
 out.passed=out.cityToWheel===true&&out.forecasts===true&&out.transit===true&&out.sameDocument===true&&out.homeViewportOverflow<=0&&out.errorTypes?.length===0;
 fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 console.log(JSON.stringify({...out,wheelFingerprint:out.wheelFingerprint?.length}));
 if((mode!=='gate'&&!out.passed)||!out.cityToWheel||out.fatal)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1);});
