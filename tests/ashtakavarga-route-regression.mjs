import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(new URL('.',import.meta.url).pathname,'..'),base='http://127.0.0.1:8765';
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');

const expected={known:'2ed70b2e787e069bdeee784071f15fd9bf4a62ec56f56f3ee6966d2c8cd32f8f',unknown:'f2a3f06f42ea7758921a7747b62abb59a1592cb7a8cbe9764dfc9726b720d9b8'};
const series=[390,1280],records=[];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [index,width] of series.entries()){
  const context=await browser.newContext({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390,locale:'ar-EG',timezoneId:'Africa/Cairo',deviceScaleFactor:1,serviceWorkers:'block'}),p=await context.newPage(),errors=[],blocked=[];
  p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{try{window.__aqLongTasks=[];new PerformanceObserver(ls=>{for(const e of ls.getEntries())window.__aqLongTasks.push(e.duration)}).observe({type:'longtask',buffered:true})}catch{}});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'){blocked.push(u.origin);return r.abort();}let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f});}catch{return r.fulfill({status:404,body:'fixture missing'});}});
  await p.goto(base+'/vedic-ashtakavarga/',{waitUntil:'load',timeout:60000});
  const form=p.locator('#eam-form'),pick=p.locator('#eam-b-date+.aq-ds'),time=p.locator('#eam-b-time+.aq-dsx'),btn=form.locator('button[type=submit]').first(),out=p.locator('#eam-result'),card=p.locator('#astro-maps .aq-result-banner[data-aqrb="eam-result"]'),panel=out.locator('.vav');
  await pick.waitFor({state:'visible',timeout:20000});await time.waitFor({state:'visible',timeout:20000});await p.waitForFunction(()=>!document.querySelector('#eam-form button[type=submit]').disabled);
  const startup=await p.evaluate(()=>({ms:performance.now(),load:performance.getEntriesByType('navigation')[0].loadEventEnd,dom:document.querySelectorAll('*').length,options:document.querySelectorAll('option').length,dates:document.querySelectorAll('.aq-ds:has(.aq-ds-y),.aq-dsx-date').length,time:document.querySelectorAll('.aq-dsx-time').length,forms:document.forms.length,longTasks:(window.__aqLongTasks||[]).reduce((a,b)=>a+b,0)}));
  assert.equal(startup.dates,2);assert.equal(startup.time,1);assert.ok(startup.forms>=20);
  const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
  async function fill(unknown,chooseCity){
   await form.locator('#eam-b-name').fill('اختبار');
   await pick.locator('.aq-ds-y').selectOption('1996');await pick.locator('.aq-ds-m').selectOption('6');await pick.locator('.aq-ds-d').selectOption('14');
   assert.equal(await p.locator('#eam-b-date').evaluate(el=>el.value),'1996-06-14');
   await form.locator('#eam-b-unknown').setChecked(unknown);
   if(!unknown){await time.locator('.aq-dsx-h').selectOption('10');await time.locator('.aq-dsx-mi').selectOption('15');await time.locator('.aq-dsx-ap').selectOption('am');
   assert.equal(await p.locator('#eam-b-time').evaluate(el=>el.value),'10:15');}
   if(chooseCity){
    const q=form.locator('[data-aq-city-id="eam-b-city"]');await q.waitFor({state:'attached',timeout:15000});await q.evaluate(n=>{for(let a=n.parentElement;a;a=a.parentElement)if(a.tagName==='DETAILS')a.open=true});await q.waitFor({state:'visible'});await q.locator('input').fill('+20');await q.getByRole('button',{name:/مصر/}).first().click();await q.locator('input').fill('Fayoum');await q.getByRole('button',{name:/الفيوم/}).first().click();
   }
   assert.ok(await form.locator('#eam-b-city').inputValue(),'missing real atlas selection');
  }
  async function snapshot(unknown){
   return p.evaluate(unknown=>{const o=document.querySelector('#eam-result'),v=o.querySelector('.vav'),b=document.querySelector('.aq-result-banner[data-aqrb="eam-result"]'),c=AqVedic.last.ch;const pane=v.closest('details');
   return {card:b.textContent,reading:pane.textContent,select:v.querySelector('select')?.value||null,markup:v.outerHTML,svg:[...pane.querySelectorAll('svg')].map(n=>n.outerHTML),native:{known:c.known,asc:c.asc,mc:c.mc,bodies:c.bodies},computed:unknown?null:AqAshtakavarga.calculate(c),head:pane.querySelector('summary')?.textContent||null};},unknown);
  }
  async function submit(key,unknown){
   const start=Date.now();await form.evaluate(f=>f.requestSubmit(f.querySelector('button[type=submit]')));await out.waitFor({state:'visible',timeout:30000});await card.waitFor({state:'visible',timeout:20000});await p.waitForFunction(()=>!!window.AqVedic?.last&&document.getElementById('eam-result')?.classList.contains('vh-ready'),null,{timeout:25000});await panel.waitFor({state:'attached',timeout:25000});
   assert.equal(await out.getAttribute('data-vh'),'ashtakavarga','canonical route did not open the requested result');
   const box=out.locator('details[data-vh-g="ashtakavarga"]');if(!(await box.evaluate(x=>x.open))&&await box.locator('summary').isVisible())await box.locator('summary').click();
   await panel.waitFor({state:'visible',timeout:25000});const ready=Date.now()-start;
   assert.equal(await p.evaluate(()=>!!AqVedic.last.ch.known),!unknown);assert.equal(await panel.count(),1);
   const snapshots=[];let first=0;
   if(unknown){assert.match(await panel.locator('.vad-warning').textContent(),/وقت ميلاد معلوم/);assert.equal(await panel.locator('select,table,.vad-signs').count(),0);snapshots.push(await snapshot(true));}
   else{
    const expected=await p.evaluate(()=>AqAshtakavarga.calculate(AqVedic.last.ch));assert.equal(expected.total,337);
    const selector=panel.locator('.vav-select');for(const [i,k] of ['sav','0','1','2','3','4','5','6'].entries()){
     const t=Date.now();await selector.selectOption(k);if(i===1)first=Date.now()-t;
     const val=await panel.locator('.vad-signs article b').allTextContents();assert.equal(val.length,12);assert.deepEqual(val.map(Number),i?expected.bav[i-1].values:expected.sav);
     const total=i?[48,49,39,54,56,52,39][i-1]:337;assert.equal(await panel.locator('.vad-total').textContent(),'المجموع: '+total);
     if(i){const rows=await panel.locator('tbody tr').evaluateAll(ns=>ns.map(n=>[...n.querySelectorAll('td')].map(t=>+t.textContent)));assert.equal(rows.length,9);assert.deepEqual(rows.slice(0,8),expected.bav[i-1].contributors);assert.deepEqual(rows[8],expected.bav[i-1].values);}
     snapshots.push(await snapshot(false));
    }
    await selector.selectOption('sav');assert.deepEqual(await snapshot(false),snapshots[0]);
   }
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   const digest=sha(snapshots),equal=digest===expected[key];assert.ok(equal,'Exact Ashtakavarga original digest mismatch: '+JSON.stringify({width,key,digest,expected:expected[key],fields:snapshots.map(s=>Object.fromEntries(Object.keys(s).map(k=>[k,sha(s[k])])))}));
   const record={key,digest,equal,ready,first,tables:snapshots.length,fieldHashes:snapshots.map(s=>Object.fromEntries(Object.keys(s).map(k=>[k,sha(s[k])])))};console.log('ASHTA_RESULT '+JSON.stringify({width,index,...record}));return record;
  }
  await fill(false,true);const known=await submit('known',false);
  await card.locator('[data-aqrb-action="edit"]').click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});assert.equal(await p.locator('#eam-b-date').evaluate(el=>el.value),'1996-06-14');
  await fill(true,false);const unknown=await submit('unknown',true);
  await card.locator('[data-aqrb-action="new"]').click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.waitForFunction(()=>!document.querySelector('#eam-b-date').value&&!document.querySelector('#eam-b-name').value);
  await fill(false,true);const again=await submit('known',false);
  assert.deepEqual(errors,[]);const summary={width,index,startup,known,unknown,again,blockedCount:blocked.length,errors};records.push(summary);console.log('ASHTA_SAMPLE '+JSON.stringify(summary));await context.close();
 }
 const exact=records.every(r=>r.known.equal&&r.unknown.equal&&r.again.equal);console.log('ASHTA_ROUTE_REGRESSION_PASS '+JSON.stringify({records,exact}));assert.ok(exact);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
