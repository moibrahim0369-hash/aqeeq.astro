const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),base='http://127.0.0.1:8765';
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});try{
 for(const width of [320,390,1280]){
  const c=await b.newContext({viewport:{width,height:844},locale:'ar-EG',isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'}),p=await c.newPage(),errors=[],posts=[];
  p.on('pageerror',e=>errors.push(String(e)));p.on('request',r=>{if(r.method()!=='GET')posts.push(r.url());});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==base||r.request().method()!=='GET')return r.abort();let f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return r.abort();try{if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.statSync(f).isFile())return r.fulfill({status:404,body:'fixture missing'});return r.fulfill({path:f})}catch{return r.fulfill({status:404,body:'fixture missing'})}});
  await p.goto(base+'/vedic-numerology/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.AqVedicNumerology && !!document.querySelector('#vn-date + .aq-num-date-row'));
  const reject=p.getByRole('button',{name:'رفض',exact:true});if(await reject.count()&&await reject.first().isVisible())await reject.first().click();
  assert.equal(await p.locator('nav[data-aq-num-nav] a').count(),6);assert.equal(await p.locator('nav[data-aq-num-nav] a[aria-current="page"]').getAttribute('href'),'/vedic-numerology/');assert.equal(await p.locator('header.aq-num-header').count(),1);
  await p.locator('#vn-display-name').fill('اسم تجريبي');async function setDate(id,y,m,d){const z=p.locator(id+' + .aq-num-date-row select');await z.nth(2).selectOption(String(y));await z.nth(1).selectOption(String(m));await z.nth(0).selectOption(String(d));}await setDate('#vn-date',1988,8,14);await p.locator('#vn-latin-name').fill('JOHN SMITH');await setDate('#vn-asof',2026,8,14);
  if(width===390){fs.mkdirSync(path.join(root,'artifacts/vedic-numerology'),{recursive:true});await p.screenshot({path:path.join(root,'artifacts/vedic-numerology/form.png'),fullPage:false});}
  await p.locator('#vn-form button[type=submit]').click();await p.locator('#ni-result').waitFor({state:'visible'});assert.equal(await p.locator('#vn-form').isVisible(),false);
  assert.equal(await p.locator('#vn-result-title').textContent(),'القراءة العددية الهندية · اسم تجريبي');assert.deepEqual(await p.locator('#vn-overview .vn-card strong').allTextContents(),['5','3','8']);assert.equal(await p.locator('#ni-accordions > details').count(),8);assert.deepEqual(await p.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(x=>x.id);return ids.filter((id,i)=>ids.indexOf(id)!==i)}),[]);
  for(const id of ['birth','name','integration','grid','timing','karma','compatibility','extras']){
   const section=p.locator('#vn-'+id);if(!await section.evaluate(x=>x.open))await section.locator('summary').click();assert(await section.locator('.aqm-acc-body').isVisible());
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),id+' overflow at '+width);
   if(id==='name'){
    assert((await section.textContent()).includes('35'));assert((await section.textContent()).includes('17'));assert.equal(await section.locator('#vn-compound-select option').count(),43);await section.locator('#vn-compound-select').selectOption('52');assert((await section.locator('#vn-compound-view').textContent()).includes('43'));
    await section.locator('#vn-alt-name').fill('JOHN C SMITH');await section.locator('#vn-alt-button').click();assert((await section.locator('#vn-alt-result').textContent()).includes('38'));
   }
   if(id==='grid'){assert.equal(await section.locator('.vn-cell').count(),9);assert.equal(await section.locator('.vn-table tbody tr').count(),8);await section.locator('#vn-kua-year').fill('1978');await section.locator('#vn-kua-button').click();assert((await section.locator('#vn-kua-result').textContent()).includes('4'));if(width===390)await section.screenshot({path:path.join(root,'artifacts/vedic-numerology/grid.png')});}
   if(id==='timing'){assert((await section.textContent()).includes('2029-08-14'));assert((await section.textContent()).includes('2027-08-14'));assert.equal(await section.locator('tr[data-active="true"]').count(),2);}
   if(id==='compatibility'){await section.locator('#vn-other-date').fill('1992-07-14');await section.locator('#vn-other-name').fill('JANE SMITH');await section.locator('#vn-compare').click();assert.equal(await section.locator('#vn-compare-result .vn-cell').count(),9);}
   if(id==='extras'){await section.locator('#vn-example-digits').fill('1524');await section.locator('#vn-example-button').click();assert((await section.locator('#vn-example-result').textContent()).includes('12')); }
   await section.locator('.vn-close').click();assert.equal(await section.evaluate(x=>x.open),false);
  }
  if(width===390){await p.locator('#vn-profile').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(root,'artifacts/vedic-numerology/result.png'),fullPage:false});}
  await p.locator('#vn-edit').click();assert.equal(await p.locator('#vn-date').inputValue(),'1988-08-14');await p.locator('#vn-latin-name').fill('أحمد');await p.locator('#vn-form button[type=submit]').click();assert(await p.locator('#vn-error').isVisible());assert.equal(await p.locator('#ni-result').isVisible(),false);
  await p.locator('#vn-latin-name').fill('');await p.locator('#vn-form button[type=submit]').click();await p.locator('#ni-result').waitFor({state:'visible'});assert.deepEqual(await p.locator('#vn-overview .vn-card strong').allTextContents(),['5','3','—']);await p.locator('#vn-new').click();assert.equal(await p.locator('#vn-date').inputValue(),'');await p.waitForFunction(()=>[...document.querySelectorAll('#vn-date + .aq-num-date-row select')].every(s=>!s.value));assert.equal(await p.locator('#vn-display-name').inputValue(),'');assert.equal(await p.locator('#ni-result').isVisible(),false);
  assert.deepEqual(errors,[]);assert.deepEqual(posts,[]);console.log('PASS',width,'six native modes, complete eight readings, UTC calendar, name/Arabic-only/reset, direction/compound/overlap');await c.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
