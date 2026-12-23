import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright');
const base=process.env.AQ_RESULT_TEST_ORIGIN||'http://127.0.0.1:8765';
const cases=[
 ['gene-keys','gk-form','gk-out','مفاتيح جيناتك',true],
 ['tree-of-life','tol-form','tol-out','شجرة حياتك',true],
 ['saju','sj-form','sj-result','الساجو',false],
 ['nine-star-ki','kg-form','kg-result','نجومك',false],
 ['zi-wei-dou-shu','zw-form','zw-result','زي وي دو شو',false],
 ['name-numerology','lpform','lpresult','أرقام اسمك',false],
 ['synastry','cp-form','cp-out','توافقكما',true],
 ['composite-chart','cp-form','cp-out','المركّبة',true],
 ['vedic-marriage-match','vm-form','vm-out','الزواج الفيدي',true],
 ['vedic-chart','eam-form','eam-result','',true],
 ['natal-chart','cform','result','خريطتك الفلكية',true],
 ['life-path','lpform','lpresult','مسار حياتك',false],
 ['life-path-compatibility','synastry-form','syn-result','مسارات حياتكما',false],
 ['destiny-matrix','mform','mresult','مصفوفة قدرك',false],
 ['destiny-matrix-child','mxk-form','mxk-result','مصفوفة طفلك',false],
 ['destiny-matrix-compatibility','mxc-form','mxc-result','مصفوفة توافقكما',false]
];
const browser=await chromium.launch({headless:true});
const failures=[];
async function test([route,formId,outId,title,wantsPlace]){
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'ar-EG'});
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
   // Exercise the actual native event path with values in the original controls;
   // no synthetic result markup and no call to a private calculation API.
   const submit=form.querySelector('button[type=submit]');
   const ids=[...form.querySelectorAll('input,select')].map(n=>[n.id,n.value]).filter(x=>x[0]);
   form.requestSubmit(submit);
   return ids;
  },formId);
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
  if(['gk-out','tol-out','sj-result','kg-result','zw-result'].includes(outId)){
   await card.locator('[data-aqrb-action=edit]').first().click();
   await page.locator('#'+formId).waitFor({state:'visible',timeout:10000});
   if(await card.count())throw Error('Result card remains after edit');
  }
  console.log('PASS',route,actual);
 }catch(e){const err=await page.locator('#'+formId+' .ferr, #'+formId+' [role=alert]').allTextContents().catch(()=>[]);console.error('FAIL',route,String(e.message).slice(0,300),'native form alerts',err,'page errors',errors.slice(0,4));failures.push(route);}
 finally{await page.close();}
}
// Independent pages; limit concurrent browser contexts to keep the engine responsive.
for(let i=0;i<cases.length;i+=3)await Promise.all(cases.slice(i,i+3).map(test));
await browser.close();
if(failures.length){console.error('Unverified:',failures.join(', '));process.exitCode=1;}
