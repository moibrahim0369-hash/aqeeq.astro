'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765',moduleName='native-lifepath-compat-date-selects.js';
const iso=v=>{v=v.replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)));const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);return m?m[3]+'-'+m[2]+'-'+m[1]:v};
const route='/life-path-compatibility/',hash='#lifepath-compat',form='#synastry-form',result='#syn-result';
async function run(browser,width,baseline){
 const c=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG',serviceWorkers:'block'}),p=await c.newPage(),errors=[];
 try{
 p.on('pageerror',e=>errors.push(String(e)));
 let requests=[];p.on('request',r=>requests.push({url:r.url(),method:r.method(),body:r.postData()}));
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});if(baseline&&u.pathname===route){const body=fs.readFileSync(f,'utf8').replace(/<script defer src="\/assets\/js\/native-lifepath-compat-date-selects\.js[^"]*"><\/script>/,'');return r.fulfill({contentType:'text/html',body});}return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
 await p.goto(base+route+hash,{waitUntil:'load',timeout:90000});
 const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
 await p.locator(form).waitFor({state:'visible',timeout:30000});
 const a=p.locator('#syn-date-a + .aq-ds'),b=p.locator('#syn-date-b + .aq-ds');
 await a.waitFor({state:'visible'});await b.waitFor({state:'visible'});
 assert.equal(await a.count(),1);assert.equal(await b.count(),1);
 const other=p.locator('#f-date + .aq-ds');assert.equal(await other.count(),baseline?1:0);
 const groups=await p.locator('.aq-ds:has(.aq-ds-y),.aq-dsx-date,.aq-dsx-time').count();assert(baseline?groups>=25:groups<6,groups);
 async function date(row,id,y,m,d){await row.locator('.aq-ds-y').selectOption(String(y));await row.locator('.aq-ds-m').selectOption(String(m));await row.locator('.aq-ds-d').selectOption(String(d));assert.equal(iso(await p.locator('#'+id).inputValue()),y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0'))}
 await date(a,'syn-date-a',2000,2,29);await a.locator('.aq-ds-y').selectOption('1900');assert.equal(await p.locator('#syn-date-a').inputValue(),'');assert.equal(await a.locator('.aq-ds-d').inputValue(),'');await date(a,'syn-date-a',2000,2,29);
 await date(b,'syn-date-b',1999,5,7);
 const submit=p.locator(form+' button[type=submit]').first(),opt=p.locator('#aq-name-compat');
 async function outcome(){await p.waitForFunction(()=>{const o=document.querySelector('#syn-result'),e=document.querySelector('#syn-error');return (!o.hidden&&o.dataset.aqNumReady!==undefined)||(e&&!e.hidden&&e.textContent.trim())},{timeout:30000});return p.evaluate(()=>{const o=document.querySelector('#syn-result'),e=document.querySelector('#syn-error');return o.hidden?{error:e.textContent.trim()}:{p1:o.dataset.p1,p2:o.dataset.p2,rel:o.dataset.rel,core:o.dataset.core}})}
 await submit.click();const emptyName=await outcome();
 if(emptyName.error===undefined){await p.locator('[data-aqrb-action=new]:visible').first().click();await p.locator(form).waitFor({state:'visible'});await date(a,'syn-date-a',2000,2,29);await date(b,'syn-date-b',1999,5,7);}
 await p.locator('#syn-name-a').fill('اختبار أول');await p.locator('#syn-name-b').fill('اختبار ثان');
 await submit.click();const named=await outcome();assert(named.p1&&named.p2&&!named.error);
 await opt.waitFor({state:'visible'});await opt.locator('summary').click();await opt.locator('#aq-name-compat-a').fill('AMY LEE');await opt.locator('[data-y=a] input').check();await opt.locator('#aq-name-compat-b').fill('JOHN DOE');await opt.locator('[data-calc]').click();await opt.locator('[data-output] section').first().waitFor({state:'visible'});const nameText=await opt.locator('[data-output] section').allTextContents();assert.equal(nameText.length,3);assert.deepEqual(await outcome(),named);
 await p.locator('[data-aqrb-action=edit]:visible').first().click();const dialog=p.locator('#aqrb-matrix-edit');await dialog.waitFor({state:'visible'});
 const d=dialog.getByLabel('اليوم',{exact:true}),m=dialog.getByLabel('الشهر',{exact:true}),y=dialog.getByLabel('السنة',{exact:true});
 assert.equal(await d.inputValue(),'29');assert.equal(await m.inputValue(),'2');assert.equal(await y.inputValue(),'2000');
 assert.equal(iso(await p.locator('#syn-date-b').inputValue()),'1999-05-07');
 await y.selectOption('2004');await m.selectOption('3');await d.selectOption('12');await dialog.getByRole('button',{name:'تحديث الخريطة'}).click();await dialog.waitFor({state:'detached'});
 await p.waitForFunction(()=>document.querySelector('#syn-result')?.dataset.d1==='2004-03-12');const edited=await outcome();assert(edited.p1&&edited.p2&&!edited.error);
 assert.equal(iso(await p.locator('#syn-date-a').inputValue()),'2004-03-12');assert.equal(iso(await p.locator('#syn-date-b').inputValue()),'1999-05-07');
 await p.locator('[data-aqrb-action=new]:visible').first().click();await p.locator(form).waitFor({state:'visible'});assert.equal(await p.locator('#syn-date-a').inputValue(),'');assert.equal(await p.locator('#syn-date-b').inputValue(),'');assert.equal(await a.locator('.aq-ds-y').inputValue(),'');assert.equal(await b.locator('.aq-ds-y').inputValue(),'');assert.equal(await opt.locator('#aq-name-compat-a').inputValue(),'');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert(!requests.some(r=>(r.url+' '+r.body).includes('2000-02-29')||(r.url+' '+r.body).includes('AMY LEE')));
 if(!baseline){ // explicit legacy entry must restore all existing hidden controls.
  await p.goto(base+route+'?legacy=1'+hash,{waitUntil:'load',timeout:90000});
  await p.locator('#f-date + .aq-ds').waitFor({state:'attached',timeout:20000});
  assert.equal(await p.locator('#syn-date-a + .aq-ds').count(),1);
 }
 assert.deepEqual(errors,[]);console.log('PASS compatibility DOB/validation, original result, optional name reading, edit/reset and '+(baseline?'baseline':'legacy restore'),width,groups);
 return {emptyName,named,edited,nameText};
 }finally{await c.close()}
}
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});try{for(const w of [390,1280]){const baseline=await run(browser,w,true),candidate=await run(browser,w,false);assert.deepEqual(candidate,baseline,'Exact result parity at '+w)}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
