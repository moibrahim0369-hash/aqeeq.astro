const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const base='http://127.0.0.1:8765';
const server=spawn('python3',['-m','http.server','8765'],{stdio:'ignore'});
async function waitServer(){for(let i=0;i<40;i++){try{let r=await fetch(base+'/name-identity/');if(r.ok)return}catch{}await new Promise(r=>setTimeout(r,250))}throw Error('server did not start')}
(async()=>{let browser;try{
 const directory=await fs.readFile('all-pages/index.html','utf8'),sitemap=await fs.readFile('sitemap.xml','utf8'),route=await fs.readFile('name-identity/index.html','utf8');
 assert.equal((directory.match(/href="\/name-identity\/"/g)||[]).length,1,'one identity directory link');
 assert.equal((directory.match(/href="\/human-design\/"/g)||[]).length,1,'preserve one Human Design link');
 assert.equal((sitemap.match(/<loc>https:\/\/aqeeqastro\.com\/name-identity\/<\/loc>/g)||[]).length,1,'one identity canonical');
 assert.equal((sitemap.match(/<loc>https:\/\/aqeeqastro\.com\/human-design\/<\/loc>/g)||[]).length,1,'preserve Human Design canonical');
 assert(route.includes('<link rel="canonical" href="https://aqeeqastro.com/name-identity/">'));
 console.log('PASS single direct identity directory link and canonical sitemap; Human Design preserved');
 await waitServer();browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'ar-EG',acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/all-pages/',{waitUntil:'domcontentloaded'});await page.locator('a[href="/name-identity/"]').click();await page.waitForURL('**/name-identity/');
 await page.waitForFunction(()=>!!window.AqeeqIdentityEngine);
 assert.equal(await page.locator('[data-ni-mode]').count(),5);
 assert.equal(await page.locator('.ni-main-tabs a').count(),3);
 await page.locator('#ni-date').fill('1996-06-14');
 await page.locator('#ni-birth-name').fill('أحمد علي حسن');
 await page.locator('#ni-birth-latin').fill('AHMAD ALI HASAN');
 const clearLayout=await page.locator('#ni-birth-latin').evaluate(n=>({direction:getComputedStyle(n).direction,paddingLeft:parseFloat(getComputedStyle(n).paddingLeft),paddingRight:parseFloat(getComputedStyle(n).paddingRight),inputLeft:n.getBoundingClientRect().left,buttonRight:n.parentElement.querySelector('button').getBoundingClientRect().right,headerFont:getComputedStyle(document.getElementById('ni-title')).fontFamily}));
 assert.equal(clearLayout.direction,'ltr');assert(clearLayout.paddingLeft>=44&&clearLayout.paddingRight>=12);assert(clearLayout.inputLeft+clearLayout.paddingLeft>clearLayout.buttonRight);assert(clearLayout.headerFont.includes('Cairo')&&clearLayout.headerFont.includes('IBM Plex Sans Arabic'));
 await page.locator('#ni-current-name').fill('أحمد حسن');await page.locator('#ni-current-latin').fill('AHMAD HASAN');
 await page.locator('#ni-alias-name').fill('نور');await page.locator('#ni-alias-latin').fill('NOUR');
 await page.locator('[data-ni-mode="compare"]').click();
 await page.locator('.ni-candidate-name').first().fill('عقيق');
 await page.locator('.ni-candidate-latin').first().fill('AQEEQ');
 await page.locator('details.ni-option').filter({has:page.locator('#ni-asof')}).locator('summary').click();
 await page.locator('#ni-asof').fill('2026-12-24');
 await fs.mkdir('artifacts/name-identity',{recursive:true});
 await page.screenshot({path:'artifacts/name-identity/mobile-form.png',fullPage:true});
 await page.locator('#ni-submit').click();
 await page.locator('#ni-result').waitFor({state:'visible'}).catch(async e=>{throw Error('Identity result hidden; form message: '+await page.locator('#ni-error').textContent()+'; page errors: '+errors.join(' | ')+'; '+e.message)});
 assert.equal(await page.locator('#ni-form').isVisible(),false);
 const svg=page.locator('#ni-chart svg');assert.equal(await svg.count(),1);
 await svg.screenshot({path:'artifacts/name-identity/mobile-chart.png'});
 await page.screenshot({path:'artifacts/name-identity/mobile-result.png',fullPage:true});
 const label=await svg.textContent();assert(label.includes('9')&&label.includes('نور')&&label.includes('أحمد'));
 assert(await page.locator('#ni-accordions details').count()>=10);assert.equal(await page.locator('#ni-purpose').count(),1);
 const actual=await page.evaluate(()=>AqeeqIdentityEngine.analyze({birthDate:'1996-06-14',birthName:'أحمد علي حسن',latinBirthName:'AHMAD ALI HASAN',currentName:'أحمد حسن',latinCurrentName:'AHMAD HASAN',aliasName:'نور',latinAliasName:'NOUR',asOf:'2026-12-24',purpose:'personal'}));
 assert.equal(actual.birth.lifePath.value,9);assert.equal(actual.names.birth.latin.expression.value,11);assert.equal(actual.names.alias.latin.expression.value,5);assert.equal(actual.names.alias.abjad.total,256);
 assert.equal(await page.evaluate(()=>!!window.AqeeqIdentityReadings),false);
 await svg.locator('[data-ni-target="original"]').click();await page.locator('#ni-original[open]').waitFor({state:'visible'});assert((await page.locator('#ni-original').textContent()).includes('AHMAD ALI HASAN'));assert((await page.locator('#ni-original').textContent()).includes('النضج بالطريقة العربية القديمة'));await page.locator('#ni-original .aq-identity-reading').waitFor({state:'visible'});assert((await page.locator('#ni-original .aq-identity-reading').textContent()).includes('رقم التعبير · 11'));await page.locator('#ni-original .ni-close').click();assert.equal(await page.locator('#ni-original[open]').count(),0);
 await svg.locator('[data-ni-target="selected"]').focus();await page.keyboard.press('Enter');await page.locator('#ni-selected[open]').waitFor({state:'visible'});
 await page.locator('#ni-compare summary').click();assert((await page.locator('#ni-compare').textContent()).includes('عقيق'));await page.locator('#ni-compare .aq-identity-reading').waitFor({state:'visible'});
 await page.locator('#ni-timing summary').click();assert((await page.locator('#ni-timing').textContent()).includes('الجوهر السنوي'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'mobile horizontal overflow');
 const download=page.waitForEvent('download',{timeout:20000});await page.locator('#ni-download').click();const dl=await download;let png=await fs.readFile(await dl.path());assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),2160);assert.equal(png.readUInt32BE(20),3300);
 await page.locator('#ni-edit').click();await page.locator('#ni-form').waitFor({state:'visible'});assert.equal(await page.locator('#ni-birth-name').inputValue(),'أحمد علي حسن');
 await page.locator('[data-ni-mode="suggest"]').click();await page.locator('#ni-purpose').selectOption('business');await page.locator('#ni-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});await page.locator('#ni-suggest summary').click();assert((await page.locator('#ni-suggest').textContent()).includes('مدار ستوديو'));await page.locator('#ni-suggest .aq-identity-reading').waitFor({state:'visible'});
 await page.locator('#ni-edit').click();await page.locator('#ni-system').selectOption('abjad');await page.locator('#ni-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});assert((await svg.textContent()).includes('281')&&(await svg.textContent()).includes('256'));
 await page.locator('#ni-new').click();assert.equal(await page.locator('#ni-birth-name').inputValue(),'');assert.equal(await page.locator('#ni-date').inputValue(),'');await page.locator('[data-ni-mode="birth"]').click();await page.locator('#ni-date').fill('1996-06-14');await page.locator('#ni-birth-name').fill('أحمد علي حسن');await page.locator('#ni-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});assert((await svg.textContent()).includes('حساب الجُمّل العربي'));assert((await svg.textContent()).includes('281'));
 await page.locator('#ni-edit').click();await page.locator('#ni-date').fill('2100-01-01');await page.locator('#ni-submit').click();assert.equal(await page.locator('#ni-error').isVisible(),true);assert.equal(await page.locator('#ni-result').isVisible(),false);

 // Exercise five service routes including the two previously not submitted, at desktop width.
 await page.setViewportSize({width:1280,height:900});
 await page.goto(base+'/name-identity/',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>!!window.AqeeqIdentityEngine);
 for(const mode of ['birth','alias','compatibility','compare','suggest']){
  let modeButton=page.locator('[data-ni-mode="'+mode+'"]');if(!await modeButton.count()){if(mode==='compatibility')modeButton=page.locator('[data-ni-mode="compat"]');}
  assert.equal(await modeButton.count(),1,'Service '+mode);
  await modeButton.click();
  await page.locator('#ni-date').fill('1996-06-14');await page.locator('#ni-birth-name').fill('أحمد علي حسن');await page.locator('#ni-birth-latin').fill('AHMAD ALI HASAN');
  if(mode==='alias'||mode==='compare'){await page.locator('#ni-alias-name').fill('نور');await page.locator('#ni-alias-latin').fill('NOUR');}
  if(mode==='compare'){await page.locator('.ni-candidate-name').first().fill('عقيق');await page.locator('.ni-candidate-latin').first().fill('AQEEQ');}
  await page.locator('#ni-submit').click();await page.locator('#ni-result').waitFor({state:'visible'});
  await page.locator('#ni-original summary').click();await page.locator('#ni-original .aq-identity-reading').waitFor({state:'visible'});
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await page.locator('#ni-new').click();await page.locator('#ni-form').waitFor({state:'visible'});
 }
 // Native Life Path entry and the ten additive indicators, with explicit Latin spelling.
 await page.goto(base+'/life-path/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#lpform');
 await page.evaluate(()=>{const form=document.getElementById('lpform'),n=document.getElementById('lp-name'),d=document.getElementById('lp-date');n.value='اختبار';d.value='1996-06-14';for(const el of [n,d]){el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}form.requestSubmit(form.querySelector('button[type=submit]'));});
 const lp=page.locator('#aq-lpi-results');await lp.waitFor({state:'visible',timeout:25000});
 await lp.locator('#aq-lpi-latin-result').fill('AHMAD ALI HASAN');
 await lp.locator('[data-lpi-latin-apply]').click();
 await page.waitForFunction(()=>document.querySelector('#aq-lpi-results [data-lpi-section="passion"] .aq-lpi-header small').textContent!=='غير متاح');
 assert.equal(await lp.locator('[data-lpi-section]').count(),10);
 for(const width of [1280,390]){await page.setViewportSize({width,height:900});for(const item of await lp.locator('[data-lpi-section]').all()){await item.locator('.aq-lpi-header').click();await item.locator('.aq-identity-reading').waitFor({state:'visible'});await item.locator('.aq-lpi-close').click();}assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));}
 console.log('PASS all five services at desktop width and ten native Life Path extended readings at desktop/mobile widths.');
 assert.deepEqual(errors,[]);
 console.log('PASS identity native routes, 5 services, original vs alias, actual Pythagorean and Abjad, candidate suggestions, interactive accordions, correct PNG, edit/reset, future birth rejected.');
 }finally{await browser?.close();server.kill()}})().catch(err=>{console.error(err);process.exitCode=1});
