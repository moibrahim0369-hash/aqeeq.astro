import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const BASE=process.env.AQ_TEST_BASE||'http://127.0.0.1:8765';
const browser=await chromium.launch({args:['--no-sandbox']});
let page;
const picker=(id)=>page.locator('.aq-birth-picker').filter({has:page.locator('input.aq-birth-query')});
async function city(id,query='Fayoum'){
 const q=page.locator('[data-aq-city-id="'+id+'"]'); try{await q.waitFor({state:'visible',timeout:12000})}catch(e){console.log('Picker ancestor diagnostic',id,await q.evaluate(el=>{const rows=[];for(let n=el;n;n=n.parentElement)rows.push([n.tagName,n.id,n.className,n.hasAttribute('hidden'),getComputedStyle(n).display,getComputedStyle(n).visibility,n.style.display]);return rows}));throw e}
 await q.locator('input').fill('+20');await q.getByRole('button',{name:/مصر/}).first().waitFor();
 await q.getByRole('button',{name:/مصر/}).first().click();
 await q.locator('input').fill(query);
 await q.getByRole('button',{name:/الفيوم/}).first().waitFor();await q.getByRole('button',{name:/الفيوم/}).first().click();
 const record=await page.locator('#'+id).evaluate(s=>window.__aqCITIES()[Number(s.value)]);
 assert.equal(record.__aqGeoNameId,361320);assert.equal(record.tz,'Africa/Cairo');assert.ok(Math.abs(record.lat-29.30995)<1e-6);
 return q;
}
async function birthForm(path,ids,result){
 await page.goto(BASE+path,{waitUntil:'domcontentloaded'});
 const form=page.locator('#'+ids[0]).locator('xpath=ancestor::form[1]');
 await form.waitFor({state:'visible',timeout:25000});
 if(path==='/synastry/'){await form.locator('button[type=submit]').first().click();await page.locator('[data-aq-city-id="cp1-city"]').waitFor({state:'visible'});for(const summary of await form.locator('details.cp-more:not([open]) summary').all())await summary.click();}
 for(const id of ids)await city(id);
 for(const q of await form.getByLabel('اليوم',{exact:true}).all())if(await q.isVisible())await q.selectOption({label:'15'});
 for(const q of await form.getByLabel('الشهر',{exact:true}).all())if(await q.isVisible())await q.selectOption({label:'مايو'});
 for(const q of await form.getByLabel('السنة',{exact:true}).all())if(await q.isVisible())await q.selectOption({label:'1994'});
 for(const q of await form.locator('input[type=checkbox][id*="unknown"]').all())if(await q.isVisible())await q.check();
 for(const q of await form.locator('input[id*=name]').all())if(await q.isVisible())await q.fill('اختبار تجريبي');
 await form.evaluate(f=>{for(const e of f.querySelectorAll('input[type=date]'))if(!e.value){e.value='1994-05-15';e.dispatchEvent(new Event('change',{bubbles:true}));}});
 const q=await city(ids[0]);await q.locator('input').fill('الغيوم');await q.getByRole('status').getByText(/لا توجد نتيجة/).waitFor();
 assert.equal(await page.locator('#'+ids[0]).inputValue(),'');const submit=form.locator('button[type=submit],input[type=submit]').first();await submit.click();
 await q.getByRole('status').getByText(/اختر مدينة/).waitFor();
 assert.equal(await page.locator('#'+ids[0]).inputValue(),'');
 await city(ids[0],'الفيوم');
 await q.getByRole('button',{name:/مسح/}).click();assert.equal(await page.locator('#'+ids[0]).inputValue(),'');
 await city(ids[0]);await submit.click();try{await page.locator(result).first().waitFor({state:'visible',timeout:15000})}catch(e){console.log('Form diagnostic',path,await form.evaluate(f=>[...f.querySelectorAll('input[id], select[id], [role=alert], .ferr')].map(n=>[n.id,n.type,n.type==='password'?'':n.value??n.textContent.trim()])));throw e}
 console.log(path,'valid calculation UI displayed');
 if(path==='/natal-chart/'){
  const edit=page.locator('[data-aqrb-action=edit]').first();await edit.click();await q.waitFor({state:'visible'});assert.match(await q.locator('input').inputValue(),/الفيوم/);await q.locator('input').fill('Paris');await q.getByRole('button',{name:/Paris/}).filter({hasText:/France|فرنسا/}).first().click();const p=await page.locator('#f-city').evaluate(s=>window.__aqCITIES()[Number(s.value)]);assert.equal(p.tz,'Europe/Paris');await submit.click();await page.locator(result).first().waitFor({state:'visible',timeout:20000});console.log('Natal edit: Paris selected and recalculated.');const fresh=page.locator('[data-aqrb-action=new]').first();await fresh.click();await q.waitFor({state:'visible'});await page.waitForFunction(()=>document.getElementById('f-city').value===''&&document.querySelector('[data-aq-city-id="f-city"] input').value==='');for(const id of ['f-lat','f-lon','f-off']){const loc=page.locator('#'+id);if(await loc.count())assert.equal(await loc.inputValue(),'')}console.log('Natal new chart cleared chosen city and coordinates.');
 }
}
async function account(){
 await page.route(BASE+'/synthetic-profile-test',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:'<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>'}));await page.goto(BASE+'/synthetic-profile-test');
 await page.setContent('<form id="profile"><input id="profile-name" value="Synthetic"><select id="profile-birth-country"><option value="مصر">مصر</option></select><select id="profile-birth-city"><option value="الفيوم">الفيوم</option></select><button type="submit">حفظ</button></form><div id="first-run"><input id="fr-first" value="Synthetic"><input id="fr-last" value="Test"><select id="fr-country"><option value="مصر">مصر</option></select><select id="fr-city"><option value="الفيوم">الفيوم</option></select><button id="fr-save" type="button">حفظ</button></div>');
 await page.evaluate(()=>{window.profileSaves=0;window.firstRunSaves=0;document.querySelector('#profile').addEventListener('submit',e=>{e.preventDefault();window.profileSaves++});document.querySelector('#fr-save').addEventListener('click',()=>window.firstRunSaves++)});
 await page.addScriptTag({url:BASE+'/assets/js/public-birth-places.js'});
 for(const [id,button,counter] of [['profile-birth-city','#profile button[type=submit]','profileSaves'],['fr-city','#fr-save','firstRunSaves']]){
  const q=page.locator('[data-aq-city-id="'+id+'"]');
  await q.waitFor({state:'visible',timeout:20000});await q.getByRole('status').getByText(/تم التحقق من مكان الميلاد المحفوظ/).waitFor();await page.locator(button).click();assert.equal(await page.evaluate(k=>window[k],counter),1);await q.locator('input').fill('الكيوم');try{await q.getByRole('status').getByText(/لا توجد نتيجة/).waitFor()}catch(e){console.log('profile status',await q.getByRole('status').innerText(),await page.evaluate(()=>location.href));throw e}
  await page.locator(button).click();assert.equal(await page.evaluate(k=>window[k],counter),1);
  await q.locator('input').fill('+20');await q.getByRole('button',{name:/مصر/}).first().click();
  await q.locator('input').fill('Fayoum');await q.getByRole('button',{name:/الفيوم/}).first().click();
  assert.equal(await page.locator('#'+id).inputValue(),'الفيوم');assert.equal(await page.locator('#'+id.replace('-city','-country')).inputValue(),'مصر');
  await page.locator(button).click();assert.equal(await page.evaluate(k=>window[k],counter),2);
 }
 console.log('Synthetic account and onboarding country/city validation passed (no real account access).');
}

async function clearOnly(q,btn){
 assert.equal(await q.getAttribute('type'),'text');
 assert.equal(await q.getAttribute('inputmode'),'search');
 assert.equal(await q.getAttribute('enterkeyhint'),'search');
 await btn.waitFor({state:'visible'});
 assert.equal(await btn.count(),1);
 await btn.click();
 assert.equal(await q.inputValue(),'');
 await btn.waitFor({state:'hidden'});
 assert.equal(await q.evaluate(el=>document.activeElement===el),true);
}
async function dedicatedClear(path,prefix){
 await page.goto(BASE+path,{waitUntil:'domcontentloaded'});
 const q=page.locator('#'+prefix+'-place');
 await q.waitFor({state:'visible'});
 await q.fill('الفيوم');await page.locator('#'+prefix+'-place-list button').filter({hasText:'الفيوم'}).first().waitFor({state:'visible'});
 const row=q.locator('xpath=..');
 await clearOnly(q,row.getByRole('button',{name:/مسح مكان الميلاد/}));
 assert.equal(await page.locator('#'+prefix+'-place-list').isVisible(),false);
 await q.fill('الفيوم');await page.locator('#'+prefix+'-place-list button').filter({hasText:'الفيوم'}).first().click();
 await clearOnly(q,row.getByRole('button',{name:/مسح مكان الميلاد/}));
 const name=page.locator('#'+prefix+'-name');await name.fill('اختبار');
 const nameClear=name.locator('xpath=..').getByRole('button',{name:/مسح الاسم/});
 await nameClear.waitFor({state:'visible'});assert.equal(await nameClear.count(),1);
 await nameClear.click();assert.equal(await name.inputValue(),'');
 await nameClear.waitFor({state:'hidden'});
 console.log(path,'single native-free location and name clear controls passed');
}
const failures=[];
async function run(label,fn){page=await browser.newPage({viewport:{width:390,height:844}});page.setDefaultTimeout(12000);try{await fn()}catch(e){failures.push(label);console.error('FAIL',label,String(e?.message||e).slice(0,2000))}finally{await page.close()}}
try{
 await run('profile',account);
 await run('natal',()=>birthForm('/natal-chart/',['f-city'],'#result'));
 await run('gene-keys',()=>birthForm('/gene-keys/',['gk-f-city'],'#gk-out'));
 await run('vedic',()=>birthForm('/vedic-chart/',['eam-b-city'],'#eam-content svg.vc-svg'));
 await run('synastry',()=>birthForm('/synastry/',['cp1-city','cp2-city'],'#cp-out'));
 await run('human-design-clear',()=>dedicatedClear('/human-design/','hd'));
 await run('vedic-gemstones-clear',()=>dedicatedClear('/vedic-gemstones/','vg'));
 await run('today',async()=>{
 await page.goto(BASE+'/today/',{waitUntil:'domcontentloaded'});await page.locator('#td-city-btn').click();
 const query=page.locator('#td-city-q');await query.fill('الفيوم');await clearOnly(query,query.locator('xpath=..').getByRole('button',{name:/مسح/}));
 await page.locator('#td-city-q').fill('+1');await page.locator('#td-city-list button').filter({hasText:'Canada'}).waitFor({state:'visible'});
 await page.locator('#td-city-list button').filter({hasText:/^الولايات المتحدة/}).first().waitFor({state:'visible'});
 await page.locator('#td-city-q').fill('الكيوم');await page.locator('#td-city-list').getByText(/لا توجد نتيجة/).waitFor();
 await page.locator('#td-city-q').fill('+20');await page.locator('#td-city-list button').filter({hasText:/مصر/}).first().click();await page.locator('#td-city-q').fill('Fayoum');await page.locator('#td-city-list button').filter({hasText:'الفيوم'}).first().click();assert.match(await page.locator('#td-city-btn').innerText(),/الفيوم/);
 });
 await run('sky',async()=>{await page.goto(BASE+'/live-sky/',{waitUntil:'domcontentloaded'});await page.getByText('غيّر التاريخ أو الوقت أو المدينة',{exact:true}).first().click();const loc=page.locator('#aq-sky-place-query');await loc.waitFor({state:'visible'});await loc.fill('الفيوم');await clearOnly(loc,loc.locator('xpath=..').getByRole('button',{name:/مسح/}));await loc.fill('+20');await page.locator('#aq-sky-place-results li').filter({hasText:/مصر/}).first().click();await loc.fill('Fayoum');await page.locator('#aq-sky-place-results li').filter({hasText:'الفيوم'}).first().click();
 assert.match(await page.locator('.aq-sky-place-note').innerText(),/الفيوم/);const selected=await page.locator('#swc-city').evaluate(sel=>({id:sel.dataset.aqGeoNameId,...window.AqeeqLiveSkyCities.list().find(v=>v.index===Number(sel.value))}));assert.equal(selected.id,'361320');assert.equal(selected.zone,'Africa/Cairo');assert.equal(selected.lat,29.30995);await loc.fill('الغيوم');await page.locator('.aq-sky-place-note').getByText(/لا توجد نتيجة/).waitFor();
 });
 if(failures.length)throw Error('Failed UI cases: '+failures.join(', '));
 console.log('Shared atlas UI and location validation smoke passed.');
} finally {await browser.close()}
