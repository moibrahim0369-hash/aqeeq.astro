import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const __dirname=new URL('.',import.meta.url).pathname;
// Diagnostic only: isolated synthetic ABBA/BAAB mobile sessions, no external network.
// Do not merge this experiment. Candidate is injected only in the local fixture.
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path'),zlib=require('zlib');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const html=fs.readFileSync(path.join(root,'gene-keys/index.html'),'utf8');
const anchor='<script src="assets/js/aq-native-runtime-7.min.js';
assert.equal(html.split(anchor).length,2);
assert.ok(html.includes('var route="#gk"'));
const candidate=fs.readFileSync(path.join(root,'assets/js/native-ziwei-date-selects.js'),'utf8').replaceAll('ziweiScope','gkScope').replaceAll('#ziwei','#gk').replaceAll("'ziwei'","'gk'").replace(String.raw`\/zi-wei-dou-shu\/`,String.raw`\/gene-keys\/`).replace('Canonical Zi Wei','Canonical Gene Keys');
assert.ok(candidate.includes(String.raw`\/gene-keys\/`)&&candidate.includes("scope.id === 'gk'"));
assert.ok(!candidate.includes('ziweiScope')&&!candidate.includes('#ziwei'));
const patched=html.replace(anchor,'<script defer src="/__gk-experiment-date.js"></script>'+anchor);
const series=['baseline','candidate','candidate','baseline','candidate','baseline','baseline','candidate'];
const ref={},svgSeen=new Set(),records=[];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [index,kind] of series.entries()){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'}),p=await context.newPage(),errors=[],blocked=[];
  let editorialRequests=0;p.on('request',r=>{if(new URL(r.url()).pathname==='/assets/data/gk-editorial-expanded.v1.json')editorialRequests++});
  p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{try{window.__aqLongTasks=[];new PerformanceObserver(ls=>{for(const e of ls.getEntries())window.__aqLongTasks.push(e.duration)}).observe({type:'longtask',buffered:true})}catch{}});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'){blocked.push(u.origin);return r.abort();}if(u.pathname==='/__gk-experiment-date.js')return r.fulfill({body:candidate,contentType:'application/javascript'});if(u.pathname==='/gene-keys/'||u.pathname==='/gene-keys/index.html')return r.fulfill({body:kind==='candidate'?patched:html,contentType:'text/html; charset=utf-8'});let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f});}catch{return r.fulfill({status:404,body:'fixture missing'});}});
  await p.goto(base+'/gene-keys/',{waitUntil:'load',timeout:60000});
  const d=p.locator('#gk-f-date + .aq-dsx-date'),tm=p.locator('#gk-f-time + .aq-dsx-time'),form=p.locator('#gk-form'),btn=form.locator('button[type=submit]'),out=p.locator('#gk-out');
  const edit=p.locator('#gk [data-aqrb="gk-out"] [data-aqrb-action="edit"]'),fresh=p.locator('#gk [data-aqrb="gk-out"] [data-aqrb-action="new"]'),city=form.locator('[data-aq-city-id="gk-f-city"]'),unknownCtl=p.locator('#gk-f-unknown');
  await d.waitFor({state:'visible',timeout:15000});await tm.waitFor({state:'visible'});await btn.evaluate(n=>{if(n.disabled)throw Error('submit not ready')}).catch(()=>p.waitForFunction(()=>!document.querySelector('#gk-form button[type=submit]').disabled,null,{timeout:30000}));
  const startup=await p.evaluate(()=>({ms:performance.now(),load:performance.getEntriesByType('navigation')[0].loadEventEnd,dom:document.querySelectorAll('*').length,options:document.querySelectorAll('option').length,dates:document.querySelectorAll('.aq-ds:has(.aq-ds-y),.aq-dsx-date').length,time:document.querySelectorAll('.aq-dsx-time').length,forms:document.forms.length,longTasks:(window.__aqLongTasks||[]).reduce((a,b)=>a+b,0)}));
  if(kind==='candidate')assert.equal(startup.forms,records[0].startup.forms);
  if(kind==='candidate')assert.ok(startup.dates<=2&&startup.time===1&&startup.dom<15000&&startup.options<4500,JSON.stringify(startup));
  async function fill(){await d.locator('.aq-dsx-y').selectOption('1996');await d.locator('.aq-dsx-m').selectOption('6');await d.locator('.aq-dsx-d').selectOption('14');await tm.locator('.aq-dsx-h').selectOption('10');await tm.locator('.aq-dsx-mi').selectOption('15');await tm.locator('.aq-dsx-ap').selectOption('am');await p.locator('#gk-f-name').fill('اختبار محلي');await p.locator('#gk-f-gender').selectOption('male');}
  async function fields(){assert.deepEqual(await p.evaluate(()=>['gk-f-date','gk-f-time','gk-f-gender'].map(id=>document.getElementById(id).value)),['1996-06-14','10:15','male']);}
  await city.waitFor({state:'visible',timeout:15000});await city.locator('input').fill('+20');await city.getByRole('button',{name:/مصر/}).first().click();await city.locator('input').fill('Fayoum');await city.getByRole('button',{name:/الفيوم/}).first().click();const cityValue=await p.locator('#gk-f-city').inputValue();assert.ok(cityValue);
  async function snapshot(){return p.evaluate(()=>{const r=document.querySelector('#gk-out'),svg=r.querySelector('svg.aq-gk-profile');return {svg:svg.outerHTML,wheel:[...svg.querySelectorAll('[data-gk-gate]')].map(n=>+n.dataset.gkGate),spheres:[...svg.querySelectorAll('[data-gk-sphere]')].map(n=>({key:n.dataset.gkSphere,value:n.dataset.gkValue,label:n.dataset.gkLabel})),paths:svg.querySelectorAll('[data-gk-path]').length,highlights:[...svg.querySelectorAll('[data-gk-highlight]')].map(n=>+n.dataset.gkGate),readings:[...r.querySelectorAll('[data-gk-organized] .aqm-acc-item')].map(d=>({id:d.id,header:d.querySelector('.aqm-acc-header').textContent,text:d.querySelector('.aqm-acc-body').textContent,editorial:d.querySelector('[data-gk-editorial]')?.outerHTML||''})),text:r.textContent,groups:r.querySelectorAll('.gk-group-title').length,editorial:r.querySelectorAll('[data-gk-editorial]').length};});}
  async function settle(){let prev=await snapshot(),key=JSON.stringify(prev),stable=Date.now(),deadline=Date.now()+12000;while(Date.now()<deadline){await p.waitForTimeout(150);const cur=await snapshot(),next=JSON.stringify(cur);if(next!==key){prev=cur;key=next;stable=Date.now();}if(Date.now()-stable>=1000)return prev;}throw Error('Gene Keys result did not stabilize');}
  const corpus=JSON.parse(fs.readFileSync(path.join(root,'assets/data/gk-editorial-expanded.v1.json'),'utf8'));
  async function submit(unknown,stage){
    assert.equal(await unknownCtl.isChecked(),unknown);assert.equal(await p.locator('#gk-f-city').inputValue(),cityValue);if(unknown)assert.equal(await p.locator('#gk-f-time').inputValue(),'');
    const start=Date.now();await btn.click();await out.locator('svg.aq-gk-profile').waitFor({state:'visible',timeout:30000});await edit.waitFor({state:'visible',timeout:15000});const ready=Date.now()-start;
    assert.equal(await out.locator('[data-gk-editorial]').count(),0);if(stage===1)assert.equal(editorialRequests,0);
    const before=await settle();assert.equal(before.wheel.length,64);assert.equal(new Set(before.wheel).size,64);assert.equal(before.spheres.length,11);assert.equal(before.paths,11);assert.equal(before.readings.length,11);assert.equal(before.groups,3);
    assert.deepEqual(before.wheel,await p.evaluate(()=>AqeeqGeneKeys.WHEEL.slice()));
    assert.equal(new Set(before.highlights).size,new Set(before.spheres.map(x=>+x.value.split('.')[0])).size);assert.ok(before.spheres.every(x=>before.highlights.includes(+x.value.split('.')[0])));
    let first=0;for(const [i,s] of before.spheres.entries()){const card=out.locator('#gk-acc-'+s.key),body=card.locator('.aqm-acc-body'),header=card.locator('.aqm-acc-header');assert.ok((await header.textContent()).includes(s.value));assert.equal(await body.isVisible(),false);const t=Date.now();await header.click();await body.locator('[data-gk-editorial]').waitFor({state:'visible',timeout:15000});if(!i)first=Date.now()-t;
      const ext=body.locator('[data-gk-editorial]');assert.equal(await ext.count(),1);assert.equal(await ext.getAttribute('data-gk-editorial'),s.value);assert.equal(await ext.getAttribute('data-gk-editorial-sphere'),s.key);const [gate,line]=s.value.split('.').map(Number),content=await ext.locator('p').allTextContents();
      for(const para of [...corpus.keys[gate],...corpus.spheres[s.key],...corpus.lines[line],corpus.positionLines[s.key][line-1],corpus.connections[s.key].text])assert.ok(content.includes(para),'missing '+s.key+' paragraph');
      const orig=await body.evaluate(n=>{const c=n.cloneNode(true);c.querySelector('[data-gk-editorial]')?.remove();return c.textContent;});
      const terms=await p.evaluate(g=>[...AQ_GK[g].s,...AQ_GK[g].g,...AQ_GK[g].i,AQ_GKX[g].sc,AQ_GKX[g].use,AQ_GKX[g].av],gate);assert.ok(terms.every(t=>orig.includes(t)));assert.ok((await body.textContent()).trim().split(/\s+/).length>=800);
      await card.locator('.gk-close-detail').click();await body.waitFor({state:'hidden',timeout:5000});
    }
    assert.equal(editorialRequests,1);const result=await settle(),key=unknown?'unknown':'known',digest=sha(result);assert.equal(result.editorial,11);assert.deepEqual(before.spheres,result.spheres);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    if(!ref[key]){assert.equal(kind,'baseline');ref[key]=result;}
    if(!svgSeen.has(sha(result.svg))){svgSeen.add(sha(result.svg));console.log('GK_SVG_GZIP '+JSON.stringify({key,svgHash:sha(result.svg),rawSha:crypto.createHash('sha256').update(result.svg).digest('hex'),gzip:zlib.gzipSync(Buffer.from(result.svg,'utf8')).toString('base64')}));}
    const equal=JSON.stringify(result)===JSON.stringify(ref[key]);if(!equal){for(const k of Object.keys(result)){const a=JSON.stringify(ref[key][k]),b=JSON.stringify(result[k]);if(a===b)continue;let i=0;while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;console.log('GK_DIFF '+JSON.stringify({kind,index,stage,field:k,firstDifference:i,oldLen:a.length,newLen:b.length,before:a.slice(Math.max(0,i-100),i+250),after:b.slice(Math.max(0,i-100),i+250)}));}}
    console.log('GK_RESULT '+JSON.stringify({kind,index,stage,key,digest,equal,hashes:Object.fromEntries(Object.keys(result).map(k=>[k,sha(result[k])])),spheres:result.spheres,readings:result.readings.length,editorial:result.editorial,ready,first}));return {ready,first,digest,equal};
  }
  await fill();await fields();const known=await submit(false,1);
  await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await fields();await unknownCtl.check();const unknown=await submit(true,2);
  assert.notDeepEqual(ref.known.spheres,ref.unknown.spheres,'fixture must distinguish requested time from explicit unknown noon');
  await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await unknownCtl.uncheck();await fill();await fields();const again=await submit(false,3);
  await fresh.waitFor({state:'visible'});await fresh.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.waitForFunction(()=>!document.querySelector('#gk-f-date').value&&!document.querySelector('#gk-f-time').value&&!document.querySelector('#gk-f-name').value);assert.equal(await unknownCtl.isChecked(),false);assert.equal(await out.locator('svg.aq-gk-profile').count(),0);
  assert.deepEqual(errors,[]);const summary={kind,index,startup,known,unknown,again,first:known.first,blockedCount:blocked.length,errors};records.push(summary);console.log('GK_SAMPLE '+JSON.stringify(summary));await context.close();
 }
 console.log('GK_EXPERIMENT_COMPLETE '+JSON.stringify({records,exact:records.every(r=>r.known.equal&&r.unknown.equal&&r.again.equal)}));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
