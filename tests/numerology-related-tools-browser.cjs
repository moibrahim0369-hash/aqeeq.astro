const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const E=require('../assets/js/aqeeq-identity-engine.js');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try{
for(const width of [320,390,1280]){
 const c=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG',serviceWorkers:'block'}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{Object.defineProperty(navigator,'connection',{configurable:true,value:{effectiveType:'4g',downlink:8,saveData:false}})});
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
 await p.goto(base+'/life-path-compatibility/',{waitUntil:'load',timeout:60000});
 const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
 const n=p.locator('#lifepath-compat nav[data-aq-num-nav]');await n.waitFor({state:'visible',timeout:20000});
 assert.equal(await n.count(),1);assert.deepEqual(await n.locator('a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),['/life-path/','/vedic-numerology/','/life-path-compatibility/#lifepath-compat','/name-identity/','/numerology-place/','/numerology-business/']);
 assert(await p.locator('#synastry-form').isVisible());assert(await n.evaluate(n=>!n.closest('form,#syn-result')&&n.nextElementSibling.id==='lpcompat'));assert.equal(await n.locator('.is-on').getAttribute('href'),'/life-path-compatibility/#lifepath-compat');assert.equal(await p.locator('#lifepath-compat nav.lpm-modes').count(),1);assert.equal(await n.evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),width<=600?2:3);assert(await n.evaluate(n=>[...n.querySelectorAll('a')].every(a=>a.getBoundingClientRect().width>0)));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 assert.equal(await n.locator('.is-on').evaluate(a=>new URL(a.href).pathname),'/life-path-compatibility/');
 await n.locator('a[href="/vedic-numerology/"]').dispatchEvent('pointerover',{pointerType:'mouse'});
 await p.locator('link[data-aq-num-warm][href="'+base+'/vedic-numerology/"]').waitFor({state:'attached'});
 assert.equal(await p.locator('link[data-aq-num-warm][href="'+base+'/vedic-numerology/"]').count(),1);
 const opt=p.locator('#aq-name-compat');assert.equal(await opt.isVisible(),false);
 for(const [i,side] of ['a','b'].entries()){
  await p.locator('#syn-name-'+side).fill('اختبار '+(i+1));
  const selects=p.locator('#syn-date-'+side).locator('xpath=..').locator('select');await selects.first().waitFor({state:'visible'});
  await selects.nth(0).selectOption(String(6+i));await selects.nth(1).selectOption('5');await selects.nth(2).selectOption(String(1999+i));
 }
 await p.locator('#synastry-form button[type=submit]').first().click();await p.locator('#syn-result[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});
 const snapshot=await p.locator('#syn-result').evaluate(n=>[n.dataset.p1,n.dataset.p2,n.dataset.rel,n.dataset.core]);
 await opt.waitFor({state:'visible'});await opt.locator('summary').click();
 await opt.locator('#aq-name-compat-a').fill('AMY LEE');await opt.locator('[data-y=a] input').check();
 await opt.locator('#aq-name-compat-b').fill('JOHN DOE');await opt.locator('[data-calc]').click();await opt.locator('[data-output] section').first().waitFor({state:'visible'});
 const a=E.latinProfile('AMY LEE',{yVowels:[2]}),b=E.latinProfile('JOHN DOE'),fmt=n=>n.rawTotal!==n.value?n.rawTotal+'/'+n.value:String(n.value);
 const texts=await opt.locator('[data-output] section').allTextContents();assert.equal(texts.length,3);
 ['expression','soulUrge','personality'].forEach((key,i)=>{assert(texts[i].includes(fmt(a[key])));assert(texts[i].includes(fmt(b[key])))});
 assert.deepEqual(await p.locator('#syn-result').evaluate(n=>[n.dataset.p1,n.dataset.p2,n.dataset.rel,n.dataset.core]),snapshot);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await opt.getByRole('button',{name:'إغلاق القسم'}).click();assert.equal(await opt.evaluate(n=>n.open),false);
 await p.locator('[data-aqrb-action=new]:visible').click();await p.locator('#synastry-form').waitFor({state:'visible'});assert.equal(await opt.isVisible(),false);assert.equal(await opt.locator('#aq-name-compat-a').inputValue(),'');
 assert.deepEqual(errors,[]);
 if(fs.existsSync(path.join(root,'numerology-place/index.html'))&&fs.existsSync(path.join(root,'numerology-business/index.html'))&&fs.existsSync(path.join(root,'vedic-numerology/index.html'))){
 for(const route of ['/life-path/','/name-identity/','/numerology-place/','/numerology-business/','/vedic-numerology/']){
  await n.locator('a[href="'+route+'"]').click();await p.waitForURL(url=>url.pathname===route);if(route==='/life-path/')await p.locator('#lpform').waitFor({state:'visible'});else await p.locator('h1:visible').first().waitFor({state:'visible'});const shared=p.locator('nav[data-aq-num-nav]:visible');await shared.waitFor({state:'visible'});assert.equal(await shared.locator('a').count(),6,route);assert.equal(await shared.evaluate(n=>getComputedStyle(n).gridTemplateColumns.trim().split(/\s+/).length),width<=600?2:3,route);assert.equal(await shared.locator('[aria-current=page]').evaluate(a=>new URL(a.href).pathname),route);assert.equal(await p.locator('script[src*="aq-numerology-navigation-warm.js"]').count(),1,route);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route);await p.goBack();await n.waitFor({state:'visible'});}
 }
 console.log('PASS compatibility related links',width);await c.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
