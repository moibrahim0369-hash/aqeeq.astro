const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
const source=fs.readFileSync(path.join(root,'assets/js/native-karmic-date-selects.js'),'utf8');
const candidate=source.replace(/karmicScope/g,'kigakuScope').replace('karmic-tail','nine-star-ki').replaceAll('#karmic)?','#kigaku)?').replace("=== '#karmic'","=== '#kigaku'").replace("scope.id === 'karmic'","scope.id === 'kigaku'");
assert.ok(candidate.includes("scope.id === 'kigaku'")&&candidate.includes("window.AqNativeRoute.hash === '#kigaku'")&&candidate.includes('/nine-star-ki'));
const html=fs.readFileSync(path.join(root,'nine-star-ki/index.html'),'utf8');
const anchor=/<script src="assets\/js\/aq-native-runtime-7\.min\.js[^"]*" defer>/;
assert.match(html,anchor);
const modified=html.replace(anchor,m=>'<script src="/__kigaku_experiment.js" defer></script>'+m);
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const results=[],snapshots={};try{
for(const [i,kind] of ['baseline','candidate','candidate','baseline','baseline','candidate','candidate','baseline'].entries()){
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.addInitScript(()=>{window.__longTasks=[];try{new PerformanceObserver(l=>window.__longTasks.push(...l.getEntries().map(x=>x.duration))).observe({type:'longtask',buffered:true});}catch{}});
await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();if(u.pathname==='/__kigaku_experiment.js')return r.fulfill({contentType:'application/javascript',body:candidate});if(u.pathname==='/nine-star-ki/')return r.fulfill({contentType:'text/html',body:kind==='candidate'?modified:html});let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
await p.goto(base+'/nine-star-ki/',{waitUntil:'load',timeout:60000});
let d=p.locator('#kg-date + .aq-dsx-date'),tm=p.locator('#kg-time + .aq-dsx-time');await d.waitFor({state:'visible',timeout:15000});await tm.waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#kg-tz')?.options.length>0);
const startup=await p.evaluate(()=>({ms:performance.now(),load:performance.getEntriesByType('navigation')[0].loadEventEnd,dom:document.querySelectorAll('*').length,options:document.querySelectorAll('option').length,dates:document.querySelectorAll('.aq-ds:has(.aq-ds-y),.aq-dsx-date').length,time:document.querySelectorAll('.aq-dsx-time').length,forms:document.forms.length,raw:document.querySelectorAll('input,select').length,tasks:window.__longTasks.reduce((a,b)=>a+b,0)}));
await d.locator('.aq-dsx-y').selectOption('1994');await d.locator('.aq-dsx-m').selectOption('2');await d.locator('.aq-dsx-d').selectOption('4');await tm.locator('.aq-dsx-h').selectOption('8');await tm.locator('.aq-dsx-mi').selectOption('15');await tm.locator('.aq-dsx-ap').selectOption('am');await p.locator('#kg-tz').selectOption('9');await p.locator('#kg-name').fill('اختبار محلي');
const form=p.locator('#kg-form'),btn=form.locator('button[type=submit]');const start=Date.now();await btn.click();await p.locator('#kg-result .aq-kg-chart').waitFor({state:'visible',timeout:30000});await p.waitForSelector('#kg-result #kg-reading-pair .kg-reading-body[data-aq-extra-editorial="1"]',{state:'attached',timeout:15000});const ready=Date.now()-start;await p.locator('#kigaku [data-aqrb="kg-result"] [data-aqrb-action="edit"]').waitFor({state:"visible",timeout:15000});
async function snapshot(){return p.evaluate(()=>{const r=document.querySelector('#kg-result'),svg=r.querySelector('.aq-kg-chart');return {svg:svg.outerHTML,stars:[svg.dataset.kgPrincipal,svg.dataset.kgCharacter],readings:[...r.querySelectorAll('details.kg-reading')].map(d=>({id:d.id,text:d.textContent})),text:r.textContent}})}
// Both baseline and candidate previously produced the same two digests. Wait for
// deferred DOM writers to settle without normalizing or omitting any text/SVG.
// Record intermediate changes and exact first differences if a mismatch persists.
async function settledSnapshot(label){
  let prev=await snapshot(),key=JSON.stringify(prev),stableSince=Date.now(),deadline=Date.now()+12000;
  const transitions=[sha(key)];
  while(Date.now()<deadline){
    await p.waitForTimeout(150);
    const cur=await snapshot(),next=JSON.stringify(cur);
    if(next!==key){transitions.push(sha(next));prev=cur;key=next;stableSince=Date.now();}
    if(Date.now()-stableSince>=1000){
      const ref=snapshots[label];
      if(!ref)snapshots[label]=prev;
      else if(JSON.stringify(ref)!==key){
        const changes=[];
        for(const field of ['svg','stars','readings','text']){
          const a=JSON.stringify(ref[field]),b=JSON.stringify(prev[field]);
          if(a===b)continue;
          let x=0;while(x<Math.min(a.length,b.length)&&a[x]===b[x])x++;
          changes.push({field,offset:x,expected:a.slice(Math.max(0,x-80),x+160),actual:b.slice(Math.max(0,x-80),x+160),expectedLength:a.length,actualLength:b.length});
        }
        console.log('KIGAKU_EXACT_DIFF '+JSON.stringify({i,kind,label,changes}));
      }
      if(transitions.length>1)console.log('KIGAKU_SETTLING '+JSON.stringify({i,kind,label,transitions}));
      return prev;
    }
  }
  throw Error('Kigaku result did not stabilize: '+label+' '+transitions.join(','));
}
const known=await settledSnapshot('known');const ts=Date.now();await p.locator('#kg-reading-principal > summary').click();await p.locator('#kg-reading-principal[open] .kg-reading-body').waitFor({state:'visible'});const first=Date.now()-ts;await p.locator('#kg-reading-principal [data-kg-close]').click();assert.equal(await p.locator('#kg-reading-principal').getAttribute('open'),null);
await p.locator('#kigaku [data-aqrb="kg-result"] [data-aqrb-action="edit"]').click();await form.waitFor({state:'visible'});await p.locator('#kg-result').waitFor({state:'hidden'});await p.locator('#kg-notime').check();assert.equal(await p.locator('#kg-notime').isChecked(),true);await btn.click();await p.waitForFunction(()=>document.querySelector('#kg-reading-calculation')?.textContent.includes('لم تُدخل وقت الميلاد'));await p.waitForSelector('#kg-result #kg-reading-pair .kg-reading-body[data-aq-extra-editorial="1"]',{state:'attached'});await p.locator('#kigaku [data-aqrb="kg-result"] [data-aqrb-action="edit"]').waitFor({state:"visible",timeout:15000});const unknown=await settledSnapshot('unknown');assert.ok(known.readings.length>=16&&unknown.readings.length===known.readings.length);assert.deepEqual(errors,[]);
const result={i,kind,startup,ready,first,knownDigest:sha(JSON.stringify(known)),unknownDigest:sha(JSON.stringify(unknown)),knownStars:known.stars,unknownStars:unknown.stars,readings:known.readings.length,errors};console.log(JSON.stringify(result));results.push(result);await context.close();
}
assert.equal(new Set(results.map(r=>r.knownDigest)).size,1,'known time full contents/SVG mismatch');assert.equal(new Set(results.map(r=>r.unknownDigest)).size,1,'unknown time full contents/SVG mismatch');assert.ok(results.filter(r=>r.kind==='candidate').every(r=>r.startup.dates<=2&&r.startup.time===1));console.log('KIGAKU_ROUTE_EXPERIMENT '+JSON.stringify(results));}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
