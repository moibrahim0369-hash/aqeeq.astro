import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(new URL('.',import.meta.url).pathname,'..'),base='http://127.0.0.1:8765';
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const html=fs.readFileSync(path.join(root,'name-numerology/index.html'),'utf8');
assert.ok(html.includes('native-name-numerology-date-selects.js?v=sha256-3381e5c26d94c13b'));
const series=[390,1280];
// Recorded full byte digests from independent run 52881822625; subsequent run
// 52882667565 established that the unmodified legacy baseline itself produced
// both orders. Candidate must match the original tree-first baseline EXACTLY.
// No text sorting, filtering, markup normalization, or permissive comparison.
const expected={named:'989de597dec063d75b7e85eb0c85dba92a29285b13d9ff39e957f208070a8346',arabic:'c95fdacda3ff53a600f6924894c730e1f691628856a4969a6dd9239db42a902d'};
const records=[];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [index,width] of series.entries()){ const kind='candidate';
  const context=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG',timezoneId:'Africa/Cairo',deviceScaleFactor:1,serviceWorkers:'block'}),p=await context.newPage(),errors=[],blocked=[];
  p.on('pageerror',e=>errors.push(String(e)));
  // Advance a deterministic calendar clock while preserving native Performance and timers.
  await p.addInitScript(()=>{const Real=Date,offset=new Real('2026-12-31T11:00:00Z').getTime()-Real.now();window.Date=new Proxy(Real,{construct(t,a){return a.length?new Real(...a):new Real(Real.now()+offset)},apply(){return new Real(Real.now()+offset).toString()},get(t,k){if(k==='now')return ()=>Real.now()+offset;return Reflect.get(t,k)}});});
  await p.addInitScript(()=>{try{window.__aqLongTasks=[];new PerformanceObserver(ls=>{for(const e of ls.getEntries())window.__aqLongTasks.push(e.duration)}).observe({type:'longtask',buffered:true})}catch{}});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'){blocked.push(u.origin);return r.abort();}let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f});}catch{return r.fulfill({status:404,body:'fixture missing'});}});
  await p.goto(base+'/name-numerology/',{waitUntil:'load',timeout:60000});
  const form=p.locator('#lpform'),pick=p.locator('#lp-date+.aq-ds'),btn=form.locator('button[type=submit]').first(),out=p.locator('#lpresult'),card=p.locator('#lifepath .aq-result-banner[data-aqrb="lpresult"]'),ext=p.locator('#aq-lpi-results');
  await pick.waitFor({state:'visible',timeout:20000});await p.waitForFunction(()=>!document.querySelector('#lpform button[type=submit]').disabled);
  const startup=await p.evaluate(()=>({ms:performance.now(),load:performance.getEntriesByType('navigation')[0].loadEventEnd,dom:document.querySelectorAll('*').length,options:document.querySelectorAll('option').length,dates:document.querySelectorAll('.aq-ds:has(.aq-ds-y),.aq-dsx-date').length,time:document.querySelectorAll('.aq-dsx-time').length,forms:document.forms.length,longTasks:(window.__aqLongTasks||[]).reduce((a,b)=>a+b,0)}));
  assert.equal(startup.forms,22);assert.ok(startup.dates<=2&&startup.time===0&&startup.options<=3700,JSON.stringify(startup));
  const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
  async function fill(name,year,month,day){await pick.locator('.aq-ds-y').selectOption(year);await pick.locator('.aq-ds-m').selectOption(month);await pick.locator('.aq-ds-d').selectOption(day);await p.locator('#lp-name').fill(name);const date=await p.locator('#lp-date').evaluate(el=>({iso:el.value,display:Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').get.call(el)}));const ar=s=>s.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);assert.deepEqual(date,{iso:year+'-'+month.padStart(2,'0')+'-'+day.padStart(2,'0'),display:ar(day.padStart(2,'0')+'/'+month.padStart(2,'0')+'/'+year)});}
  async function snapshot(){return p.evaluate(()=>{const o=document.querySelector('#lpresult'),x=document.querySelector('#aq-lpi-results'),b=document.querySelector('.aq-result-banner[data-aqrb="lpresult"]');return {text:o.textContent,svg:[...o.querySelectorAll('svg.lpt-svg,.lptree-root svg')].map(s=>s.outerHTML),native:[...o.querySelectorAll('.lpg,.lpa-navbar,.lpj-card,.lpt-foot')].map(n=>n.textContent),readings:[...x.querySelectorAll('[data-lpi-section]')].map(n=>({id:n.dataset.lpiSection,head:n.querySelector('.aq-lpi-header').textContent,body:n.querySelector('.aq-lpi-body').textContent,deep:n.querySelector('.aq-identity-reading')?.outerHTML||null})),facts:b.textContent,latin:x.querySelector('#aq-lpi-latin-result')?.value||null,grid:x.querySelectorAll('.aq-lpi-square').length,axes:x.querySelectorAll('[data-axis]').length};});}
  async function settle(){let prev=await snapshot(),key=JSON.stringify(prev),stable=Date.now(),deadline=Date.now()+10000;while(Date.now()<deadline){await p.waitForTimeout(120);const cur=await snapshot(),next=JSON.stringify(cur);if(next!==key){prev=cur;key=next;stable=Date.now();}if(Date.now()-stable>=900)return prev;}throw Error('Name result did not stabilize');}
  async function submit(key,latin){const start=Date.now();await btn.click();await out.waitFor({state:'visible',timeout:30000});await card.waitFor({state:'visible',timeout:15000});await ext.waitFor({state:'visible',timeout:15000});const ready=Date.now()-start;
   assert.match(await card.locator('h2').first().textContent(),/أرقام اسمك/);assert.equal(await card.count(),1);assert.equal(await ext.locator('[data-lpi-section]').count(),10);
   if(latin){assert.match(await ext.locator('[data-lpi-section="passion"] .aq-lpi-header small').innerText(),/غير متاح/);await ext.locator('#aq-lpi-latin-result').fill(latin);await ext.locator('[data-lpi-latin-apply]').click();await p.waitForFunction(()=>document.querySelector('#aq-lpi-results [data-lpi-section="passion"] .aq-lpi-header small').textContent!=='غير متاح');const expected=await p.evaluate(()=>AqeeqIdentityEngine.nameProfile({name:'أحمد علي حسن',latinName:'AHMAD ALI HASAN'}).latin);assert.equal(await ext.locator('[data-lpi-section="passion"] .aq-lpi-header small').innerText(),expected.hiddenPassion.join(' / '));assert.equal(await ext.locator('[data-lpi-section="self"] .aq-lpi-header small').innerText(),String(expected.subconsciousSelf));}
   else assert.match(await ext.locator('[data-lpi-section="passion"] .aq-lpi-header small').innerText(),/غير متاح/);
   const before=await settle();assert.equal(before.grid,18);assert.equal(before.axes,16);
   let first=0;const ids=await ext.locator('[data-lpi-section]').evaluateAll(n=>n.map(x=>x.dataset.lpiSection));for(const [i,id] of ids.entries()){const n=ext.locator('[data-lpi-section="'+id+'"]'),h=n.locator('.aq-lpi-header'),body=n.locator('.aq-lpi-body');assert.equal(await body.isVisible(),false);const t=Date.now();if(!i)await h.click();else await h.evaluate(e=>e.click());await body.waitFor({state:'visible'});await p.waitForFunction(id=>document.querySelector('#aq-lpi-results [data-lpi-section="'+id+'"]').dataset.deepReading==='ready',id,{timeout:15000});if(!i)first=Date.now()-t;assert((await body.textContent()).trim().length>40);await n.locator('.aq-lpi-close').evaluate(e=>e.click());await body.waitFor({state:'hidden'});}
   const result=await settle();assert.equal(result.readings.length,10);assert.deepEqual(result.svg,before.svg);if(latin)assert.ok(result.readings.filter(r=>r.deep).length>=8);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));const digest=sha(result),equal=digest===expected[key];
   const order=await p.evaluate(()=>{const o=document.querySelector('#lpresult'),t=o.querySelector(':scope > .lptree-root'),m=o.querySelector(':scope > .lpg');if(!t||!m)throw Error('missing tree/menu');const a=t.getBoundingClientRect(),b=m.getBoundingClientRect();return {treeFirst:!!(t.compareDocumentPosition(m)&Node.DOCUMENT_POSITION_FOLLOWING),treeTop:a.top,menuTop:b.top,treeHeight:a.height,menuHeight:b.height,treeOrder:getComputedStyle(t).order,menuOrder:getComputedStyle(m).order};});
   if(kind==='candidate'){assert.ok(order.treeFirst,'tree not before menu in DOM');assert.ok(order.treeHeight>0&&order.menuHeight>0&&order.treeTop<order.menuTop,'visual tree not before menu: '+JSON.stringify(order));}

   const summary={kind,index,width,key,digest,equal,order,hashes:Object.fromEntries(Object.keys(result).map(k=>[k,sha(result[k])])),readings:result.readings.length,deep:result.readings.filter(r=>r.deep).length,native:result.native.length,svg:result.svg.length,ready,first};console.log('NAME_RESULT '+JSON.stringify(summary));return summary;
  }
  await fill('أحمد علي حسن','1996','6','14');const named=await submit('named','AHMAD ALI HASAN');
  await card.locator('[data-aqrb-action="edit"]').click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});assert.equal(await p.locator('#lp-date').evaluate(el=>el.value),'1996-06-14');assert.equal(await p.locator('#lp-date').inputValue(),'١٤/٠٦/١٩٩٦');assert.equal(await p.locator('#lp-name').inputValue(),'أحمد علي حسن');
  await fill('نور أحمد','2001','8','24');const arabic=await submit('arabic',null);
  assert.notEqual(named.digest,arabic.digest,'fixture must distinguish names and dates');
  await card.locator('[data-aqrb-action="new"]').click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.waitForFunction(()=>!document.querySelector('#lp-date').value&&!document.querySelector('#lp-name').value);
  await fill('أحمد علي حسن','1996','6','14');const again=await submit('named','AHMAD ALI HASAN');
  assert.deepEqual(errors,[]);const summary={kind,index,width,startup,named,arabic,again,blockedCount:blocked.length,errors};records.push(summary);console.log('NAME_SAMPLE '+JSON.stringify(summary));await context.close();
 }
 const exact=records.every(r=>r.named.equal&&r.arabic.equal&&r.again.equal);console.log('NAME_REGRESSION_COMPLETE '+JSON.stringify({records,exact}));assert.ok(exact);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
