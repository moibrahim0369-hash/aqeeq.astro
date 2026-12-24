import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright');
const base=process.env.AQ_RESULT_TEST_ORIGIN||'http://127.0.0.1:8765';
import fs from 'node:fs';
const data=JSON.parse(fs.readFileSync('assets/data/gk-editorial-expanded.v1.json','utf8'));
const cases=[390,1280];
const browser=await chromium.launch({headless:true});
const failures=[];
async function test(width){const [route,formId,outId,title,wantsPlace]=['gene-keys','gk-form','gk-out','مفاتيح جيناتك',true]; const page=await browser.newPage({viewport:{width,height:844},locale:'ar-EG'});
 let editorialRequests=0;page.on('request',r=>{if(r.url().includes('/gk-editorial-expanded.v1.json'))editorialRequests++;});
 const errors=[];page.on('pageerror',e=>errors.push(String(e.message).slice(0,180)));
 try{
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
  if(wantsPlace){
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
  if(['lpresult','syn-result'].includes(outId)){const link=page.locator('nav.lpm-modes:visible [data-name-identity-nav]').first();await link.waitFor({state:'visible',timeout:10000});if(await link.getAttribute('href')!=='/name-identity/')throw Error('Identity sibling route incorrect');}
  await page.locator('#'+formId).evaluate(f=>f.requestSubmit(f.querySelector('button[type=submit]')));
  await page.locator('#'+outId+':not([hidden])').waitFor({state:'visible',timeout:25000});
  const card=page.locator('.aq-result-banner[data-aqrb="'+outId+'"]');
  await card.waitFor({state:'visible',timeout:20000});
  const actual=await card.locator('h2').first().innerText();
  if(/^(رجوع|عودة|الخلف)$/.test(actual)||title&&!actual.includes(title))throw Error('Unexpected title: '+actual);
  if(await card.count()!==1)throw Error('Duplicate result banners');
  if(await card.locator('.aqrb-matrix-profile').count()!==1)throw Error('Missing compact profile');
  const summary=await card.locator('.aqrb-matrix-details').innerText();
  if(!summary.includes('تاريخ الميلاد')||!summary.includes('1996'))throw Error('Birth date missing: '+summary);
  if(wantsPlace&&outId!=='result'&&!summary.includes('مكان الميلاد'))throw Error('Selected place missing: '+JSON.stringify(info));
  for(const action of ['edit','new','download'])if(!await card.locator('[data-aqrb-action="'+action+'"]').first().isVisible())throw Error('Missing action '+action);
  const visibleLegacy=await page.locator('#'+outId+' [data-aqrb-legacy]').evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).length);
  if(visibleLegacy)throw Error('Legacy summary still visible: '+visibleLegacy);
  // Confirm genuine rendered reading, not merely the new summary.
  const real=await page.locator('#'+outId).evaluate(n=>!!n.querySelector('svg,.aqm-shell,.sj-board,.kg-grid,.zw-grid,.nd-root,.lpt-svg,article,h2,h3'));
  if(!real)throw Error('No rendered native chart/reading');
  if(outId==='gk-out'){
   if(editorialRequests!==0)throw Error('Editorial corpus fetched before opening');
   const chart=page.locator('svg.aq-gk-profile');
   const values=await chart.evaluate(svg=>({wheel:[...svg.querySelectorAll('[data-gk-gate]')].map(n=>+n.dataset.gkGate),spheres:[...svg.querySelectorAll('[data-gk-sphere]')].map(n=>({key:n.dataset.gkSphere,value:n.dataset.gkValue,label:n.dataset.gkLabel})),paths:svg.querySelectorAll('[data-gk-path]').length,highlight:[...svg.querySelectorAll('[data-gk-highlight]')].map(n=>+n.dataset.gkGate)}));
   const expectedWheel=await page.evaluate(()=>AqeeqGeneKeys.WHEEL.slice());
   if(values.wheel.length!==64||new Set(values.wheel).size!==64||values.wheel.some((v,i)=>v!==expectedWheel[i]))throw Error('Incomplete Gene Keys wheel');
   if(values.spheres.length!==11||values.paths!==11||new Set(values.highlight).size!==new Set(values.spheres.map(s=>+s.value.split('.')[0])).size||values.spheres.some(s=>!values.highlight.includes(+s.value.split('.')[0])))throw Error('Incorrect Gene Keys placements or highlights');
   const sections=page.locator('#gk-out [data-gk-organized] .aqm-acc-item');
   if(await sections.count()!==11||await page.locator('#gk-out .gk-group-title').count()!==3)throw Error('Missing Gene Keys details');
   for(const sphere of values.spheres){
    const item=page.locator('#gk-acc-'+sphere.key),header=item.locator('.aqm-acc-header'),body=item.locator('.aqm-acc-body');
    if(await body.isVisible()||!(await header.textContent()).includes(sphere.value))throw Error('Incorrect Gene Keys reading '+sphere.key);
    await header.click();await body.waitFor({state:'visible',timeout:5000});
    const extended=body.locator('[data-gk-editorial]');await extended.waitFor({state:'visible',timeout:10000});
    if(await extended.count()!==1||await extended.getAttribute('data-gk-editorial')!==sphere.value||await extended.getAttribute('data-gk-editorial-sphere')!==sphere.key)throw Error('Incorrect key reading binding '+sphere.key);
    const [gate,line]=sphere.value.split('.').map(Number), content=await extended.locator('p').allTextContents();
    for(const p of [...data.keys[gate],...data.spheres[sphere.key],...data.lines[line],data.positionLines[sphere.key][line-1],data.connections[sphere.key].text])if(!content.includes(p))throw Error('Missing expanded paragraph '+sphere.key);
    const original=await body.evaluate(n=>{const copy=n.cloneNode(true);copy.querySelector('[data-gk-editorial]')?.remove();return copy.textContent;});const originalTerms=await page.evaluate(g=>[...AQ_GK[g].s,...AQ_GK[g].g,...AQ_GK[g].i,AQ_GKX[g].sc,AQ_GKX[g].use,AQ_GKX[g].av],gate);
    if(!originalTerms.every(t=>original.includes(t)))throw Error('Legacy spectrum or prose lost '+sphere.key);
    if((await body.textContent()).trim().split(/\s+/).length<800)throw Error('Reading too short '+sphere.key);
    if(editorialRequests!==1)throw Error('Expected one lazy fetch, got '+editorialRequests);
    await item.locator('.gk-close-detail').click();await body.waitFor({state:'hidden',timeout:5000});
   }
   const box=await chart.boundingBox();if(!box||box.width>width||box.height<box.width*1.1)throw Error('Gene Keys chart overflows mobile viewport');
   await chart.locator('[data-gk-sphere="pearl"]').click();await page.locator('#gk-acc-pearl .aqm-acc-body').waitFor({state:'visible'});
   await chart.locator('[data-gk-sphere="iq"]').focus();await page.keyboard.press('Enter');await page.locator('#gk-acc-iq .aqm-acc-body').waitFor({state:'visible'});
   await page.evaluate(()=>{window.__gkExportLabels=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(txt,...args){window.__gkExportLabels.push(String(txt));return fill.call(this,txt,...args)}});
   const downloadPromise=page.waitForEvent('download',{timeout:20000});await card.locator('[data-aqrb-action=download]').click();
   const png=await downloadPromise;const bytes=fs.readFileSync(await png.path());
   if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==1920||bytes.readUInt32BE(20)<3000)throw Error('Gene Keys PNG missing or low-resolution');
   const labels=await page.evaluate(()=>window.__gkExportLabels);
   for(const label of ['مفاتيح خريطتك الشخصية','عقيق أسترو',...values.spheres.flatMap(s=>[s.label,s.value])])if(!labels.includes(label))throw Error('Missing Gene Keys exported detail '+label);
   if(await page.locator('#gk-out [data-gk-editorial]').count()!==11)throw Error('Duplicate or missing extended sections');
   console.log('PASS Gene Keys vector, 64 keys, 11 spheres, PNG '+bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
  }
  await card.locator('[data-aqrb-action=edit]').first().click();
  await page.locator('#gk-form').waitFor({state:'visible',timeout:10000});
  await page.locator('#gk-f-date').evaluate(n=>{n.value='1999-09-25';n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));});
  await page.locator('#gk-form').evaluate(f=>f.requestSubmit(f.querySelector('button[type=submit]')));
  await page.locator('#gk-out:not([hidden])').waitFor({state:'visible',timeout:25000});
  if(await page.locator('#gk-out [data-gk-editorial]').count())throw Error('Old reading persisted after recalculation');
  const val=await page.locator('svg.aq-gk-profile [data-gk-sphere="lifework"]').getAttribute('data-gk-value');
  await page.locator('#gk-acc-lifework .aqm-acc-header').click();
  const expanded=page.locator('#gk-acc-lifework [data-gk-editorial]');
  await expanded.waitFor({state:'visible',timeout:10000});
  if(await expanded.getAttribute('data-gk-editorial')!==val||editorialRequests!==1)throw Error('Recalculated result not bound to new key or cache');
  if(errors.length)throw Error('Unexpected page error '+errors.join('; '));
  console.log('PASS editorial mobile/desktop '+width);
 }catch(e){console.error('FAIL Gene Keys editorial '+width, e.message,errors);failures.push(width);}
 finally{await page.close();}
}
for(const width of cases)await test(width);
await browser.close();
if(failures.length)process.exitCode=1;
