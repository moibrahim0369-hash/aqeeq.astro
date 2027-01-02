const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try{
 for(const [date,expected,width] of [['2029-08-23',0,390],['2029-08-24',1,390],['2038-08-24',2,1280],['2047-08-24',3,390]]){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG',timezoneId:'Africa/Cairo',serviceWorkers:'block'}),p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 await p.clock.setFixedTime(new Date(date+'T12:00:00+02:00'));
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
 await p.goto(base+'/life-path/',{waitUntil:'load',timeout:60000});
 const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
 const pick=p.locator('#lp-date + .aq-ds');await pick.waitFor({state:'visible'});
 await pick.locator('.aq-ds-y').selectOption('2001');await pick.locator('.aq-ds-m').selectOption('8');await pick.locator('.aq-ds-d').selectOption('24');
 await p.locator('#lpform button[type=submit]').first().click();await p.locator('#lpresult [data-aq-life-group="main"]').waitFor({state:'visible',timeout:30000});
 await p.waitForFunction(()=>document.querySelectorAll('#lpresult [data-aq-life-inline] > .aqm-acc-item').length===14);
 const result=await p.evaluate(()=>{const o=document.getElementById('lpresult');return {n:AqLifeEditorialPlan.num(o.querySelector('.numbadge').textContent),stages:['.lpj-card:not(.ch)','.lpj-card.ch'].map(sel=>[...o.querySelectorAll('#lpj-pc '+sel+' .lpj-row')].map(r=>({n:AqLifeEditorialPlan.num(r.querySelector('.v').textContent),period:r.querySelector('.tx > span').textContent,status:r.dataset.status}))) }});
 assert.equal(result.n,8);
 assert.deepEqual(result.stages.map(s=>s.map(x=>x.n)),[[5,9,5,11],[2,3,1,5]]);
 for(const s of result.stages){assert.equal(s.findIndex(x=>x.status==='current'),expected);assert.equal(s.filter(x=>x.status==='current').length,1);assert.deepEqual(s.map(x=>x.period),['من الميلاد حتى إتمام سن 28','من سن 28 إلى 36','من سن 37 إلى 45','من سن 46 فصاعدًا']);}
 for(const kind of ['pinnacle','challenge']){const c=p.locator('#lpresult [data-aq-life-group="'+kind+':'+expected+'"]');assert.ok(await c.count());assert.ok((await c.locator('.aqm-acc-subtitle').textContent()).includes(result.stages[0][expected].period));}
 await p.locator('#lpresult .lptree-root svg.lpt-svg').waitFor({state:'visible'});
 assert.deepEqual(await p.locator('#lpresult .lptree-root .lpt-p .lpt-lb').allTextContents(),['0–27','28–36','37–45','46+']);
 assert.deepEqual(await p.locator('#lpresult .lptree-root .lpt-c .lpt-lb').allTextContents(),['0–27','28–36','37–45','46+']);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS',date,'stage',expected+1,'width',width);await context.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
