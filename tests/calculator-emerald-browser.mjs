import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs';
const BASE=process.env.AQ_TEST_BASE||'http://127.0.0.1:8765';
const registry=JSON.parse(fs.readFileSync('scripts/native-tool-pages.json','utf8'));
const nav='2c5452dcc5671722', cssAsset='/assets/css/aq-calculator-emerald.css?v=sha256-df334c0beb64a8db';
for(const [route,{hash}] of Object.entries(registry)){
 if(hash.split('/')[0]==='sky')continue;
 const html=fs.readFileSync(route.replace(/^\/|\/$/g,'')+'/index.html','utf8');
 assert(html.includes('web-navigation.css?v=sha256-'+nav),route+' must use the current shared form CSS');
}
for(const route of ['human-design','vedic-gemstones','name-identity']){
 assert(fs.readFileSync(route+'/index.html','utf8').includes(cssAsset),route+' must opt in directly');
}
const cases=[
 ['natal-chart','cform'],['destiny-matrix','mform'],['destiny-matrix-child','mxk-form'],
 ['destiny-matrix-compatibility','mxc-form'],['life-path','lpform'],['life-path-compatibility','synastry-form'],
 ['vedic-chart','eam-form'],['vedic-d9-navamsa','eam-form'],['vedic-marriage-match','vm-form'],
 ['synastry','cp-form'],['solar-return','eam-form'],['karmic-tail','kt-form'],
 ['saju','sj-form'],['nine-star-ki','kg-form'],['zi-wei-dou-shu','zw-form'],
 ['gene-keys','gk-form'],['tree-of-life','tol-form'],['human-design','hd-form'],
 ['vedic-gemstones','vg-form'],['name-identity','ni-form']
];
const emerald='rgb(54, 120, 84)',gold='rgb(184, 154, 93)',focus='rgb(148, 115, 55)',ring='rgb(197, 172, 114)';
const b=await chromium.launch({headless:true,args:['--no-sandbox']});
const errors=[];
async function assess(route,id,width){
 const p=await b.newPage({viewport:{width,height:844},locale:'ar-EG'});
 try{
  await p.goto(BASE+'/'+route+'/',{waitUntil:'domcontentloaded',timeout:45000});
  const form=p.locator('#'+id);await form.waitFor({state:'visible',timeout:30000});
  const button=form.locator('button[type=submit]:visible,input[type=submit]:visible,#eam-calculate:visible').first();
  await button.waitFor({state:'visible',timeout:20000});
  await p.waitForFunction(()=>[...document.styleSheets].some(x=>x.href?.includes('web-navigation.css')||x.href?.includes('aq-calculator-emerald.css')),{},{timeout:20000});
  const style=await button.evaluate(el=>({bg:getComputedStyle(el).backgroundImage,color:getComputedStyle(el).color,border:getComputedStyle(el).borderTopColor}));
  assert(style.bg.includes(emerald),route+' '+width+' CTA gradient '+JSON.stringify(style));
  assert.equal(style.color,'rgb(255, 255, 255)',route+' CTA text');
  assert(style.bg.includes('rgb(21, 59, 44)'),route+' smooth dark emerald finish');
  assert.equal(style.border,'rgb(185, 155, 82)',route+' CTA thin gold edge');
  assert.equal(await form.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)',route+' white form');
  // Native date adapters leave a 1px, offscreen ISO input in the DOM. Playwright's
  // :visible considers those "visible"; they are not user-facing controls and
  // deliberately retain their legacy backing-field CSS. Check every rendered
  // name, date triplet, text/number, birthplace, time and other input instead.
  const inputs=form.locator(':is(input,select,textarea):not([hidden],[type=hidden],[type=checkbox],[type=radio],[type=button],[type=submit],[type=file],.aq-ds-src,.aq-dsx-src,.aq-birth-legacy):visible');
  await inputs.first().waitFor({state:'visible'});
  await p.waitForTimeout(300);
  let checked=0;
  for(const field of await inputs.all()){
   const meta=await field.evaluate(e=>({label:e.id||e.getAttribute('aria-label')||e.name||e.tagName,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,disabled:e.disabled,invalid:e.getAttribute('aria-invalid')==='true'}));
   if(meta.width<20||meta.height<20)continue;
   const fieldLabel=route+' '+meta.label;
   if(meta.disabled){assert.equal(await field.evaluate(e=>getComputedStyle(e).borderTopColor),'rgb(222, 214, 200)',fieldLabel+' disabled gold outline');continue;}
   const resting=meta.invalid?'rgb(161, 55, 75)':gold;
   assert.equal(await field.evaluate(e=>getComputedStyle(e).borderTopColor),resting,fieldLabel+' field outline');
   assert.equal(await field.evaluate(e=>getComputedStyle(e).color),'rgb(48, 39, 33)',fieldLabel+' dark readable ink');
   assert.notEqual(await field.evaluate(e=>getComputedStyle(e).boxShadow),'none',fieldLabel+' subtle depth');
   await field.focus();
   // Existing native forms transition border-color for .2s. Wait for the settled
   // computed color and focus ring, rather than sampling the first animation frame.
   const wanted=meta.invalid?'rgb(161, 55, 75)':focus,wantedRing=meta.invalid?'rgb(161, 55, 75)':ring;
   let visual;
   for(let attempt=0;attempt<20;attempt++){
    visual=await field.evaluate(e=>({border:getComputedStyle(e).borderTopColor,outline:getComputedStyle(e).outlineColor,focused:document.activeElement===e}));
    if(visual.border===wanted&&visual.outline===wantedRing&&visual.focused)break;
    await p.waitForTimeout(100);
   }
   assert.deepEqual(visual,{border:wanted,outline:wantedRing,focused:true},fieldLabel+' settled focus');
   await field.evaluate(e=>e.blur());
   checked++;
  }
  assert(checked>=1,route+' no actual visible editable fields checked');
  if(id.startsWith('hd-')||id.startsWith('vg-')){
   const suffix=id.slice(0,2);await p.locator('#'+suffix+'-name').fill('اختبار');
   const clear=p.locator('#'+suffix+'-clear-name');assert.equal(await clear.evaluate(e=>getComputedStyle(e).color),'rgb(103, 31, 53)',route+' burgundy clear');
   await clear.click();assert.equal(await p.locator('#'+suffix+'-name').inputValue(),'');
  }
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),route+' horizontal overflow');
  console.log('PASS',route,width,'white/gold form, focus and emerald submit');
 }catch(e){errors.push(route+' '+width);console.error('FAIL',route,width,e.message)}finally{await p.close()}
}
try{
 for(const [route,id] of cases)await assess(route,id,390);
 for(const [route,id] of cases.filter(([route])=>['natal-chart','destiny-matrix','life-path','vedic-chart','human-design','name-identity'].includes(route)))await assess(route,id,1280);
 const p=await b.newPage({viewport:{width:390,height:844},locale:'ar-EG'});
 await p.goto(BASE+'/',{waitUntil:'domcontentloaded',timeout:45000});
 const isolation=await p.evaluate(()=>['acct-form','pay-form','profile-completion-form'].map(id=>document.getElementById(id)).filter(Boolean).map(el=>[el.id,getComputedStyle(el).getPropertyValue('--aq-calc-form-surface')]));
 for(const [id,value] of isolation)assert.equal(value.trim(),'',id+' must not inherit calculator styling');
 const header=await p.locator('#aqh-menu').count();assert(header<=1);
 await p.close();
 if(errors.length)throw Error('Failed forms '+errors.join(', '));
 console.log('Calculator emerald form families, cache stamps and scope isolation passed.');
}finally{await b.close()}
