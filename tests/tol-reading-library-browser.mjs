import {createRequire} from 'node:module';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright');
const lib=JSON.parse(fs.readFileSync('assets/data/tol-reading-library.v1.json','utf8'));
const depth=JSON.parse(fs.readFileSync('assets/data/tol-path-depth.v1.json','utf8'));
const words=t=>t.trim().split(/\s+/).length;
for(let n=11;n<=32;n++)assert.ok(words(lib.paths[n]+' '+depth.paths[n].p.join(' '))>=575,'Thin path '+n);
for(const role of ['sun','asc'])assert.equal(depth.roles[role].length,12);
for(const key of ['mercy','severity','balance'])assert.ok(words(lib.pillars[key].p+' '+depth.pillars[key].p.join(' '))>=400);
const keys=['kether','chokmah','binah','daat','chesed','geburah','tiphareth','netzach','hod','yesod','malkuth'];
const base=process.env.AQ_RESULT_TEST_ORIGIN||'http://127.0.0.1:8765';
assert.equal(lib.signs.length,12);
assert.equal(Object.keys(lib.cores).length,11);
const distinct=new Set();
for (const k of keys) {
 assert.equal(lib.placements[k].length,12);
 assert.ok(lib.cores[k].p.join(' ').length>1000);
 for (const p of lib.placements[k]) { assert.ok(p.length>250); distinct.add(p); }
 assert.ok(lib.supplement[k].p.length>300);
 assert.ok(lib.conditions[k].mid.length>400);
}
assert.equal(distinct.size,132);
for(let p=11;p<=32;p++)assert.ok(lib.paths[p].length>300);
for(const role of ['sun','asc'])assert.equal(lib.roles[role].length,12);
const browser=await chromium.launch({headless:true});
try {
 for (const width of [390,1280]) {
  const page=await browser.newPage({viewport:{width,height:844},locale:'ar-EG'});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  let requests=0,depthRequests=0;page.on('request',r=>{if(r.url().includes('tol-reading-library.v1.json')) requests++;if(r.url().includes('tol-path-depth.v1.json')) depthRequests++;});
  const formId='tol-form',outId='tol-out',route='tree-of-life';
  await page.goto(base+'/'+route+'/',{waitUntil:'domcontentloaded',timeout:40000});
  await page.locator('#'+formId).waitFor({state:'visible',timeout:30000});
  await page.waitForFunction(id=>{const b=document.querySelector('#'+id+' button[type=submit]');return !!b&&!b.disabled;},formId,{timeout:30000});
  const info=await page.evaluate(id=>{
   const form=document.getElementById(id),dispatch=(n)=>{n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));};
   const set=(n,v)=>{if(n){n.value=v;dispatch(n);}};
   for(const n of form.querySelectorAll('input[id*="name"],input[id$="-n"],input[id$="-n1"],input[id$="-n2"]'))set(n,'اختبار');
   for(const n of form.querySelectorAll('input[type=date]'))set(n,'1996-06-14');
   for(const n of form.querySelectorAll('input[type=time]'))set(n,'10:15');
   for(const n of form.querySelectorAll('input[type=checkbox][id*="unknown"],input[type=checkbox][id*="notime"]')){n.checked=false;dispatch(n);}
   for(const n of form.querySelectorAll('select')){
    let desired=n.matches('.aq-ds-y,.aq-dsx-y')?'1996':n.matches('.aq-ds-m,.aq-dsx-m')?'6':n.matches('.aq-ds-d,.aq-dsx-d')?'14':null;
    if(/gender/.test(n.id))desired=/2|second|female|\-b/.test(n.id)?'female':'male';
    if(desired&&[...n.options].some(o=>o.value===desired))set(n,desired);
   }
   for(const n of form.querySelectorAll('select[id$="-city"]')){
    const options=[...n.options],choice=options.find(o=>/القاهرة|Cairo/i.test(o.textContent))||options.find(o=>o.value&&o.value!=='manual');
    if(choice)set(n,choice.value);
    else if(options.some(o=>o.value==='manual')){set(n,'manual');const pre=n.id.slice(0,-5);set(document.getElementById(pre+'-lat'),'30.04');set(document.getElementById(pre+'-lon'),'31.23');set(document.getElementById(pre+'-off'),'2');}
   }
   for(const n of form.querySelectorAll('select[id$="-tz"]'))if([...n.options].some(o=>o.value==='2'))set(n,'2');
   // A custom time picker can replace the original input's type or clear
   // it when its unknown checkbox/city controls change. Populate the original
   // field after those dependent controls, and sync any hour/minute selects.
   for(const n of form.querySelectorAll('select')){
    const hint=(n.id+' '+n.className+' '+(n.getAttribute('aria-label')||'')).toLowerCase();
    let desired=/minute|دقيقة|aq-ts-m/.test(hint)?'15':/hour|ساعة|aq-ts-h/.test(hint)?'10':/period|am-pm|صباح|مساء/.test(hint)?'am':null;
    if(desired){const option=[...n.options].find(o=>o.value===desired||o.value===desired.padStart(2,'0')||o.textContent.trim()===desired);if(option)set(n,option.value);}
   }
   for(const n of form.querySelectorAll('input[id$="-time"],input[type=time]'))if(!n.disabled){n.value='10:15';dispatch(n);if(n.value!=='10:15')n.value='10:15';}
   // Exercise the actual native event path with values in the original controls;
   // no synthetic result markup and no call to a private calculation API.
   const submit=form.querySelector('button[type=submit]');
   const ids=[...form.querySelectorAll('input,select')].map(n=>[n.id,n.value]).filter(x=>x[0]);
   return ids;
  },formId);
  // The unified place atlas now requires an actual listed city selection.
  // Use the public chooser just as a visitor would rather than setting the hidden select.
  {
   const form=page.locator('#'+formId);
   for(const summary of await form.locator('details.cp-more:not([open]) summary').all())if(await summary.isVisible())await summary.click();
   const cityIds=await form.locator('select[id$="-city"]').evaluateAll(nodes=>nodes.map(n=>n.id));
   if(!cityIds.length)throw Error('Missing birth place selector for '+route);
   for(const id of cityIds){
    const q=form.locator('[data-aq-city-id="'+id+'"]');
    await q.waitFor({state:'attached',timeout:15000});
    await q.evaluate(n=>{for(let p=n.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;});
    await q.waitFor({state:'visible',timeout:15000});
    await q.locator('input').fill('+20');
    await q.getByRole('button',{name:/مصر/}).first().click();
    await q.locator('input').fill('Fayoum');
    await q.getByRole('button',{name:/الفيوم/}).first().click();
    if(!await form.locator('#'+id).inputValue())throw Error('Place selection did not persist: '+id);
   }
  }

  assert.equal(requests,0,'Data must not be requested before opening reading');
  await page.locator('#'+formId).evaluate(f=>f.requestSubmit(f.querySelector('button[type=submit]')));
  await page.locator('#'+outId+':not([hidden])').waitFor({state:'visible',timeout:25000});
  const out=page.locator('#tol-out');
  const chart=out.locator('svg.aq-tol-tree');
  assert.equal(await chart.locator('g[data-seph]').count(),11);
  assert.equal(await chart.locator('g[data-tree-path]').count(),22);
  assert.equal(await out.locator('.aqm-acc-item').count(),15);
  const geometry=svg=>({viewBox:svg.getAttribute('viewBox'),sun:svg.dataset.tolSunPath,asc:svg.dataset.tolAscPath,dominant:svg.dataset.tolDominant,groups:[...svg.querySelectorAll('g[data-seph],g[data-tree-path]')].map(g=>({key:g.dataset.seph||g.dataset.treePath,position:g.dataset.tolPosition||'',text:g.textContent,shapes:[...g.querySelectorAll('circle,path,line,text')].map(el=>[el.tagName,...['d','cx','cy','r','x','y','x1','y1','x2','y2','fill','stroke'].map(a=>el.getAttribute(a))])}))});
  const before=await chart.evaluate(geometry);
  assert.equal(requests,0,'Data must stay lazy after calculation');
  assert.equal(depthRequests,0,'Path depth must stay lazy after calculation');
  for(const key of [...keys,'pillar','sunpath','ascpath']){
    const card=out.locator('#tol-acc-'+key);
    await card.locator('.aqm-acc-header').click();
    const added=card.locator('[data-tol-library]');
    await added.waitFor({state:'visible',timeout:30000});
    assert.equal(await added.count(),1);
    if(keys.includes(key)){
     assert.equal(depthRequests,0,'Sphere reads must not fetch path depth');
     const position=await chart.locator('g[data-seph="'+key+'"]').getAttribute('data-tol-position');
     const idx=lib.signs.findIndex(s=>position.startsWith(s+' '));
     const reading=lib.placements[key][idx].split(/\n\n/)[0];
     assert.ok((await added.innerText()).includes(reading));
     const stateText=(await card.locator('.aqm-bn').nth(1).innerText()).trim();
     const state=stateText==='قوة'?'strong':stateText.startsWith('تحد')?'weak':'mid';
     assert.ok((await added.innerText()).includes(lib.conditions[key][state]));
     assert.ok((await card.locator('.aqm-acc-body').innerText()).includes('موضع الكوكب في برجك'));
    }
    if(key==='pillar'){ for(const p of Object.values(depth.pillars))assert.ok((await added.innerText()).includes(p.p[0])); }
    if(key==='sunpath'||key==='ascpath'){
      const isSun=key==='sunpath',n=Number(await chart.getAttribute(isSun?'data-tol-sun-path':'data-tol-asc-path'));
      const idx=[15,16,17,18,19,20,22,24,25,26,28,29].indexOf(n);
      assert.ok((await added.innerText()).includes(depth.roles[isSun?'sun':'asc'][idx]));
      assert.ok((await added.innerText()).includes(depth.paths[n].p[0]));
    }
    await card.locator('.tol-close-detail').click();
    await added.waitFor({state:'hidden'});
    await card.locator('.aqm-acc-header').click();
    assert.equal(await added.count(),1);
    await card.locator('.tol-close-detail').click();
  }
  assert.equal(requests,1,'Exactly one library network request');
  assert.equal(depthRequests,1,'Exactly one separate path depth request');
  await out.locator('#tol-acc-allpaths .aqm-acc-header').click();
  for(let n=11;n<=32;n++){
    const row=out.locator('[data-tol-path-row="'+n+'"] details');
    await row.locator('summary').click();
    const reading=row.locator('[data-tol-library]');
    await reading.waitFor({state:'visible',timeout:10000});
    assert.ok((await reading.innerText()).includes(lib.paths[n]));
    assert.ok((await reading.innerText()).includes(depth.paths[n].p[0]));
    assert.ok(words(await reading.innerText())>=575);
    await row.locator('summary').click();
  }
  await out.locator('#tol-acc-allpaths .tol-close-detail').click();
  assert.deepEqual(await chart.evaluate(geometry),before,'Calculated positions and geometry remain unchanged by reading opens');
  await chart.locator('[data-seph="hod"]').click();
  await out.locator('#tol-acc-hod [data-tol-library]').waitFor({state:'visible'});
  await chart.locator('[data-tree-path="11"]').focus();
  await page.keyboard.press('Enter');
  await out.locator('[data-tol-path-row="11"] [data-tol-library]').waitFor({state:'visible'});
  const banner=page.locator('.aq-result-banner[data-aqrb="tol-out"]');
  await page.evaluate(()=>{window.__tolExportLabels=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(txt,...args){window.__tolExportLabels.push(String(txt));return fill.call(this,txt,...args)};});
  const downloadPromise=page.waitForEvent('download',{timeout:20000});
  await banner.locator('[data-aqrb-action=download]').click();
  const png=await downloadPromise;const bytes=fs.readFileSync(await png.path());
  assert.equal(bytes.toString('hex',0,8),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),1680);
  assert.ok(bytes.readUInt32BE(20)>=3400);
  const labels=await page.evaluate(()=>window.__tolExportLabels);
  for(const label of ['ملخص شجرة حياتك','موضع الشمس','موضع القمر','الطالع · ملكوت','العمود الغالب','طريق الشمس','طريق الطالع','عقيق أسترو'])assert.ok(labels.includes(label),'Missing exported detail '+label);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'No horizontal page overflow');
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('Tree of Life',width,'passed 14 accordion and 22 row tests; 132 entries covered statically.');
  await page.close();
 }
} finally { await browser.close(); }
