const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{chromium}=require('playwright'),fs=require('node:fs/promises');
const base=process.env.AQ_TEST_BASE||'http://127.0.0.1:8797',local=!process.env.AQ_TEST_BASE,server=local?spawn('python3',['-m','http.server','8797'],{stdio:'ignore'}):null;
async function waitServer(){for(let i=0;i<40;i++){try{let r=await fetch(base+'/numerology-place/');if(r.ok)return}catch{}await new Promise(r=>setTimeout(r,250))}throw Error('server did not start')}
(async()=>{let browser;try{
 await waitServer();browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'ar-EG'}),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push({url:r.url(),body:r.postData()}));
 async function date(id,iso){const row=page.locator("#"+id+" + .aq-num-date-row");assert.equal(await row.count(),1);const [y,m,d]=iso.split("-");await row.locator("select").nth(0).selectOption(d?String(+d):"");await row.locator("select").nth(1).selectOption(m?String(+m):"");await row.locator("select").nth(2).selectOption(y||"");assert.equal(await page.locator("#"+id).inputValue(),iso);}
 async function load(route){await page.goto(base+route,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>!!window.AqeeqPlaceBusiness);assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://aqeeqastro.com'+route);
 assert.equal(await page.locator('.aqh-header.aq-num-header').count(),1);assert.equal(await page.locator('#aqh-burger').count(),1);assert.equal(await page.locator('#aq-bell').count(),1);
 assert.equal(await page.locator('.aq-strip a').count(),7);assert.equal(await page.locator('.lpm-modes .lpm-mode').count(),6);
 assert.equal(await page.locator('.lpm-mode[aria-current=page]').getAttribute('href'),route);
 assert.deepEqual(await page.locator('.lpm-modes a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),['/life-path/','/vedic-numerology/','/life-path-compatibility/','/name-identity/','/numerology-place/','/numerology-business/']);
 assert.equal(await page.locator('.cform.lpx-card.aq-num-form').count(),1);assert.equal(await page.locator('.aqhero-title').count(),1);
 assert.equal(await page.locator('link[href*="name-identity.css"]').count(),0);
 assert.equal(await page.locator('.aq-num-form').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(255, 255, 255)');
 assert.equal(await page.locator('.aq-num-form').evaluate(n=>getComputedStyle(n).borderRadius),'24px');
 assert.match(await page.locator('.aq-num-submit').evaluate(n=>getComputedStyle(n).backgroundImage),/rgb\(54, 120, 84\)/);
 }
 async function checkOverflow(){assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');assert.deepEqual(errors,[],'page errors')}
 await load('/numerology-place/');
 if(local){await fs.mkdir('artifacts/place-business',{recursive:true});await page.screenshot({path:'artifacts/place-business/place-mobile-opening.png',fullPage:false});}
 // Native drawer, search, bell stay operational.
 await page.locator('#aqh-burger summary').click();await page.locator('.aq-public-drawer-v2').waitFor({state:'visible'});
 await page.keyboard.press('Escape');assert.equal(await page.locator('#aqh-burger').evaluate(n=>n.open),false);
 await page.locator('.aq-strip-search').click();await page.locator('.aq-public-search-dialog').waitFor({state:'visible'});await page.keyboard.press('Escape');
 // Date cannot be partially supplied.
 await page.locator('#pb-house').fill('123');await page.locator('#pb-occupant-date + .aq-num-date-row select').first().selectOption('14');await page.locator('#pb-submit').click();assert.equal(await page.locator('#pb-error').isVisible(),true);assert.equal(await page.locator('#ni-result').isVisible(),false);
 await date('pb-occupant-date','');
 await page.locator('#pb-house').fill('A123');await page.locator('#pb-submit').click();assert.equal(await page.locator('#pb-error').isVisible(),true);
 await page.locator('#pb-house').fill('١٢٣');await page.locator('#pb-unit').fill('٢٤');await page.locator('#pb-street').fill('MAIN STREET');await date('pb-occupant-date','1996-06-14');
 requests.length=0;
 await page.locator('#pb-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});
 assert.equal(await page.locator('#pb-form').isVisible(),false);assert.equal(await page.locator('.aq-num-result-profile').isVisible(),true);assert((await page.locator('#pb-profile-facts').textContent()).includes('123'));assert.equal(await page.locator('.lpm-modes').isVisible(),false);assert.equal(await page.locator('#pb-address[open]').count(),1);
 assert((await page.locator('#pb-address').textContent()).includes('12 → 3'));
 assert.equal(await page.locator('#ni-accordions details').count(),3);assert((await page.locator('#pb-chart').textContent()).includes('الأرقام المكملة لقراءة المكان'));
 await page.locator('#pb-address .pb-next').click();assert.equal(await page.locator('#pb-street-detail[open]').count(),1);assert((await page.locator('#pb-street-detail').textContent()).includes('43 → 7'));
 await page.locator('#pb-street-detail .pb-next').click();assert.equal(await page.locator('#pb-person[open]').count(),1);assert((await page.locator('#pb-person').textContent()).includes('الفرق الحسابي بين الجذرين: 6'));
 await page.locator('#pb-person .ni-close').click();assert.equal(await page.locator('#pb-person[open]').count(),0);
 assert(!requests.some(r=>JSON.stringify(r).includes('MAIN%20STREET')||JSON.stringify(r).includes('MAIN STREET')||JSON.stringify(r).includes('1996-06-14')));
 await checkOverflow();
 if(local){await fs.mkdir('artifacts/place-business',{recursive:true});await page.screenshot({path:'artifacts/place-business/place-mobile.png',fullPage:true});}
 await page.locator('#pb-edit').click();assert.equal(await page.locator('#pb-house').inputValue(),'١٢٣');assert.equal(await page.locator('.lpm-modes').isVisible(),true);
 await page.locator('#pb-unit').fill('');await page.locator('#pb-street').fill('');await date('pb-occupant-date','');await page.locator('#pb-submit').click();
 assert.equal(await page.locator('#ni-accordions details').count(),1);assert((await page.locator('#pb-chart').textContent()).includes('6'));
 await page.locator('#pb-new').click();assert.equal(await page.locator('#pb-house').inputValue(),'');assert.equal(await page.locator('#ni-result').isVisible(),false);
 await page.locator('.lpm-modes a[href="/numerology-business/"]').click();await page.waitForURL('**/numerology-business/');await page.waitForFunction(()=>!!window.AqeeqPlaceBusiness);
 if(local)await page.screenshot({path:'artifacts/place-business/business-mobile-opening.png',fullPage:false});
 await page.locator('#pb-brand').fill('عقيق');await page.locator('#pb-submit').click();assert.equal(await page.locator('#pb-error').isVisible(),true);
 await page.locator('#pb-brand').fill('NOVA');await date('pb-founding-date','2020-01-01');await date('pb-founder-date','1996-06-14');
 requests.length=0;await page.locator('#pb-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});
 assert((await page.locator('#pb-brand-detail').textContent()).includes('16 → 7'));
 assert.equal(await page.locator('#ni-accordions details').count(),3);await page.locator('#pb-chart a[href="#pb-founding-detail"]').click();assert.equal(await page.locator('#pb-founding-detail[open]').count(),1);
 assert((await page.locator('#pb-founding-detail').textContent()).includes('الفرق الحسابي بين الجذرين: 1'));
 await page.locator('#pb-founding-detail .pb-next').click();assert.equal(await page.locator('#pb-founder-detail[open]').count(),1);
 assert((await page.locator('#pb-founder-detail').textContent()).includes('الفرق الحسابي بين الجذرين: 2'));
 assert(!requests.some(r=>JSON.stringify(r).includes('NOVA')||JSON.stringify(r).includes('1996-06-14')||JSON.stringify(r).includes('2020-01-01')));
 await checkOverflow();
 if(local)await page.screenshot({path:'artifacts/place-business/business-mobile.png',fullPage:true});
 for(const width of [320,1280]){
  await page.setViewportSize({width,height:900});await load('/numerology-business/');if(local)await page.screenshot({path:'artifacts/place-business/business-'+width+'-opening.png',fullPage:false});await page.locator('#pb-brand').fill('A'.repeat(33));await page.locator('#pb-submit').click();
  assert.equal(await page.locator('#ni-accordions details').count(),1);assert((await page.locator('#pb-brand-detail').textContent()).includes('33/6'));await checkOverflow();if(local)await page.screenshot({path:'artifacts/place-business/business-'+width+'-result.png',fullPage:false});
  await load('/numerology-place/');if(local)await page.screenshot({path:'artifacts/place-business/place-'+width+'-opening.png',fullPage:false});await page.locator('#pb-house').fill('29');await page.locator('#pb-submit').click();assert((await page.locator('#pb-address').textContent()).includes('11 → 2'));await checkOverflow();if(local)await page.screenshot({path:'artifacts/place-business/place-'+width+'-result.png',fullPage:false});
 }
 // Native reference screenshots on equal viewports for visual review.
 if(local) for(const width of [390,1280]){
  await page.setViewportSize({width,height:900});await page.goto(base+'/life-path/',{waitUntil:'domcontentloaded'});await page.locator('#lpform').waitFor({state:'visible',timeout:15000});await page.screenshot({path:'artifacts/place-business/life-path-reference-'+width+'.png',fullPage:false});
 }
 console.log('PASS native layout, six-mode nav, drawer/search, profile, dates, real tool routes, numeric calculation, optional comparisons, letters, errors, edit/new, accordion controls, private form data, 320/390/1280 px');
}catch(e){console.error(e);process.exitCode=1;}finally{if(browser)await browser.close();if(server)server.kill();}})();

