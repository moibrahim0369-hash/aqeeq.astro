'use strict';
// Production route regression. Exact known/unknown results from isolated PR #737,
// job 163253302518, 24/24 exact results, no external network.
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path'),zlib=require('zlib');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const expected={known:'76e8bf3bf973e727158ce9457929fecc4ddeb64073d54a54446d71c633998d4e',unknown:'edf7360760ad7e1ea0365cdcbb57517b5a4aa39740232a5068ecfb5d9df88e46'};
const ref={},svgSeen=new Set();
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{

  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'}),p=await context.newPage(),errors=[],blocked=[];
  p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{try{window.__aqLongTasks=[];new PerformanceObserver(ls=>{for(const e of ls.getEntries())window.__aqLongTasks.push(e.duration)}).observe({type:'longtask',buffered:true})}catch{}});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'){blocked.push(u.origin);return r.abort();}let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f});}catch{return r.fulfill({status:404,body:'fixture missing'});}});
  await p.goto(base+'/zi-wei-dou-shu/',{waitUntil:'load',timeout:60000});
  const d=p.locator('#zw-date + .aq-dsx-date'),tm=p.locator('#zw-time + .aq-dsx-time'),form=p.locator('#zw-form'),btn=form.locator('button[type=submit]'),out=p.locator('#zw-result');
  const edit=p.locator('#ziwei [data-aqrb="zw-result"] [data-aqrb-action="edit"]'),fresh=p.locator('#ziwei [data-aqrb="zw-result"] [data-aqrb-action="new"]');
  await d.waitFor({state:'visible',timeout:15000});await tm.waitFor({state:'visible'});
  const startup=await p.evaluate(()=>({ms:performance.now(),load:performance.getEntriesByType('navigation')[0].loadEventEnd,dom:document.querySelectorAll('*').length,options:document.querySelectorAll('option').length,dates:document.querySelectorAll('.aq-ds:has(.aq-ds-y),.aq-dsx-date').length,time:document.querySelectorAll('.aq-dsx-time').length,forms:document.forms.length,longTasks:(window.__aqLongTasks||[]).reduce((a,b)=>a+b,0)}));
  assert.equal(startup.forms,22);
  assert.ok(startup.dates<=2&&startup.time===1&&startup.dom<14000&&startup.options<4000,JSON.stringify(startup));
  async function fill(){await d.locator('.aq-dsx-y').selectOption('1996');await d.locator('.aq-dsx-m').selectOption('6');await d.locator('.aq-dsx-d').selectOption('14');await tm.locator('.aq-dsx-h').selectOption('10');await tm.locator('.aq-dsx-mi').selectOption('15');await tm.locator('.aq-dsx-ap').selectOption('am');await p.locator('#zw-name').fill('اختبار محلي');await p.locator('#zw-gender').selectOption('male');}
  async function fields(){assert.equal(await d.locator('.aq-dsx-y').inputValue(),'1996');assert.equal(await d.locator('.aq-dsx-m').inputValue(),'6');assert.equal(await d.locator('.aq-dsx-d').inputValue(),'14');assert.equal(await tm.locator('.aq-dsx-h').inputValue(),'10');assert.equal(await tm.locator('.aq-dsx-mi').inputValue(),'15');assert.equal(await tm.locator('.aq-dsx-ap').inputValue(),'am');assert.deepEqual(await p.evaluate(()=>['zw-date','zw-time','zw-gender'].map(id=>document.getElementById(id).value)),['1996-06-14','10:15','male']);}
  async function snapshot(){return p.evaluate(()=>{const r=document.querySelector('#zw-result'),svg=r.querySelector('.aq-zw-chart');return {svg:svg.outerHTML,houses:[...svg.querySelectorAll('[data-zw-house]')].map(g=>({id:g.dataset.zwReading,house:g.dataset.zwHouse,name:g.getAttribute('aria-label'),major:g.dataset.zwMajor,minor:g.dataset.zwMinor,stars:[...g.querySelectorAll('[data-zw-star]')].map(s=>({id:s.dataset.zwStar,kind:s.dataset.zwStarKind,hua:s.dataset.zwHua||'',text:s.textContent}))})),legend:[...svg.querySelectorAll('[data-zw-legend]')].map(e=>e.dataset.zwLegend),time:svg.dataset.zwTime,readings:[...r.querySelectorAll('details.zw-reading')].map(d=>({id:d.id,title:d.querySelector('summary').textContent,text:d.textContent})),text:r.textContent,editorial:r.querySelectorAll('.zw-reading-body[data-aq-editorial]').length,flow:r.querySelectorAll('[data-aq-cycle-editorial="flow"]').length,decade:r.querySelectorAll('[data-aq-cycle-editorial="decade"]').length};});}
  async function settle(){let prev=await snapshot(),key=JSON.stringify(prev),stable=Date.now(),deadline=Date.now()+12000;while(Date.now()<deadline){await p.waitForTimeout(150);const cur=await snapshot(),next=JSON.stringify(cur);if(next!==key){prev=cur;key=next;stable=Date.now();}if(Date.now()-stable>=1000)return prev;}throw Error('Zi Wei result did not stabilize');}
  async function submit(unknown,stage){
    const start=Date.now();await btn.click();await out.locator('.aq-zw-chart').waitFor({state:'visible',timeout:30000});
    await p.waitForFunction(({unknown})=>{const r=document.querySelector('#zw-result'),svg=r.querySelector('.aq-zw-chart');return svg?.dataset.zwTime===(unknown?'فرع الفأر افتراضي':'محدد')&&r.querySelectorAll('.zw-reading-body[data-aq-editorial]').length===12&&(unknown?r.textContent.includes('لم تُحدَّد الساعة'):r.querySelectorAll('[data-aq-cycle-editorial="flow"]').length===4&&r.querySelectorAll('[data-aq-cycle-editorial="decade"]').length>=8);},{unknown},{timeout:20000});
    const ready=Date.now()-start;await edit.waitFor({state:'visible',timeout:15000});
    const result=await settle(),key=unknown?'unknown':'known',digest=sha(result);
    assert.equal(result.houses.length,12);assert.equal(new Set(result.houses.map(h=>h.house)).size,12);assert.equal(result.editorial,12);
    assert.deepEqual(result.legend.slice().sort(),['忌','权','禄','科'].sort());
    assert.equal(result.readings.filter(x=>x.title.startsWith('بيت ')).length,12);
    assert.equal(result.flow,unknown?0:4);if(!unknown)assert.ok(result.decade>=8);else assert.equal(result.decade,0);
    assert.ok(result.text.includes('قراءة المجال')&&result.readings.some(x=>x.id==='zw-reading-transformations'));
    if(unknown)assert.ok(result.text.includes('لم تُحدَّد الساعة')&&result.text.includes('ساعة افتراضية'));
    if(!ref[key])ref[key]=result;
    if(!svgSeen.has(sha(result.svg))){svgSeen.add(sha(result.svg));console.log('ZIWEI_SVG_GZIP '+JSON.stringify({key,svgHash:sha(result.svg),rawSha:crypto.createHash('sha256').update(result.svg).digest('hex'),gzip:zlib.gzipSync(Buffer.from(result.svg,'utf8')).toString('base64')}));}
    const equal=JSON.stringify(result)===JSON.stringify(ref[key]);
    if(!equal){for(const k of Object.keys(result)){const a=JSON.stringify(ref[key][k]),b=JSON.stringify(result[k]);if(a===b)continue;let i=0;while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;console.log('ZIWEI_DIFF '+JSON.stringify({stage,field:k,firstDifference:i,oldLen:a.length,newLen:b.length,before:a.slice(Math.max(0,i-100),i+250),after:b.slice(Math.max(0,i-100),i+250)}));}}
    console.log('ZIWEI_RESULT '+JSON.stringify({stage,key,digest,equal,hashes:Object.fromEntries(Object.keys(result).map(k=>[k,sha(result[k])])),houses:result.houses.map(h=>({house:h.house,name:h.name,stars:h.stars.map(s=>s.id+':'+s.hua)})),readings:result.readings.length,editorial:result.editorial,flow:result.flow,decade:result.decade,ready}));
    assert.equal(digest,expected[key],key+' exact settled chart, houses, stars and all readings');assert.ok(equal);assert.equal(result.readings.length,18);assert.equal(result.decade,unknown?0:9);return {ready,digest,equal};
  }
  await fill();await fields();const known=await submit(false,1);
  const h=await out.locator('[data-zw-house]').first().getAttribute('data-zw-reading'),ts=Date.now();await out.locator('[data-zw-reading="'+h+'"]').click();await out.locator('#zw-reading-'+h+'[open] .zw-reading-body').waitFor({state:'visible'});const first=Date.now()-ts;await out.locator('#zw-reading-'+h+' .zw-close').click();assert.equal(await out.locator('#zw-reading-'+h).getAttribute('open'),null);
  await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await fields();await p.locator('#zw-notime').check();const unknown=await submit(true,2);
  await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.locator('#zw-notime').uncheck();await fill();await fields();const again=await submit(false,3);
  await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await fields();await p.locator('#zw-notime').check();const unknownAgain=await submit(true,4);
  await edit.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.locator('#zw-notime').uncheck();await fill();await fields();const again2=await submit(false,5);
  await fresh.waitFor({state:'visible'});await fresh.click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.waitForFunction(()=>!document.querySelector('#zw-date').value&&!document.querySelector('#zw-time').value&&!document.querySelector('#zw-name').value);assert.equal(await p.locator('#zw-notime').isChecked(),false);assert.equal(await out.locator('.aq-zw-chart').count(),0);
  assert.deepEqual(errors,[]);console.log('ZIWEI_ROUTE_REGRESSION '+JSON.stringify({startup,known,unknown,again,unknownAgain,again2,first,blockedCount:blocked.length,errors}));await context.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
