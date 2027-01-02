const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const port=process.env.AQ_TEST_PORT||'8765',base='http://127.0.0.1:'+port;
const server=spawn('python3',['-m','http.server',port],{stdio:'ignore'});
async function waitServer(){for(let i=0;i<40;i++){try{let r=await fetch(base+'/name-identity/');if(r.ok)return}catch{}await new Promise(r=>setTimeout(r,250))}throw Error('server did not start')}
(async()=>{let browser;try{
 const directory=await fs.readFile('all-pages/index.html','utf8'),sitemap=await fs.readFile('sitemap.xml','utf8'),route=await fs.readFile('name-identity/index.html','utf8');
 assert.equal((directory.match(/href="\/name-identity\/"/g)||[]).length,1,'one identity directory link');
 assert.equal((directory.match(/href="\/human-design\/"/g)||[]).length,1,'preserve one Human Design link');
 assert.equal((sitemap.match(/<loc>https:\/\/aqeeqastro\.com\/name-identity\/<\/loc>/g)||[]).length,1,'one identity canonical');
 assert.equal((sitemap.match(/<loc>https:\/\/aqeeqastro\.com\/human-design\/<\/loc>/g)||[]).length,1,'preserve Human Design canonical');
 assert(route.includes('<link rel="canonical" href="https://aqeeqastro.com/name-identity/">'));
 console.log('PASS single direct identity directory link and canonical sitemap; Human Design preserved');
 await waitServer();browser=await chromium.launch({headless:true,...(process.env.AQ_TEST_CHROMIUM?{executablePath:process.env.AQ_TEST_CHROMIUM,args:['--no-sandbox']}: {})});
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'ar-EG',acceptDownloads:true});
 const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push({url:r.url(),body:r.postData()}));
 async function selectDate(id,iso){const row=page.locator('#'+id+' + .aq-num-date-row');await row.locator('select').first().waitFor({state:'visible'});const [y,m,d]=iso.split('-');await row.locator('select').nth(0).selectOption(d?String(+d):'');await row.locator('select').nth(1).selectOption(m?String(+m):'');await row.locator('select').nth(2).selectOption(y||'');assert.equal(await page.locator('#'+id).inputValue(),iso);}
 async function opening(width){const n=page.locator('nav[data-aq-num-nav]');assert.equal(await n.count(),1);assert.deepEqual(await n.locator('a').evaluateAll(nodes=>nodes.map(x=>x.getAttribute('href'))),['/life-path/','/vedic-numerology/','/life-path-compatibility/','/name-identity/','/numerology-place/','/numerology-business/']);assert.equal(await n.locator('[aria-current=page]').getAttribute('href'),'/name-identity/');assert.equal(await n.evaluate(x=>getComputedStyle(x).gridTemplateColumns.split(' ').length),width<=600?2:3);assert.equal(await page.locator('.aqh-header.aq-num-header').count(),1);assert.equal(await page.locator('#aqh-burger').count(),1);assert.equal(await page.locator('#aq-bell').count(),1);assert.equal(await page.locator('.aq-strip a').count(),7);assert.equal(await page.locator('.cform.lpx-card.aq-num-form').count(),1);assert.equal(await page.locator('#ni-form').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 255, 255)');assert.equal(await page.locator('#ni-form').evaluate(el=>getComputedStyle(el).borderRadius),'24px');assert.match(await page.locator('#ni-submit').evaluate(el=>getComputedStyle(el).backgroundImage),/rgb\(54, 120, 84\)/);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));}

 await page.goto(base+'/all-pages/',{waitUntil:'domcontentloaded'});await page.locator('a[href="/name-identity/"]').click();await page.waitForURL('**/name-identity/');
 await page.waitForFunction(()=>!!window.AqeeqIdentityEngine);
 assert.equal(await page.locator('[data-ni-mode]').count(),5);
 await opening(390);
 await fs.mkdir('artifacts/name-identity',{recursive:true});await page.screenshot({path:'artifacts/name-identity/opening-390.png',fullPage:false});
 await page.locator('#aqh-burger summary').click();await page.locator('.aq-public-drawer-v2').waitFor({state:'visible'});await page.keyboard.press('Escape');assert.equal(await page.locator('#aqh-burger').evaluate(n=>n.open),false);
 await page.locator('.aq-strip-search').click();await page.locator('.aq-public-search-dialog').waitFor({state:'visible'});await page.keyboard.press('Escape');
 // A partially filled date must never be silently treated as complete.
 await page.locator('#ni-date + .aq-num-date-row select').first().selectOption('14');await page.locator('#ni-submit').click();assert.equal(await page.locator('#ni-error').isVisible(),true);assert.equal(await page.locator('#ni-result').isVisible(),false);

 await selectDate('ni-date','1996-06-14');
 await page.locator('#ni-birth-name').fill('أحمد علي حسن');
 await page.locator('#ni-birth-latin').fill('AHMAD ALI HASAN');
 const clearLayout=await page.locator('#ni-birth-latin').evaluate(n=>({direction:getComputedStyle(n).direction,paddingLeft:parseFloat(getComputedStyle(n).paddingLeft),paddingRight:parseFloat(getComputedStyle(n).paddingRight),inputLeft:n.getBoundingClientRect().left,buttonRight:n.parentElement.querySelector('button').getBoundingClientRect().right,headerFont:getComputedStyle(document.getElementById('ni-title')).fontFamily}));
 assert.equal(clearLayout.direction,'ltr');assert(clearLayout.paddingLeft>=44&&clearLayout.paddingRight>=12);assert(clearLayout.inputLeft+clearLayout.paddingLeft>clearLayout.buttonRight);assert(clearLayout.headerFont.includes('AqNumTitle')&&clearLayout.headerFont.includes('Cairo'));
 await page.locator('#ni-current-name').fill('أحمد حسن');await page.locator('#ni-current-latin').fill('AHMAD HASAN');
 await page.locator('#ni-alias-name').fill('نور');await page.locator('#ni-alias-latin').fill('NOUR');
 await page.locator('[data-ni-mode="compare"]').click();
 await page.locator('.ni-candidate-name').first().fill('عقيق');
 await page.locator('.ni-candidate-latin').first().fill('AQEEQ');
 await page.locator('details.ni-option').filter({has:page.locator('#ni-asof')}).locator('summary').click();
 await selectDate('ni-asof','2026-12-24');
 await fs.mkdir('artifacts/name-identity',{recursive:true});
 await page.screenshot({path:'artifacts/name-identity/mobile-form.png',fullPage:true});
 requests.length=0;await page.locator('#ni-submit').click();
 await page.locator('#ni-result').waitFor({state:'visible'}).catch(async e=>{throw Error('Identity result hidden; form message: '+await page.locator('#ni-error').textContent()+'; page errors: '+errors.join(' | ')+'; '+e.message)});
 assert.equal(await page.locator('#ni-form').isVisible(),false);
 assert.equal(await page.locator('nav[data-aq-num-nav]').isVisible(),false);assert(await page.locator('.aq-num-result-profile').isVisible());assert.match(await page.locator('#ni-profile-facts').innerText(),/أحمد علي حسن/);assert.match(await page.locator('#ni-profile-facts').innerText(),/1996-06-14/);
 assert(!requests.some(r=>/AHMAD ALI HASAN|AHMAD%20ALI%20HASAN|1996-06-14/.test(JSON.stringify(r))),'submitted personal inputs should remain local');

 const svg=page.locator('#ni-chart svg');assert.equal(await svg.count(),1);
 await svg.screenshot({path:'artifacts/name-identity/mobile-chart.png'});
 await page.screenshot({path:'artifacts/name-identity/mobile-result.png',fullPage:true});
 const label=await svg.textContent();assert(label.includes('9')&&label.includes('نور')&&label.includes('أحمد'));
 assert(await page.locator('#ni-accordions details').count()>=10);assert.equal(await page.locator('#ni-purpose').count(),1);
 const actual=await page.evaluate(()=>AqeeqIdentityEngine.analyze({birthDate:'1996-06-14',birthName:'أحمد علي حسن',latinBirthName:'AHMAD ALI HASAN',currentName:'أحمد حسن',latinCurrentName:'AHMAD HASAN',aliasName:'نور',latinAliasName:'NOUR',asOf:'2026-12-24',purpose:'personal'}));
 assert.equal(actual.birth.lifePath.value,9);assert.equal(actual.names.birth.latin.expression.value,11);assert.equal(actual.names.alias.latin.expression.value,5);assert.equal(actual.names.alias.abjad.total,256);
 assert.equal(await page.evaluate(()=>!!window.AqeeqIdentityReadings),false);
 await svg.locator('[data-ni-target="original"]').click();await page.locator('#ni-original[open]').waitFor({state:'visible'});assert((await page.locator('#ni-original').textContent()).includes('AHMAD ALI HASAN'));assert((await page.locator('#ni-original').textContent()).includes('النضج بالطريقة العربية القديمة'));await page.locator('#ni-original .aq-identity-reading').waitFor({state:'visible'});assert((await page.locator('#ni-original .aq-identity-reading').textContent()).includes('رقم التعبير · 11'));await page.locator('#ni-original .ni-close').click();assert.equal(await page.locator('#ni-original[open]').count(),0);
 await page.locator('#ni-original summary').click();await page.locator('#ni-original .ni-next').click();assert.equal(await page.locator('#ni-original[open]').count(),0);assert.equal(await page.locator('#ni-selected[open]').count(),1);

 await svg.locator('[data-ni-target="selected"]').focus();await page.keyboard.press('Enter');await page.locator('#ni-selected[open]').waitFor({state:'visible'});
 await page.locator('#ni-compare summary').click();assert((await page.locator('#ni-compare').textContent()).includes('عقيق'));await page.locator('#ni-compare .aq-identity-reading').waitFor({state:'visible'});
 await page.locator('#ni-timing summary').click();assert((await page.locator('#ni-timing').textContent()).includes('الجوهر السنوي'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile horizontal overflow');
 const download=page.waitForEvent('download',{timeout:20000});await page.locator('#ni-download').click();const dl=await download;let png=await fs.readFile(await dl.path());assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),2160);assert.equal(png.readUInt32BE(20),3300);
 await page.locator('#ni-edit').click();await page.locator('#ni-form').waitFor({state:'visible'});assert.equal(await page.locator('#ni-birth-name').inputValue(),'أحمد علي حسن');
 await page.locator('[data-ni-mode="suggest"]').click();await page.locator('#ni-purpose').selectOption('business');await page.locator('#ni-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});await page.locator('#ni-suggest summary').click();assert((await page.locator('#ni-suggest').textContent()).includes('مدار ستوديو'));await page.locator('#ni-suggest .aq-identity-reading').waitFor({state:'visible'});
 await page.locator('#ni-edit').click();await page.locator('#ni-system').selectOption('abjad');await page.locator('#ni-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});assert((await svg.textContent()).includes('281')&&(await svg.textContent()).includes('256'));
 await page.locator('#ni-new').click();assert.equal(await page.locator('#ni-birth-name').inputValue(),'');assert.equal(await page.locator('#ni-date').inputValue(),'');await page.locator('[data-ni-mode="birth"]').click();await selectDate('ni-date','1996-06-14');await page.locator('#ni-birth-name').fill('أحمد علي حسن');await page.locator('#ni-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});assert((await svg.textContent()).includes('حساب الجُمّل العربي'));assert((await svg.textContent()).includes('281'));
 await page.locator('#ni-edit').click();await selectDate('ni-date','2100-01-01');await page.locator('#ni-submit').click();assert.equal(await page.locator('#ni-error').isVisible(),true);assert.equal(await page.locator('#ni-result').isVisible(),false);

 // Exercise five service routes including the two previously not submitted, at desktop width.
 // Check the exact entry point the owner uses, at three viewport widths.
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:900});
  await page.goto(base+'/life-path/',{waitUntil:'domcontentloaded'});const link=page.locator('#lifepath nav[data-aq-num-nav] a[href="/name-identity/"]');await link.waitFor({state:'visible',timeout:30000});await link.click();await page.waitForURL('**/name-identity/');await page.waitForFunction(()=>!!window.AqeeqIdentityEngine);await opening(width);
  await page.screenshot({path:'artifacts/name-identity/opening-'+width+'.png',fullPage:false});
  if(width===390)for(const route of ['/vedic-numerology/','/life-path-compatibility/','/numerology-place/','/numerology-business/','/life-path/']){
   await page.locator('nav[data-aq-num-nav] a[href="'+route+'"]').click();await page.waitForURL(u=>u.pathname===route);await page.goBack();await page.waitForURL('**/name-identity/');
  }
 }
 await page.setViewportSize({width:1280,height:900});
 await page.goto(base+'/name-identity/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.AqeeqIdentityEngine);
 for(const mode of ['birth','alias','compatibility','compare','suggest']){
  let modeButton=page.locator('[data-ni-mode="'+mode+'"]');if(!await modeButton.count()){if(mode==='compatibility')modeButton=page.locator('[data-ni-mode="compat"]');}
  assert.equal(await modeButton.count(),1,'Service '+mode);
  await modeButton.click();
  await selectDate('ni-date','1996-06-14');await page.locator('#ni-birth-name').fill('أحمد علي حسن');await page.locator('#ni-birth-latin').fill('AHMAD ALI HASAN');
  if(mode==='alias'||mode==='compare'){await page.locator('#ni-alias-name').fill('نور');await page.locator('#ni-alias-latin').fill('NOUR');}
  if(mode==='compare'){await page.locator('.ni-candidate-name').first().fill('عقيق');await page.locator('.ni-candidate-latin').first().fill('AQEEQ');}
  await page.locator('#ni-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});
  await page.locator('#ni-original summary').click();await page.locator('#ni-original .aq-identity-reading').waitFor({state:'visible'});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#ni-new').click();await page.locator('#ni-form').waitFor({state:'visible'});
 }
 // Native Life Path: the ten prior topics now live as sections in two existing accordions.
 await page.goto(base+'/life-path/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#lpform');
 const modes=page.locator('#lifepath nav[data-aq-num-nav]');
 for(const width of [320,390,1280]){
  await page.setViewportSize({width,height:900});await modes.waitFor({state:'visible'});
  assert.equal(await modes.locator('.lpm-mode').count(),6);assert.equal(await modes.locator('.lpm-mode.is-on').count(),1);
  assert.equal(await modes.evaluate(n=>getComputedStyle(n).gridTemplateColumns.trim().split(/\s+/).length),width<=600?2:3);
  assert.match(await modes.locator('.lpm-mode.is-on').innerText(),/الفيثاغورسي/);
  for(const href of ['/vedic-numerology/','/numerology-place/','/numerology-business/','/name-identity/','/life-path-compatibility/'])assert.equal(await modes.locator('a[href="'+href+'"]').count(),1);
  assert(await modes.evaluate(n=>{const r=n.getBoundingClientRect(),f=document.getElementById('lpform').getBoundingClientRect();return r.bottom<=f.top+3&&n.scrollWidth<=n.clientWidth+2;}),'Native modes above form without overflow');
 }
 await modes.locator('a[href="/life-path-compatibility/"]').click();await page.waitForURL('**/life-path-compatibility/**');await page.locator('#synastry-form').waitFor({state:'visible'});
 await page.goto(base+'/life-path/',{waitUntil:'domcontentloaded'});await page.waitForSelector('#lpform');
 await page.evaluate(()=>{const form=document.getElementById('lpform'),n=document.getElementById('lp-name'),d=document.getElementById('lp-date');n.value='اختبار';d.value='1996-06-14';for(const el of [n,d]){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}form.requestSubmit(form.querySelector('button[type=submit]'));});
 const lp=page.locator('#aq-lpi-results'),date=page.locator('#aq-lpi-date-results'),cycles=page.locator('#aq-lpi-cycle-results'),grid=page.locator('#aq-lpi-grid-results');
 await lp.waitFor({state:'attached',timeout:25000});await date.waitFor({state:'attached'});
 const nameCard=page.locator('#lpresult [data-aq-life-key="t:name"]'),extraCard=page.locator('#lpresult [data-aq-life-group="date:basic"]'),cycleCard=page.locator('#lpresult [data-aq-life-group="date:cycles"]'),gridCard=page.locator('#lpresult [data-aq-life-group="date:grid"]');
 assert.equal(await page.locator('#lpresult [data-aq-life-inline] > .aqm-acc-item').count(),14);
 assert.equal(await page.locator('#lpresult .aq-lpi [data-lpi-section]').count(),10);
 assert.equal(await lp.isVisible(),false);assert.equal(await date.isVisible(),false);
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await nameCard.locator('.aqm-acc-header').click();await lp.waitFor({state:'visible'});
  await lp.locator('#aq-lpi-latin-result').fill('AHMAD ALI HASAN');
  await lp.locator('[data-lpi-latin-apply]').click();
  await page.waitForFunction(()=>document.querySelector('#aq-lpi-results [data-lpi-section="passion"] .aq-lpi-header small').textContent!=='غير متاح');
  assert.equal(await lp.locator('[data-lpi-section]').count(),7);
  await lp.locator('[data-lpi-section="passion"] .aq-identity-reading').waitFor({state:'visible'});
  assert.match(await lp.innerText(),/مستويات التعبير الأربعة/);
  assert.match(await lp.innerText(),/رقم التفكير المنطقي/);
  const core=lp.locator('[data-lpi-core] > .aq-identity-reading');await core.waitFor({state:'visible'});
  assert.equal(await core.locator('h4').count(),4);assert.match(await core.innerText(),/التعبير اللاتيني · 11/);assert.match(await core.innerText(),/الشخصية باللاتينية · 33/);
  await nameCard.locator('[data-aq-matrix-close]').click();
  await extraCard.locator('.aqm-acc-header').click();await date.waitFor({state:'visible'});
  assert.equal(await date.locator('[data-lpi-section]').count(),1);
  await date.locator('[data-lpi-section="attitude"] .aq-identity-reading').waitFor({state:'visible'});
  await extraCard.locator('[data-aq-matrix-close]').click();
  await cycleCard.locator('.aqm-acc-header').click();await cycles.locator('[data-lpi-section="periods"] .aq-identity-reading').waitFor({state:'visible'});assert.equal(await cycles.locator('[data-lpi-section]').count(),1);await cycleCard.locator('[data-aq-matrix-close]').click();
  await gridCard.locator('.aqm-acc-header').click();await grid.locator('[data-lpi-section="grid"] .aq-identity-reading').waitFor({state:'visible'});assert.equal(await grid.locator('[data-lpi-section]').count(),1);assert.equal(await grid.locator('[data-lpi-cross-frequency] .aq-lpi-axis').count(),9);await gridCard.locator('[data-aq-matrix-close]').click();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 }
 console.log('PASS ten original topics assigned to distinct Life Path families, explicit Latin spelling, new fields and original readings.');
 assert.deepEqual(errors,[]);
 console.log('PASS identity native routes, 5 services, original vs alias, actual Pythagorean and Abjad, candidate suggestions, interactive accordions, correct PNG, edit/reset, future birth rejected.');
 }finally{await browser?.close();server.kill()}})().catch(err=>{console.error(err);process.exitCode=1});
