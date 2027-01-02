const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const E=require('../assets/js/aqeeq-identity-engine.js');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
const groups='#lpresult [data-aq-life-inline] > .aqm-acc-item[data-aq-life-key]';
const panel='#lpresult .aq-lpi-chronology';
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 for(const width of [320,390,1280]){
  const context=await browser.newContext({viewport:{width,height:900},isMobile:width<600,hasTouch:width<600,locale:'ar-EG',serviceWorkers:'block'}),p=await context.newPage(),errors=[],writes=[];
  p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(r.method()!=='GET')writes.push(r.url())});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
  await p.goto(base+'/life-path/',{waitUntil:'load',timeout:60000});const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
  const group=p.locator('#lpresult [data-aq-life-group="date:cycles"]');
  async function fill(dob,name=''){const [y,m,d]=dob.split('-').map(Number),pick=p.locator('#lp-date + .aq-ds');await pick.waitFor({state:'visible'});await pick.locator('.aq-ds-y').selectOption(String(y));await pick.locator('.aq-ds-m').selectOption(String(m));await pick.locator('.aq-ds-d').selectOption(String(d));await p.locator('#lp-name').fill(name);const t=Date.now();await p.locator('#lpform button[type=submit]').first().click();await p.locator('#lpresult[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});await p.locator(panel).waitFor({state:'attached',timeout:30000});assert.equal(await p.locator(groups).count(),14);assert.equal(await p.locator(panel).count(),1);assert.equal(await p.locator(panel).isVisible(),false);await group.locator('.aqm-acc-header').click();await p.locator(panel).waitFor({state:'visible'});console.log('TIMELINE_READY_MS',width,dob,Date.now()-t)}
  async function select(dob,date,age,activeStart,latin){const q=p.locator(panel);const t=Date.now();await q.locator('#aq-lpi-timeline-asof').fill(date);await q.locator('[data-lpi-timeline-apply]').click();await p.locator(panel+'[data-timeline-date="'+date+'"]').waitFor({state:'visible',timeout:12000});
   const b=E.analyze({birthDate:dob,asOf:date,...(latin?{birthName:latin}: {})}),profile=b.birth;
   assert.equal(profile.age,age);const active=q.locator('[aria-current="step"]');assert.equal(await active.count(),1);assert.equal(await active.getAttribute('data-start-age'),String(activeStart));
   assert.equal(await active.getAttribute('data-pinnacle'),String(profile.pinnacles.find(x=>age>=x.period.startAge&&(x.period.endAgeExclusive===null||age<x.period.endAgeExclusive)).value));
   assert.equal(await active.getAttribute('data-challenge'),String(profile.challenges.find(x=>age>=x.period.startAge&&(x.period.endAgeExclusive===null||age<x.period.endAgeExclusive)).value));
   assert.equal(await active.getAttribute('data-period-cycle'),String(profile.periodCycles.find(x=>x.isCurrent).value));
   assert.deepEqual(await q.locator('[data-timeline-personal] .aq-lpi-tile b').allTextContents(),['year','month','day'].map(k=>String(profile.personalCycles[k].value)));
   if(latin)assert((await q.locator('[data-timeline-name]').textContent()).includes('رقم الجوهر '+b.timing.essence.value));else assert((await q.locator('[data-timeline-name]').innerText()).includes('تهجئة اسم الميلاد اللاتينية'));
   assert.equal(await p.locator(groups).count(),14);assert.equal(await p.locator(panel).count(),1);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   console.log('TIMELINE_DATE_MS',width,date,Date.now()-t)
  }
  await fill('2001-08-24','JOHN SMITH');
  const bands=p.locator(panel+' .aq-lpi-timeline-band');
  assert.deepEqual(await bands.evaluateAll(a=>a.map(x=>[x.dataset.startAge,x.dataset.endExclusive,x.dataset.startDate,x.dataset.endDate])),[['0','28','2001-08-24','2029-08-24'],['28','37','2029-08-24','2038-08-24'],['37','46','2038-08-24','2047-08-24'],['46','55','2047-08-24','2056-08-24'],['55','','2056-08-24','']]);
  await select('2001-08-24','2029-08-23',27,0,'JOHN SMITH');await select('2001-08-24','2029-08-24',28,28,'JOHN SMITH');await select('2001-08-24','2038-08-24',37,37,'JOHN SMITH');await select('2001-08-24','2047-08-24',46,46,'JOHN SMITH');await select('2001-08-24','2056-08-24',55,55,'JOHN SMITH');
  if(width===390){fs.mkdirSync(path.join(root,'artifacts/life-path-timeline'),{recursive:true});await p.locator(panel).screenshot({path:path.join(root,'artifacts/life-path-timeline/mobile.png')})}
  await p.locator(panel+' [data-lpi-timeline-today]').click();await p.waitForFunction(()=>{const d=new Date(),s=[String(d.getFullYear()),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');return document.querySelector('.aq-lpi-chronology')?.dataset.timelineDate===s});
  await p.locator('[data-aqrb="lpresult"] [data-aqrb-action="new"]:visible').click();await p.locator('#lpform').waitFor({state:'visible'});
  await fill('2001-01-07','اسم عربي');assert.equal(await bands.first().getAttribute('data-end-exclusive'),'34');await select('2001-01-07','2035-01-06',33,0);await select('2001-01-07','2035-01-07',34,34);
  await p.locator('[data-aqrb="lpresult"] [data-aqrb-action="new"]:visible').click();await p.locator('#lpform').waitFor({state:'visible'});
  await fill('2000-02-29');assert.equal(await bands.first().getAttribute('data-end-date'),'2030-02-28');await select('2000-02-29','2030-02-27',29,0);await select('2000-02-29','2030-02-28',30,30);
  assert.deepEqual(errors,[]);assert(writes.every(u=>u==='https://trcveoewbxqzhhvzawxy.supabase.co/functions/v1/astro-content'),'unexpected new write endpoint: '+writes.join(','));console.log('PASS chronology',width,'14 families, life-path 8, master 11, leap birthday, date, 3 cycles, optional name, reset, no overflow/errors');await context.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
