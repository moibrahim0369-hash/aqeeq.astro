const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const L=require('../assets/js/aqeeq-lifepath-core.js');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
const paths=[1,2,3,4,5,6,7,8,9,11,22,33],chapters=['core','love','money','body','karma','spirit','growth'];
const clean=t=>String(t).replace(/\s+/g,' ').trim();
const dates=new Map();
for(let y=1980;y<=2005;y++)for(let m=1;m<=12;m++)for(let d=1;d<=28;d++){const n=L.lifePath(d,m,y);if(!dates.has(n))dates.set(n,[d,m,y]);}
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.LP_CHROMIUM?{executablePath:process.env.LP_CHROMIUM}:{})});try{
 let count=0,words=0;
 for(const [width,nums] of [[390,paths],[320,[7]],[1280,[8]]]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<600,hasTouch:width<600,locale:'ar-EG',serviceWorkers:'block'}),p=await ctx.newPage(),errors=[],requests=[];let failSeven=width===320;
 p.on('pageerror',e=>errors.push(String(e)));
 await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();requests.push(u.pathname);
 if(failSeven&&u.pathname==='/numerology-studio/readings/7.json'){failSeven=false;return r.fulfill({status:503,body:'temporary failure'});}
 let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
 await p.goto(base+'/life-path/',{waitUntil:'load',timeout:60000});const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
 for(const n of nums){
 const [d,m,y]=dates.get(n),pick=p.locator('#lp-date + .aq-ds'),before=requests.filter(u=>u.startsWith('/numerology-studio/readings/')).length;
 await pick.waitFor({state:'visible'});await pick.locator('.aq-ds-y').selectOption(String(y));await pick.locator('.aq-ds-m').selectOption(String(m));await pick.locator('.aq-ds-d').selectOption(String(d));await p.locator('#lp-name').fill('اختبار محلي');
 await p.locator('#lpform button[type=submit]').first().click();await p.locator('#lpresult[data-aq-num-ready]').waitFor({state:'visible',timeout:30000});
 const main=p.locator('#lpresult [data-aq-life-group="main"]');await main.waitFor({state:'visible'});
 assert.equal(await p.locator('#lpresult .numbadge').first().evaluate(n=>AqLifeEditorialPlan.num(n.textContent)),n);
 await p.waitForFunction(()=>document.querySelectorAll('#lpresult [data-aq-life-inline] > .aqm-acc-item').length===11);
 assert.equal(await p.locator('#lpresult [data-aq-life-inline] > .aqm-acc-item').count(),11);assert.equal(requests.filter(u=>u.startsWith('/numerology-studio/readings/')).length,before,'no eager Egyptian shard');
 await main.locator('.aqm-acc-header').click();const section=main.locator('[data-life-path-egyptian="'+n+'"][aria-busy=false]');await section.waitFor({state:'visible',timeout:30000});
 if(width===320&&n===7){assert.equal(await section.locator('[data-life-path-egyptian-chapter]').count(),0);assert.ok(await main.locator('.aq-life-reading-block').count()>=12,'original reading survives failure');await section.getByRole('button',{name:'إعادة تحميل التشريح المصري'}).click();await section.locator('[data-life-path-egyptian-chapter]').first().waitFor({state:'visible',timeout:30000});}
 const actual=await section.locator('[data-life-path-egyptian-chapter]').evaluateAll(els=>els.map(e=>({chapter:e.dataset.lifePathEgyptianChapter,title:e.querySelector('h4').textContent,items:[...e.querySelectorAll('p,li')].map(e=>e.textContent)})));
 assert.deepEqual(actual.map(x=>x.chapter),chapters);
 const seen=new Set((await main.locator('.aq-life-reading-block p:not(.aq-life-reading-label),.aq-life-reading-block li').allTextContents()).map(clean));
 const records=JSON.parse(fs.readFileSync(path.join(root,'numerology-studio/readings',n+'.json'),'utf8')).records;
 for(const ch of actual){const r=records.find(r=>r.reading_key.endsWith('/'+ch.chapter)).payload;assert.equal(ch.title,r.title);const expected=[...r.blocks.flatMap(b=>b.paragraphs),...r.questions].filter(t=>{const k=clean(t);if(!k||seen.has(k))return false;seen.add(k);return true});assert.deepEqual(ch.items,expected,'full exact selected Egyptian text '+n+'/'+ch.chapter);words+=ch.items.join(' ').split(/\s+/).length;count++}
 assert.ok(await main.locator('.aq-life-reading-block').count()>=12);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no overflow');
 await main.getByRole('button',{name:'التشريح المصري ↓',exact:true}).click();
 assert.equal(await section.locator('h3').evaluate(e=>e===document.activeElement),true);
 assert.equal(await p.locator('#lpresult [data-aq-life-inline] > .aqm-acc-item').count(),11);
 await main.locator('[data-aq-matrix-close]').click();await main.locator('.aqm-acc-body').waitFor({state:'hidden'});
 await main.locator('.aqm-acc-header').click();await section.waitFor({state:'visible'});assert.equal(await section.locator('[data-life-path-egyptian-chapter]').count(),7,'no duplicate render');
 await main.locator('[data-aq-matrix-close]').click();await main.locator('.aqm-acc-body').waitFor({state:'hidden'});
 assert.equal(requests.filter(u=>u.startsWith('/numerology-studio/readings/')).length-before,width===320?2:1,'loads only one selected shard, retry once');
 await p.locator('[data-aqrb="lpresult"] [data-aqrb-action="new"]:visible').click();await p.locator('#lpform').waitFor({state:'visible'});
 console.log('PASS Egyptian '+n+' width '+width+' — exact 7 chapters, lazy selected file, 11 accordions, close/reopen/new');
 }
 assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log('PASS '+count+' chapter checks; '+words+' visible section words including repeated viewport checks');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
