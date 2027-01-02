const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{chromium}=require('playwright');
const P=require('../pinnacles_challenges.js'),L=require('../assets/js/aqeeq-lifepath-core.js');
const base='http://127.0.0.1:8765',root=path.resolve(__dirname,'..');
const old=fs.readFileSync(process.env.LP_EDITORIAL_BASELINE,'utf8');
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const clean=s=>String(s).replace(/\s+/g,' ').trim();
const selectors='#lpresult [data-aq-life-inline] > .aqm-acc-item[data-aq-life-key]';
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
 const results=[];
 for(const [kind,width] of [['baseline',390],['candidate',390],['candidate',1280]]){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG',serviceWorkers:'block'});
 const p=await context.newPage(),errors=[],requests=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();requests.push(u.pathname);
 if(kind==='baseline'&&u.pathname==='/assets/js/life-path-editorial.js')return r.fulfill({body:old,contentType:'application/javascript'});
 let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
 await p.goto(base+'/life-path/',{waitUntil:'load',timeout:60000});const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
 async function fill(d,m,y,name){const pick=p.locator('#lp-date + .aq-ds');await pick.waitFor({state:'visible'});await pick.locator('.aq-ds-y').selectOption(String(y));await pick.locator('.aq-ds-m').selectOption(String(m));await pick.locator('.aq-ds-d').selectOption(String(d));await p.locator('#lp-name').fill(name);}
 async function run(n){await p.locator('#lpform button[type=submit]').first().click();await p.locator('#lpresult[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});await p.locator(selectors).first().waitFor({state:'visible',timeout:30000});
 if(kind==='candidate')await p.locator('#lpresult [data-aq-life-group="main"]').waitFor({state:'visible',timeout:15000});
 assert.equal(await p.locator('#lpresult .numbadge').first().evaluate(n=>AqLifeEditorialPlan.num(n.textContent)),n);}
 async function native(){return p.evaluate(()=>{const o=document.getElementById('lpresult');return {number:AqLifeEditorialPlan.num(o.querySelector('.numbadge').textContent),stages:['.lpj-card:not(.ch)','.lpj-card.ch'].map(sel=>[...o.querySelectorAll('#lpj-pc '+sel+' .lpj-row')].map(r=>({n:AqLifeEditorialPlan.num(r.querySelector('.v').textContent),period:r.querySelector('.tx > span').textContent,status:r.dataset.status}))),tree:o.querySelector('.lptree-root svg.lpt-svg')?.outerHTML||null};});}
 await fill(24,8,2001,'اختبار محلي');await run(8);
 await p.locator('#lpresult .lptree-root svg.lpt-svg').waitFor({state:'visible'});
 const nativeResult=await native(),expected=P.calculatePinnaclesChallenges(24,8,2001,8);
 assert.deepEqual(nativeResult.stages[0].map(x=>x.n),expected.pinnacles.map(x=>x.value));
 assert.deepEqual(nativeResult.stages[1].map(x=>x.n),expected.challenges.map(x=>x.value));
 const cards=p.locator(selectors),count=await cards.count(),titles=await cards.locator('.aqm-acc-title').allTextContents();
 if(kind==='candidate'){assert.equal(await p.locator('#lpresult [data-aq-life-group="main"]').count(),1);assert.equal(await p.locator('#lpresult [data-aq-life-group^="pinnacle:"]').count(),4);assert.equal(await p.locator('#lpresult [data-aq-life-group^="challenge:"]').count(),4);assert.equal(count,14,titles.join('|'));assert.equal(await p.locator('#lpresult [data-aq-life-group^="date:"]').count(),4);assert.equal(await p.locator('#lpresult [data-aq-life-next]').count(),13);assert.equal(await p.locator('#lpresult [data-aq-life-key="t:stages"]').count(),0);assert.equal(await p.locator('#lpresult [data-aq-life-key^="d:"]').count(),0);}
 // All readings start closed; no eager entry-shard reads just to build the menu.
 assert.equal(await p.locator(selectors+'.open').count(),0);
 assert.ok(!requests.some(x=>x.startsWith('/assets/data/life-path-editorial/v1/individual/')),'readings loaded before opening');
 const points=new Set(),per=[];
 for(let i=0;i<count;i++){
  let c=cards.nth(i),title=titles[i];await c.locator('.aqm-acc-header').click();
  const w=c.locator('.aq-life-public-content[aria-busy=false]');await w.waitFor({state:'visible',timeout:30000});
  let prev='',stable=Date.now(),deadline=Date.now()+12000,arr=[];
  while(Date.now()-stable<800){assert(Date.now()<deadline,'did not settle '+title);arr=(await w.locator('.aq-life-reading-block p:not(.aq-life-reading-label),.aq-life-reading-block li').allTextContents()).map(clean).filter(Boolean);const next=JSON.stringify(arr);if(next!==prev){prev=next;stable=Date.now()}await p.waitForTimeout(100);}
  const key=await c.getAttribute('data-aq-life-group');
  if(kind==='candidate'&&['date:cycles','date:grid'].includes(key)){
   // These native families now host the already-authored supplementary
   // library instead of inventing an extra editorial record. Check actual prose.
   await c.locator('.aq-lpi .aq-identity-reading').waitFor({state:'visible',timeout:20000});
   assert.ok((await c.locator('.aq-lpi .aq-identity-reading p').count())>0,title+' no identity reading');
   assert.equal(arr.length,0,title+' must not duplicate native reading');
  }else{
   assert.ok(await w.locator('.aq-life-reading-block').count()>0,title+' no reading');
   assert.ok(arr.length>0,title+' no paragraphs');
  }
  for(const a of arr)points.add(a);
  if(key?.startsWith('pinnacle:')||key?.startsWith('challenge:')){
   assert.equal(await w.locator('.aq-life-reading-block').count(),1);
   const [k,j]=key.split(':'),r=nativeResult.stages[k==='pinnacle'?0:1][Number(j)];
   assert.equal(await w.locator('.aq-life-reading-number').textContent(),String(r.n));
   assert.ok(clean(await c.locator('.aqm-acc-subtitle').textContent()).includes(clean(r.period)),title+' missing actual period');
   assert.ok((await w.locator('.aq-life-reading-notice').first().textContent()).includes('رقم '+nativeResult.stages[k==='pinnacle'?1:0][Number(j)].n),title+' missing counterpart');
  }else if(key==='main')assert.ok(await w.locator('.aq-life-reading-block').count()>=12);
  else if(kind==='candidate'&&key==='date:basic'){
   assert.equal(await w.locator('.aq-life-reading-block').count(),1);assert.match(await w.innerText(),/يوم الميلاد/);
   await c.locator('[data-lpi-section="attitude"] .aq-identity-reading').waitFor({state:'visible'});
  }else if(kind==='candidate'&&key==='date:personal'){
   assert.equal(await w.locator('.aq-life-reading-block').count(),3);
   for(const word of ['السنة الشخصية','الشهر الشخصي','اليوم الشخصي'])assert.ok((await w.locator('.aq-life-reading-label').allTextContents()).some(t=>t.includes(word)),word);
  }else if(kind==='candidate'&&(await c.getAttribute('data-aq-life-key'))==='t:name'){
   assert.ok((await w.locator('.aq-life-reading-label').allTextContents()).some(t=>t.includes('رقم النضج')),'original maturity now belongs to name');
  }
  per.push({title,n:arr.length,blocks:await w.locator('.aq-life-reading-block').count()});
  await c.locator('[data-aq-matrix-close]').click();await c.locator('.aqm-acc-body').waitFor({state:'hidden'});
 }
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 const sorted=[...points].sort(),summary={kind,width,count,per,unique:sorted.length,sha:sha(sorted),nativeResult};
 console.log('LP_GROUP_RESULT '+JSON.stringify({...summary,nativeResult:{...nativeResult,tree:sha(nativeResult.tree)}}));results.push({summary,sorted});
 if(kind==='candidate'){
  const main=cards.first(),nextName=cards.nth(1);
  await main.locator('.aqm-acc-header').click();
  await main.locator('[data-aq-life-next]').click();
  await main.locator('.aqm-acc-body').waitFor({state:'hidden'});
  await nextName.locator('.aqm-acc-body').waitFor({state:'visible'});
  await nextName.locator('[data-aq-matrix-close]').click();
  await p.locator('[data-aqrb="lpresult"] [data-aqrb-action="new"]:visible').click();await p.locator('#lpform').waitFor({state:'visible'});assert.ok(!await p.locator('#lpresult').isVisible());
  await fill(14,5,1990,'');await run(L.lifePath(14,5,1990));assert.equal(await p.locator(selectors).count(),14);
  const name=p.locator('#lpresult [data-aq-life-key="t:name"]');await name.locator('.aqm-acc-header').click();const w=name.locator('.aq-life-public-content[aria-busy=false]');await w.waitFor({state:'visible'});assert.match(await w.innerText(),/أضف اسمك/);await name.locator('[data-aq-matrix-close]').click();
  assert.deepEqual(errors,[]);
 }
 await context.close();
 }
 for(const x of results.slice(1)){const lost=results[0].sorted.filter(v=>!x.sorted.includes(v)),added=x.sorted.filter(v=>!results[0].sorted.includes(v));console.log('LP_GROUP_PARITY '+JSON.stringify({width:x.summary.width,lost:lost.map(v=>({len:v.length,first:v.slice(0,90)})),added:added.map(v=>({len:v.length,first:v.slice(0,90)}))}));assert.deepEqual(lost,[],'original paragraphs must remain');assert.deepEqual(added,[],'grouping must not invent or duplicate readings');assert.deepEqual(x.summary.nativeResult.stages,results[0].summary.nativeResult.stages);assert.equal(x.summary.nativeResult.number,results[0].summary.nativeResult.number);assert.ok(x.summary.nativeResult.tree && results[0].summary.nativeResult.tree);assert.equal(x.summary.nativeResult.tree,results[0].summary.nativeResult.tree,'original botanical SVG tree must match exactly');}
 console.log('PASS grouped Life Path exact original paragraph union, numeric tiers, 390/1280, close/reset and no-name');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
