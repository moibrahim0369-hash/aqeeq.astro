import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(new URL('.',import.meta.url).pathname,'..'),base='http://127.0.0.1:8765';
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');

const expected={known:'12cb2d7cca8ee25b89c6c648f40637b996dca8274479851f6e9d0bb59be51130',unknown:'7deae3a42e1a2cb7aaf521a6d4cd7c91783f3dc772f634b55dd8ef86f06081df'};
const noteText='نظام الحساب: سيديريال لاهيري · تقسيمات باراشارا · البيوت بالبرج الكامل. الرسم المتاح هنا شمالي أو جنوبي فقط.';
const baseSnapshots={};
const hello=fs.readFileSync(path.join(root,'vedic-d9-navamsa/index.html'),'utf8');
const anchor='<script src="assets/js/aq-native-runtime-7.min.js';
assert.equal(hello.split(anchor).length,2);
const noteScript="/* Keep the original Varga methodology note when the standalone D9 chart\n   redraws its own children. This never creates a note or changes its wording;\n   only the original note removed from the still-active card can be restored. */\n(() => {\n  'use strict';\n  const canonical = () =>\n    /^\\/vedic-d9-navamsa\\/(?:index\\.html)?$/.test(location.pathname) &&\n    window.AqNativeRoute?.hash === '#astro-maps/sidereal' &&\n    window.AqNativeRoute.params?.vedic === 'c:9' &&\n    !['vedic','legacy','print','pdf','embed','download','checkout','payment','result'].some(k => new URLSearchParams(location.search).has(k));\n  if (!canonical()) return;\n  function install() {\n    const root = document.getElementById('eam-content');\n    if (!root || root.__aqNavamsaMethodNote) return;\n    root.__aqNavamsaMethodNote = true;\n    const observer = new MutationObserver(records => {\n      if (!root.isConnected) { observer.disconnect(); return; }\n      if (!canonical() || location.hash !== '#astro-maps/sidereal') return;\n      for (const record of records) {\n        const card = record.target;\n        if (card.nodeType !== 1 || !card.isConnected || !card.matches('.vc-card') ||\n            !card.closest('#eam-result[data-vh=\"c:9\"] details[data-vh-g=\"c:9\"].vc-detail-flat')) continue;\n        const note = [...record.removedNodes].find(n => n.nodeType === 1 && n.matches('p.aq-varga-method.eam-note'));\n        if (!note || card.querySelector('.aq-varga-method')) continue;\n        const wrap = card.querySelector(':scope > .vc-chartwrap');\n        if (!wrap?.querySelector('svg.vc-svg')) continue;\n        // A genuine chart redraw replaces the chart wrapper too. Ignore a\n        // standalone note removal by another UI action.\n        const redrawn = records.some(r => r.target === card && [...r.addedNodes].includes(wrap));\n        if (redrawn) wrap.after(note);\n      }\n    });\n    observer.observe(root, { childList:true, subtree:true });\n  }\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once:true });\n  else install();\n})();\n";
const edited=hello.replace(anchor,'<script defer src="/__d9-note-experiment.js"></script>'+anchor);
const series=[{width:390,variant:'baseline'},{width:390,variant:'candidate'},{width:1280,variant:'baseline'},{width:1280,variant:'candidate'}],records=[];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [index,{width,variant}] of series.entries()){
  const context=await browser.newContext({viewport:{width,height:width===390?844:900},isMobile:width===390,hasTouch:width===390,locale:'ar-EG',timezoneId:'Africa/Cairo',deviceScaleFactor:1,serviceWorkers:'block'}),p=await context.newPage(),errors=[],blocked=[];
  p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{try{window.__aqLongTasks=[];new PerformanceObserver(ls=>{for(const e of ls.getEntries())window.__aqLongTasks.push(e.duration)}).observe({type:'longtask',buffered:true})}catch{}});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'){blocked.push(u.origin);return r.abort();}if(u.pathname==='/__d9-note-experiment.js')return r.fulfill({body:noteScript,contentType:'application/javascript'});if(u.pathname==='/vedic-d9-navamsa/'||u.pathname==='/vedic-d9-navamsa/index.html')return r.fulfill({body:variant==='candidate'?edited:hello,contentType:'text/html; charset=utf-8'});let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f});}catch{return r.fulfill({status:404,body:'fixture missing'});}});
  await p.goto(base+'/vedic-d9-navamsa/',{waitUntil:'load',timeout:60000});
  const form=p.locator('#eam-form'),pick=p.locator('#eam-b-date+.aq-ds'),time=p.locator('#eam-b-time+.aq-dsx'),btn=form.locator('button[type=submit]').first(),out=p.locator('#eam-result'),card=p.locator('#astro-maps .aq-result-banner[data-aqrb="eam-result"]'),panel=out.locator('details[data-vh-g="c:9"].vc-detail-flat');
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
  const chart=panel.locator('svg.vc-svg'),narrative=panel.locator('.vn-reading'),positions=panel.locator('.vc-positions');
  async function snapshot(unknown){
   return p.evaluate(unknown=>{const o=document.querySelector('#eam-result'),v=o.querySelector('details[data-vh-g="c:9"].vc-detail-flat'),b=document.querySelector('.aq-result-banner[data-aqrb="eam-result"]'),c=AqVedic.last.ch,reading=v.querySelector('.vn-reading'),map=AqVedicChart.build(c,9);
   return {card:b.textContent,reading:v.textContent,markup:reading.outerHTML,positions:v.querySelector('.vc-positions').outerHTML,guide:v.querySelector('.vc-guide')?.outerHTML||null,svg:[...v.querySelectorAll('svg')].map(n=>n.outerHTML),native:{known:c.known,asc:c.asc,mc:c.mc,bodies:c.bodies},map,facts:AqVedicNarratives.facts(map),head:v.querySelector('summary')?.textContent||null};},unknown);
  }
  async function settle(unknown){let result=await snapshot(unknown),key=JSON.stringify(result),t=Date.now(),deadline=t+10000;while(Date.now()<deadline){await p.waitForTimeout(100);let newResult=await snapshot(unknown),next=JSON.stringify(newResult);if(key!==next){result=newResult;key=next;t=Date.now();}if(Date.now()-t>=500)return result;}throw Error('D9 result did not stabilize');}
  async function assertChart(style){
   await chart.waitFor({state:'visible',timeout:20000});assert.equal(await chart.locator('.vc-house').count(),12);const classes=await chart.getAttribute('class');assert.ok(classes?.split(/\s+/).includes('vc-'+style),'Expected '+style+' geometry, actual classes '+classes);
   assert.deepEqual(await chart.evaluate(svg=>Object.fromEntries([...svg.querySelectorAll('.vc-body[data-planet]')].map(p=>[p.dataset.planet,[Number(p.closest('.vc-house').dataset.sign),Number(p.closest('.vc-house').dataset.house)]]))),await p.evaluate(()=>{const m=AqVedicChart.build(AqVedic.last.ch,9);return Object.fromEntries([['lagna',[m.lagna,1]],...m.items.map(x=>[x.key,[x.sign,x.house+1]])]);}));
   const rect=await chart.boundingBox();assert.ok(rect&&rect.width<=width&&rect.height>100);
  }
  async function readyReadings(unknown){
   await narrative.locator('.vn-head').waitFor({state:'visible',timeout:20000});
   if(unknown){await narrative.locator('.vn-limit').waitFor({state:'visible'});assert.match(await narrative.locator('.vn-limit').textContent(),/من دون وقت ميلاد معروف/);assert.equal(await narrative.locator('.vn-house,.vn-planet').count(),0);}
   else {const facts=await p.evaluate(()=>AqVedicNarratives.facts(AqVedicChart.build(AqVedic.last.ch,9)));assert.equal(await narrative.locator('.vn-house').count(),facts.groups.length);assert.equal(await narrative.locator('.vn-planet').count(),facts.groups.flatMap(x=>x.items).length);assert.ok(facts.groups.length>2);assert.ok((await narrative.textContent()).trim().length>2000);}
  }
  async function submit(key,unknown){
   const start=Date.now();await form.evaluate(f=>f.requestSubmit(f.querySelector('button[type=submit]')));await out.waitFor({state:'visible',timeout:30000});await card.waitFor({state:'visible',timeout:20000});await p.waitForFunction(()=>!!window.AqVedic?.last&&document.getElementById('eam-result')?.classList.contains('vh-ready'),null,{timeout:25000});await panel.waitFor({state:'visible',timeout:25000});
   assert.equal(await out.getAttribute('data-vh'),'c:9');assert.equal(await p.evaluate(()=>!!AqVedic.last.ch.known),!unknown);assert.equal(await panel.count(),1);assert.equal(await panel.evaluate(x=>x.open),true);assert.equal(await p.locator('.aq-d1-vargas').count(),0);
   await chart.waitFor({state:'visible',timeout:20000});console.log('D9_INITIAL_STYLE '+JSON.stringify(await panel.evaluate(v=>({svg:v.querySelector('svg.vc-svg')?.getAttribute('class'),buttons:[...v.querySelectorAll('button[data-s]')].map(n=>({s:n.dataset.s,c:n.className})),setting:localStorage.getItem('aq-vedic-style')}))));
   const initialClasses=await chart.getAttribute('class');const initialStyle=initialClasses.includes('vc-south')?'south':initialClasses.includes('vc-north')?'north':null;assert.ok(initialStyle,'No known initial D9 geometry: '+initialClasses);
   await assertChart(initialStyle);await readyReadings(unknown);const ready=Date.now()-start;
   const note=panel.locator('.aq-varga-method');
   await note.waitFor({state:'visible',timeout:20000});assert.equal(await note.count(),1);
   const originalNote=await note.evaluate(n=>{window.__d9OriginalMethodNote=n;return {html:n.outerHTML,copy:n.textContent,after:n.previousElementSibling?.classList.contains('vc-chartwrap')};});
   assert.equal(originalNote.copy,noteText);assert.equal(originalNote.after,true);
   const before=await settle(unknown),snapshots=[before];let first=0;
   async function methodState(stage){
    if(variant==='candidate'){
     await note.waitFor({state:'visible',timeout:15000});assert.equal(await note.count(),1);
     const state=await note.evaluate(n=>({html:n.outerHTML,copy:n.textContent,after:n.previousElementSibling?.classList.contains('vc-chartwrap'),identity:n===window.__d9OriginalMethodNote}));
     assert.deepEqual(state,{...originalNote,identity:true},'method note must be the original node after '+stage);
    }else assert.equal(await note.count(),0,'baseline original disappearance at '+stage);
   }
   const ps=positions.locator('summary'),wasOpen=await positions.evaluate(e=>e.open);if(!wasOpen)await ps.click();await positions.locator('.vc-rows').waitFor({state:'visible'});assert.equal(await positions.locator('.vc-r').count(),9);snapshots.push(await snapshot(unknown));if(!wasOpen)await ps.click();
   if(!unknown){
    const houses=await narrative.locator('.vn-house').all();for(const [i,h] of houses.entries()){const was=await h.evaluate(n=>n.open);const t=Date.now();if(!was)await h.locator(':scope > summary').click();await h.locator('.vn-house-body').waitFor({state:'visible'});if(i===1)first=Date.now()-t;assert.ok((await h.locator('.vn-house-body').textContent()).trim().length>100);
     const facts=h.locator('.vn-facts'),prior=await facts.evaluate(n=>n.open);if(!prior)await facts.locator('summary').click();await facts.locator('ul').waitFor({state:'visible'});assert.ok(await facts.locator('li').count()>=2);snapshots.push(await snapshot(false));if(!prior)await facts.locator('summary').click();if(!was)await h.locator(':scope > summary').click();}
   }
   // Real diagram controls redraw local narrative. Both original raw geometries
   // and all rendered reading text must stay exact.
   const other=initialStyle==='north'?'south':'north';await panel.locator('button[data-s="'+(other==='north'?'n':'s')+'"]').click();await assertChart(other);await readyReadings(unknown);snapshots.push(await settle(unknown));await methodState('alternate');
   await panel.locator('button[data-s="'+(initialStyle==='north'?'n':'s')+'"]').click();await assertChart(initialStyle);await readyReadings(unknown);const again=await settle(unknown);await methodState('redrawn');if(variant==='candidate')assert.deepEqual(again,before,'fixed original geometry redraw must be byte identical');
   // The legacy default painter and its explicit redraw have differing raw output; keep both states, compare all bytes across baseline/candidate.
   for(const field of ['card','markup','positions','guide','native','map','facts','head'])assert.deepEqual(again[field],before[field],'Redraw changed native semantic field '+field);
   for(const field of ['reading','svg']){const x=JSON.stringify(before[field]),y=JSON.stringify(again[field]);let n=0;while(n<Math.min(x.length,y.length)&&x[n]===y[n])n++;if(x!==y)console.log('D9_BASELINE_REDRAW_STATE '+JSON.stringify({width,index,variant,key,field,leftLength:x.length,rightLength:y.length,leftDigest:sha(before[field]),rightDigest:sha(again[field]),firstDifference:n,before:x.slice(Math.max(0,n-60),n+170),after:y.slice(Math.max(0,n-60),n+170)}));}snapshots.push(again);
   assert.equal(await panel.evaluate(e=>e.open),true);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
   const digest=sha(snapshots),keyByWidth=width+':'+key;
   if(variant==='baseline'){
    assert.equal(digest,expected[key],'historical D9 baseline must retain strict digest');
    if(!baseSnapshots[keyByWidth])baseSnapshots[keyByWidth]=snapshots;
    else assert.deepEqual(snapshots,baseSnapshots[keyByWidth],'baseline repeated exact');
   }else{
    const historical=baseSnapshots[keyByWidth];assert.ok(historical,'independent original baseline required');
    const desired=historical.map((state,step)=>{
     if(step<historical.length-2){assert.ok(state.reading.includes(noteText));return state;}
     assert.ok(!state.reading.includes(noteText));const split=state.reading.split('تكبير الخريطة');assert.equal(split.length,2,'one native expand control anchor expected');
     return {...state,reading:split[0]+'تكبير الخريطة'+noteText+split[1]};
    });
    assert.deepEqual(snapshots,desired,'sole permitted difference is the exact original methodology sentence restored after each genuine redraw');
   }
   const equal=true;
   const record={key,digest,equal,ready,first,snapshots:snapshots.length,houses:await narrative.locator('.vn-house').count(),planets:await narrative.locator('.vn-planet').count(),fieldHashes:snapshots.map(s=>Object.fromEntries(Object.keys(s).map(k=>[k,sha(s[k])])))};console.log('D9_RESULT '+JSON.stringify({width,index,variant,...record}));return record;
  }
  await fill(false,true);const known=await submit('known',false);
  await card.locator('[data-aqrb-action="edit"]').click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});assert.equal(await p.locator('#eam-b-date').evaluate(el=>el.value),'1996-06-14');
  await fill(true,false);const unknown=await submit('unknown',true);
  await card.locator('[data-aqrb-action="new"]').click();await form.waitFor({state:'visible'});await out.waitFor({state:'hidden'});await p.waitForFunction(()=>!document.querySelector('#eam-b-date').value&&!document.querySelector('#eam-b-name').value);
  await fill(false,true);const again=await submit('known',false);
  assert.deepEqual(errors,[]);const summary={width,index,variant,startup,known,unknown,again,blockedCount:blocked.length,errors};records.push(summary);console.log('D9_METHOD_SAMPLE '+JSON.stringify(summary));await context.close();
 }
 const exact=records.every(r=>r.known.equal&&r.unknown.equal&&r.again.equal);console.log('D9_METHOD_NOTE_DIAGNOSTIC_PASS '+JSON.stringify({records,exact}));assert.ok(exact);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
