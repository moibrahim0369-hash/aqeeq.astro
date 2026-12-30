'use strict';
// Diagnostic-only guest mobile verification. All external network blocked.
const {chromium}=require('playwright'),fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const normalize=s=>s.replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n)).replace(/\s+/g,' ').replace(/([\u0621-\u064a]) +(?=[0-9])/g,'$1').trim(); // exact Arabic numeral display inserts a space (e.g. و8 → و 8); ignore only that separator.
const codes=['8-5-15','17-5-6','9-9-18'];
const hashes=['7c51d57f3497cb11c8845ba18d7b08a5e56f28e00e2f7658d4bb45e458a11601','aa3237e77112f6f4e2c60f4be6101c5518dbebef9a4e3f3979520ce911bf7b2b','f96a763f7e0a21ffc624891fd348fb14c08a2e5d81d9cc4c55944e2092a9bef9'];
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'}),p=await context.newPage(),errors=[],blocked=[];
p.on('pageerror',e=>errors.push(String(e)));
await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET'){blocked.push(u.origin);return r.abort();}let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f});}catch{return r.fulfill({status:404,body:'fixture missing'});}});
await p.goto(base+'/karmic-tail/?tail='+codes[0],{waitUntil:'load',timeout:60000});await p.locator('#kt-public-catalog [data-kt-public-i]').nth(6).waitFor({state:'visible',timeout:30000});
for(const [idx,code] of codes.entries()){
 const raw=fs.readFileSync(path.join(root,'assets/data/karmic-reports/'+code+'.json'));assert.equal(sha(raw),hashes[idx]);const report=JSON.parse(raw).report;
 if(idx){await p.locator('#kt-catalog-code').selectOption(code);await p.locator('#kt-public-catalog').getByRole('button',{name:'افتح التقرير',exact:true}).click();await p.waitForFunction(title=>document.querySelector('#kt-public-catalog .kt-public-rows')?.innerText.includes(title),report.title,{timeout:30000});}
 assert.equal(await p.locator('#kt-public-catalog [data-kt-public-i]').count(),7);assert.match(await p.locator('#kt-public-catalog .kt-public-rows').innerText(),/مجاني بالكامل/);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'page horizontal overflow');
 await p.locator('#kt-public-catalog [data-kt-public-i]').first().locator('summary').click();await p.locator('#kt-public-sheet:not([hidden])').waitFor();const lengths=[],counts=[];
 for(let j=0;j<7;j++){
   const section=report.sections[j];await p.waitForFunction(title=>document.querySelector('#kt-public-title')?.textContent===title,section.title,{timeout:10000});
   const actual=await p.locator('#kt-public-sheet .kt-full > *').evaluateAll(es=>es.map(e=>({t:e.localName==='h5'?'h':e.localName==='p'?'p':e.localName,text:e.textContent})));
   const wanted=section.blocks.map(b=>({t:b.t,text:b.t==='p'?b.text.replace(/\*\*(.+?)\*\*/g,'$1'):b.text}));
   assert.equal(actual.length,wanted.length,code+' section '+j+' block count');
   for(let i=0;i<wanted.length;i++){assert.equal(actual[i].t,wanted[i].t);assert.equal(normalize(actual[i].text),normalize(wanted[i].text),code+' section '+j+' block '+i);}
   lengths.push(actual.reduce((a,b)=>a+b.text.length,0));counts.push(actual.length);
   assert.ok(await p.locator('#kt-public-sheet .aqm-foot-close').isVisible());assert.ok(await p.evaluate(()=>{const r=document.querySelector('#kt-public-sheet .aqm-sheet-panel').getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1;}),'sheet horizontal overflow');
   if(j<6){assert.ok(await p.locator('#kt-public-sheet [data-kt-public-next]').isVisible());await p.locator('#kt-public-sheet [data-kt-public-next]').click();}else assert.equal(await p.locator('#kt-public-sheet [data-kt-public-next]').isVisible(),false);
 }
 await p.locator('#kt-public-sheet .aqm-foot-close').click();await p.locator('#kt-public-sheet').waitFor({state:'hidden'});console.log('KARMIC_FINAL_MOBILE '+JSON.stringify({code,viewport:390,sections:7,counts,lengths,exactSourceBlocks:counts.reduce((a,b)=>a+b,0),guest:true,close:true}));
}
assert.deepEqual(errors,[]);console.log('KARMIC_MOBILE_COMPLETE '+JSON.stringify({codes,sections:21,errors,blockedCount:blocked.length}));await context.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
