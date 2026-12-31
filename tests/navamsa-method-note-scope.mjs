import {createRequire} from 'node:module';
const require=createRequire('/tmp/aq-result-browser/package.json');
const {chromium}=require('playwright'),assert=require('assert/strict'),fs=require('fs'),crypto=require('crypto'),path=require('path');
const root=path.resolve(new URL('.',import.meta.url).pathname,'..'),base='http://127.0.0.1:8765';
const slug='vedic-d9-navamsa',name='native-navamsa-method-note.js';
const source=fs.readFileSync(path.join(root,'assets/js',name),'utf8'),hash=crypto.createHash('sha256').update(source).digest('hex').slice(0,16);
const registry=JSON.parse(fs.readFileSync(path.join(root,'scripts/native-tool-pages.json'),'utf8'));
for(const route of Object.keys(registry)){
 const html=fs.readFileSync(path.join(root,route,'index.html'),'utf8');
 const count=html.split(name).length-1;
 assert.equal(count,route===slug?1:0,'D9-local script appears in wrong route: '+route);
 if(route===slug)assert.ok(html.includes('<script defer src="/assets/js/'+name+'?v=sha256-'+hash+'"></script>'));
}
const note='<p class="aq-varga-method eam-note">Existing original note from fixture</p>',wrapper='<div class="vc-chartwrap"><svg class="vc-svg" viewBox="0 0 10 10"><path d="M1 1 L9 9"/></svg></div>';
const body=(mode='c:9',hasNote=true)=>'<main><div id="eam-content"><div id="eam-result" data-vh="'+mode+'"><details class="vc-detail-flat" data-vh-g="'+mode+'" open><summary>Chart</summary><section class="vc-card">'+wrapper+(hasNote?note:'')+'</section></details></div></div></main>';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const scenarios=[
  {url:'/vedic-d9-navamsa/#astro-maps/sidereal',requested:'c:9',active:true,mode:'c:9',note:true},
  {url:'/vedic-d9-navamsa/index.html#astro-maps/sidereal',requested:'c:9',active:true,mode:'c:9',note:true},
  {url:'/vedic-d9-navamsa/?legacy=1#astro-maps/sidereal',requested:'c:9',active:false,mode:'c:9',note:true},
  {url:'/vedic-d9-navamsa/?print=1#astro-maps/sidereal',requested:'c:9',active:false,mode:'c:9',note:true},
  {url:'/vedic-d9-navamsa/?vedic=dasha#astro-maps/sidereal',requested:'c:9',active:false,mode:'c:9',note:true},
  {url:'/vedic-d9-navamsa/#astro-maps',requested:'c:9',active:false,mode:'c:9',note:true},
  {url:'/vedic-d9-navamsa/#astro-maps/sidereal',requested:'dasha',active:false,mode:'c:9',note:true},
  {url:'/vedic-d10-dashamsha/#astro-maps/sidereal',requested:'c:9',active:false,mode:'c:9',note:true},
  {url:'/vedic-d9-navamsa/#astro-maps/sidereal',requested:'c:9',active:false,mode:'c:10',note:true},
  {url:'/vedic-d9-navamsa/#astro-maps/sidereal',requested:'c:9',active:false,mode:'c:9',note:false}
 ];
 for(const scenario of scenarios){
  const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();return r.fulfill({body:body(scenario.mode,scenario.note),contentType:'text/html; charset=utf-8'});});
  await page.goto(base+scenario.url);await page.evaluate(s=>{window.AqNativeRoute={hash:'#astro-maps/sidereal',params:{vedic:s.requested}};window.originalNote=document.querySelector('.aq-varga-method');},scenario);
  // Duplicate script install cannot create a second observer or note.
  await page.addScriptTag({content:source});await page.addScriptTag({content:source});
  for(let i=0;i<3;i++){
   await page.evaluate(wrapper=>{document.querySelector('.vc-card').innerHTML=wrapper},wrapper);
   await page.waitForTimeout(80);
   const result=await page.evaluate(()=>{const n=document.querySelector('.aq-varga-method');return {count:document.querySelectorAll('.aq-varga-method').length,same:!!n&&n===window.originalNote,after:!!n&&n.previousElementSibling?.classList.contains('vc-chartwrap')};});
   assert.deepEqual(result,scenario.active?{count:1,same:true,after:true}:{count:0,same:false,after:false},JSON.stringify(scenario));
  }
  if(scenario.active){
   // Removing the note independently (no chart replacement in same mutation
   // batch) must not invent/restore it. Replacing an old card must not leak it.
   await page.evaluate(()=>document.querySelector('.aq-varga-method').remove());await page.waitForTimeout(80);assert.equal(await page.locator('.aq-varga-method').count(),0);
   await page.evaluate(wrapper=>{const card=document.querySelector('.vc-card');card.innerHTML=wrapper;card.append(window.originalNote);},wrapper);
   await page.waitForTimeout(80);
   await page.evaluate(wrapper=>{const old=document.querySelector('.vc-card'),next=document.createElement('section');next.className='vc-card';next.innerHTML=wrapper;old.replaceWith(next);},wrapper);
   await page.waitForTimeout(80);assert.equal(await page.locator('.aq-varga-method').count(),0,'old card note leaked to new result');
  }
  assert.deepEqual(errors,[]);await context.close();
 }
 console.log('PASS D9-only guard: canonical/index, exact original node, idempotence, standalone removal, detached result, legacy/print/query/hash/params/other path/other chart and no original');
}finally{await browser.close()}
