import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright');
const base=process.env.AQ_RESULT_TEST_ORIGIN||'http://127.0.0.1:8765';
import fs from 'node:fs';
const registry=JSON.parse(fs.readFileSync('scripts/native-tool-pages.json','utf8'));
const groups=new Set(['chart','lifepath','matrix','astro-maps','saju','kigaku','ziwei','matrix-child','matrix-compat','lifepath-compat','compat','vedic-match','gk','tol']);
const separate=new Set(['sky','karmic','year2027']);
for(const [route,descriptor] of Object.entries(registry)){
 const group=descriptor.hash.split('/')[0];
 if(!groups.has(group)&&!separate.has(group))throw Error('Unmapped native result family: '+route);
}
console.log('Native registry coverage:',Object.entries(registry).filter(([,d])=>groups.has(d.hash.split('/')[0])).length,'shared-chart routes;',Object.entries(registry).filter(([,d])=>separate.has(d.hash.split('/')[0])).length,'separately owned routes');
const cases=[
 ['gene-keys','gk-form','gk-out','مفاتيح جيناتك',true],
 ['tree-of-life','tol-form','tol-out','شجرة حياتك',true],
 ['saju','sj-form','sj-result','ساجو',false],
 ['nine-star-ki','kg-form','kg-result','نجومك',false],
 ['zi-wei-dou-shu','zw-form','zw-result','زي وي دو شو',false],
 ['name-numerology','lpform','lpresult','أرقام اسمك',false],
 ['synastry','cp-form','cp-out','توافقكما',true],
 ['composite-chart','cp-form','cp-out','المركّبة',true],
 ['vedic-marriage-match','vm-form','vm-out','الزواج الفيدي',true],
 ['vedic-chart','eam-form','eam-result','',true],
 ['vedic-d9-navamsa','eam-form','eam-result','',true],
 ['vedic-dasha','eam-form','eam-result','',true],
 ['vedic-ashtakavarga','eam-form','eam-result','',true],
 ['vedic-sade-sati','eam-form','eam-result','',true],
 ['solar-return','eam-form','eam-result','العودة الشمسية',true],
 ['lunar-return','eam-form','eam-result','العودة القمرية',true],
 ['planetary-returns','eam-form','eam-result','عودة الكواكب',true],
 ['secondary-progressions','eam-form','eam-result','التقدمات الثانوية',true],
 ['solar-arc','eam-form','eam-result','القوس الشمسي',true],
 ['draconic-chart','eam-form','eam-result','الدراكونية',true],
 ['annual-profections','eam-form','eam-result','التسيير السنوي',true],
 ['eclipses','eam-form','eam-result','الكسوف',true],
 ['lunar-nodes','eam-form','eam-result','العقد القمرية',true],
 ['astrological-transit','eam-form','eam-result','العبور',true],
 ['annual-return','eam-form','eam-result','السنوية',true],
 ['natal-chart','cform','result','خريطتك الفلكية',true],
 ['life-path','lpform','lpresult','مسار حياتك',false],
 ['life-path-compatibility','synastry-form','syn-result','مسارات حياتكما',false],
 ['destiny-matrix','mform','mresult','مصفوفة قدرك',false],
 ['destiny-matrix-child','mxk-form','mxk-result','مصفوفة طفلك',false],
 ['destiny-matrix-compatibility','mxc-form','mxc-result','مصفوفة توافقكما',false]
];
const audit=process.env.AQ_RESULT_AUDIT_NONVEDIC==='1';
const selectedCases=audit?cases.filter(([route])=>!route.startsWith('vedic-')):cases;
const browser=await chromium.launch({headless:true});
const auditIssues=[];
async function viewportAudit(page,route,phase,width){
 await page.setViewportSize({width,height:844});
 await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
 const info=await page.evaluate(()=>{const w=innerWidth,scroll=document.documentElement.scrollWidth;const offenders=[...document.querySelectorAll('main *,section.sec *')].filter(n=>{const b=n.getBoundingClientRect(),style=getComputedStyle(n);return b.width>0&&b.height>0&&style.visibility!=='hidden'&&style.display!=='none'&&(b.right>w+3||b.left< -3)}).slice(0,7).map(n=>({tag:n.tagName,id:n.id,cls:n.getAttribute('class')?.slice(0,100),rect:[Math.round(n.getBoundingClientRect().left),Math.round(n.getBoundingClientRect().right)]}));return {w,scroll,offenders};});
 if(info.scroll>width+3){console.error('AUDIT OVERFLOW',route,phase,width,JSON.stringify(info));auditIssues.push(route+' '+phase+' '+width+' scrollWidth '+info.scroll);}
}
const flashSelectors={
 'gk-out':'.aqm-header,.aq-reading-action-bar,.aqm-page-title','tol-out':'.aqm-header,.aq-reading-action-bar,.aqm-page-title',
 'sj-result':'.sj-header,.sj-name,.sj-tools,.aq-reading-action-bar,.aqm-header','kg-result':'.aqm-header,.sj-name,.aq-reading-action-bar','zw-result':'.aqm-header,.sj-name,.aq-reading-action-bar',
 'mresult':'.aqm-header,.aq-reading-action-bar','mxk-result':'.mxc-head','mxc-result':'.mxc-head','lpresult':'.lpr-head,.chart-summary-card,.lpa-navbar,.aq-reading-action-bar','syn-result':'.cph,.mxc-head,.syn-result-header,.syn-headline',
 'result':'.nr-result-card,.aq-pcard,.nd-chips,.nd-title','cp-out':'.cp-result-head,.cp-out-head,.cp-result-top,.chart-summary-card,.aq-pcard,.result-top-bar',
 'eam-result':'.aq-pcard,.eam-backbar'};
async function flashWatch(page,outId){
 await page.evaluate(({id,selector})=>{
  window.__aqAuditFlash=[];
  let end=performance.now()+4500;
  function sample(){if(performance.now()>end)return;const out=document.getElementById(id);const visible=n=>{if(!(n instanceof Element))return false;const s=getComputedStyle(n),b=n.getBoundingClientRect();return b.width>0&&b.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&+s.opacity!==0};
   if(visible(out)){
     const old=[...out.querySelectorAll(selector||'[data-aqrb-legacy]')].filter(visible).map(x=>String(x.className).slice(0,100));
     const banners=[...document.querySelectorAll('.aq-result-banner[data-aqrb="'+id+'"]')].filter(visible).length;
     if(old.length||banners>1)window.__aqAuditFlash.push({old,banners});
   }
   requestAnimationFrame(()=>setTimeout(sample,0));
  }requestAnimationFrame(()=>setTimeout(sample,0));
 },{id:outId,selector:flashSelectors[outId]});
}

const failures=[];
async function test([route,formId,outId,title,wantsPlace]){
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'ar-EG'});
 const errors=[];page.on('pageerror',e=>errors.push(String(audit?(e.stack||e.message):e.message).slice(0,audit?500:180)));
 try{
  await page.goto(base+'/'+route+'/',{waitUntil:'domcontentloaded',timeout:40000});
  await page.locator('#'+formId).waitFor({state:'visible',timeout:30000});
  await page.waitForFunction(id=>{const b=document.querySelector('#'+id+' button[type=submit]');return !!b&&!b.disabled;},formId,{timeout:30000});
  if(audit){await viewportAudit(page,route,'form',320);await viewportAudit(page,route,'form',390);}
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
  if(audit)await flashWatch(page,outId);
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
  if(audit){
   if(await page.locator('#'+outId).count()!==1)throw Error('Duplicate result IDs');
   const flashes=await page.evaluate(()=>window.__aqAuditFlash||[]);if(flashes.length){console.error('AUDIT FLASH',route,JSON.stringify(flashes.slice(0,3)));auditIssues.push(route+' transient legacy result flash');}
   await viewportAudit(page,route,'result',320);await viewportAudit(page,route,'result',1280);await viewportAudit(page,route,'result',390);
  }
  // Confirm genuine rendered reading, not merely the new summary.
  const real=await page.locator('#'+outId).evaluate(n=>!!n.querySelector('svg,.aqm-shell,.sj-board,.kg-grid,.zw-grid,.nd-root,.lpt-svg,article,h2,h3'));
  if(!real)throw Error('No rendered native chart/reading');
  if(outId==='lpresult'){
   const extended=page.locator('#aq-lpi-results');
   await extended.waitFor({state:'visible',timeout:20000});
   if(await extended.count()!==1||await extended.locator('[data-lpi-section]').count()!==10)throw Error('Missing or duplicated extended Life Path sections');
   if(await extended.locator('[data-lpi-section="attitude"] .aq-lpi-header small').innerText()!=='2')throw Error('Life Path attitude incorrect');
   if(await extended.locator('[data-lpi-section="periods"] [data-period]').count()!==3)throw Error('Three periods missing');
   if(await extended.locator('[data-lpi-section="grid"] .aq-lpi-square').count()!==18||await extended.locator('[data-lpi-section="grid"] [data-axis]').count()!==16)throw Error('Birth grids or axes missing');
   if(route==='life-path'){
    for(const item of await extended.locator('[data-lpi-section]').all()){const body=item.locator(':scope > .aq-lpi-body');if(await body.isVisible())throw Error('Extended reading starts open');await item.locator(':scope > .aq-lpi-header').click();try{await body.waitFor({state:'visible',timeout:5000});}catch(e){throw Error('Extended accordion '+await item.getAttribute('data-lpi-section')+' open='+await item.getAttribute('data-open')+' '+e.message)}await item.locator('.aq-lpi-close').click();await body.waitFor({state:'hidden',timeout:5000});}
    if(!(await extended.locator('[data-lpi-section="passion"] .aq-lpi-header small').innerText()).includes('غير متاح'))throw Error('Arabic name invented Latin profile');
    await extended.locator('#aq-lpi-latin-result').fill('IKHTIBAR');await extended.locator('[data-lpi-latin-apply]').click();
    await page.waitForFunction(()=>document.querySelector('#aq-lpi-results [data-lpi-section="passion"] .aq-lpi-header small').textContent!=='غير متاح');
    const expected=await page.evaluate(()=>AqeeqIdentityEngine.nameProfile({name:'اختبار',latinName:'IKHTIBAR'}).latin);
    if((await extended.locator('[data-lpi-section="passion"] .aq-lpi-header small').innerText())!==expected.hiddenPassion.join(' / '))throw Error('Hidden Passion differs from shared engine');
    if((await extended.locator('[data-lpi-section="self"] .aq-lpi-header small').innerText())!==String(expected.subconsciousSelf))throw Error('Subconscious self differs from shared engine');
    if(await page.locator('#lpresult .aq-lpi-quick').count()>1)throw Error('Duplicate compact tree facts');
    await card.locator('[data-aqrb-action="edit"]').click();const dialog=page.locator('#aqrb-matrix-edit');await dialog.waitFor({state:'visible',timeout:10000});await dialog.getByRole('button',{name:'إلغاء'}).click();await dialog.waitFor({state:'hidden',timeout:10000});
    if((await extended.locator('#aq-lpi-latin-result').inputValue())!=='IKHTIBAR')throw Error('Cancel edit lost Latin spelling');
    await card.locator('[data-aqrb-action="new"]').click();await page.locator('#lpform').waitFor({state:'visible',timeout:10000});
    await extended.waitFor({state:'hidden',timeout:10000});
    await page.evaluate(()=>{const form=document.getElementById('lpform'),n=document.getElementById('lp-name'),d=document.getElementById('lp-date');n.value='';d.value='1996-06-14';for(const el of [n,d]){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}form.requestSubmit(form.querySelector('button[type=submit]'));});
    await extended.waitFor({state:'visible',timeout:25000});
    if(await extended.locator('#aq-lpi-latin-result').count()!==0||!(await extended.locator('[data-lpi-section="passion"] .aq-lpi-header small').innerText()).includes('غير متاح'))throw Error('Blank-name result inherited earlier spelling');
    if(await extended.locator('[data-lpi-section="attitude"] .aq-lpi-header small').innerText()!=='2')throw Error('Date-only reading unavailable');
    console.log('PASS Life Path shared ten additions, grid/axes, editable Latin, cancel/new, name optional');
   }
  }
  if(outId==='sj-result'){
   const chart=page.locator('svg.aq-saju-profile');
   const values=await chart.evaluate(svg=>({pillars:[...svg.querySelectorAll('[data-sj-pillar]')].map(n=>({k:n.dataset.sjPillar,stem:n.dataset.sjStem,branch:n.dataset.sjBranch,hidden:n.dataset.sjHidden})),elements:[...svg.querySelectorAll('[data-sj-count]')].map(n=>+n.dataset.sjCount),total:+svg.dataset.sjTotal,master:svg.dataset.sjDayMaster,wallet:svg.dataset.sjWallet}));
   const expected=await page.evaluate(()=>AqSaju.compute(Astronomy,{year:1996,month:6,day:14,hour:10,minute:15,utcOffset:Number(document.getElementById('sj-tz').value)}));
   if(values.pillars.length!==4||values.total!==8||values.pillars.some(p=>p.stem!==expected.pillars[p.k].stemInfo.han||p.branch!==expected.pillars[p.k].branchInfo.han||!p.hidden)||JSON.stringify(values.elements)!==JSON.stringify(expected.elements))throw Error('Incorrect Saju vector values '+JSON.stringify(values));
   const wallets=['أخضر داكن','أحمر داكن','بني جملي','أبيض أو فضي','أزرق داكن'];
   if(values.master!==expected.dayMaster.ar||values.wallet!==wallets[expected.dayMaster.el])throw Error('Wrong fixed wallet color');
   const sections=page.locator('#sj-result .sj-acc');
   if(await sections.count()<9)throw Error('Missing Saju interpretations');
   for(const a of await sections.all()){const head=a.locator('summary'),body=a.locator('.sj-acc-body');if(await body.isVisible())throw Error('Saju section starts open');await head.click();await body.waitFor({state:'visible',timeout:5000});await a.locator('.sj-close-detail').click();await body.waitFor({state:'hidden',timeout:5000});}
   const box=await chart.boundingBox();if(!box||box.width>390||box.height<box.width*1.5)throw Error('Saju chart mobile overflow');
   await chart.locator('[data-sj-pillar="day"]').click();await page.locator('[data-sj-reading="pillars"][open]').waitFor({state:'visible'});
   await chart.locator('[data-sj-target="wallet"]').focus();await page.keyboard.press('Enter');await page.locator('[data-sj-reading="wallet"][open]').waitFor({state:'visible'});
   await page.evaluate(()=>{window.__sjExportLabels=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(txt,...args){window.__sjExportLabels.push(String(txt));return fill.call(this,txt,...args)}});
   const downloadPromise=page.waitForEvent('download',{timeout:20000});await card.locator('[data-aqrb-action=download]').click();
   const png=await downloadPromise;const bytes=fs.readFileSync(await png.path());
   if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==1920||bytes.readUInt32BE(20)<3200)throw Error('Saju PNG missing or low resolution');
   const labels=await page.evaluate(()=>window.__sjExportLabels);
   for(const label of ['ملخص خريطة الساجو','سيد يوم الميلاد','لون المحفظة المقترح',values.wallet,'عقيق أسترو'])if(!labels.includes(label))throw Error('Missing exported Saju fact '+label);
   await card.locator('[data-aqrb-action=edit]').first().click();await page.locator('#sj-form').waitFor({state:'visible'});
   await page.locator('#sj-notime').check();
   await page.locator('#sj-form').evaluate(f=>f.requestSubmit(f.querySelector('button[type=submit]')));
   await chart.waitFor({state:'visible',timeout:15000});
   if(await chart.getAttribute('data-sj-total')!=='6'||await chart.locator('[data-sj-pillar="hour"][data-sj-missing="1"]').count()!==1)throw Error('Unknown time incorrectly generates hour pillar');
   console.log('PASS Saju vector 4 pillars, hidden stems, 5 elements, fixed wallet, unknown time, PNG '+bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
  }
  if(outId==='gk-out'){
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
    await item.locator('.gk-close-detail').click();await body.waitFor({state:'hidden',timeout:5000});
   }
   const box=await chart.boundingBox();if(!box||box.width>390||box.height<box.width*1.1)throw Error('Gene Keys chart overflows mobile viewport');
   await chart.locator('[data-gk-sphere="pearl"]').click();await page.locator('#gk-acc-pearl .aqm-acc-body').waitFor({state:'visible'});
   await chart.locator('[data-gk-sphere="iq"]').focus();await page.keyboard.press('Enter');await page.locator('#gk-acc-iq .aqm-acc-body').waitFor({state:'visible'});
   await page.evaluate(()=>{window.__gkExportLabels=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(txt,...args){window.__gkExportLabels.push(String(txt));return fill.call(this,txt,...args)}});
   const downloadPromise=page.waitForEvent('download',{timeout:20000});await card.locator('[data-aqrb-action=download]').click();
   const png=await downloadPromise;const bytes=fs.readFileSync(await png.path());
   if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==1920||bytes.readUInt32BE(20)<3000)throw Error('Gene Keys PNG missing or low-resolution');
   const labels=await page.evaluate(()=>window.__gkExportLabels);
   for(const label of ['مفاتيح خريطتك الشخصية','عقيق أسترو',...values.spheres.flatMap(s=>[s.label,s.value])])if(!labels.includes(label))throw Error('Missing Gene Keys exported detail '+label);
   console.log('PASS Gene Keys vector, 64 keys, 11 spheres, PNG '+bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
  }
  if(outId==='tol-out'){
   const chart=page.locator('svg.aq-tol-tree');
   if(await chart.locator('[data-seph]').count()!==11||await chart.locator('[data-path]').count()!==22||await chart.locator('[data-tree-path]').count()!==22)throw Error('Missing Tree of Life geometry');
   if(await chart.locator('pattern#tol-grid').count()!==1)throw Error('Missing golden grid');
   const sections=page.locator('#tol-out [data-tol-organized] .aqm-acc-item');
   if(await sections.count()!==15||await page.locator('#tol-out .tol-group-title').count()!==4)throw Error('Incomplete Tree details');
   for(let i=0;i<15;i++){const item=sections.nth(i),header=item.locator('.aqm-acc-header'),body=item.locator('.aqm-acc-body');if(await body.isVisible())throw Error('Accordion starts expanded');await header.click();await body.waitFor({state:'visible',timeout:5000});if(await header.getAttribute('aria-expanded')!=='true')throw Error('Accordion did not open inline: '+await item.getAttribute('id'));await item.locator('.tol-close-detail').click();await body.waitFor({state:'hidden',timeout:5000});}
   if(await page.locator('#tol-out [data-tol-path-row]').count()!==22)throw Error('Missing traditional path details');
   const box=await chart.boundingBox();
   if(!box||box.width>390||box.height<box.width*1.5)throw Error('Tree chart overflows the mobile viewport');
   await chart.locator('[data-seph="hod"]').click();
   await page.locator('#tol-acc-hod .aqm-acc-body').waitFor({state:'visible'});
   await chart.locator('[data-seph="tiphareth"] [fill="#392b2c"]').first().click();
   await page.locator('#tol-acc-tiphareth .aqm-acc-body').waitFor({state:'visible'});
   await chart.locator('[data-tree-path="11"]').focus();
   await page.keyboard.press('Enter');
   await page.locator('#tol-out [data-tol-path-row="11"] details[open]').waitFor({state:'visible'});
   const sun=await chart.getAttribute('data-tol-sun-path');
   await chart.locator('[data-tree-path="'+sun+'"]').click();
   await page.locator('#tol-acc-sunpath .aqm-acc-body').waitFor({state:'visible'});
   await page.evaluate(()=>{window.__tolExportLabels=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(txt,...args){window.__tolExportLabels.push(String(txt));return fill.call(this,txt,...args)};});
   const downloadPromise=page.waitForEvent('download',{timeout:20000});
   await card.locator('[data-aqrb-action=download]').click();
   const png=await downloadPromise;const bytes=fs.readFileSync(await png.path());
   if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==1680||bytes.readUInt32BE(20)<3400)throw Error('Tree PNG missing or low-resolution');
   const labels=await page.evaluate(()=>window.__tolExportLabels);
   for(const label of ['ملخص شجرة حياتك','موضع الشمس','موضع القمر','الطالع · ملكوت','العمود الغالب','طريق الشمس','طريق الطالع','عقيق أسترو'])if(!labels.includes(label))throw Error('Missing exported detail '+label);
   console.log('PASS Tree vector, 11 placements, 22 paths, PNG '+bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
  }
  if(outId==='kg-result'){
   const chart=page.locator('svg.aq-kg-chart');
   const values=await chart.evaluate(svg=>({order:[...svg.querySelectorAll('[data-kg-star]')].map(n=>+n.dataset.kgStar),year:svg.dataset.kgPrincipal,month:svg.dataset.kgCharacter,annual:svg.dataset.kgYear,center:svg.dataset.kgCenter,palace:svg.dataset.kgPalace}));
   if(JSON.stringify(values.order)!==JSON.stringify([4,9,2,3,5,7,8,1,6])||values.year!=='4'||values.month!=='4')throw Error('Incorrect Nine Star Ki chart '+JSON.stringify(values));
   if(await page.locator('#kg-form #kg-gender:visible').count())throw Error('Obsolete sex-dependent input visible');
   if(await chart.locator('[data-kg-star="4"][data-kg-reading="pair"]').count()!==1)throw Error('Same-star dual highlight missing');
   for(const k of ['principal','character','pair','element','harmony','annual','calculation']){
    const item=page.locator('#kg-reading-'+k),body=item.locator(':scope > .kg-reading-body');
    if(await body.isVisible())throw Error('Reading must start closed: '+k);
    await item.locator(':scope > summary').click();await body.waitFor({state:'visible',timeout:5000});
    await item.locator(':scope > .kg-reading-body > .kg-close').click();await body.waitFor({state:'hidden',timeout:5000});
   }
   const b=await chart.boundingBox();if(!b||b.width>390||b.height<b.width*1.3)throw Error('Nine Star Ki SVG overflows phone');
   for(const [src,dest] of [['[data-kg-reading="principal"]','principal'],['[data-kg-reading="character"]','character'],['[data-kg-star="4"]','pair'],['[data-kg-star="6"]','star-6'],['[data-kg-reading="annual"]','annual']]){
    await chart.locator(src).click();const item=page.locator('#kg-reading-'+dest);
    await item.locator(':scope > .kg-reading-body').waitFor({state:'visible',timeout:5000});await item.locator(':scope > .kg-reading-body > .kg-close').click();
   }
   await chart.locator('[data-kg-star="9"]').focus();await page.keyboard.press('Enter');await page.locator('#kg-reading-star-9 > .kg-reading-body').waitFor({state:'visible'});
   await page.evaluate(()=>{window.__kgExportLabels=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(txt,...args){window.__kgExportLabels.push(String(txt));return fill.call(this,txt,...args)}});
   const d=page.waitForEvent('download',{timeout:20000});await card.locator('[data-aqrb-action=download]').click();
   const png=await d;const bytes=fs.readFileSync(await png.path());
   if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==1920||bytes.readUInt32BE(20)<3000)throw Error('Nine Star Ki PNG missing or low-resolution');
   const labels=await page.evaluate(()=>window.__kgExportLabels);
   for(const label of ['نجمة سنة الميلاد','نجمة شهر الميلاد','مركز العام '+values.annual,'موضع النجمة هذا العام',values.palace,'عقيق أسترو'])if(!labels.includes(label))throw Error('Missing downloaded Nine Star fact '+label);
   console.log('PASS Nine Star Ki gender-free chart, dual star, seven readings, directory, PNG '+bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
  }
  if(outId==='zw-result'){
   const chart=page.locator('svg.aq-zw-chart');
   const actualData=await chart.evaluate(svg=>({houses:[...svg.querySelectorAll('[data-zw-house]')].map(n=>+n.dataset.zwHouse),major:svg.querySelectorAll('[data-zw-star-kind="major"]').length,minor:svg.querySelectorAll('[data-zw-star-kind="minor"]').length,hua:[...svg.querySelectorAll('[data-zw-hua]')].map(n=>n.dataset.zwHua).sort(),ming:svg.dataset.zwMing,body:svg.dataset.zwBody,bureau:svg.dataset.zwBureau,lunar:svg.dataset.zwLunar,ziwei:svg.dataset.zwZiwei}));
   if(JSON.stringify(actualData.houses)!==JSON.stringify([5,6,7,8,4,9,3,10,2,1,0,11])||actualData.major!==14||actualData.minor!==14||actualData.hua.join('')!==['禄','权','科','忌'].sort().join(''))throw Error('Zi Wei chart geometry or star placements missing '+JSON.stringify(actualData));
   const calc=await page.evaluate(()=>window.AqZiwei.compute({year:1996,month:6,day:14,hour:10,female:false}));
   for(const pal of calc.palaces){const cell=chart.locator('[data-zw-house="'+pal.branch+'"]');for(const star of [...pal.major,...pal.minor])if(await cell.locator('[data-zw-star="'+star.id+'"]').count()!==1)throw Error('Incorrect palace star '+star.id)}
   const expected=['#4e7659','#9c693b','#537c8a','#923f58'];
   for(let i=0;i<4;i++){const pill=chart.locator('[data-zw-legend]').nth(i);if(await pill.locator('rect').getAttribute('stroke')!==expected[i])throw Error('Zi Wei legend color mismatch')}
   for(const key of ['summary','houses','transformations','decades','year','calculation']){
    const item=page.locator('#zw-reading-'+key),body=item.locator(':scope > .zw-reading-body');if(await body.isVisible())throw Error('Reading initially expanded '+key);
    await item.locator(':scope > summary').click();await body.waitFor({state:'visible'});await item.locator(':scope > .zw-reading-body > .zw-close').click();await body.waitFor({state:'hidden'});
   }
   const second=(calc.ming+1)%12;await chart.locator('[data-zw-house="'+second+'"]').click();await page.locator('#zw-reading-house-'+second+' > .zw-reading-body').waitFor({state:'visible'});
   await page.locator('#zw-reading-house-'+second+' > .zw-reading-body > .zw-close').click();
   await chart.locator('[data-zw-house="'+calc.ming+'"]').focus();await page.keyboard.press('Enter');await page.locator('#zw-reading-house-'+calc.ming+' > .zw-reading-body').waitFor({state:'visible'});
   await chart.locator('[data-zw-legend]').first().click();await page.locator('#zw-reading-transformations > .zw-reading-body').waitFor({state:'visible'});
   await chart.locator('[data-zw-center]').click();await page.locator('#zw-reading-summary > .zw-reading-body').waitFor({state:'visible'});
   const bbox=await chart.boundingBox();if(!bbox||bbox.width>390||bbox.height<bbox.width*1.2)throw Error('Zi Wei SVG mobile geometry wrong');
   await page.evaluate(()=>{window.__zwExportLabels=[];const fill=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(txt,...args){window.__zwExportLabels.push(String(txt));return fill.call(this,txt,...args)}});
   const d=page.waitForEvent('download',{timeout:20000});await card.locator('[data-aqrb-action=download]').click();
   const png=await d,bytes=fs.readFileSync(await png.path());if(bytes.toString('hex',0,8)!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==1920||bytes.readUInt32BE(20)<3000)throw Error('Zi Wei PNG invalid');
   const labels=await page.evaluate(()=>window.__zwExportLabels);
   for(const label of ['ملخص زي وي دو شو','الدورة العنصرية','الميلاد القمري','بيت النفس','بيت الجسد','موقع زي وي','وقت الميلاد','عقيق أسترو'])if(!labels.includes(label))throw Error('Missing Zi Wei export '+label);
   console.log('PASS Zi Wei twelve palaces, 28 stars, four transformations, linked readings, PNG '+bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20));
  }
  if(['gk-out','tol-out','sj-result','kg-result','zw-result'].includes(outId)){
   await card.locator('[data-aqrb-action=edit]').first().click();
   await page.locator('#'+formId).waitFor({state:'visible',timeout:10000});
   if(await card.count())throw Error('Result card remains after edit');
   if(outId==='zw-result'){await page.locator('#zw-notime').check();await page.evaluate(()=>document.getElementById('zw-form').requestSubmit());await page.locator('svg.aq-zw-chart[data-zw-time="فرع الفأر افتراضي"]').waitFor({state:'visible'});if(!(await page.locator('#zw-result .zw-warning').innerText()).includes('غير مؤكدة'))throw Error('Missing unknown birth-time uncertainty');console.log('PASS Zi Wei unknown time warning');}
  }
  if(audit&&errors.length){console.error('AUDIT PAGEERROR',route,errors.slice(0,6));auditIssues.push(route+' runtime errors '+errors.length);}
  console.log('PASS',route,actual);
 }catch(e){const err=await page.locator('#'+formId+' .ferr, #'+formId+' [role=alert]').allTextContents().catch(()=>[]);console.error('FAIL',route,String(e.message).slice(0,300),'native form alerts',err,'page errors',errors.slice(0,4));failures.push(route);}
 finally{await page.close();}
}
// Independent pages; limit concurrent browser contexts to keep the engine responsive.
for(let i=0;i<selectedCases.length;i+=3)await Promise.all(selectedCases.slice(i,i+3).map(test));
// Report landing owns its native save/edit buttons; calculate only the
// public karmic preview, never enter checkout or call a payment endpoint.
const karmic=await browser.newPage({viewport:{width:390,height:844},locale:'ar-EG'});
try{
 await karmic.goto(base+'/karmic-tail/',{waitUntil:'domcontentloaded',timeout:40000});
 await karmic.locator('#kt-form').waitFor({state:'visible',timeout:30000});
 await karmic.evaluate(()=>{let form=document.getElementById('kt-form');for(const [id,value] of [['kt-name','اختبار'],['kt-date','1996-06-14']]){const n=document.getElementById(id);n.value=value;n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));}form.requestSubmit(form.querySelector('button[type=submit]'));});
 await karmic.locator('#kt-result .kt-banner[data-aqrb-report-profile]').waitFor({state:'visible',timeout:25000});
 const text=await karmic.locator('#kt-result .aqrb-report-facts').innerText();
 if(!text.includes('1996')||!text.includes('اختبار'))throw Error('Karmic birth details missing: '+text);
 for(const selector of ['[data-kt-edit]','[data-kt-save]'])if(!await karmic.locator('#kt-result '+selector).isVisible())throw Error('Missing native report action '+selector);
 console.log('PASS karmic-tail public preview');
}catch(e){console.error('FAIL karmic-tail public preview',e.message);failures.push('karmic-tail');}
finally{await karmic.close();}
await browser.close();
if(failures.length){console.error('Unverified:',failures.join(', '));process.exitCode=1;}
if(audit){console.log('Audit tested '+selectedCases.length+' non-Vedic native route cases; findings:',JSON.stringify(auditIssues));if(auditIssues.length)process.exitCode=1;}
