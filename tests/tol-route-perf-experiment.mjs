import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const __dirname=new URL('.',import.meta.url).pathname;
// Diagnostic only: isolated synthetic ABBA/BAAB mobile sessions, no external network.
// Do not merge this experiment. Candidate is injected only in the local fixture.
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path'),zlib=require('zlib');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const html=fs.readFileSync(path.join(root,'tree-of-life/index.html'),'utf8');
const anchor='<script src="assets/js/aq-native-runtime-7.min.js';
assert.equal(html.split(anchor).length,2);
assert.ok(html.includes('var route="#tol"'));
const candidate=fs.readFileSync(path.join(root,'assets/js/native-gk-date-selects.js'),'utf8').replaceAll('gkScope','tolScope').replaceAll('#gk','#tol').replaceAll("'gk'","'tol'").replace(String.raw`\/gene-keys\/`,String.raw`\/tree-of-life\/`).replace('Canonical Gene Keys','Canonical Tree of Life');
assert.ok(candidate.includes(String.raw`\/tree-of-life\/`)&&candidate.includes("scope.id === 'tol'"));
assert.ok(!candidate.includes('gkScope')&&!candidate.includes('#gk'));
const patched=html.replace(anchor,'<script defer src="/__tol-experiment-date.js"></script>'+anchor);
const series=['baseline','candidate','candidate','baseline','candidate','baseline','baseline','candidate'];
const ref={},records=[];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [index,kind] of series.entries()){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'}),p=await context.newPage(),errors=[],blocked=[];
  let libraryRequests=0,depthRequests=0;p.on('request',r=>{const p=new URL(r.url()).pathname;if(p==='/assets/data/tol-reading-library.v1.json')libraryRequests++;if(p==='/assets/data/tol-path-depth.v1.json')depthRequests++;});
  p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{try{window.__aqLongTasks=[];new PerformanceObserver(ls=>{for(const e of ls.getEntries())window.__aqLongTasks.push(e.duration)}).observe({type:'longtask',buffered:true})}catch{}});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'){blocked.push(u.origin);return r.abort();}if(u.pathname==='/__tol-experiment-date.js')return r.fulfill({body:candidate,contentType:'application/javascript'});if(u.pathname==='/tree-of-life/'||u.pathname==='/tree-of-life/index.html')return r.fulfill({body:kind==='candidate'?patched:html,contentType:'text/html; charset=utf-8'});let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f});}catch{return r.fulfill({status:404,body:'fixture missing'});}});
  await p.goto(base+'/tree-of-life/',{waitUntil:'load',timeout:60000});
  const d=p.locator('#tol-f-date + .aq-dsx-date'),tm=p.locator('#tol-f-time + .aq-dsx-time'),form=p.locator('#tol-form'),btn=form.locator('button[type=submit]'),out=p.locator('#tol-out');
  const edit=p.locator('#tol [data-aqrb="tol-out"] [data-aqrb-action="edit"]'),fresh=p.locator('#tol [data-aqrb="tol-out"] [data-aqrb-action="new"]'),city=form.locator('[data-aq-city-id="tol-f-city"]'),unknownCtl=p.locator('#tol-f-unknown');
  await d.waitFor({state:'visible',timeout:15000});await tm.waitFor({state:'visible'});await btn.evaluate(n=>{if(n.disabled)throw Error('submit not ready')}).catch(()=>p.waitForFunction(()=>!document.querySelector('#tol-form button[type=submit]').disabled,null,{timeout:30000}));
  const startup=await p.evaluate(()=>({ms:performance.now(),load:performance.getEntriesByType('navigation')[0].loadEventEnd,dom:document.querySelectorAll('*').length,options:document.querySelectorAll('option').length,dates:document.querySelectorAll('.aq-ds:has(.aq-ds-y),.aq-dsx-date').length,time:document.querySelectorAll('.aq-dsx-time').length,forms:document.forms.length,longTasks:(window.__aqLongTasks||[]).reduce((a,b)=>a+b,0)}));
  if(kind==='candidate')assert.equal(startup.forms,records[0].startup.forms);
  if(kind==='candidate')assert.ok(startup.dates<=2&&startup.time===1&&startup.dom<records[0].startup.dom&&startup.options<records[0].startup.options,JSON.stringify(startup));
  async function fill(){await d.locator('.aq-dsx-y').selectOption('1996');await d.locator('.aq-dsx-m').selectOption('6');await d.locator('.aq-dsx-d').selectOption('14');await tm.locator('.aq-dsx-h').selectOption('10');await tm.locator('.aq-dsx-mi').selectOption('15');await tm.locator('.aq-dsx-ap').selectOption('am');await p.locator('#tol-f-name').fill('اختبار محلي');await p.locator('#tol-f-gender').selectOption('male');}
  async function fields(){assert.deepEqual(await p.evaluate(()=>['tol-f-date','tol-f-time','tol-f-gender'].map(id=>document.getElementById(id).value)),['1996-06-14','10:15','male']);}
  await city.waitFor({state:'visible',timeout:15000});await city.locator('input').fill('+20');await city.getByRole('button',{name:/مصر/}).first().click();await city.locator('input').fill('Fayoum');await city.getByRole('button',{name:/الفيوم/}).first().click();const cityValue=await p.locator('#tol-f-city').inputValue();assert.ok(cityValue);
  const lib=JSON.parse(fs.readFileSync(path.join(root,'assets/data/tol-reading-library.v1.json'),'utf8')),depth=JSON.parse(fs.readFileSync(path.join(root,'assets/data/tol-path-depth.v1.json'),'utf8')),keys=Object.keys(lib.cores);
  async function snapshot(){return p.evaluate(()=>{const r=document.querySelector('#tol-out'),svg=r.querySelector('svg.aq-tol-tree');return {svg:svg.outerHTML,spheres:[...svg.querySelectorAll('g[data-seph]')].map(n=>({key:n.dataset.seph,position:n.dataset.tolPosition,text:n.textContent})),paths:[...svg.querySelectorAll('g[data-tree-path]')].map(n=>({key:n.dataset.treePath,text:n.textContent})),readings:[...r.querySelectorAll('[data-tol-organized] .aqm-acc-item')].map(d=>({id:d.id,header:d.querySelector('.aqm-acc-header').textContent,body:d.querySelector('.aqm-acc-body').textContent,editorial:[...d.querySelectorAll('[data-tol-library]')].map(e=>e.outerHTML)})),text:r.textContent,groups:r.querySelectorAll('.tol-group-title').length,editorial:r.querySelectorAll('[data-tol-library]').length,sun:svg.dataset.tolSunPath,asc:svg.dataset.tolAscPath,dominant:svg.dataset.tolDominant};});}
  async function settle(){let prev=await snapshot(),key=JSON.stringify(prev),stable=Date.now(),deadline=Date.now()+12000;while(Date.now()<deadline){await p.waitForTimeout(150);const cur=await snapshot(),next=JSON.stringify(cur);if(next!==key){prev=cur;key=next;stable=Date.now();}if(Date.now()-stable>=850)return prev;}throw Error('Tree of Life result did not stabilize');}
  async function submit(unknown,stage){
    assert.equal(await unknownCtl.isChecked(),unknown);assert.equal(await p.locator('#tol-f-city').inputValue(),cityValue);if(unknown)assert.equal(await p.locator('#tol-f-time').inputValue(),'');
    const start=Date.now();await btn.click();await out.locator('svg.aq-tol-tree').waitFor({state:'visible',timeout:30000});await edit.waitFor({state:'visible',timeout:15000});const ready=Date.now()-start;
    assert.equal(await out.locator('[data-tol-library]').count(),0);if(stage===1){assert.equal(libraryRequests,0);assert.equal(depthRequests,0);}
    const before=await settle();assert.equal(before.spheres.length,11);assert.equal(before.paths.length,22);assert.equal(before.readings.length,15);assert.equal(before.groups,4);
    let first=0;for(const [i,key] of [...keys,'pillar','sunpath','ascpath'].entries()){
      const card=out.locator('#tol-acc-'+key),body=card.locator('.aqm-acc-body'),header=card.locator('.aqm-acc-header'),ext=body.locator('[data-tol-library]');
      assert.equal(await body.isVisible(),false);const t=Date.now();if(!i)await header.click();else await header.evaluate(n=>n.click());await ext.waitFor({state:'visible',timeout:15000});if(!i)first=Date.now()-t;
      assert.equal(await ext.count(),1);const content=await ext.textContent(),paragraphs=await ext.locator('p').allTextContents(),hasPara=t=>String(t).split(/\n\n/).every(p=>paragraphs.includes(p));
      if(keys.includes(key)){const node=before.spheres.find(s=>s.key===key),idx=lib.signs.findIndex(s=>node.position.startsWith(s+' '));assert.ok(idx>=0);for(const para of [...lib.cores[key].p,lib.placements[key][idx],lib.supplement[key].p])assert.ok(hasPara(para),key+' missing text');const st=(await card.locator('.aqm-bn').nth(1).textContent()).trim(),state=st==='قوة'?'strong':st.startsWith('تحد')?'weak':'mid';assert.ok(hasPara(lib.conditions[key][state]));if(stage===1)assert.equal(depthRequests,0);if(unknown&&['yesod','malkuth'].includes(key))assert.ok(content.includes('وقت الميلاد غير معلوم'));}
      if(key==='pillar'){for(const k of ['severity','balance','mercy'])for(const para of [lib.pillars[k].p,...depth.pillars[k].p])assert.ok(hasPara(para));}
      if(key==='sunpath'||key==='ascpath'){const role=key==='sunpath'?'sun':'asc',n=+before[role],idx=[15,16,17,18,19,20,22,24,25,26,28,29].indexOf(n);for(const para of [lib.roles[role][idx],depth.roles[role][idx],lib.paths[n],...depth.paths[n].p])assert.ok(hasPara(para));if(unknown&&role==='asc')assert.ok(content.includes('هذا الطريق مؤقت'));}
      await card.locator('.tol-close-detail').evaluate(n=>n.click());await body.waitFor({state:'hidden'});
    }
    const paths=out.locator('#tol-acc-allpaths');await paths.locator('.aqm-acc-header').evaluate(n=>n.click());
    for(let n=11;n<=32;n++){const row=paths.locator('[data-tol-path-row="'+n+'"] details');await row.locator('summary').evaluate(e=>e.click());const ext=row.locator('[data-tol-library]');await ext.waitFor({state:'visible',timeout:15000});const content=await ext.textContent(),paragraphs=await ext.locator('p').allTextContents(),hasPara=t=>String(t).split(/\n\n/).every(p=>paragraphs.includes(p));assert.equal(await ext.count(),1);for(const para of [lib.paths[n],...depth.paths[n].p])assert.ok(hasPara(para),'path '+n+' missing');await row.locator('summary').evaluate(e=>e.click());}
    await paths.locator('.tol-close-detail').evaluate(n=>n.click());await paths.locator('.aqm-acc-body').waitFor({state:'hidden'});assert.equal(libraryRequests,1);assert.equal(depthRequests,1);
    const result=await settle(),key=unknown?'unknown':'known',digest=sha(result);assert.equal(result.editorial,36);assert.deepEqual(before.spheres,result.spheres);assert.equal(before.svg,result.svg);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
    if(!ref[key]){assert.equal(kind,'baseline');ref[key]=result;}
    const equal=JSON.stringify(result)===JSON.stringify(ref[key]);if(!equal)for(const k of Object.keys(result)){const a=JSON.stringify(ref[key][k]),b=JSON.stringify(result[k]);if(a===b)continue;let i=0;while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;console.log('TOL_DIFF '+JSON.stringify({kind,index,stage,field:k,firstDifference:i,oldLen:a.length,newLen:b.length,before:a.slice(Math.max(0,i-100),i+250),after:b.slice(Math.max(0,i-100),i+250)}));}
    console.log('TOL_RESULT '+JSON.stringify({kind,index,stage,key,digest,equal,hashes:Object.fromEntries(Object.keys(result).map(k=>[k,sha(result[k])])),spheres:result.spheres.map(s=>[s.key,s.position]),readings:result.readings.length,editorial:result.editorial,ready,first}));return {ready,first,digest,equal};
  }
  await fill();await fields();const known=await submit(false,1);
  await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await fields();await unknownCtl.check();const unknown=await submit(true,2);
  assert.notDeepEqual(ref.known.spheres,ref.unknown.spheres,'fixture must distinguish requested time from explicit unknown noon');
  await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await unknownCtl.uncheck();await fill();await fields();const again=await submit(false,3);
  await fresh.waitFor({state:'visible'});await fresh.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.waitForFunction(()=>!document.querySelector('#tol-f-date').value&&!document.querySelector('#tol-f-time').value&&!document.querySelector('#tol-f-name').value);assert.equal(await unknownCtl.isChecked(),false);assert.equal(await out.locator('svg.aq-tol-tree').count(),0);
  assert.deepEqual(errors,[]);const summary={kind,index,startup,known,unknown,again,first:known.first,blockedCount:blocked.length,errors};records.push(summary);console.log('TOL_SAMPLE '+JSON.stringify(summary));await context.close();
 }
 console.log('TOL_EXPERIMENT_COMPLETE '+JSON.stringify({records,exact:records.every(r=>r.known.equal&&r.unknown.equal&&r.again.equal)}));assert.ok(records.every(r=>r.known.equal&&r.unknown.equal&&r.again.equal));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
